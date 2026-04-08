import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const SKINS_API_URL = Deno.env.get('SKINS_API_URL');
    const SKINS_API_KEY = Deno.env.get('SKINS_API_KEY');

    if (!SKINS_API_URL || !SKINS_API_KEY) {
      return new Response(JSON.stringify({ error: 'Skins API not configured' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const url = new URL(req.url);
    // Extract the path after /skins-proxy - e.g. /skins-proxy/api/player/123 -> /api/player/123
    const pathMatch = url.pathname.match(/\/skins-proxy(\/.*)/);
    const apiPath = pathMatch?.[1] || '/';

    const targetUrl = `${SKINS_API_URL.replace(/\/$/, '')}${apiPath}${url.search}`;

    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      'x-api-key': SKINS_API_KEY,
    };

    const fetchOptions: RequestInit = {
      method: req.method,
      headers,
    };

    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
      try {
        fetchOptions.body = await req.text();
      } catch {
        // no body
      }
    }

    const response = await fetch(targetUrl, fetchOptions);
    const body = await response.text();

    return new Response(body, {
      status: response.status,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Skins proxy error:', error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : 'Proxy error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});