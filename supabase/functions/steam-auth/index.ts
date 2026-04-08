import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const STEAM_OPENID_URL = 'https://steamcommunity.com/openid/login';
const STEAM_API_KEY = Deno.env.get('STEAM_API_KEY')!;
const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const DEFAULT_FRONTEND_URL = Deno.env.get('FRONTEND_URL') || 'https://mega-gaming-arena.lovable.app';

const corsHeaders = {
  'Access-Control-Allow-Origin': DEFAULT_FRONTEND_URL,
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Credentials': 'true',
};

const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  const url = new URL(req.url);
  const action = url.searchParams.get('action');

  try {
    if (action === 'start') {
      return handleStart(url);
    }

    if (action === 'return') {
      return await handleReturn(url);
    }

    return new Response(JSON.stringify({ error: 'Invalid action' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    console.error('Steam auth error:', err);
    return new Response(JSON.stringify({ error: 'Internal error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});

function resolveFrontendUrl(candidate: string | null) {
  if (!candidate) return DEFAULT_FRONTEND_URL;

  try {
    const url = new URL(candidate);
    const isAllowedHost =
      url.hostname === 'mega-gaming-arena.lovable.app' ||
      url.hostname.endsWith('.lovable.app') ||
      url.hostname.endsWith('.lovableproject.com') ||
      url.hostname === 'localhost' ||
      url.hostname === '127.0.0.1';

    if (isAllowedHost) {
      return url.origin;
    }
  } catch {
    return DEFAULT_FRONTEND_URL;
  }

  return DEFAULT_FRONTEND_URL;
}

function extractSteamId(claimedId: string) {
  const match = claimedId.match(/\/(?:openid\/)?id\/(\d+)$/) || claimedId.match(/\/profiles\/(\d+)$/);
  return match?.[1] || null;
}

async function persistProfile(userId: string, username: string, avatarUrl: string, steamId64: string) {
  const payload = {
    username,
    avatar_url: avatarUrl || null,
    steam_id: steamId64,
  };

  // First, clear this steam_id from any OTHER profile to avoid unique constraint violations
  const { error: clearError } = await supabaseAdmin
    .from('profiles')
    .update({ steam_id: null } as any)
    .eq('steam_id', steamId64)
    .neq('user_id', userId);

  if (clearError) {
    console.warn('Steam ID clear from other profiles:', clearError.message);
  }

  const { data: existingProfile, error: fetchError } = await supabaseAdmin
    .from('profiles')
    .select('user_id')
    .eq('user_id', userId)
    .maybeSingle();

  if (fetchError && fetchError.code !== 'PGRST116') {
    console.error('Profile fetch error:', fetchError);
  }

  if (existingProfile) {
    const { error } = await supabaseAdmin
      .from('profiles')
      .update(payload)
      .eq('user_id', userId);

    if (error) {
      console.error('Profile update error:', error);
    }

    return;
  }

  const { error } = await supabaseAdmin
    .from('profiles')
    .insert({ user_id: userId, ...payload });

  if (error) {
    console.error('Profile insert error:', error);
  }
}

function handleStart(url: URL) {
  const frontendUrl = resolveFrontendUrl(url.searchParams.get('redirect_to'));
  const returnTo = `${url.origin}/functions/v1/steam-auth?action=return&redirect_to=${encodeURIComponent(frontendUrl)}`;
  const realm = url.origin;

  const params = new URLSearchParams({
    'openid.ns': 'http://specs.openid.net/auth/2.0',
    'openid.mode': 'checkid_setup',
    'openid.return_to': returnTo,
    'openid.realm': realm,
    'openid.identity': 'http://specs.openid.net/auth/2.0/identifier_select',
    'openid.claimed_id': 'http://specs.openid.net/auth/2.0/identifier_select',
  });

  return new Response(null, {
    status: 302,
    headers: {
      Location: `${STEAM_OPENID_URL}?${params.toString()}`,
    },
  });
}

async function handleReturn(url: URL) {
  const frontendUrl = resolveFrontendUrl(url.searchParams.get('redirect_to'));
  const claimedId = url.searchParams.get('openid.claimed_id');

  if (!claimedId) {
    return redirectWithError('Steam authentication failed', frontendUrl);
  }

  const steamId64 = extractSteamId(claimedId);
  if (!steamId64) {
    return redirectWithError('Invalid Steam response', frontendUrl);
  }

  const verifyParams = new URLSearchParams();
  for (const [key, value] of url.searchParams.entries()) {
    verifyParams.set(key, value);
  }
  verifyParams.set('openid.mode', 'check_authentication');

  const verifyResp = await fetch(STEAM_OPENID_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: verifyParams.toString(),
  });
  const verifyText = await verifyResp.text();

  if (!verifyText.includes('is_valid:true')) {
    return redirectWithError('Steam verification failed', frontendUrl);
  }

  const profileUrl = `https://api.steampowered.com/ISteamUser/GetPlayerSummaries/v2/?key=${STEAM_API_KEY}&steamids=${steamId64}`;
  const profileResp = await fetch(profileUrl);
  const profileData = await profileResp.json();
  const player = profileData?.response?.players?.[0];

  const username = player?.personaname || `Steam_${steamId64}`;
  const avatarUrl = player?.avatarfull || player?.avatar || '';
  const email = `steam_${steamId64}@steam.local`;

  const { data: existingUsers } = await supabaseAdmin.auth.admin.listUsers();
  const existingUser = existingUsers?.users?.find((user) => user.email === email);

  let userId: string;

  if (existingUser) {
    userId = existingUser.id;

    const { error: metadataError } = await supabaseAdmin.auth.admin.updateUserById(userId, {
      user_metadata: {
        ...(existingUser.user_metadata || {}),
        username,
        avatar_url: avatarUrl,
        steam_id: steamId64,
      },
    });

    if (metadataError) {
      console.error('Auth metadata update error:', metadataError);
    }
  } else {
    const { data: newUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
      email,
      email_confirm: true,
      user_metadata: { username, avatar_url: avatarUrl, steam_id: steamId64 },
    });

    if (createError || !newUser?.user) {
      console.error('Create user error:', createError);
      return redirectWithError('Failed to create account', frontendUrl);
    }

    userId = newUser.user.id;
  }

  await persistProfile(userId, username, avatarUrl, steamId64);

  const { data: linkData, error: linkError } = await supabaseAdmin.auth.admin.generateLink({
    type: 'magiclink',
    email,
    options: { redirectTo: frontendUrl },
  });

  if (linkError || !linkData) {
    console.error('Generate link error:', linkError);
    return redirectWithError('Failed to generate login', frontendUrl);
  }

  const actionLink = new URL(linkData.properties.action_link);
  const tokenHash = actionLink.searchParams.get('token_hash') || actionLink.searchParams.get('token');
  const type = actionLink.searchParams.get('type') || 'magiclink';
  const redirectUrl = `${frontendUrl}?steam_token_hash=${tokenHash}&steam_type=${type}`;

  return new Response(null, {
    status: 302,
    headers: { Location: redirectUrl },
  });
}

function redirectWithError(message: string, frontendUrl: string) {
  return new Response(null, {
    status: 302,
    headers: {
      Location: `${frontendUrl}?steam_error=${encodeURIComponent(message)}`,
    },
  });
}
