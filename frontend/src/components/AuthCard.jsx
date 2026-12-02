import Logo from "./Logo.jsx";
import Loader from "./Loader.jsx";
import { ShieldIcon } from "./Icons.jsx";

export default function AuthCard({
  loading,
  loadingLabel,
  viewKey,
  theme = "light",
  title,
  subtitle,
  children,
}) {
  return (
    <main className={`auth auth--${theme}`}>
      {viewKey === "staff" ? (
        <div className="staff-layout">
          <aside className="staff-promo" aria-label="Cuidado avícola">
            <Logo variant={theme} size={116} />
            <p className="staff-promo__quote">
              El cuidado responsable de cada ave fortalece toda la granja.
            </p>
            <span className="staff-promo__caption">Cuidado avícola, todos los días</span>
          </aside>
          <section className="card" aria-busy={loading}>
            {renderCardContent()}
          </section>
        </div>
      ) : (
        <section className="card" aria-busy={loading}>
          {renderCardContent()}
        </section>
      )}
    </main>
  );

  function renderCardContent() {
    return (
      <>
        <div className="card__body">
          {loading ? (
            <div className="card__stage" key="loader">
              <Loader label={loadingLabel} />
            </div>
          ) : (
            <div className="card__stage" key={viewKey}>
              <header className="card__header">
                <Logo variant={theme} />
                <h1 className="card__title">{title}</h1>
                <p className="card__subtitle">{subtitle}</p>
              </header>
              <hr className="card__divider" />
              {children}
            </div>
          )}
        </div>
        <footer className="card__footer">
          <ShieldIcon width={16} height={16} />
          <span>Sesión cifrada de extremo a extremo</span>
        </footer>
      </>
    );
  }
}
