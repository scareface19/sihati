import axios, { AxiosRequestConfig } from 'axios';

// Backend Production Render Cloud + Local Dev Fallback
export const API_URL = 'https://sihati-backend-cv2q.onrender.com';
export const LOCAL_API_URL = 'http://10.61.73.12:3005';

const api = axios.create({
  baseURL: API_URL,
  timeout: 12000,
  headers: {
    'Content-Type': 'application/json',
  },
});

let authToken: string | null = null;
let currentUser: any = null;
let currentProfile: any = null;

export const setAuthToken = (token: string | null) => {
  authToken = token;
  if (token) {
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common['Authorization'];
    currentUser = null;
    currentProfile = null;
  }
};

export const getAuthToken = () => authToken;

export const setCurrentSession = (user: any, profile?: any) => {
  currentUser = user;
  if (profile !== undefined) currentProfile = profile;
};

export const getCurrentSession = () => ({
  token: authToken,
  user: currentUser,
  profile: currentProfile,
});

/**
 * Executes an API request against Render Cloud with automatic fallback to Local Dev server.
 */
export async function apiRequest<T = any>(config: AxiosRequestConfig): Promise<T> {
  const headers = {
    ...(config.headers || {}),
    ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
  };

  try {
    const res = await api.request<T>({ ...config, headers });
    return res.data;
  } catch (cloudErr: any) {
    // Only fallback on network/timeout/5xx errors, not on 400/401/403/409 validation errors
    const status = cloudErr?.response?.status;
    if (status && status >= 400 && status < 500) {
      throw cloudErr;
    }
    const localRes = await axios.request<T>({
      ...config,
      baseURL: LOCAL_API_URL,
      headers,
      timeout: 6000,
    });
    return localRes.data;
  }
}

export async function uploadDocumentFile(path: string, formData: FormData): Promise<any> {
  const tryUpload = (base: string) =>
    new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', `${base}${path}`);
      xhr.timeout = 25000;
      if (authToken) {
        xhr.setRequestHeader('Authorization', `Bearer ${authToken}`);
      }
      xhr.onload = () => {
        const text = xhr.responseText || '';
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            resolve(text ? JSON.parse(text) : {});
          } catch {
            resolve({ ok: true });
          }
        } else {
          reject(new Error(text || `Upload failed (${xhr.status})`));
        }
      };
      xhr.onerror = () => reject(new Error('Network error during file upload'));
      xhr.ontimeout = () => reject(new Error('Upload timeout'));
      xhr.send(formData);
    });

  try {
    return await tryUpload(API_URL);
  } catch (err: any) {
    const msg = String(err?.message || '');
    if (msg.includes('400') || msg.includes('401') || msg.includes('413')) {
      throw err;
    }
    return tryUpload(LOCAL_API_URL);
  }
}

export default api;
