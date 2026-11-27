import { cerrarSesionEggCell, iniciarSesionEggCell } from "./eggCellAuth.js";

export async function signIn({ user, password }) {
  return iniciarSesionEggCell({ user, password });
}

export async function signInStaff({ email, password, code }) {
  const user = await signIn({ user: email, password });
  const role = user?.rol?.toUpperCase();
  const expectedCode = {
    ADMINISTRADOR: "00000004",
    PROPIETARIO: "00000005",
  }[role];

  if (!expectedCode) {
    cerrarSesionEggCell();
    throw new Error("Este acceso está disponible solo para administradores y propietarios.");
  }

  if (code !== expectedCode) {
    cerrarSesionEggCell();
    throw new Error("El código no corresponde al nivel de acceso de esta cuenta.");
  }

  const isOwner = role === "PROPIETARIO";
  return {
    ...user,
    role: isOwner ? "owner" : "admin",
    roleLabel: isOwner ? "Propietario" : "Administrador",
    roleDescription: isOwner
      ? "Tienes acceso a las funciones de propietario de Egg-Cell."
      : "Tienes acceso a las funciones administrativas de Egg-Cell.",
    permissions: ["Acceso al panel de Egg-Cell", "Consulta de los módulos disponibles"],
  };
}

export async function registerAdmin({ name, email, password }) {
  const apiBase = (import.meta.env.VITE_API_BASE_URL || "http://localhost:1234").replace(/\/$/, "");
  const token = window.localStorage.getItem("eggcell.jwt");
  let endpoint = "/api/auth/users";
  let authorization = {};

  if (token) {
    authorization = { Authorization: `Bearer ${token}` };
  } else {
    const availabilityResponse = await fetch(`${apiBase}/api/auth/bootstrap/available`, {
      headers: { Accept: "application/json" },
    });
    const availability = await availabilityResponse.json().catch(() => null);
    if (!availabilityResponse.ok || availability?.data !== true) {
      throw new Error("Inicia sesión como administrador o propietario para registrar cuentas.");
    }
    endpoint = "/api/auth/bootstrap";
  }

  const response = await fetch(`${apiBase}${endpoint}`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      ...authorization,
    },
    body: JSON.stringify({
      username: (name || email.split("@")[0]).trim().toLowerCase(),
      email: email.trim().toLowerCase(),
      password,
      ...(endpoint === "/api/auth/users" ? { rolId: 1 } : {}),
    }),
  });
  const result = await response.json().catch(() => null);
  if (!response.ok) throw new Error(result?.message || "No fue posible crear la cuenta.");
  return result.data;
}

export async function requestPasswordReset() {
  throw new Error("La recuperación de contraseña no está habilitada en este prototipo.");
}
