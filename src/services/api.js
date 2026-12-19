/**
 * Axios API client.
 * Centralizes the base URL and JSON headers. Components never call axios directly.
 */
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
});

// Unwrap the standard { success, data } envelope.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.message ||
      'Something went wrong. Please try again.';
    return Promise.reject(new Error(message));
  }
);

export const fetchProducts = async () => {
  const { data } = await api.get('/products');
  return data.data;
};

export const fetchCoupons = async () => {
  const { data } = await api.get('/coupons');
  return data.data;
};

export const validateCouponApi = async (code, items) => {
  const { data } = await api.post('/coupons/validate', { code, items });
  return data.data;
};

export const createOrderApi = async (payload) => {
  const { data } = await api.post('/orders', payload);
  return data.data;
};

export default api;
