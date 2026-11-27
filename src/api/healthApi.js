import { apiRequest } from './client';

export const healthApi = {
  getHealth(signal) {
    return apiRequest('/api/v1/health', { signal, skipAuth: true });
  },
};
