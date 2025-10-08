import { getAccessToken, getUserId } from "./authStorage";

function base64UrlDecode(input) {
  try {
    const base64 = input
      .replace(/-/g, "+")
      .replace(/_/g, "/")
      .padEnd(input.length + ((4 - (input.length % 4)) % 4), "=");
    const str = atob(base64);
    // UTF-8 decode
    try {
      return decodeURIComponent(escape(str));
    } catch {
      return str;
    }
  } catch {
    return "";
  }
}

export function decodeJwtPayload(token) {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const json = base64UrlDecode(parts[1]);
  try {
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export function getCurrentUserId() {
  const token = getAccessToken();
  const payload = decodeJwtPayload(token);

  const fromJwtId = payload?.userId ?? null; // gerçek numeric id varsa
  const fromStore = getUserId() ?? null; // login response'tan saklanan uid
  const fromSub = payload?.sub ?? null; // username (en son çare)
  // Öncelik: JWT userId -> storage uid -> sub (username)
  return fromJwtId ?? fromStore ?? fromSub;
}

export function getCurrentUser() {
  const token = getAccessToken();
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
    exp: payload.exp ?? null,
    iat: payload.iat ?? null,
    raw: payload,
  };
}

export function isTokenExpired(token) {
  const payload = decodeJwtPayload(token);
  if (!payload?.exp) return false;
  const nowSec = Math.floor(Date.now() / 1000);
  return payload.exp <= nowSec;
}
