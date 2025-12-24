import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3002/api',
  withCredentials: true // Important for httpOnly cookies
});

// Response interceptor for handling 401 errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Session expired or invalid
      localStorage.removeItem('userData');
      localStorage.removeItem('isAuthenticated');
      window.location.href = '/signin';
    }
    return Promise.reject(error);
  }
);

export default api;
