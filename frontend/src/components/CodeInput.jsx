import { Fragment, useId, useRef } from "react";
import { AlertIcon } from "./Icons.jsx";
import { ACCESS_CODE_LENGTH } from "../utils/validators.js";

const sanitize = (text) => text.toUpperCase().replace(/[^A-Z0-9]/g, "");

export default function CodeInput({
  label,
  value,
  onChange,
  error,
  disabled,
  hint,
  length = ACCESS_CODE_LENGTH,
}) {
  const id = useId();
  const refs = useRef([]);
  const half = Math.floor(length / 2);
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

  const focusAt = (index) => {
    const target = refs.current[Math.max(0, Math.min(length - 1, index))];
    if (target) target.focus();
  };

  const handleChange = (index) => (event) => {
    const raw = event.target.value;
    if (raw === "") {
      onChange(value.slice(0, index) + value.slice(index + 1));
      return;
    }
    const incoming = sanitize(raw);
    if (incoming.length === 0) return;
    const at = Math.min(index, value.length);
    let chunk = incoming;
    if (value[at] !== undefined) {
      if (incoming.length > 1) {
        const replacement = incoming.replace(value[at], "").charAt(0);
        chunk = replacement.length > 0 ? replacement : value[at];
      }
    }
    const next = (value.slice(0, at) + chunk + value.slice(at + 1)).slice(0, length);
    onChange(next);
    focusAt(at + chunk.length);
  };

  const handleKeyDown = (index) => (event) => {
    if (event.key === "Backspace") {
      if (value[index] === undefined) {
        if (index > 0) {
          event.preventDefault();
          onChange(value.slice(0, index - 1) + value.slice(index));
          focusAt(index - 1);
        }
      }
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      focusAt(index - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      focusAt(index + 1);
    }
  };

  const handlePaste = (index) => (event) => {
    event.preventDefault();
    const text = sanitize(event.clipboardData.getData("text"));
    if (text.length === 0) return;
    const at = Math.min(index, value.length);
    const next = (value.slice(0, at) + text).slice(0, length);
    onChange(next);
    focusAt(next.length);
  };

  return (
    <div className="field">
      <div className="field__top">
        <span className="field__label" id={`${id}-label`}>
          {label}
        </span>
      </div>
      <div
        className={`code${error ? " code--error" : ""}`}
        role="group"
        aria-labelledby={`${id}-label`}
        aria-describedby={describedBy}
      >
        {Array.from({ length }, (_, index) => (
          <Fragment key={index}>
            {index === half ? (
              <span className="code__dash" aria-hidden="true">
                –
              </span>
            ) : null}
            <input
              ref={(element) => {
                refs.current[index] = element;
              }}
              className={`code__cell${value[index] ? " code__cell--filled" : ""}`}
              value={index < value.length ? value[index] : ""}
              onChange={handleChange(index)}
              onKeyDown={handleKeyDown(index)}
              onPaste={handlePaste(index)}
              onFocus={(event) => event.target.select()}
              disabled={disabled}
              inputMode="text"
              autoCapitalize="characters"
              autoComplete={index === 0 ? "one-time-code" : "off"}
              spellCheck={false}
              aria-label={`Carácter ${index + 1} de ${length} del código de acceso`}
              aria-invalid={Boolean(error)}
            />
          </Fragment>
        ))}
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
