import { useEffect, useState } from "react";

// Store settings from the server (payment options, delivery days), loaded once.
const API = (import.meta.env.VITE_API_URL || "/api").replace(/\/+$/, "");

let request = null;

export function loadStoreConfig() {
  if (!request) {
    request = fetch(`${API}/store/config`)
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error("config"))))
      .catch(() => {
        request = null; // try again next time
        return null;
      });
  }
  return request;
}

// React helper: the store settings (null until loaded).

export function useStoreConfig() {
  const [config, setConfig] = useState(null);
  useEffect(() => {
    let active = true;
    loadStoreConfig().then((value) => active && setConfig(value));
    return () => {
      active = false;
    };
  }, []);
  return config;
}
