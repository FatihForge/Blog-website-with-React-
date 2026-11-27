import { apiRequest } from './client';

export const categoryApi = {
  getCategories(signal) {
    return apiRequest('/api/v1/categories', { signal });
  },

  createCategory(data) {
    return apiRequest('/api/v1/categories', {
      method: 'POST',
      body: {
        name: data.name.trim(),
        ...(data.description !== undefined ? { description: data.description.trim() } : {}),
      },
    });
  },

  updateCategory(id, data) {
    return apiRequest(`/api/v1/categories/${id}`, {
      method: 'PATCH',
      body: data,
    });
  },

  deleteCategory(id) {
    return apiRequest(`/api/v1/categories/${id}`, {
      method: 'DELETE',
    });
  },
};
