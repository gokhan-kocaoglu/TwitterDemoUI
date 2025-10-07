import useWebStorage from "../hooks/useWebStorage";

export const ACCESS_KEY = "token";
export const REFRESH_KEY = "refreshToken";

/* -----------------------------
 * Hook API (React bileşenlerinde)
 * ----------------------------- */
// setToken(value, { persistent }) -> persistent=true => localStorage, false => sessionStorage
export function useAccessToken(defaultValue = "") {
  const [token, setToken, clear] = useWebStorage(ACCESS_KEY, defaultValue);
  return { token, setToken, clear };
}

export function useRefreshToken(defaultValue = "") {
  const [refreshToken, setRefreshTokenHook, clear] = useWebStorage(
    REFRESH_KEY,
    defaultValue
  );
  return { refreshToken, setRefreshToken: setRefreshTokenHook, clear };
}

/* -------------------------------------------
 * Düz fonksiyon API (React dışı yerlerde)
 * ------------------------------------------- */
const read = (key) => {
  try {
    const s = sessionStorage.getItem(key);
    if (s !== null) return JSON.parse(s);
    const l = localStorage.getItem(key);
    return l !== null ? JSON.parse(l) : "";
  } catch {
    return "";
  }
};

const logStorageError = (phase, err) => {
  if (import.meta.env.DEV) {
    console.debug(`[storage:${phase}]`, err?.name || err, err?.message || "");
  }
};

const write = (key, value, remember = false) => {
  const str = JSON.stringify(value ?? "");
  try {
    // çakışmayı önlemek için önce her iki depodan da sil
    sessionStorage.removeItem(key);
    localStorage.removeItem(key);
    if (remember) localStorage.setItem(key, str);
    else sessionStorage.setItem(key, str);
  } catch (err) {
    logStorageError("write", err);
  }
};

const remove = (key) => {
  try {
    sessionStorage.removeItem(key);
    localStorage.removeItem(key);
  } catch (err) {
    logStorageError("remove", err);
  }
};

export const getAccessToken = () => read(ACCESS_KEY);
export const setAccessToken = (t, remember = false) =>
  write(ACCESS_KEY, t, remember);

export const getRefreshToken = () => read(REFRESH_KEY);
export const setRefreshToken = (t, remember = false) =>
  write(REFRESH_KEY, t, remember);

export const clearAuth = () => {
  remove(ACCESS_KEY);
  remove(REFRESH_KEY);
};
