import { useState } from "react";
import { cerrarSesionEggCell } from "../services/eggCellAuth.js";
import Loader from "./Loader.jsx";

export default function PrototypeNavigation({ active }) {
  const [loading, setLoading] = useState(false);
  const [destination, setDestination] = useState("");

  function changePrototype(event, path, label, section) {
    event.preventDefault();

    if (loading === true) {
      return;
    }

    if (active === section) {
      return;
    }

    setDestination(label);
    setLoading(true);
    window.setTimeout(() => {
      window.location.assign(path);
    }, 1150);
  }

  function signOut() {
    cerrarSesionEggCell();
    window.location.assign("/login");
  }

  return (
    <>
      <header className="prototype-topbar">
        <a className="prototype-brand" href="/prototipo-inventario" aria-label="Egg-Cell">
          <img className="prototype-brand__mark" src="/favicon.svg?v=20261124" alt="" />
        </a>

        <nav className="prototype-nav" aria-label="Pantallas del prototipo">
          <a
            className={active === "alimentacion" ? "prototype-nav__link is-active" : "prototype-nav__link"}
            href="/prototipo-alimentacion"
            onClick={(event) => changePrototype(event, "/prototipo-alimentacion", "Alimentación", "alimentacion")}
            aria-current={active === "alimentacion" ? "page" : undefined}
          >
            Alimentación
          </a>
          <a
            className={active === "inventario" ? "prototype-nav__link is-active" : "prototype-nav__link"}
            href="/prototipo-inventario"
            onClick={(event) => changePrototype(event, "/prototipo-inventario", "Inventario", "inventario")}
            aria-current={active === "inventario" ? "page" : undefined}
          >
            Inventario
          </a>
          <a
            className={active === "lotes" ? "prototype-nav__link is-active" : "prototype-nav__link"}
            href="/prototipo-lotes"
            onClick={(event) => changePrototype(event, "/prototipo-lotes", "Lotes", "lotes")}
            aria-current={active === "lotes" ? "page" : undefined}
          >
            Lotes
          </a>
          <a
            className={active === "ficha" ? "prototype-nav__link is-active" : "prototype-nav__link"}
            href="/prototipo-detalle-lote"
            onClick={(event) => changePrototype(event, "/prototipo-detalle-lote", "Ficha técnica", "ficha")}
            aria-current={active === "ficha" ? "page" : undefined}
          >
            Ficha técnica
          </a>
          <a
            className={active === "chat" ? "prototype-nav__link is-active" : "prototype-nav__link"}
            href="/prototipo-chatbot"
            onClick={(event) => changePrototype(event, "/prototipo-chatbot", "Chat IA", "chat")}
            aria-current={active === "chat" ? "page" : undefined}
          >
            Chat IA
          </a>
        </nav>

        <span className="prototype-version">Prototipo 3</span>
        <button className="prototype-signout" type="button" onClick={signOut}>
          Cerrar sesión
        </button>
      </header>

      {loading ? (
        <div className="prototype-loading" aria-busy="true">
          <Loader label={"Cargando " + destination} />
        </div>
      ) : null}
    </>
  );
}
