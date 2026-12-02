const demoLotes = [
  { id: "LOT-001", raza: "Raza 1", cantidadActual: 485, estado: "ACTIVO", galpon: "Galpón 1", fechaNacimiento: "2025-10-10", edadMeses: 13 },
  { id: "LOT-002", raza: "Raza 2", cantidadActual: 320, estado: "ACTIVO", galpon: "Galpón 2", fechaNacimiento: "2025-07-04", edadMeses: 16 },
  { id: "LOT-003", raza: "Raza 3", cantidadActual: 0, estado: "INACTIVO", galpon: "Galpón 1", fechaNacimiento: "2024-12-18", edadMeses: 23 },
  { id: "LOT-004", raza: "Raza 4", cantidadActual: 250, estado: "INACTIVO", galpon: "Galpón 3", fechaNacimiento: "2025-01-22", edadMeses: 22 },
];

const apiBaseValue = import.meta.env.VITE_API_BASE_URL;
const apiBase = (apiBaseValue ? apiBaseValue : "http://localhost:1234").replace(/\/$/, "");
const demoMode = import.meta.env.VITE_LOTES_DEMO !== "false";

function filterDemoLotes({ id = "", estado = "TODOS", galpon = "" } = {}) {
  const idFilter = id.trim().toLocaleLowerCase("es-CO");
  const galponFilter = galpon.trim().toLocaleLowerCase("es-CO");
  return demoLotes.filter((lote) => {
    const matchesId = lote.id.toLocaleLowerCase("es-CO").includes(idFilter);
    if (matchesId === false) return false;
    if (estado !== "TODOS") {
      if (lote.estado !== estado) return false;
    }
    if (galponFilter.length > 0) {
      if (lote.galpon.toLocaleLowerCase("es-CO") !== galponFilter) return false;
    }
    return true;
  });
}

async function readResponse(response) {
  const result = await response.json().catch(() => null);
  if (response.ok) return result;
  if (response.status === 401) {
    window.localStorage.removeItem("eggcell.jwt");
    window.sessionStorage.removeItem("eggcell.jwt");
    window.location.assign("/login");
  }
  const message = result ? result.message : "";
  throw new Error(message ? message : "No fue posible consultar los lotes. Intenta nuevamente.");
}

function apiHeaders() {
  let token = window.localStorage.getItem("eggcell.jwt");
  if (token === null) {
    token = window.sessionStorage.getItem("eggcell.jwt");
  }
  return {
    Accept: "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export async function listarLotes({ id = "", estado = "TODOS", galpon = "", signal } = {}) {
  if (demoMode) return filterDemoLotes({ id, estado, galpon });

  const params = new URLSearchParams({ estado });
  if (id.trim()) params.set("id", id.trim());
  if (galpon.trim()) params.set("galpon", galpon.trim());
  const response = await fetch(`${apiBase}/api/lotes?${params.toString()}`, {
    method: "GET",
    headers: apiHeaders(),
    signal,
  });
  return readResponse(response);
}

export async function consultarDetalleLote(id, { signal } = {}) {
  if (demoMode) {
    const lote = demoLotes.find((item) => item.id === id);
    if (lote === undefined) throw new Error("El lote seleccionado no existe.");
    return lote;
  }

  const response = await fetch(`${apiBase}/api/lotes/${encodeURIComponent(id)}`, {
    method: "GET",
    headers: apiHeaders(),
    signal,
  });
  const result = await readResponse(response);
  if (result.data === null) {
    const message = result.message ? result.message : "El lote seleccionado no existe.";
    throw new Error(message);
  }
  if (result.data === undefined) {
    const message = result.message ? result.message : "El lote seleccionado no existe.";
    throw new Error(message);
  }
  return result.data;
}
