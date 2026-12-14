import { apiRequest } from './api';

export const authService = {
  signup: (payload) =>
    apiRequest('/auth/signup', {
      method: 'POST',
      body: payload,
    }),

  signin: (payload) =>
    apiRequest('/auth/signin', {
      method: 'POST',
      body: payload,
    }),

  adminSignin: (payload) =>
    apiRequest('/auth/admin/signin', {
      method: 'POST',
      body: payload,
    }),

  signout: () =>
    apiRequest('/auth/signout', {
      method: 'POST',
    }),

  getMe: () => apiRequest('/auth/me'),

  forgotPassword: (payload) =>
    apiRequest('/auth/forgot-password', {
      method: 'POST',
      body: payload,
    }),
};
