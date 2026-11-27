import { apiRequest } from './client';

export const adminApi = {
  getDashboardStats(signal) {
    return apiRequest('/api/v1/admin/stats', { signal });
  },

  getAllUsers(params = {}, signal) {
    return apiRequest('/api/v1/admin/users', { params, signal });
  },

  getUserById(id, signal) {
    return apiRequest(`/api/v1/admin/users/${id}`, { signal });
  },

  updateUserRole(id, role) {
    return apiRequest(`/api/v1/admin/users/${id}/role`, {
      method: 'PATCH',
      body: { role },
    });
  },

  updateUserStatus(id, isActive) {
    return apiRequest(`/api/v1/admin/users/${id}/status`, {
      method: 'PATCH',
      body: { isActive },
    });
  },

  deleteUser(id) {
    return apiRequest(`/api/v1/admin/users/${id}`, {
      method: 'DELETE',
    });
  },

  getWriterRequests(params = {}, signal) {
    return apiRequest('/api/v1/admin/writer-requests', { params, signal });
  },

  reviewWriterRequest(userId, decision) {
    return apiRequest(`/api/v1/admin/writer-requests/${userId}`, {
      method: 'PATCH',
      body: { decision },
    });
  },

  getAllBlogsAdmin(params = {}, signal) {
    return apiRequest('/api/v1/admin/blogs', { params, signal });
  },

  toggleFeatureBlog(id, isFeatured) {
    return apiRequest(`/api/v1/admin/blogs/${id}/feature`, {
      method: 'PATCH',
      body: { isFeatured },
    });
  },
};
