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

function fechaRelativa(diasAntes) {
  const fecha = new Date();
  fecha.setDate(fecha.getDate() - diasAntes);
  return fecha.toISOString().slice(0, 10);
}

function crearProduccionDemo(diasAntes, cantidades) {
  const fecha = fechaRelativa(diasAntes);
  const cantidadB = cantidades[0];
  const cantidadA = cantidades[1];
  const cantidadAA = cantidades[2];
  const cantidadAAA = cantidades[3];
  const cantidadJumbo = cantidades[4];
  return {
    fecha: `${fecha}T07:00:00`,
    cantidadB,
    cantidadA,
    cantidadAA,
    cantidadAAA,
    cantidadJumbo,
    total: cantidadB + cantidadA + cantidadAA + cantidadAAA + cantidadJumbo,
  };
}

function crearFichaDemo(lote, fechaInicio, fechaFin) {
  const produccion = [
    crearProduccionDemo(1, [18, 44, 96, 12, 3]),
    crearProduccionDemo(4, [23, 41, 88, 10, 2]),
    crearProduccionDemo(10, [19, 48, 91, 13, 4]),
    crearProduccionDemo(28, [20, 46, 87, 11, 2]),
    crearProduccionDemo(55, [16, 39, 82, 9, 3]),
    crearProduccionDemo(82, [21, 42, 90, 12, 2]),
  ];
  const mortalidad = [
    { fecha: fechaRelativa(2), cantidadAves: 1, causa: "Debilidad" },
    { fecha: fechaRelativa(15), cantidadAves: 2, causa: "Causa natural" },
    { fecha: fechaRelativa(41), cantidadAves: 1, causa: "Lesión" },
    { fecha: fechaRelativa(70), cantidadAves: 1, causa: "Causa natural" },
  ];
  const vacunas = [
    { fechaAplicacion: fechaRelativa(3), nombreVacuna: "Newcastle", dosisAplicadas: 485, viaAdministracion: "Agua de bebida" },
    { fechaAplicacion: fechaRelativa(22), nombreVacuna: "Bronquitis infecciosa", dosisAplicadas: 487, viaAdministracion: "Aspersión" },
    { fechaAplicacion: fechaRelativa(50), nombreVacuna: "Gumboro", dosisAplicadas: 488, viaAdministracion: "Agua de bebida" },
  ];
  const dentroDelRango = (fecha) => {
    if (fechaInicio && fecha < fechaInicio) return false;
    if (fechaFin && fecha > fechaFin) return false;
    return true;
  };
  const totalMortalidad = mortalidad.reduce((total, item) => total + item.cantidadAves, 0);
  const totalProduccion = produccion.reduce((total, item) => total + item.total, 0);
  const avesIniciales = Math.max(0, Number(lote.cantidadActual)) + totalMortalidad;

  return {
    lote,
    periodoInicio: fechaInicio || lote.fechaNacimiento,
    periodoFin: fechaFin || new Date().toISOString().slice(0, 10),
    resumen: {
      totalProduccion,
      totalMortalidad,
      porcentajeMortalidad: avesIniciales > 0 ? Math.round((totalMortalidad * 10000) / avesIniciales) / 100 : 0,
      totalAplicacionesVacunas: vacunas.length,
      totalDosisVacunas: vacunas.reduce((total, item) => total + item.dosisAplicadas, 0),
    },
    historialProduccion: produccion.filter((item) => dentroDelRango(item.fecha.slice(0, 10))),
    historialMortalidad: mortalidad.filter((item) => dentroDelRango(item.fecha)),
    historialVacunas: vacunas.filter((item) => dentroDelRango(item.fechaAplicacion)),
  };
}

export async function consultarFichaTecnicaLote(id, { fechaInicio, fechaFin, signal } = {}) {
  if (demoMode) {
    const lote = demoLotes.find((item) => item.id === id);
    if (lote === undefined) throw new Error("El lote seleccionado no existe.");
    return crearFichaDemo(lote, fechaInicio, fechaFin);
  }

  const params = new URLSearchParams();
  if (fechaInicio) params.set("fechaInicio", fechaInicio);
  if (fechaFin) params.set("fechaFin", fechaFin);
  const queryString = params.toString();
  const query = queryString ? `?${queryString}` : "";
  const response = await fetch(`${apiBase}/api/lotes/${encodeURIComponent(id)}/ficha-tecnica${query}`, {
    method: "GET",
    headers: apiHeaders(),
    signal,
  });
  const result = await readResponse(response);
  if (result.data === null || result.data === undefined) {
    throw new Error(result.message || "No fue posible consultar la ficha técnica del lote.");
  }
  return result.data;
}
