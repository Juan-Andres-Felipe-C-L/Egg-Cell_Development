const demoLotes = [
  { id: "LOT-001", raza: "Raza 1", cantidadActual: 485, estado: "ACTIVO", galpon: "Galpón 1", fechaNacimiento: "2025-10-10", edadMeses: 13 },
  { id: "LOT-002", raza: "Raza 2", cantidadActual: 320, estado: "ACTIVO", galpon: "Galpón 2", fechaNacimiento: "2025-07-04", edadMeses: 16 },
  { id: "LOT-003", raza: "Raza 3", cantidadActual: 0, estado: "INACTIVO", galpon: "Galpón 1", fechaNacimiento: "2024-12-18", edadMeses: 23 },
  { id: "LOT-004", raza: "Raza 4", cantidadActual: 250, estado: "INACTIVO", galpon: "Galpón 3", fechaNacimiento: "2025-01-22", edadMeses: 22 },
];

const apiBase = (import.meta.env.VITE_API_BASE_URL || "http://localhost:1234").replace(/\/$/, "");
const demoMode = import.meta.env.VITE_LOTES_DEMO === "true";

function filterDemoLotes({ id = "", estado = "TODOS", galpon = "" } = {}) {
  const idFilter = id.trim().toLocaleLowerCase("es-CO");
  const galponFilter = galpon.trim().toLocaleLowerCase("es-CO");
  return demoLotes.filter((lote) => {
    const matchesId = lote.id.toLocaleLowerCase("es-CO").includes(idFilter);
    const matchesState = estado === "TODOS" || lote.estado === estado;
    const matchesGalpon = !galponFilter || lote.galpon.toLocaleLowerCase("es-CO") === galponFilter;
    return matchesId && matchesState && matchesGalpon;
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
  throw new Error(result?.message || result?.detail || "No fue posible consultar los lotes. Intenta nuevamente.");
}

function apiHeaders() {
  const token = window.localStorage.getItem("eggcell.jwt") || window.sessionStorage.getItem("eggcell.jwt");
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
    if (!lote) throw new Error("El lote seleccionado no existe.");
    return lote;
  }

  const response = await fetch(`${apiBase}/api/lotes/${encodeURIComponent(id)}`, {
    method: "GET",
    headers: apiHeaders(),
    signal,
  });
  const result = await readResponse(response);
  if (!result.data) throw new Error(result.message || "El lote seleccionado no existe.");
  return result.data;
}

export async function descartarLote(id, { motivo, observaciones = "", signal } = {}) {
  if (demoMode) {
    throw new Error("Conecta la pantalla con el sistema para guardar el descarte del lote.");
  }

  const response = await fetch(`${apiBase}/api/lotes/${encodeURIComponent(id)}/descarte`, {
    method: "PATCH",
    headers: { ...apiHeaders(), "Content-Type": "application/json" },
    body: JSON.stringify({ motivo, observaciones }),
    signal,
  });
  const result = await readResponse(response);
  if (!result?.data) throw new Error(result?.message || "No fue posible descartar el lote.");
  return result;
}
