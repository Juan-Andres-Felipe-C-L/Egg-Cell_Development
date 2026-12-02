const apiBaseValue = import.meta.env.VITE_API_BASE_URL;
const apiBase = (apiBaseValue ? apiBaseValue : "http://localhost:1234").replace(/\/$/, "");
const tokenKey = "eggcell.jwt";

export function obtenerTokenEggCell() {
  let token = window.localStorage.getItem(tokenKey);
  if (token === null) {
    token = window.sessionStorage.getItem(tokenKey);
  }
  if (token !== null) {
    window.localStorage.setItem(tokenKey, token);
  }
  return token;
}

export async function iniciarSesionEggCell({ user, password }) {
  const response = await fetch(`${apiBase}/api/auth/login`, {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify({ user, password }),
  });
  const result = await response.json().catch(() => null);
  if (response.ok === false) {
    const message = result ? result.message : "";
    throw new Error(message ? message : "No fue posible iniciar sesión. Intenta nuevamente.");
  }
  const jwt = result ? result.data?.jwt : null;
  if (jwt === null) {
    const message = result ? result.message : "";
    throw new Error(message ? message : "No fue posible iniciar sesión. Intenta nuevamente.");
  }
  if (jwt === undefined) {
    const message = result ? result.message : "";
    throw new Error(message ? message : "No fue posible iniciar sesión. Intenta nuevamente.");
  }
  window.localStorage.setItem(tokenKey, result.data.jwt);
  window.sessionStorage.removeItem(tokenKey);
  return result.data.user;
}

export async function validarSesionEggCell() {
  const token = obtenerTokenEggCell();
  if (token === null) throw new Error("Inicia sesión para continuar.");
  if (token.length === 0) throw new Error("Inicia sesión para continuar.");

  const response = await fetch(`${apiBase}/api/auth/session`, {
    headers: { Accept: "application/json", Authorization: `Bearer ${token}` },
  });
  const result = await response.json().catch(() => null);
  if (response.ok === false) {
    cerrarSesionEggCell();
    const message = result ? result.message : "";
    throw new Error(message ? message : "Tu sesión venció. Inicia sesión nuevamente.");
  }
  const data = result ? result.data : null;
  if (data === null) {
    cerrarSesionEggCell();
    const message = result ? result.message : "";
    throw new Error(message ? message : "Tu sesión venció. Inicia sesión nuevamente.");
  }
  if (data === undefined) {
    cerrarSesionEggCell();
    const message = result ? result.message : "";
    throw new Error(message ? message : "Tu sesión venció. Inicia sesión nuevamente.");
  }
  return data;
}

export function cerrarSesionEggCell() {
  window.localStorage.removeItem(tokenKey);
  window.sessionStorage.removeItem(tokenKey);
}
