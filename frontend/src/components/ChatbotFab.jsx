import { useState } from "react";
import Loader from "./Loader.jsx";

export default function ChatbotFab() {
  const [loading, setLoading] = useState(false);

  function openChat(event) {
    if (event.button !== 0) {
      return;
    }
    if (event.metaKey) {
      return;
    }
    if (event.ctrlKey) {
      return;
    }
    if (event.shiftKey) {
      return;
    }
    if (event.altKey) {
      return;
    }

    event.preventDefault();

    if (loading) {
      return;
    }

    setLoading(true);
    window.setTimeout(() => {
      window.location.assign("/prototipo-chatbot");
    }, 1150);
  }

  return (
    <>
      <a
        className="chatbot-fab"
        href="/prototipo-chatbot"
        onClick={openChat}
        aria-disabled={loading ? "true" : undefined}
      >
        <span aria-hidden="true">✦</span>
        Consultar al asistente
      </a>
      {loading ? (
        <div className="prototype-loading" aria-busy="true">
          <Loader label="Cargando Chat IA" />
        </div>
      ) : null}
    </>
  );
}
