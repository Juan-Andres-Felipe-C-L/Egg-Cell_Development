import { useEffect, useState } from "react";
import ChatbotFab from "../components/ChatbotFab.jsx";
import Loader from "../components/Loader.jsx";
import PrototypeNavigation from "../components/PrototypeNavigation.jsx";
import { consultarFichaTecnicaLote, listarLotes } from "../services/lotes.js";

const demoMode = import.meta.env.VITE_LOTES_DEMO !== "false";

function fechaIso(fecha) {
  return `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, "0")}-${String(fecha.getDate()).padStart(2, "0")}`;
}

function obtenerRango(periodo, fechaInicio, fechaFin) {
  if (periodo === "CICLO") return {};
  if (periodo === "PERSONALIZADO") return { fechaInicio, fechaFin };

  const hoy = new Date();
  const fin = fechaIso(hoy);
  if (periodo === "SEMANA") {
    const inicioSemana = new Date(hoy);
    const diasDesdeLunes = (hoy.getDay() + 6) % 7;
    inicioSemana.setDate(hoy.getDate() - diasDesdeLunes);
    return { fechaInicio: fechaIso(inicioSemana), fechaFin: fin };
  }

  const inicioMes = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
  return { fechaInicio: fechaIso(inicioMes), fechaFin: fin };
}

function fechaVisible(valor) {
  if (!valor) return "Sin dato";
  const fecha = new Date(`${String(valor).slice(0, 10)}T12:00:00`);
  if (Number.isNaN(fecha.getTime())) return "Sin dato";
  return new Intl.DateTimeFormat("es-CO", { dateStyle: "medium" }).format(fecha);
}

function numeroVisible(valor) {
  return Number(valor || 0).toLocaleString("es-CO");
}

function valorCsv(valor) {
  let texto = String(valor ?? "");
  if (typeof valor === "string" && /^[=+@-]/.test(texto)) texto = `'${texto}`;
  return `"${texto.replaceAll('"', '""')}"`;
}

function descargarCsv(ficha) {
  const filas = [
    ["FICHA TÉCNICA DEL LOTE", ficha.lote.id],
    ["Raza", ficha.lote.raza],
    ["Estado", ficha.lote.estado],
    ["Galpón", ficha.lote.galpon],
    ["Producción acumulada (huevos)", ficha.resumen.totalProduccion],
    ["Mortalidad acumulada (aves)", ficha.resumen.totalMortalidad],
    ["Mortalidad general (%)", ficha.resumen.porcentajeMortalidad],
    ["Aplicaciones de vacunas", ficha.resumen.totalAplicacionesVacunas],
    ["Dosis de vacunas", ficha.resumen.totalDosisVacunas],
    [],
    ["HISTORIAL DE PRODUCCIÓN"],
    ["Fecha", "Categoría B", "Categoría A", "Categoría AA", "Categoría AAA", "Jumbo", "Total"],
    ...ficha.historialProduccion.map((item) => [
      fechaVisible(item.fecha), item.cantidadB, item.cantidadA, item.cantidadAA, item.cantidadAAA, item.cantidadJumbo, item.total,
    ]),
    [],
    ["HISTORIAL DE MORTALIDAD"],
    ["Fecha", "Aves", "Causa"],
    ...ficha.historialMortalidad.map((item) => [fechaVisible(item.fecha), item.cantidadAves, item.causa]),
    [],
    ["HISTORIAL DE VACUNAS"],
    ["Fecha de aplicación", "Vacuna", "Dosis", "Vía de administración"],
    ...ficha.historialVacunas.map((item) => [
      fechaVisible(item.fechaAplicacion), item.nombreVacuna, item.dosisAplicadas, item.viaAdministracion,
    ]),
  ];
  const contenido = `\uFEFF${filas.map((fila) => fila.map(valorCsv).join(";")).join("\r\n")}`;
  const archivo = new Blob([contenido], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(archivo);
  const enlace = document.createElement("a");
  enlace.href = url;
  const idArchivo = ficha.lote.id.replace(/[^a-zA-Z0-9_-]/g, "_");
  enlace.download = `ficha-tecnica-${idArchivo}.csv`;
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function SeccionHistorial({ titulo, detalle, children }) {
  return (
    <section className="prototype-panel ficha-history" aria-label={titulo}>
      <div className="prototype-section-heading ficha-history__heading">
        <div>
          <p className="prototype-eyebrow">HISTORIAL</p>
          <h2>{titulo}</h2>
        </div>
        <span className="ficha-history__count">{detalle}</span>
      </div>
      {children}
    </section>
  );
}

function MensajeVacio({ children }) {
  return <p className="ficha-empty" role="status">{children}</p>;
}

export default function FichaTecnicaMockup() {
  const [lotes, setLotes] = useState([]);
  const [idLote, setIdLote] = useState("");
  const [periodo, setPeriodo] = useState("CICLO");
  const [fechaInicio, setFechaInicio] = useState("");
  const [fechaFin, setFechaFin] = useState("");
  const [ficha, setFicha] = useState(null);
  const [loadingLotes, setLoadingLotes] = useState(true);
  const [loadingFicha, setLoadingFicha] = useState(false);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let activo = true;
    setError("");
    listarLotes()
      .then((resultado) => {
        if (!activo) return;
        setLotes(resultado);
        const guardado = window.localStorage.getItem("eggcell.loteSeleccionado");
        const seleccionado = resultado.find((lote) => lote.id === guardado) || resultado[0];
        if (seleccionado) setIdLote(seleccionado.id);
      })
      .catch((requestError) => {
        if (activo) setError(requestError.message);
      })
      .finally(() => {
        if (activo) setLoadingLotes(false);
      });
    return () => {
      activo = false;
    };
  }, [retry]);

  useEffect(() => {
    if (!idLote) return undefined;
    if (periodo === "PERSONALIZADO" && (!fechaInicio || !fechaFin)) {
      setFicha(null);
      setLoadingFicha(false);
      setError("Selecciona ambas fechas para consultar el historial.");
      return undefined;
    }
    if (periodo === "PERSONALIZADO" && fechaInicio > fechaFin) {
      setError("La fecha de inicio debe ser anterior o igual a la fecha de fin.");
      setFicha(null);
      setLoadingFicha(false);
      return undefined;
    }

    const controlador = new AbortController();
    const rango = obtenerRango(periodo, fechaInicio, fechaFin);
    setLoadingFicha(true);
    setError("");
    setFicha(null);
    consultarFichaTecnicaLote(idLote, { ...rango, signal: controlador.signal })
      .then(setFicha)
      .catch((requestError) => {
        if (requestError.name !== "AbortError") setError(requestError.message);
      })
      .finally(() => {
        if (!controlador.signal.aborted) setLoadingFicha(false);
      });

    return () => controlador.abort();
  }, [idLote, periodo, fechaInicio, fechaFin, retry]);

  function cambiarLote(event) {
    const nuevoId = event.target.value;
    setIdLote(nuevoId);
    window.localStorage.setItem("eggcell.loteSeleccionado", nuevoId);
  }

  function cambiarPeriodo(event) {
    const nuevoPeriodo = event.target.value;
    if (nuevoPeriodo === "PERSONALIZADO") {
      const hoy = fechaIso(new Date());
      const inicioMes = fechaIso(new Date(new Date().getFullYear(), new Date().getMonth(), 1));
      setFechaInicio((valor) => valor || inicioMes);
      setFechaFin((valor) => valor || hoy);
    }
    setPeriodo(nuevoPeriodo);
  }

  const nombrePeriodo = {
    SEMANA: "esta semana",
    MES: "este mes",
    CICLO: "todo el ciclo",
    PERSONALIZADO: "el rango seleccionado",
  }[periodo];
  const muestraCargando = loadingLotes || loadingFicha;
  const lotesVacios = !loadingLotes && lotes.length === 0 && !error;

  return (
    <main className="prototype-page ficha-page">
      <div className="prototype-shell ficha-shell">
        <PrototypeNavigation active="ficha" />

        <section className="prototype-heading ficha-heading" aria-labelledby="ficha-title">
          <div>
            <p className="prototype-eyebrow">GESTIÓN DE LOTES · HU-09</p>
            <h1 id="ficha-title">Ficha técnica del lote</h1>
            <p>Revisa en una sola vista el rendimiento, la mortalidad y las vacunas aplicadas.</p>
          </div>
          <button
            className="prototype-action ficha-export"
            type="button"
            disabled={!ficha}
            onClick={() => descargarCsv(ficha)}
          >
            Descargar para Excel
          </button>
        </section>

        <section className="prototype-panel ficha-controls" aria-label="Selección de lote y período">
          <label className="ficha-control">
            <span>Lote</span>
            <select value={idLote} onChange={cambiarLote} disabled={loadingLotes || lotes.length === 0}>
              {lotes.map((lote) => (
                <option key={lote.id} value={lote.id}>{lote.id} · {lote.raza}</option>
              ))}
            </select>
          </label>
          <label className="ficha-control ficha-control--period">
            <span>Período del historial</span>
            <select value={periodo} onChange={cambiarPeriodo}>
              <option value="SEMANA">Esta semana</option>
              <option value="MES">Este mes</option>
              <option value="CICLO">Ciclo completo</option>
              <option value="PERSONALIZADO">Rango personalizado</option>
            </select>
          </label>
          {periodo === "PERSONALIZADO" ? (
            <div className="ficha-custom-range">
              <label className="ficha-control">
                <span>Desde</span>
                <input type="date" value={fechaInicio} onChange={(event) => setFechaInicio(event.target.value)} />
              </label>
              <label className="ficha-control">
                <span>Hasta</span>
                <input type="date" value={fechaFin} onChange={(event) => setFechaFin(event.target.value)} />
              </label>
            </div>
          ) : null}
          <span className="prototype-sample-tag ficha-mode-tag">{demoMode ? "Datos de muestra" : "Datos del sistema"}</span>
        </section>

        {error ? (
          <div className="ficha-feedback ficha-feedback--error" role="alert">
            <p>{error}</p>
            <button className="prototype-action" type="button" onClick={() => setRetry((valor) => valor + 1)}>
              Reintentar
            </button>
          </div>
        ) : null}

        {lotesVacios ? <MensajeVacio>No hay lotes disponibles para consultar.</MensajeVacio> : null}

        {ficha ? (
          <>
            <div className="ficha-lote-bar">
              <div>
                <span className="ficha-lote-bar__id">{ficha.lote.id}</span>
                <span>{ficha.lote.raza} · {ficha.lote.galpon || "Sin galpón"}</span>
              </div>
              <span className={`lote-state ${ficha.lote.estado === "ACTIVO" ? "lote-state--active" : "lote-state--inactive"}`}>
                {ficha.lote.estado === "ACTIVO" ? "Activo" : "Inactivo"}
              </span>
            </div>

            <section className="ficha-metrics" aria-label="Métricas acumuladas del lote" aria-busy={loadingFicha}>
              <article className="ficha-metric ficha-metric--production">
                <span className="ficha-metric__icon" aria-hidden="true">PR</span>
                <p>Producción acumulada</p>
                <strong>{numeroVisible(ficha.resumen.totalProduccion)} <span>huevos</span></strong>
                <small>Desde el inicio del ciclo</small>
              </article>
              <article className="ficha-metric ficha-metric--mortality">
                <span className="ficha-metric__icon" aria-hidden="true">M</span>
                <p>Mortalidad general</p>
                <strong>{Number(ficha.resumen.porcentajeMortalidad || 0).toLocaleString("es-CO")}<span>%</span></strong>
                <small>{numeroVisible(ficha.resumen.totalMortalidad)} aves acumuladas</small>
              </article>
              <article className="ficha-metric ficha-metric--vaccines">
                <span className="ficha-metric__icon" aria-hidden="true">V</span>
                <p>Vacunas aplicadas</p>
                <strong>{numeroVisible(ficha.resumen.totalAplicacionesVacunas)} <span>aplicaciones</span></strong>
                <small>{numeroVisible(ficha.resumen.totalDosisVacunas)} dosis en total</small>
              </article>
            </section>

            <div className="ficha-period-note" role="status">
              Mostrando los historiales de {nombrePeriodo}: {fechaVisible(ficha.periodoInicio)} a {fechaVisible(ficha.periodoFin)}.
            </div>

            <div className="ficha-history-grid" aria-busy={loadingFicha}>
              <SeccionHistorial titulo="Producción de huevos" detalle={`${ficha.historialProduccion.length} registros`}>
                {ficha.historialProduccion.length === 0 ? <MensajeVacio>No hay registros de producción para este período.</MensajeVacio> : (
                  <div className="prototype-table-scroll">
                    <table className="prototype-table">
                      <thead><tr><th>Fecha</th><th>B</th><th>A</th><th>AA</th><th>AAA</th><th>Jumbo</th><th>Total</th></tr></thead>
                      <tbody>
                        {ficha.historialProduccion.map((item, indice) => (
                          <tr key={`${item.fecha}-${indice}`}>
                            <td>{fechaVisible(item.fecha)}</td>
                            <td>{numeroVisible(item.cantidadB)}</td>
                            <td>{numeroVisible(item.cantidadA)}</td>
                            <td>{numeroVisible(item.cantidadAA)}</td>
                            <td>{numeroVisible(item.cantidadAAA)}</td>
                            <td>{numeroVisible(item.cantidadJumbo)}</td>
                            <th scope="row">{numeroVisible(item.total)}</th>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </SeccionHistorial>

              <SeccionHistorial titulo="Mortalidad" detalle={`${ficha.historialMortalidad.length} registros`}>
                {ficha.historialMortalidad.length === 0 ? <MensajeVacio>No hay registros de mortalidad para este período.</MensajeVacio> : (
                  <div className="prototype-table-scroll">
                    <table className="prototype-table">
                      <thead><tr><th>Fecha</th><th>Aves</th><th>Causa</th></tr></thead>
                      <tbody>
                        {ficha.historialMortalidad.map((item, indice) => (
                          <tr key={`${item.fecha}-${indice}`}>
                            <td>{fechaVisible(item.fecha)}</td>
                            <th scope="row">{numeroVisible(item.cantidadAves)}</th>
                            <td>{item.causa || "Sin especificar"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </SeccionHistorial>

              <SeccionHistorial titulo="Vacunas aplicadas" detalle={`${ficha.historialVacunas.length} registros`}>
                {ficha.historialVacunas.length === 0 ? <MensajeVacio>No hay aplicaciones de vacunas para este período.</MensajeVacio> : (
                  <div className="prototype-table-scroll">
                    <table className="prototype-table">
                      <thead><tr><th>Fecha</th><th>Vacuna</th><th>Dosis</th><th>Vía</th></tr></thead>
                      <tbody>
                        {ficha.historialVacunas.map((item, indice) => (
                          <tr key={`${item.fechaAplicacion}-${indice}`}>
                            <td>{fechaVisible(item.fechaAplicacion)}</td>
                            <th scope="row">{item.nombreVacuna}</th>
                            <td>{numeroVisible(item.dosisAplicadas)}</td>
                            <td>{item.viaAdministracion || "Sin especificar"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </SeccionHistorial>
            </div>
          </>
        ) : null}

        {muestraCargando && !ficha ? <div className="ficha-loading"><Loader label="Cargando ficha técnica" /></div> : null}
      </div>
      <ChatbotFab />
    </main>
  );
}
