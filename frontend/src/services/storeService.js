import { apiRequest } from './api';

export const getProducts = () => apiRequest('/products/');
export const getProduct = (id) => apiRequest(`/products/${id}/`);
export const getMyOrders = () => apiRequest('/orders/', { auth: true });
export const createOrder = (items) =>
  apiRequest('/orders/', { method: 'POST', body: { items }, auth: true });
