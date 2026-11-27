import { apiRequest, setAccessToken } from './client';

export const authApi = {
  async register(data) {
    const payload = {
      name: data.name.trim(),
      email: data.email.trim(),
      password: data.password,
      ...(data.bio?.trim() ? { bio: data.bio.trim() } : {}),
    };
    const res = await apiRequest('/api/v1/auth/register', {
      method: 'POST',
      body: payload,
      skipAuth: true,
    });
    if (res?.data?.accessToken) {
      setAccessToken(res.data.accessToken);
    }
    return res;
  },

  async login(credentials) {
    const res = await apiRequest('/api/v1/auth/login', {
      method: 'POST',
      body: {
        email: credentials.email.trim(),
        password: credentials.password,
      },
      skipAuth: true,
    });
    if (res?.data?.accessToken) {
      setAccessToken(res.data.accessToken);
    }
    return res;
  },

  async logout() {
    try {
      return await apiRequest('/api/v1/auth/logout', {
        method: 'POST',
        body: {},
      });
    } finally {
      setAccessToken(null);
    }
  },

  async logoutAll() {
    try {
      return await apiRequest('/api/v1/auth/logout-all', {
        method: 'POST',
      });
    } finally {
      setAccessToken(null);
    }
  },

  async changePassword({ currentPassword, newPassword }) {
    const res = await apiRequest('/api/v1/auth/change-password', {
      method: 'PATCH',
      body: { currentPassword, newPassword },
    });
    if (res?.data?.accessToken) {
      setAccessToken(res.data.accessToken);
    }
    return res;
  },
};
