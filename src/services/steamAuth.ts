// Steam OpenID Authentication Service
// Integration point for Steam login

const STEAM_OPENID_URL = 'https://steamcommunity.com/openid/login';

export const steamAuthService = {
  getLoginUrl: (returnUrl: string): string => {
    const params = new URLSearchParams({
      'openid.ns': 'http://specs.openid.net/auth/2.0',
      'openid.mode': 'checkid_setup',
      'openid.return_to': returnUrl,
      'openid.realm': window.location.origin,
      'openid.identity': 'http://specs.openid.net/auth/2.0/identifier_select',
      'openid.claimed_id': 'http://specs.openid.net/auth/2.0/identifier_select',
    });
    return `${STEAM_OPENID_URL}?${params.toString()}`;
  },

  // Mock: validates Steam OpenID response
  validateCallback: async (_params: URLSearchParams) => {
    return { steamId: 'STEAM_0:1:12345', success: true };
  },

  // Mock: fetches Steam profile
  getProfile: async (steamId: string) => {
    return {
      steamId,
      username: 'ProGamer',
      avatar: 'https://avatars.steamstatic.com/default_avatar.jpg',
      profileUrl: `https://steamcommunity.com/profiles/${steamId}`,
    };
  },
};
