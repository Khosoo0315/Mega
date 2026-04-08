import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface SteamServerInfo {
  addr: string;
  gameport: number;
  name: string;
  map: string;
  players: number;
  max_players: number;
}

async function queryViaSteamAPI(servers: { ip: string; port: number }[]): Promise<Map<string, SteamServerInfo>> {
  const steamKey = Deno.env.get("STEAM_API_KEY");
  if (!steamKey) throw new Error("STEAM_API_KEY not configured");

  // Build filter for Steam API - query by address
  const addrFilters = servers.map(s => `addr\\${s.ip}:${s.port}`).join(",");
  const filter = `\\appid\\730\\gameaddr\\${servers[0].ip}`;
  
  const url = `https://api.steampowered.com/IGameServersService/GetServerList/v1/?key=${steamKey}&filter=${encodeURIComponent(filter)}&limit=100`;
  
  const resp = await fetch(url);
  if (!resp.ok) {
    console.error("Steam API error:", resp.status, await resp.text());
    throw new Error(`Steam API error: ${resp.status}`);
  }

  const data = await resp.json();
  const result = new Map<string, SteamServerInfo>();
  
  if (data.response?.servers) {
    for (const srv of data.response.servers) {
      const key = srv.addr || `${srv.gameport}`;
      result.set(srv.addr, srv);
    }
  }

  return result;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const serverId = url.searchParams.get("serverId");

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    let query = supabase.from("servers").select("*");
    if (serverId) query = query.eq("id", serverId);
    const { data: servers, error } = await query;

    if (error) throw error;
    if (!servers || servers.length === 0) {
      return new Response(JSON.stringify({ servers: [] }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Query Steam API for all servers
    let steamServers = new Map<string, SteamServerInfo>();
    try {
      steamServers = await queryViaSteamAPI(servers);
      console.log(`Steam API returned ${steamServers.size} servers`);
      // Log all keys for debugging
      for (const [key, val] of steamServers) {
        console.log(`  Found: ${key} -> ${val.name} (${val.map}, ${val.players}/${val.max_players})`);
      }
    } catch (e) {
      console.error("Steam API query failed:", e);
    }

    const results = await Promise.all(
      servers.map(async (server) => {
        // Match by address
        const addr1 = `${server.ip}:${server.port}`;
        const steamInfo = steamServers.get(addr1);
        
        if (steamInfo) {
          await supabase.from("servers").update({
            map: steamInfo.map,
            current_players: steamInfo.players,
            max_players: steamInfo.max_players,
            status: "online",
            name: server.name, // keep our name
          }).eq("id", server.id);

          return {
            ...server,
            map: steamInfo.map,
            current_players: steamInfo.players,
            max_players: steamInfo.max_players,
            status: "online",
          };
        } else {
          await supabase.from("servers").update({
            status: "offline",
            current_players: 0,
          }).eq("id", server.id);

          return { ...server, status: "offline", current_players: 0 };
        }
      })
    );

    return new Response(JSON.stringify({ servers: results }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Server query error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
