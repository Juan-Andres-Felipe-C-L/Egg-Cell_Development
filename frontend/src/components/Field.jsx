import { useId, useState } from "react";
import { AlertIcon, EyeIcon, EyeOffIcon } from "./Icons.jsx";

export default function Field({
  label,
  icon: Icon,
  type = "text",
  value,
  onChange,
  onBlur,
  error,
  placeholder,
  autoComplete,
  disabled,
  action,
  hint,
}) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";
  let inputType = type;
  if (isPassword) {
    if (visible) {
      inputType = "text";
    }
  }
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

  return (
    <div className="field">
      <div className="field__top">
        <label className="field__label" htmlFor={id}>
          {label}
        </label>
        {action}
      </div>
      <div className={`field__box${error ? " field__box--error" : ""}`}>
        {Icon ? <Icon className="field__icon" /> : null}
        <input
          id={id}
          className="field__input"
          type={inputType}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          autoComplete={autoComplete}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
        />
        {isPassword ? (
          <button
            type="button"
            className="field__toggle"
            onClick={() => setVisible((prev) => prev === false)}
            aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
            aria-pressed={visible}
            disabled={disabled}
          >
            {visible ? <EyeIcon /> : <EyeOffIcon />}
          </button>
        ) : null}
      </div>
      {error ? (
        <p className="field__error" id={`${id}-error`} role="alert">
          <AlertIcon width={14} height={14} />
          {error}
        </p>
      ) : hint ? (
        <p className="field__hint" id={`${id}-hint`}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}
