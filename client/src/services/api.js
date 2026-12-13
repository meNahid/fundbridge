import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || '/api/v1';

export const api = axios.create({
  baseURL,
  timeout: 20000,
  headers: { 'Content-Type': 'application/json' },
});

export const TOKEN_KEY = 'fundbridge.token';

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

/** Normalise every API error into { message, errors, status }. */
export function toError(error) {
  const response = error?.response;
  if (response?.data?.message) {
    return {
      message: response.data.message,
      errors: Array.isArray(response.data.errors) ? response.data.errors : [],
      status: response.status,
    };
  }
  if (error?.code === 'ECONNABORTED') {
    return { message: 'The request timed out. Please try again.', errors: [], status: 0 };
  }
  if (!response) {
    return { message: 'Cannot reach the FundBridge API. Check that the server is running.', errors: [], status: 0 };
  }
  return { message: 'Something went wrong. Please try again.', errors: [], status: response.status };
}

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401 && localStorage.getItem(TOKEN_KEY)) {
      localStorage.removeItem(TOKEN_KEY);
      window.dispatchEvent(new Event('fundbridge:unauthorized'));
    }
    return Promise.reject(toError(error));
  },
);

export const unwrap = (response) => response.data;
export const unwrapData = (response) => response.data?.data;
