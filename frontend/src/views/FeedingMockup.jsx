import PrototypeNavigation from "../components/PrototypeNavigation.jsx";
import ChatbotFab from "../components/ChatbotFab.jsx";

export default function FeedingMockup() {
  return (
    <main className="prototype-page">
      <div className="prototype-shell">
        <PrototypeNavigation active="alimentacion" />

        <section className="prototype-heading" aria-labelledby="feeding-title">
          <div>
            <p className="prototype-eyebrow">CONTROL DE LA GRANJA</p>
            <h1 id="feeding-title">Alimentación</h1>
            <p>
              Consulta la ración diaria de cada lote y planifica el alimento
              que se necesitará durante los próximos días.
            </p>
          </div>
          <span className="prototype-sample-tag">Datos de muestra</span>
        </section>

        <section className="feeding-summary" aria-label="Resumen de alimentación">
          <article className="feeding-metric feeding-metric--primary">
            <p>Requerimiento para hoy</p>
            <strong>77,6 <span>kg</span></strong>
            <small>2 lotes de ejemplo</small>
          </article>

          <article className="feeding-metric">
            <p>Proyección de 8 días</p>
            <strong>620,8 <span>kg</span></strong>
            <small>16 bultos de 40 kg</small>
          </article>

          <article className="feeding-metric feeding-metric--stock">
            <div className="feeding-stock__top">
              <p>Alimento disponible en silo</p>
              <strong>78%</strong>
            </div>
            <div className="feeding-stock__bar" role="progressbar" aria-label="Nivel de alimento en silo" aria-valuemin="0" aria-valuemax="100" aria-valuenow="78">
              <span />
            </div>
            <small>Porcentaje de ejemplo tomado de la plantilla</small>
          </article>
        </section>

        <section className="prototype-panel" aria-labelledby="feeding-lots-title">
          <div className="prototype-section-heading">
            <div>
              <p className="prototype-eyebrow">CÁLCULO DIARIO</p>
              <h2 id="feeding-lots-title">Ración por lote</h2>
            </div>
            <button className="prototype-action" type="button">Configurar raciones</button>
          </div>

          <div className="prototype-table-scroll">
            <table className="prototype-table">
              <thead>
                <tr>
                  <th scope="col">Lote</th>
                  <th scope="col">Etapa</th>
                  <th scope="col">Aves</th>
                  <th scope="col">Ración por ave</th>
                  <th scope="col">Total diario</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">
                    Lote 224-A
                    <span>Alimento Premium</span>
                  </th>
                  <td><span className="feeding-stage">Pre-postura</span></td>
                  <td>280 aves</td>
                  <td>120 g</td>
                  <td className="feeding-total">33,6 kg</td>
                </tr>
                <tr>
                  <th scope="row">
                    Lote 118-C
                    <span>Ración de ejemplo</span>
                  </th>
                  <td><span className="feeding-stage feeding-stage--postura">Postura</span></td>
                  <td>400 aves</td>
                  <td>110 g</td>
                  <td className="feeding-total">44,0 kg</td>
                </tr>
              </tbody>
              <tfoot>
                <tr>
                  <th scope="row" colSpan="4">Total diario de alimento</th>
                  <td>77,6 kg</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </section>

        <section className="feeding-footnote">
          <div className="feeding-footnote__mark" aria-hidden="true">i</div>
          <p>
            El sistema calcula el total según las aves activas de cada lote y la
            ración definida por etapa. Los valores de esta vista sirven como
            ejemplo; la ración de 120 g por ave aparece en la plantilla del proyecto.
          </p>
        </section>
      </div>

      <ChatbotFab />
    </main>
  );
}
