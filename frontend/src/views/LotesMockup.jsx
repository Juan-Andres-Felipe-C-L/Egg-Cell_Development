import { useEffect, useMemo, useState } from "react";
import ChatbotFab from "../components/ChatbotFab.jsx";
import Loader from "../components/Loader.jsx";
import PrototypeNavigation from "../components/PrototypeNavigation.jsx";
import { consultarDetalleLote, listarLotes } from "../services/lotes.js";

const demoMode = import.meta.env.VITE_LOTES_DEMO !== "false";

function estadoVisible(estado) {
  return estado === "ACTIVO" ? "Activo" : "Inactivo";
}

function formatDate(date) {
  if (date === null) return "Sin dato";
  if (date === undefined) return "Sin dato";
  return new Intl.DateTimeFormat("es-CO", { dateStyle: "long" }).format(new Date(`${date}T12:00:00`));
}

export default function LotesMockup() {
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
      if (lote.id.toLocaleLowerCase("es-CO").includes(idFilter) === false) return false;
      if (estado !== "TODOS") {
        if (lote.estado !== estado) return false;
      }
      if (galpon !== "TODOS") {
        if (lote.galpon !== galpon) return false;
      }
      return true;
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

  function abrirFichaTecnica(id) {
    window.localStorage.setItem("eggcell.loteSeleccionado", id);
    window.location.assign("/prototipo-detalle-lote");
  }

  const sinLotes = loading === false ? (error === "" ? lotes.length === 0 : false) : false;
  const detalleVacio = estado === "TODOS" ? (idSearch === "" ? galpon === "TODOS" : false) : false;
  const mostrarDetalle = detail ? true : detailLoading ? true : detailError.length > 0;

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

          {error ? (
            <div className="lotes-feedback lotes-feedback--error" role="alert">
              <p>{error}</p>
              <button className="prototype-action" type="button" onClick={() => setRetry((value) => value + 1)}>
                Reintentar
              </button>
            </div>
          ) : null}

          {loading ? <div className="lotes-loading"><Loader label="Cargando lotes" /></div> : null}

          {sinLotes ? (
            <p className="lotes-feedback" role="status">
              {detalleVacio ? "No existen lotes registrados." : "No hay lotes que coincidan con la búsqueda."}
            </p>
          ) : null}

          {loading === false ? (error === "" ? lotes.length > 0 ? (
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
                      <th scope="col"><span className="lotes-sr-only">Acciones</span></th>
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
                          <button className="lote-detail-button" type="button" onClick={() => abrirDetalle(lote.id)}>
                            Ver detalle
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : null : null) : null}
        </section>
      </div>

      {mostrarDetalle ? (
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
                <h2 id="lote-detail-title">{detail ? detail.id : "Información del lote"}</h2>
              </div>
              <button className="lote-dialog__close" type="button" aria-label="Cerrar detalle" onClick={() => { setDetail(null); setDetailError(""); }}>×</button>
            </div>
            {detailLoading ? <Loader label="Cargando información del lote" /> : null}
            {detailError ? <p className="lotes-dialog-error" role="alert">{detailError}</p> : null}
            {detail ? (
              <>
                <dl className="lote-detail-grid">
                  <div><dt>Raza</dt><dd>{detail.raza}</dd></div>
                  <div><dt>Cantidad actual</dt><dd>{Number(detail.cantidadActual).toLocaleString("es-CO")} aves</dd></div>
                  <div><dt>Estado</dt><dd>{estadoVisible(detail.estado)}</dd></div>
                  <div><dt>Galpón</dt><dd>{detail.galpon ? detail.galpon : "Sin asignar"}</dd></div>
                  <div><dt>Fecha de nacimiento</dt><dd>{formatDate(detail.fechaNacimiento)}</dd></div>
                  <div><dt>Edad</dt><dd>{detail.edadMeses ?? "Sin dato"} meses</dd></div>
                </dl>
                <div className="lote-dialog__actions">
                  <button className="prototype-action" type="button" onClick={() => abrirFichaTecnica(detail.id)}>
                    Abrir ficha técnica completa
                  </button>
                </div>
              </>
            ) : null}
          </section>
        </div>
      ) : null}

      <ChatbotFab />
    </main>
  );
}
