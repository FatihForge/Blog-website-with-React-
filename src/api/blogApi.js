import { apiRequest } from './client';

export const blogApi = {
  getBlogs(params = {}, signal) {
    return apiRequest('/api/v1/blogs', { params, signal });
  },

  getMyBlogs(params = {}, signal) {
    return apiRequest('/api/v1/blogs/my-blogs', { params, signal });
  },

  getBlogByIdOrSlug(idOrSlug, signal) {
    return apiRequest(`/api/v1/blogs/${encodeURIComponent(idOrSlug)}`, { signal });
  },

  createBlog(data) {
    const body = {
      title: data.title.trim(),
      content: data.content.trim(),
      status: data.status || 'draft',
      ...(data.summary?.trim() ? { summary: data.summary.trim() } : {}),
      coverImage: data.coverImage?.trim() || '',
      category: data.category || null,
      tags: Array.isArray(data.tags) ? data.tags : [],
    };
    return apiRequest('/api/v1/blogs', {
      method: 'POST',
      body,
    });
  },

  updateBlog(id, data) {
    return apiRequest(`/api/v1/blogs/${id}`, {
      method: 'PATCH',
      body: data,
    });
  },

  updateBlogStatus(id, status) {
    return apiRequest(`/api/v1/blogs/${id}/status`, {
      method: 'PATCH',
      body: { status },
    });
  },

  deleteBlog(id) {
    return apiRequest(`/api/v1/blogs/${id}`, {
      method: 'DELETE',
    });
  },

  toggleLike(id) {
    return apiRequest(`/api/v1/blogs/${id}/like`, {
      method: 'POST',
    });
  },

  toggleBookmark(id) {
    return apiRequest(`/api/v1/blogs/${id}/bookmark`, {
      method: 'POST',
    });
  },
};
