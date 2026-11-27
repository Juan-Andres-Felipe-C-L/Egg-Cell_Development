export default function Logo({ variant = "light" }) {
  return (
    <div className={`logo logo--${variant}`}>
      <img
        className="logo__image"
        src="/egg-cell-logo.svg"
        alt="Egg-Cell, gestión inteligente avícola"
      />
    </div>
  );
}
