import http from "../http";
import {
  setAccessToken,
  setRefreshToken,
  clearAuth,
  getAccessToken,
} from "../authStorage";
import { decodeJwtPayload } from "../userIdentity";

function normalizeAuthError(err) {
  const status = err?.response?.status;
  const msg =
    err?.response?.data?.message ||
    err?.response?.data?.error ||
    err?.message ||
    "İşlem başarısız.";
  return { status, message: msg };
}

function getUserFromToken(token) {
  const payload = decodeJwtPayload(token);
  if (!payload) return null;
  return {
    id: payload.userId ?? payload.sub ?? null,
    userName:
      payload.user_name ??
      payload.username ??
      payload.preferred_username ??
      null,
    email: payload.email ?? null,
    roles: payload.roles ?? payload.authorities ?? [],
    raw: payload,
  };
}

export const authService = {
  async register(payload) {
    try {
      const { data } = await http.post("/register", payload);
      return data;
    } catch (err) {
      throw normalizeAuthError(err);
    }
  },

  // <<<<<< remember parametresi eklendi
  async login(payload, { remember = false } = {}) {
    try {
      const { data } = await http.post("/login", payload);
      if (!data?.token) throw new Error("Sunucudan token dönmedi.");

      setAccessToken(data.token, remember);
      if (data.refreshToken) setRefreshToken(data.refreshToken, remember);

      const fromJwt = getUserFromToken(data.token);
      const user = {
        id: fromJwt?.id ?? data.userId ?? null,
        userName: fromJwt?.userName ?? data.userName ?? null,
        email: fromJwt?.email ?? data.email ?? null,
        roles: fromJwt?.roles ?? [],
        raw: fromJwt?.raw ?? null,
      };
      return { token: data.token, user };
    } catch (err) {
      throw normalizeAuthError(err);
    }
  },

  async logout() {
    try {
      await http.post("/logout");
    } catch {
      // intentionally ignored
    } finally {
      clearAuth();
    }
  },

  getSession() {
    const token = getAccessToken();
    if (!token) return null;
    return { token, user: getUserFromToken(token) || null };
  },
};
