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

  if (expectedCode === undefined) {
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
  const apiBaseValue = import.meta.env.VITE_API_BASE_URL;
  const apiBase = (apiBaseValue ? apiBaseValue : "http://localhost:1234").replace(/\/$/, "");
  const token = window.localStorage.getItem("eggcell.jwt");
  if (token === null) throw new Error("Inicia sesión como administrador o propietario para registrar cuentas.");
  if (token.length === 0) throw new Error("Inicia sesión como administrador o propietario para registrar cuentas.");

  const username = name ? name : email.split("@")[0];
  const response = await fetch(`${apiBase}/api/auth/users`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      username: username.trim().toLowerCase(),
      email: email.trim().toLowerCase(),
      password,
      rolId: 1,
    }),
  });
  const result = await response.json().catch(() => null);
  if (response.ok === false) {
    const message = result ? result.message : "";
    throw new Error(message ? message : "No fue posible crear la cuenta.");
  }
  return result.data;
}

export async function requestPasswordReset() {
  throw new Error("La recuperación de contraseña no está habilitada en este prototipo.");
}
