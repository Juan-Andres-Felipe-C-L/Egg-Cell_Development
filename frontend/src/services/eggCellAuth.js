const apiBase = (import.meta.env.VITE_API_BASE_URL || "http://localhost:1234").replace(/\/$/, "");
const tokenKey = "eggcell.jwt";

export function obtenerTokenEggCell() {
  const token = window.localStorage.getItem(tokenKey) || window.sessionStorage.getItem(tokenKey);
  if (token) window.localStorage.setItem(tokenKey, token);
  return token;
}

export async function iniciarSesionEggCell({ user, password }) {
  const response = await fetch(`${apiBase}/api/auth/login`, {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify({ user, password }),
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || !result?.data?.jwt) {
    throw new Error(result?.message || "No fue posible iniciar sesión. Intenta nuevamente.");
  }
  window.localStorage.setItem(tokenKey, result.data.jwt);
  window.sessionStorage.removeItem(tokenKey);
  return result.data.user;
}

export async function validarSesionEggCell() {
  const token = obtenerTokenEggCell();
  if (!token) throw new Error("Inicia sesión para continuar.");

  const response = await fetch(`${apiBase}/api/auth/session`, {
    headers: { Accept: "application/json", Authorization: `Bearer ${token}` },
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || !result?.data) {
    cerrarSesionEggCell();
    throw new Error(result?.message || "Tu sesión venció. Inicia sesión nuevamente.");
  }
  return result.data;
}

export function cerrarSesionEggCell() {
  window.localStorage.removeItem(tokenKey);
  window.sessionStorage.removeItem(tokenKey);
}
