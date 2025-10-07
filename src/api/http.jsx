import axios from "axios";
import {
  getAccessToken,
  getRefreshToken,
  setAccessToken,
  clearAuth,
} from "./authStorage";

const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

// Authorization ekle
http.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ---- 401 refresh AKIŞI (backend'in varsa kullan; yoksa yoruma al) ----
let refreshing = false;
let queue = [];

const flush = (err, token) => {
  queue.forEach(({ resolve, reject }) => (err ? reject(err) : resolve(token)));
  queue = [];
};

http.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error?.config;
    const status = error?.response?.status;

    // refresh endpoint'in yoksa buradan RETURN
    if (status !== 401 || original?._retry) return Promise.reject(error);

    const refreshToken = getRefreshToken();
    if (!refreshToken) return Promise.reject(error);

    original._retry = true;

    if (refreshing) {
      return new Promise((resolve, reject) => {
        queue.push({
          resolve: (token) => {
            original.headers.Authorization = `Bearer ${token}`;
            resolve(http(original));
          },
          reject,
        });
      });
    }

    refreshing = true;
    try {
      const { data } = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/auth/refresh`,
        { refreshToken }
      );
      const newToken = data?.token;
      if (!newToken) throw new Error("Refresh yanıtı geçersiz.");
      setAccessToken(newToken);
      http.defaults.headers.Authorization = `Bearer ${newToken}`;
      original.headers.Authorization = `Bearer ${newToken}`;
      flush(null, newToken);
      return http(original);
    } catch (err) {
      clearAuth();
      flush(err, null);
      return Promise.reject(err);
    } finally {
      refreshing = false;
    }
  }
);

export default http;
