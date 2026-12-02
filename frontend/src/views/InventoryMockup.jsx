import { useEffect, useState } from "react";
import PrototypeNavigation from "../components/PrototypeNavigation.jsx";
import ChatbotFab from "../components/ChatbotFab.jsx";
import { getProductionCaptures, saveProductionCapture } from "../services/productionStorage.js";

const eggClassifications = ["B", "A", "AA", "AAA", "Jumbo"];

function getLocalDate() {
  const today = new Date();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${today.getFullYear()}-${month}-${day}`;
}

function formatCaptureDate(date) {
  return new Date(`${date}T00:00:00`).toLocaleDateString("es-CO");
}

function formatEggCounts(quantities) {
  return `B: ${quantities.B} · A: ${quantities.A} · AA: ${quantities.AA} · AAA: ${quantities.AAA} · Jumbo: ${quantities.Jumbo}`;
}

export default function InventoryMockup() {
  const [captures, setCaptures] = useState([]);
  const [storageReady, setStorageReady] = useState(false);
  const [storageMessage, setStorageMessage] = useState("Preparando almacenamiento local...");
  const [captureMessage, setCaptureMessage] = useState("");
  const [captureError, setCaptureError] = useState(false);
  const [savingCapture, setSavingCapture] = useState(false);

  useEffect(function () {
    getProductionCaptures()
      .then(function (savedCaptures) {
        setCaptures(savedCaptures);
        setStorageReady(true);
        setStorageMessage("Listo para guardar capturas sin conexión.");
      })
      .catch(function () {
        setStorageMessage("No se pudo abrir el almacenamiento local en este navegador.");
      });
  }, []);

  function handleCaptureSubmit(event) {
    event.preventDefault();

    const submittedForm = event.currentTarget;
    const formData = new FormData(submittedForm);
    const barn = String(formData.get("barn")).trim();
    const date = String(formData.get("date"));
    const quantities = {
      B: Number(formData.get("quantity-B")),
      A: Number(formData.get("quantity-A")),
      AA: Number(formData.get("quantity-AA")),
      AAA: Number(formData.get("quantity-AAA")),
      Jumbo: Number(formData.get("quantity-Jumbo")),
    };
    const totalEggs = quantities.B + quantities.A + quantities.AA + quantities.AAA + quantities.Jumbo;

    if (barn.length === 0) {
      setCaptureMessage("Escribe el nombre o número del galpón.");
      setCaptureError(true);
      return;
    }

    if (totalEggs === 0) {
      setCaptureMessage("Ingresa la cantidad recolectada en al menos una clasificación.");
      setCaptureError(true);
      return;
    }

    if (storageReady === false) {
      setCaptureMessage("El almacenamiento local todavía no está disponible.");
      setCaptureError(true);
      return;
    }

    const newCapture = {
      barn: barn,
      date: date,
      quantities: quantities,
      totalEggs: totalEggs,
      capturedAt: new Date().toISOString(),
      syncStatus: "pending",
    };

    setSavingCapture(true);
    setCaptureMessage("");

    saveProductionCapture(newCapture)
      .then(function (savedCapture) {
        setCaptures(function (currentCaptures) {
          return [savedCapture, ...currentCaptures];
        });
        submittedForm.reset();
        setCaptureMessage("La producción quedó guardada en este dispositivo.");
        setCaptureError(false);
      })
      .catch(function () {
        setCaptureMessage("No se pudo guardar la captura. Los datos siguen en el formulario.");
        setCaptureError(true);
      })
      .finally(function () {
        setSavingCapture(false);
      });
  }

  return (
    <main className="prototype-page">
      <div className="prototype-shell">
        <PrototypeNavigation active="inventario" />

        <section className="prototype-heading" aria-labelledby="inventory-title">
          <div>
            <p className="prototype-eyebrow">CONTROL DE PRODUCCIÓN</p>
            <h1 id="inventory-title">Inventario de huevos</h1>
            <p>
              Revisa las existencias por clasificación y su equivalencia en
              unidades y cubetas.
            </p>
          </div>
          <span className="prototype-sample-tag">Datos de muestra</span>
        </section>

        <section className="inventory-summary" aria-label="Resumen del inventario">
          <article className="inventory-metric inventory-metric--primary">
            <span className="inventory-metric__label">Huevos disponibles</span>
            <strong>6.900</strong>
            <small>unidades en total</small>
          </article>
          <article className="inventory-metric">
            <span className="inventory-metric__label">Equivalencia</span>
            <strong>230</strong>
            <small>cubetas de 30 huevos</small>
          </article>
          <article className="inventory-metric">
            <span className="inventory-metric__label">Clasificaciones</span>
            <strong>5</strong>
            <small>B, A, AA, AAA y Jumbo</small>
          </article>
        </section>

        <section className="prototype-panel offline-capture-panel" aria-labelledby="offline-capture-title">
          <div className="prototype-section-heading offline-capture-heading">
            <div>
              <p className="prototype-eyebrow">CAPTURA EN GALPÓN</p>
              <h2 id="offline-capture-title">Registrar producción diaria</h2>
            </div>
            <span className={storageReady ? "offline-capture-state" : "offline-capture-state is-waiting"}>
              {storageReady ? "Almacenamiento local listo" : "Preparando almacenamiento"}
            </span>
          </div>

          <div className="offline-capture-content">
            <p className="offline-capture-description">
              Registra los huevos recolectados por clasificación. La información se guarda en este dispositivo usando IndexedDB.
            </p>

            <p className="offline-capture-storage" role="status">{storageMessage}</p>

            <form className="offline-capture-form" onSubmit={handleCaptureSubmit}>
              <div className="offline-capture-fields">
                <label className="offline-capture-field">
                  Galpón
                  <input className="offline-capture-input" name="barn" type="text" placeholder="Ejemplo: Galpón 1" required />
                </label>
                <label className="offline-capture-field">
                  Fecha de recolección
                  <input className="offline-capture-input" name="date" type="date" defaultValue={getLocalDate()} required />
                </label>
              </div>

              <fieldset className="offline-capture-classifications">
                <legend>Cantidad recolectada por clasificación</legend>
                <div className="offline-capture-quantities">
                  {eggClassifications.map(function (classification) {
                    return (
                      <label className="offline-capture-field" key={classification}>
                        Huevo {classification}
                        <input
                          className="offline-capture-input"
                          name={`quantity-${classification}`}
                          type="number"
                          min="0"
                          step="1"
                          defaultValue="0"
                          required
                        />
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <div className="offline-capture-submit-row">
                <button className="prototype-action" type="submit" disabled={storageReady === false ? true : savingCapture}>
                  {savingCapture ? "Guardando..." : "Guardar captura"}
                </button>
                <span>Las capturas quedan disponibles en este navegador.</span>
              </div>
            </form>

            {captureMessage !== "" ? (
              <p className={captureError ? "offline-capture-feedback is-error" : "offline-capture-feedback"} role={captureError ? "alert" : "status"}>
                {captureMessage}
              </p>
            ) : null}

            <p className="offline-capture-note">
              Esta versión conserva los registros localmente. La sincronización con un servidor todavía no está conectada.
            </p>
          </div>

          <div className="offline-capture-records">
            <div className="offline-capture-records-heading">
              <h3>Capturas guardadas en este dispositivo</h3>
              <span>{captures.length} {captures.length === 1 ? "registro" : "registros"}</span>
            </div>

            {captures.length === 0 ? (
              <p className="offline-capture-empty">Todavía no hay capturas guardadas.</p>
            ) : (
              <div className="prototype-table-scroll">
                <table className="prototype-table offline-capture-table">
                  <thead>
                    <tr>
                      <th scope="col">Fecha</th>
                      <th scope="col">Galpón</th>
                      <th scope="col">Total recolectado</th>
                      <th scope="col">Clasificación</th>
                      <th scope="col">Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {captures.map(function (capture) {
                      return (
                        <tr key={capture.id}>
                          <td>{formatCaptureDate(capture.date)}</td>
                          <td>{capture.barn}</td>
                          <td>{capture.totalEggs.toLocaleString("es-CO")} huevos</td>
                          <td>{formatEggCounts(capture.quantities)}</td>
                          <td><span className="offline-capture-pending">Pendiente de sincronización</span></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>

        <section className="prototype-panel inventory-panel" aria-labelledby="inventory-table-title">
          <div className="prototype-section-heading inventory-section-heading">
            <div>
              <p className="prototype-eyebrow">EXISTENCIAS ACTUALES</p>
              <h2 id="inventory-table-title">Disponibilidad por clasificación</h2>
            </div>
            <label className="inventory-search">
              <span className="inventory-sr-only">Buscar clasificación</span>
              <input type="search" placeholder="Buscar clasificación…" />
            </label>
          </div>

          <div className="prototype-table-scroll">
            <table className="prototype-table inventory-table">
              <thead>
                <tr>
                  <th scope="col">Clasificación</th>
                  <th scope="col">Unidades</th>
                  <th scope="col">Cubetas</th>
                  <th scope="col">Nivel de inventario</th>
                  <th scope="col">Última actualización</th>
                  <th scope="col">Estado</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">B <span>Huevo tipo B</span></th>
                  <td>1.200</td>
                  <td>40</td>
                  <td><div className="inventory-level"><span><i style={{ width: "78%" }} /></span><small>78%</small></div></td>
                  <td>Hoy, 9:15 a. m.</td>
                  <td><span className="inventory-state inventory-state--good">Disponible</span></td>
                </tr>
                <tr>
                  <th scope="row">A <span>Huevo tipo A</span></th>
                  <td>1.500</td>
                  <td>50</td>
                  <td><div className="inventory-level"><span><i style={{ width: "69%" }} /></span><small>69%</small></div></td>
                  <td>Hoy, 9:12 a. m.</td>
                  <td><span className="inventory-state inventory-state--good">Disponible</span></td>
                </tr>
                <tr>
                  <th scope="row">AA <span>Huevo tipo AA</span></th>
                  <td>1.950</td>
                  <td>65</td>
                  <td><div className="inventory-level"><span><i style={{ width: "83%" }} /></span><small>83%</small></div></td>
                  <td>Hoy, 9:10 a. m.</td>
                  <td><span className="inventory-state inventory-state--good">Disponible</span></td>
                </tr>
                <tr>
                  <th scope="row">AAA <span>Huevo tipo AAA</span></th>
                  <td>1.350</td>
                  <td>45</td>
                  <td><div className="inventory-level"><span><i style={{ width: "54%" }} /></span><small>54%</small></div></td>
                  <td>Hoy, 9:08 a. m.</td>
                  <td><span className="inventory-state inventory-state--good">Disponible</span></td>
                </tr>
                <tr>
                  <th scope="row">Jumbo <span>Huevo tipo Jumbo</span></th>
                  <td>900</td>
                  <td>30</td>
                  <td><div className="inventory-level inventory-level--low"><span><i style={{ width: "29%" }} /></span><small>29%</small></div></td>
                  <td>Hoy, 8:56 a. m.</td>
                  <td><span className="inventory-state inventory-state--low">Stock bajo</span></td>
                </tr>
              </tbody>
              <tfoot>
                <tr>
                  <th scope="row">Total</th>
                  <td>6.900</td>
                  <td>230</td>
                  <td colSpan="3">Cifras de demostración para representar la pantalla.</td>
                </tr>
              </tfoot>
            </table>
          </div>

          <div className="inventory-note">
            <span className="inventory-note__icon" aria-hidden="true">!</span>
            <p>
              Los avisos de stock bajo dependen del mínimo configurado para cada
              clasificación. La conversión mostrada utiliza 30 huevos por cubeta.
            </p>
          </div>
        </section>
      </div>

      <ChatbotFab />
    </main>
  );
}
