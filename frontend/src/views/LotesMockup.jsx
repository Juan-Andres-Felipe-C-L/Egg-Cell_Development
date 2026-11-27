import { useEffect, useMemo, useState } from "react";
import Loader from "../components/Loader.jsx";
import PrototypeNavigation from "../components/PrototypeNavigation.jsx";
import { consultarDetalleLote, descartarLote, listarLotes } from "../services/lotes.js";

const demoMode = import.meta.env.VITE_LOTES_DEMO === "true";

function estadoVisible(estado) {
  return estado === "ACTIVO" ? "Activo" : "Inactivo";
}

function formatDate(date) {
  if (!date) return "Sin dato";
  return new Intl.DateTimeFormat("es-CO", { dateStyle: "long" }).format(new Date(`${date}T12:00:00`));
}

function formatDateTime(value) {
  if (!value) return "Sin dato";
  return new Intl.DateTimeFormat("es-CO", { dateStyle: "medium", timeStyle: "medium" }).format(new Date(value));
}

export default function LotesMockup({ session }) {
  const [todosLotes, setTodosLotes] = useState([]);
  const [idInput, setIdInput] = useState("");
  const [idSearch, setIdSearch] = useState("");
  const [estado, setEstado] = useState("TODOS");
  const [galpon, setGalpon] = useState("TODOS");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");
  const [discardTarget, setDiscardTarget] = useState(null);
  const [discardReason, setDiscardReason] = useState("");
  const [discardOtherReason, setDiscardOtherReason] = useState("");
  const [discardNotes, setDiscardNotes] = useState("");
  const [discardError, setDiscardError] = useState("");
  const [discarding, setDiscarding] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  const puedeDescartar = ["ADMINISTRADOR", "PROPIETARIO"].includes(session?.rol);

  useEffect(() => {
    const timer = window.setTimeout(() => setIdSearch(idInput.trim()), 250);
    return () => window.clearTimeout(timer);
  }, [idInput]);

  useEffect(() => {
    setLoading(true);
    setError("");
    listarLotes()
      .then(setTodosLotes)
      .catch((requestError) => {
        setError(requestError.message);
      })
      .finally(() => setLoading(false));
  }, [retry]);

  const galpones = useMemo(
    () => [...new Set(todosLotes.map((lote) => lote.galpon).filter(Boolean))].sort((a, b) => a.localeCompare(b, "es-CO")),
    [todosLotes],
  );
  const lotes = useMemo(() => {
    const idFilter = idSearch.toLocaleLowerCase("es-CO");
    return todosLotes.filter((lote) => {
      const coincideId = lote.id.toLocaleLowerCase("es-CO").includes(idFilter);
      const coincideEstado = estado === "TODOS" || lote.estado === estado;
      const coincideGalpon = galpon === "TODOS" || lote.galpon === galpon;
      return coincideId && coincideEstado && coincideGalpon;
    });
  }, [todosLotes, idSearch, estado, galpon]);

  async function abrirDetalle(id) {
    setDetail(null);
    setDetailError("");
    setDetailLoading(true);
    try {
      const lote = await consultarDetalleLote(id);
      setDetail(lote);
    } catch (requestError) {
      setDetailError(requestError.message);
    } finally {
      setDetailLoading(false);
    }
  }

  function prepararDescarte(lote) {
    setDiscardTarget(lote);
    setDiscardReason("");
    setDiscardOtherReason("");
    setDiscardNotes("");
    setDiscardError("");
    setStatusMessage("");
  }

  function cerrarDescarte() {
    if (discarding) return;
    setDiscardTarget(null);
    setDiscardError("");
  }

  async function confirmarDescarte(event) {
    event.preventDefault();
    if (!discardTarget) return;

    const motivo = discardReason === "Otro" ? discardOtherReason.trim() : discardReason;
    if (!motivo) {
      setDiscardError("Selecciona el motivo del descarte.");
      return;
    }

    setDiscarding(true);
    setDiscardError("");
    setStatusMessage("");
    try {
      const result = await descartarLote(discardTarget.id, {
        motivo,
        observaciones: discardNotes.trim(),
      });
      setDiscardTarget(null);
      setStatusMessage(result.message || `El ciclo de ${discardTarget.id} se descartó correctamente.`);
      setRetry((value) => value + 1);
    } catch (requestError) {
      setDiscardError(requestError.message || "No fue posible descartar el lote. Intenta nuevamente.");
    } finally {
      setDiscarding(false);
    }
  }

  const sinLotes = !loading && !error && lotes.length === 0;
  const detalleVacio = estado === "TODOS" && idSearch === "" && galpon === "TODOS";

  return (
    <main className="prototype-page">
      <div className="prototype-shell">
        <PrototypeNavigation active="lotes" />

        <section className="prototype-heading" aria-labelledby="lotes-title">
          <div>
            <p className="prototype-eyebrow">GESTIÓN DE LOTES</p>
            <h1 id="lotes-title">Lotes de gallinas</h1>
            <p>Consulta los lotes activos e inactivos, busca por su ID y revisa sus datos principales.</p>
          </div>
          <span className="prototype-sample-tag">{demoMode ? "Datos de muestra" : "Datos del sistema"}</span>
        </section>

        <section className="prototype-panel lotes-panel" aria-labelledby="lotes-table-title">
          <div className="prototype-section-heading lotes-toolbar">
            <div>
              <p className="prototype-eyebrow">CONSULTA</p>
              <h2 id="lotes-table-title">Listado de lotes</h2>
            </div>
            <div className="lotes-filters">
              <label className="lotes-filter">
                <span>Buscar por ID</span>
                <input
                  type="search"
                  value={idInput}
                  onChange={(event) => setIdInput(event.target.value)}
                  placeholder="Ejemplo: LOT-001"
                />
              </label>
              <label className="lotes-filter">
                <span>Estado</span>
                <select value={estado} onChange={(event) => setEstado(event.target.value)}>
                  <option value="TODOS">Todos</option>
                  <option value="ACTIVO">Activos</option>
                  <option value="INACTIVO">Inactivos</option>
                </select>
              </label>
              <label className="lotes-filter">
                <span>Galpón</span>
                <select value={galpon} onChange={(event) => setGalpon(event.target.value)}>
                  <option value="TODOS">Todos</option>
                  {galpones.map((nombre) => <option key={nombre} value={nombre}>{nombre}</option>)}
                </select>
              </label>
            </div>
          </div>

          {statusMessage && <p className="lotes-feedback lotes-feedback--success" role="status">{statusMessage}</p>}

          {error && (
            <div className="lotes-feedback lotes-feedback--error" role="alert">
              <p>{error}</p>
              <button className="prototype-action" type="button" onClick={() => setRetry((value) => value + 1)}>
                Reintentar
              </button>
            </div>
          )}

          {loading && <div className="lotes-loading"><Loader label="Cargando lotes" /></div>}

          {sinLotes && (
            <p className="lotes-feedback" role="status">
              {detalleVacio ? "No existen lotes registrados." : "No hay lotes que coincidan con la búsqueda."}
            </p>
          )}

          {!loading && !error && lotes.length > 0 && (
            <>
              <div className="lotes-result-count" role="status">
                {lotes.length} {lotes.length === 1 ? "lote encontrado" : "lotes encontrados"}
              </div>
              <div className="prototype-table-scroll">
                <table className="prototype-table lotes-table">
                  <thead>
                    <tr>
                      <th scope="col">ID</th>
                      <th scope="col">Raza</th>
                      <th scope="col">Cantidad actual</th>
                      <th scope="col">Estado</th>
                      <th scope="col">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lotes.map((lote) => (
                      <tr key={lote.id}>
                        <th scope="row">{lote.id}</th>
                        <td>{lote.raza}</td>
                        <td>{Number(lote.cantidadActual).toLocaleString("es-CO")} aves</td>
                        <td>
                          <span className={`lote-state ${lote.estado === "ACTIVO" ? "lote-state--active" : "lote-state--inactive"}`}>
                            {estadoVisible(lote.estado)}
                          </span>
                        </td>
                        <td>
                          <div className="lotes-actions">
                            <button className="lote-detail-button" type="button" onClick={() => abrirDetalle(lote.id)}>
                              Ver detalle
                            </button>
                            {puedeDescartar && !demoMode && lote.estado === "ACTIVO" && (
                              <button className="lote-detail-button lote-discard-button" type="button" onClick={() => prepararDescarte(lote)}>
                                Descartar ciclo
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>
      </div>

      {(detail || detailLoading || detailError) && (
        <div className="lote-dialog-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) {
            setDetail(null);
            setDetailError("");
          }
        }}>
          <section className="lote-dialog" role="dialog" aria-modal="true" aria-labelledby="lote-detail-title">
            <div className="lote-dialog__heading">
              <div>
                <p className="prototype-eyebrow">DETALLE DEL LOTE</p>
                <h2 id="lote-detail-title">{detail?.id || "Información del lote"}</h2>
              </div>
              <button className="lote-dialog__close" type="button" aria-label="Cerrar detalle" onClick={() => { setDetail(null); setDetailError(""); }}>×</button>
            </div>
            {detailLoading && <Loader label="Cargando información del lote" />}
            {detailError && <p className="lotes-dialog-error" role="alert">{detailError}</p>}
            {detail && (
              <dl className="lote-detail-grid">
                <div><dt>Raza</dt><dd>{detail.raza}</dd></div>
                <div><dt>Cantidad actual</dt><dd>{Number(detail.cantidadActual).toLocaleString("es-CO")} aves</dd></div>
                <div><dt>Estado</dt><dd>{estadoVisible(detail.estado)}</dd></div>
                <div><dt>Galpón</dt><dd>{detail.galpon || "Sin asignar"}</dd></div>
                <div><dt>Fecha de nacimiento</dt><dd>{formatDate(detail.fechaNacimiento)}</dd></div>
                <div><dt>Edad</dt><dd>{detail.edadMeses ?? "Sin dato"} meses</dd></div>
                {detail.estado === "INACTIVO" && (
                  <>
                    <div><dt>Fecha de descarte</dt><dd>{formatDateTime(detail.fechaDescarte)}</dd></div>
                    <div><dt>Motivo del descarte</dt><dd>{detail.motivoDescarte || "Sin dato"}</dd></div>
                    <div className="lote-detail-grid__wide"><dt>Observaciones</dt><dd>{detail.observacionesDescarte || "Sin observaciones"}</dd></div>
                  </>
                )}
              </dl>
            )}
          </section>
        </div>
      )}

      {discardTarget && (
        <div className="lote-dialog-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) cerrarDescarte();
        }}>
          <section className="lote-dialog lote-discard-dialog" role="dialog" aria-modal="true" aria-labelledby="lote-discard-title">
            <div className="lote-dialog__heading">
              <div>
                <p className="prototype-eyebrow">FINALIZAR CICLO</p>
                <h2 id="lote-discard-title">Descartar {discardTarget.id}</h2>
              </div>
              <button className="lote-dialog__close" type="button" aria-label="Cerrar descarte" onClick={cerrarDescarte}>×</button>
            </div>

            <div className="lote-discard-summary">
              <span><strong>Raza:</strong> {discardTarget.raza}</span>
              <span><strong>Aves actuales:</strong> {Number(discardTarget.cantidadActual).toLocaleString("es-CO")}</span>
              <span><strong>Galpón:</strong> {discardTarget.galpon || "Sin asignar"}</span>
            </div>

            <p className="lote-discard-warning">
              El lote quedará inactivo de forma permanente y no se podrán registrar nuevas actividades asociadas.
            </p>

            <form className="lote-discard-form" onSubmit={confirmarDescarte}>
              <label className="lote-discard-field">
                <span>Motivo del descarte <strong aria-hidden="true">*</strong></span>
                <select value={discardReason} onChange={(event) => { setDiscardReason(event.target.value); setDiscardError(""); }} required>
                  <option value="">Selecciona un motivo</option>
                  <option value="Venta de aves">Venta de aves</option>
                  <option value="Fin de ciclo productivo">Fin de ciclo productivo</option>
                  <option value="Descarte sanitario">Descarte sanitario</option>
                  <option value="Otro">Otro</option>
                </select>
              </label>
              {discardReason === "Otro" && (
                <label className="lote-discard-field">
                  <span>Especifica el motivo <strong aria-hidden="true">*</strong></span>
                  <input
                    type="text"
                    value={discardOtherReason}
                    onChange={(event) => { setDiscardOtherReason(event.target.value); setDiscardError(""); }}
                    maxLength={100}
                    required
                  />
                </label>
              )}
              <label className="lote-discard-field">
                <span>Observaciones <small>(opcional)</small></span>
                <textarea
                  value={discardNotes}
                  onChange={(event) => setDiscardNotes(event.target.value)}
                  maxLength={500}
                  rows={3}
                  placeholder="Agrega información adicional sobre el motivo."
                />
              </label>
              {discardError && <p className="lote-discard-error" role="alert">{discardError}</p>}
              <div className="lote-discard-actions">
                <button className="lote-detail-button" type="button" onClick={cerrarDescarte} disabled={discarding}>
                  Cancelar
                </button>
                <button className="prototype-action lote-discard-confirm" type="submit" disabled={discarding}>
                  {discarding ? "Guardando descarte…" : "Confirmar descarte"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}
