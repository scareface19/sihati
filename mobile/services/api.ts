import axios from 'axios';

// Backend Production Render Cloud + Local Dev Fallback
export const API_URL = 'https://sihati-backend-cv2q.onrender.com/api';
export const LOCAL_API_URL = 'http://10.61.73.12:3005/api';

const api = axios.create({
  baseURL: API_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

let authToken: string | null = null;

export const setAuthToken = (token: string | null) => {
  authToken = token;
  if (token) {
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common['Authorization'];
  }
};

export const getAuthToken = () => authToken;

export default api;
