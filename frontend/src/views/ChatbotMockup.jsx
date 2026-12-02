import PrototypeNavigation from "../components/PrototypeNavigation.jsx";

export default function ChatbotMockup() {
  const fechaHora = new Intl.DateTimeFormat("es-CO", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date());

  return (
    <main className="chatbot-page">
      <div className="chatbot-shell">
        <PrototypeNavigation active="chat" />


        <section className="chatbot-intro" aria-labelledby="chatbot-title">
          <p className="chatbot-eyebrow">ASISTENTE DE GRANJA</p>
          <h1 id="chatbot-title">Consulta la información de tu granja.</h1>
          <p>
            Escribe una pregunta. Las consultas disponibles dependen
            del perfil de quien inicia sesión.
          </p>
        </section>

        <section className="chatbot-panel" aria-label="Conversación con Egg-Cell">
          <div className="chatbot-panel__header">
            <div className="chatbot-assistant">
              <img className="chatbot-assistant__mark" src="/favicon.svg?v=20261124" alt="" />
              <div>
                <h2>Asistente Egg-Cell</h2>
                <p>Consultas de la granja</p>
              </div>
            </div>
            <button className="chatbot-new" type="button">
              <span aria-hidden="true">+</span>
              Nueva conversación
            </button>
          </div>

          <ol className="chatbot-conversation">
            <li className="chatbot-message chatbot-message--assistant">
              <img className="chatbot-avatar chatbot-avatar--assistant" src="/favicon.svg?v=20261124" alt="" />
              <div className="chatbot-message__content">
                <p className="chatbot-message__author">Egg-Cell <span>Asistente</span></p>
                <div className="chatbot-bubble chatbot-bubble--assistant">
                  Hola. Puedes preguntar por los datos de la granja disponibles
                  para tu perfil.
                </div>
              </div>
            </li>

            <li className="chatbot-message chatbot-message--user">
              <div className="chatbot-message__content chatbot-message__content--user">
                <p className="chatbot-message__author chatbot-message__author--user">Tú</p>
                <div className="chatbot-bubble chatbot-bubble--user">
                  ¿Cuántas cubetas de AAA tenemos?
                </div>
                <p className="chatbot-message__time">Consulta de ejemplo</p>
              </div>
              <span className="chatbot-avatar chatbot-avatar--user" aria-hidden="true">T</span>
            </li>

            <li className="chatbot-message chatbot-message--assistant">
              <img className="chatbot-avatar chatbot-avatar--assistant" src="/favicon.svg?v=20261124" alt="" />
              <div className="chatbot-message__content">
                <p className="chatbot-message__author">Egg-Cell <span>Respuesta de ejemplo</span></p>
                <div className="chatbot-bubble chatbot-bubble--assistant">
                  Actualmente hay 45 cubetas disponibles de la clasificación AAA.
                </div>
                <time className="chatbot-message__time">{fechaHora}</time>
              </div>
            </li>
          </ol>

          <form className="chatbot-composer">
            <label className="chatbot-sr-only" htmlFor="chatbot-question">
              Escribe una pregunta sobre la granja
            </label>
            <div className="chatbot-composer__field">
              <textarea
                id="chatbot-question"
                name="question"
                maxLength={300}
                rows={1}
                placeholder="Escribe tu pregunta aquí…"
              />
              <button className="chatbot-send" type="button">
                Enviar
                <span aria-hidden="true">↑</span>
              </button>
            </div>
            <div className="chatbot-composer__footer">
              <span>Máximo 300 caracteres</span>
              <span>Las respuestas muestran la fecha y hora de consulta</span>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}
