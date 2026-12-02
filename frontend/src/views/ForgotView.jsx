import { useState } from "react";
import Field from "../components/Field.jsx";
import {
  AlertIcon,
  ArrowLeftIcon,
  CheckCircleIcon,
  MailIcon,
} from "../components/Icons.jsx";
import { requestPasswordReset } from "../services/auth.js";
import { validateEmail } from "../utils/validators.js";

export default function ForgotView({ onNavigate }) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validation = validateEmail(email);
    setError(validation);
    if (validation) return;

    try {
      setSubmitting(true);
      setFormError("");
      await requestPasswordReset({ email });
      setSent(true);
    } catch (err) {
      const message = err.message ? err.message : "No fue posible enviar la solicitud de recuperación. Intenta de nuevo.";
      setFormError(message);
    } finally {
      setSubmitting(false);
    }
  };

  if (sent) {
    return (
      <div className="success">
        <CheckCircleIcon className="success__icon" width={44} height={44} />
        <h2 className="success__title">Revisa tu correo</h2>
        <p className="success__text">
          Si <strong>{email}</strong> pertenece a una cuenta de administrador, recibirás un enlace
          de recuperación en unos minutos.
        </p>
        <button className="btn btn--primary" type="button" onClick={() => onNavigate("login")}>
          Volver al inicio de sesión
        </button>
        <button
          type="button"
          className="link link--center"
          onClick={() => {
            setSent(false);
            setEmail("");
          }}
        >
          Usar otro correo
        </button>
      </div>
    );
  }

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      {formError ? (
        <div className="alert alert--error" role="alert">
          <AlertIcon width={18} height={18} />
          <span>{formError}</span>
        </div>
      ) : null}

      <Field
        label="Correo electrónico del administrador"
        icon={MailIcon}
        type="email"
        value={email}
        onChange={(event) => {
          setEmail(event.target.value);
          if (error) setError("");
          if (formError) setFormError("");
        }}
        onBlur={() => setError(validateEmail(email))}
        error={error}
        placeholder="admin@eggcell.local"
        autoComplete="email"
        disabled={submitting}
      />

      <button className="btn btn--primary" type="submit" disabled={submitting}>
        {submitting ? (
          <>
            <span className="spinner" aria-hidden="true" />
            Enviando enlace
          </>
        ) : (
          "Enviar enlace de recuperación"
        )}
      </button>

      <button
        type="button"
        className="link link--center link--back"
        onClick={() => onNavigate("login")}
        disabled={submitting}
      >
        <ArrowLeftIcon width={16} height={16} />
        Volver al inicio de sesión
      </button>
    </form>
  );
}
