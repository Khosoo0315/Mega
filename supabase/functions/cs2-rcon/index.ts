import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

// Source RCON protocol implementation
const SERVERDATA_AUTH = 3;
const SERVERDATA_EXECCOMMAND = 2;

function buildRconPacket(id: number, type: number, body: string): Uint8Array {
  const bodyBytes = new TextEncoder().encode(body);
  const size = 4 + 4 + bodyBytes.length + 1 + 1; // id + type + body + null + null
  const buffer = new ArrayBuffer(4 + size);
  const view = new DataView(buffer);

  view.setInt32(0, size, true); // packet size
  view.setInt32(4, id, true); // request id
  view.setInt32(8, type, true); // type
  new Uint8Array(buffer, 12).set(bodyBytes);
  // Two null bytes at end (already zeroed)

  return new Uint8Array(buffer);
}

function parseRconResponse(data: Uint8Array): { id: number; type: number; body: string } {
  const view = new DataView(data.buffer);
  const size = view.getInt32(0, true);
  const id = view.getInt32(4, true);
  const type = view.getInt32(8, true);
  const body = new TextDecoder().decode(data.slice(12, 12 + size - 10));

  return { id, type, body };
}

async function rconCommand(ip: string, port: number, password: string, command: string): Promise<string> {
  const conn = await Deno.connect({ hostname: ip, port, transport: "tcp" });

  try {
    // Authenticate
    const authPacket = buildRconPacket(1, SERVERDATA_AUTH, password);
    await conn.write(authPacket);

    // Read auth response
    const authBuf = new Uint8Array(4096);
    const authN = await conn.read(authBuf);
    if (!authN) throw new Error("No auth response");

    // May get empty packet first, then auth response
    let authResp;
    if (authN > 12) {
      // Check if first packet is the empty one
      const firstSize = new DataView(authBuf.buffer).getInt32(0, true);
      if (firstSize + 4 < authN) {
        authResp = parseRconResponse(authBuf.slice(firstSize + 4, authN));
      } else {
        authResp = parseRconResponse(authBuf.slice(0, authN));
      }
    }

    if (authResp && authResp.id === -1) {
      throw new Error("RCON authentication failed");
    }

    // Send command
    const cmdPacket = buildRconPacket(2, SERVERDATA_EXECCOMMAND, command);
    await conn.write(cmdPacket);

    // Read response
    const respBuf = new Uint8Array(4096);
    const respN = await conn.read(respBuf);
    if (!respN) return "";

    const response = parseRconResponse(respBuf.slice(0, respN));
    return response.body;
  } finally {
    conn.close();
  }
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    // Verify admin role
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } }
    );

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Check admin role using service role
    const adminClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );
    const { data: roles } = await adminClient.from("user_roles").select("role").eq("user_id", user.id).eq("role", "admin");
    if (!roles || roles.length === 0) {
      return new Response(JSON.stringify({ error: "Admin access required" }), {
        status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { serverId, command } = await req.json();
    if (!serverId || !command) {
      return new Response(JSON.stringify({ error: "Missing serverId or command" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Get server details
    const { data: server } = await adminClient.from("servers").select("ip, port, rcon_password").eq("id", serverId).single();
    if (!server || !server.rcon_password) {
      return new Response(JSON.stringify({ error: "Server not found or no RCON password" }), {
        status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const response = await rconCommand(server.ip, server.port, server.rcon_password, command);

    return new Response(JSON.stringify({ success: true, response }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("RCON error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
