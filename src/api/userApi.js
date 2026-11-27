import { apiRequest } from './client';

export const userApi = {
  getMe(signal) {
    return apiRequest('/api/v1/users/me', { signal });
  },

  updateMe(data) {
    return apiRequest('/api/v1/users/me', {
      method: 'PATCH',
      body: data,
    });
  },

  deleteMe() {
    return apiRequest('/api/v1/users/me', {
      method: 'DELETE',
    });
  },

  requestWriterRole(reason) {
    return apiRequest('/api/v1/users/me/writer-request', {
      method: 'POST',
      body: { reason: reason.trim() },
    });
  },

  getMyBookmarks(signal) {
    return apiRequest('/api/v1/users/me/bookmarks', { signal });
  },

  getPublicProfile(userId, params = {}, signal) {
    return apiRequest(`/api/v1/users/${userId}/profile`, { params, signal });
  },
};
