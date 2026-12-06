import { apiRequest } from './api';

export function login(username, password) {
  return apiRequest('/auth/login/', { method: 'POST', body: { username, password } });
}

export function logout() {
  return apiRequest('/auth/logout/', { method: 'POST', auth: true });
}
