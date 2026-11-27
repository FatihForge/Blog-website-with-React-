import { apiRequest } from './client';

export const commentApi = {
  getBlogComments(blogId, params = {}, signal) {
    return apiRequest(`/api/v1/blogs/${blogId}/comments`, { params, signal });
  },

  createComment(blogId, { content, parentComment = null }) {
    return apiRequest(`/api/v1/blogs/${blogId}/comments`, {
      method: 'POST',
      body: {
        content: content.trim(),
        parentComment: parentComment || null,
      },
    });
  },

  updateComment(commentId, content) {
    return apiRequest(`/api/v1/comments/${commentId}`, {
      method: 'PATCH',
      body: { content: content.trim() },
    });
  },

  deleteComment(commentId) {
    return apiRequest(`/api/v1/comments/${commentId}`, {
      method: 'DELETE',
    });
  },
};
