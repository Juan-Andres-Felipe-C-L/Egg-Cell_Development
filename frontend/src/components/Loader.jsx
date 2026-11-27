import { useRef } from "react";

export default function Loader({ label = "Cargando Egg-Cell" }) {
  const animationRun = useRef(`${Date.now()}-${Math.random().toString(36).slice(2)}`).current;

  return (
    <div className="loader" role="status" aria-live="polite">
      <div className="loader__egg" aria-hidden="true">
        <img className="loader__logo" src={`/loader.svg?run=${animationRun}`} alt="" />
      </div>
      <p className="loader__label">
        {label}
        <span className="loader__dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      </p>
      <div className="loader__bar" aria-hidden="true">
        <span />
      </div>
    </div>
  );
}
