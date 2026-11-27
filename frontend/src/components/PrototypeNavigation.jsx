import { cerrarSesionEggCell } from "../services/eggCellAuth.js";

export default function PrototypeNavigation({ active }) {
  function signOut() {
    cerrarSesionEggCell();
    window.location.assign("/login");
  }

  return (
    <>
      <header className="prototype-topbar">
        <a className="prototype-brand" href="/prototipo-lotes" aria-label="Egg-Cell">
          <img className="prototype-brand__mark" src="/favicon.svg?v=20261124" alt="" />
        </a>

        <nav className="prototype-nav" aria-label="Pantallas del prototipo">
          <a
            className={active === "lotes" ? "prototype-nav__link is-active" : "prototype-nav__link"}
            href="/prototipo-lotes"
            aria-current={active === "lotes" ? "page" : undefined}
          >
            Lotes
          </a>
        </nav>

        <span className="prototype-version">Prototipo 3</span>
        <button className="prototype-signout" type="button" onClick={signOut}>
          Cerrar sesión
        </button>
      </header>

    </>
  );
}
