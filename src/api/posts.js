// Centralized API configuration
const BASE_URL = 'https://jsonplaceholder.typicode.com';

export const API = {
  posts: `${BASE_URL}/posts`,
  post: (id) => `${BASE_URL}/posts/${id}`,
  comments: (id) => `${BASE_URL}/posts/${id}/comments`,
};
