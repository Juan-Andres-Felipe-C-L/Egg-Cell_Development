import { useState } from "react";
import Field from "../components/Field.jsx";
import {
  AlertIcon,
  CheckCircleIcon,
  LockIcon,
  MailIcon,
  UserIcon,
} from "../components/Icons.jsx";
import { registerAdmin } from "../services/auth.js";
import {
  passwordStrength,
  validateConfirm,
  validateEmail,
  validateName,
  validateStrongPassword,
} from "../utils/validators.js";

const STRENGTH_LABELS = ["Muy débil", "Débil", "Aceptable", "Buena", "Fuerte"];

export default function RegisterView({ onNavigate }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirm: "",
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState(false);

  const validators = {
    name: () => validateName(form.name),
    email: () => validateEmail(form.email),
    password: () => validateStrongPassword(form.password),
    confirm: () => validateConfirm(form.password, form.confirm),
  };

  const update = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
    if (formError) setFormError("");
  };

  const touch = (field) => () => {
    setErrors((prev) => ({ ...prev, [field]: validators[field]() }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = {
      name: validators.name(),
      email: validators.email(),
      password: validators.password(),
      confirm: validators.confirm(),
    };
    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return;

    try {
      setSubmitting(true);
      setFormError("");
      await registerAdmin(form);
      setCreated(true);
    } catch (error) {
      const message = error.message ? error.message : "No fue posible crear la cuenta. Intenta de nuevo.";
      setFormError(message);
    } finally {
      setSubmitting(false);
    }
  };

  if (created) {
    return (
      <div className="success">
        <CheckCircleIcon className="success__icon" width={44} height={44} />
        <h2 className="success__title">Cuenta creada</h2>
        <p className="success__text">
          La cuenta de administrador para <strong>{form.email}</strong> fue registrada.
          Ya puedes ingresar al panel seguro.
        </p>
        <button className="btn btn--primary" type="button" onClick={() => onNavigate("login")}>
          Ir al inicio de sesión
        </button>
      </div>
    );
  }

  const score = passwordStrength(form.password);

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      {formError ? (
        <div className="alert alert--error" role="alert">
          <AlertIcon width={18} height={18} />
          <span>{formError}</span>
        </div>
      ) : null}

      <Field
        label="Nombre completo"
        icon={UserIcon}
        value={form.name}
        onChange={update("name")}
        onBlur={touch("name")}
        error={errors.name}
        placeholder="Juan Pérez"
        autoComplete="name"
        disabled={submitting}
      />

      <Field
        label="Correo electrónico del administrador"
        icon={MailIcon}
        type="email"
        value={form.email}
        onChange={update("email")}
        onBlur={touch("email")}
        error={errors.email}
        placeholder="admin@eggcell.local"
        autoComplete="email"
        disabled={submitting}
      />

      <div>
        <Field
          label="Contraseña maestra"
          icon={LockIcon}
          type="password"
          value={form.password}
          onChange={update("password")}
          onBlur={touch("password")}
          error={errors.password}
          placeholder="••••••••••••"
          autoComplete="new-password"
          disabled={submitting}
        />
        {form.password ? (
          <div className="strength" aria-live="polite">
            <div className="strength__bars">
              {[1, 2, 3, 4].map((level) => (
                <span
                  key={level}
                  className={`strength__bar${score >= level ? ` strength__bar--${score}` : ""}`}
                />
              ))}
            </div>
            <span className="strength__label">{STRENGTH_LABELS[score]}</span>
          </div>
        ) : null}
      </div>

      <Field
        label="Confirmar contraseña"
        icon={LockIcon}
        type="password"
        value={form.confirm}
        onChange={update("confirm")}
        onBlur={touch("confirm")}
        error={errors.confirm}
        placeholder="••••••••••••"
        autoComplete="new-password"
        disabled={submitting}
      />

      <button className="btn btn--primary" type="submit" disabled={submitting}>
        {submitting ? (
          <>
            <span className="spinner" aria-hidden="true" />
            Creando cuenta
          </>
        ) : (
          "Crear cuenta segura"
        )}
      </button>

      <p className="form__switch">
        ¿Ya tienes una cuenta?{" "}
        <button
          type="button"
          className="link"
          onClick={() => onNavigate("login")}
          disabled={submitting}
        >
          Iniciar sesión
        </button>
      </p>
    </form>
  );
}
