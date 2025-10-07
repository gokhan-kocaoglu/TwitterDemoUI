// src/hooks/useWebStorage.js
import { useEffect, useState } from "react";

export default function useWebStorage(
  key,
  defaultValue = "",
  { persistent = false } = {}
) {
  const read = () => {
    try {
      const s = sessionStorage.getItem(key);
      const l = localStorage.getItem(key);
      const raw = persistent ? l : s ?? l; // persistent=true -> local'ı, değilse önce session yoksa local
      return raw !== null ? JSON.parse(raw) : defaultValue;
    } catch {
      return defaultValue;
    }
  };

  const [value, setValue] = useState(read);

  useEffect(() => {
    const onStorage = () => setValue(read());
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, persistent]);

  const set = (next, opts = { persistent }) => {
    const persist = opts.persistent ?? persistent;
    const str = JSON.stringify(next ?? "");
    // çakışmayı önle
    sessionStorage.removeItem(key);
    localStorage.removeItem(key);
    if (persist) localStorage.setItem(key, str);
    else sessionStorage.setItem(key, str);
    setValue(next ?? "");
  };

  const clear = () => {
    sessionStorage.removeItem(key);
    localStorage.removeItem(key);
    setValue("");
  };

  return [value, set, clear];
}
