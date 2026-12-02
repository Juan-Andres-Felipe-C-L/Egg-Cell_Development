import { useState } from "react";
import Field from "../components/Field.jsx";
import CodeInput from "../components/CodeInput.jsx";
import {
  AlertIcon,
  ArrowLeftIcon,
  CheckCircleIcon,
  LockIcon,
  MailIcon,
  ShieldIcon,
} from "../components/Icons.jsx";
import { signInStaff } from "../services/auth.js";
import { validateCode, validateEmail, validatePassword } from "../utils/validators.js";

export default function StaffView({ onNavigate, onAuthenticated }) {
  const [form, setForm] = useState({ email: "", password: "", code: "" });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [session, setSession] = useState(null);

  const validators = {
    email: () => validateEmail(form.email),
    password: () => validatePassword(form.password),
    code: () => validateCode(form.code),
  };

  const update = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
    if (formError) setFormError("");
  };

  const updateCode = (code) => {
    setForm((prev) => ({ ...prev, code }));
    if (errors.code) setErrors((prev) => ({ ...prev, code: "" }));
    if (formError) setFormError("");
  };

  const touch = (field) => () => {
    setErrors((prev) => ({ ...prev, [field]: validators[field]() }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = {
      email: validators.email(),
      password: validators.password(),
      code: validators.code(),
    };
    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return;

    try {
      setSubmitting(true);
      setFormError("");
      const result = await signInStaff(form);
      setSession(result);
    } catch (error) {
      const message = error.message ? error.message : "No fue posible verificar el acceso. Intenta de nuevo.";
      setFormError(message);
    } finally {
      setSubmitting(false);
    }
  };

  if (session) {
    return (
      <div className="success">
        <CheckCircleIcon className="success__icon" width={44} height={44} />
        <h2 className="success__title">Acceso verificado</h2>
        <span className={`role-badge role-badge--${session.role}`}>{session.roleLabel}</span>
        <p className="success__text">{session.roleDescription}</p>
        <ul className="perm-list" aria-label="Permisos concedidos">
          {session.permissions.map((permission) => (
            <li key={permission}>
              <CheckCircleIcon width={16} height={16} />
              {permission}
            </li>
          ))}
        </ul>
        <button
          className="btn btn--primary"
          type="button"
          onClick={() => onAuthenticated(session)}
        >
          Ingresar al panel
        </button>
      </div>
    );
  }

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <div className="notice">
        <ShieldIcon width={18} height={18} />
        <span>Área restringida. Cada intento de acceso queda registrado.</span>
      </div>

      {formError ? (
        <div className="alert alert--error" role="alert">
          <AlertIcon width={18} height={18} />
          <span>{formError}</span>
        </div>
      ) : null}

      <Field
        label="Correo del personal"
        icon={MailIcon}
        type="email"
        value={form.email}
        onChange={update("email")}
        onBlur={touch("email")}
        error={errors.email}
        placeholder="propietario@egg-cell.com"
        autoComplete="username"
        disabled={submitting}
      />

      <Field
        label="Contraseña maestra"
        icon={LockIcon}
        type="password"
        value={form.password}
        onChange={update("password")}
        onBlur={touch("password")}
        error={errors.password}
        placeholder="••••••••••••"
        autoComplete="current-password"
        disabled={submitting}
        action={
          <button
            type="button"
            className="link link--accent"
            onClick={() => onNavigate("forgot")}
            disabled={submitting}
          >
            ¿Olvidaste?
          </button>
        }
      />

      <CodeInput
        label="Código de acceso"
        value={form.code}
        onChange={updateCode}
        error={errors.code}
        disabled={submitting}
        hint="El código asignado determina tu nivel de permisos."
      />

      <button className="btn btn--primary" type="submit" disabled={submitting}>
        {submitting ? (
          <>
            <span className="spinner" aria-hidden="true" />
            Verificando acceso
          </>
        ) : (
          "Verificar y continuar"
        )}
      </button>

      <button
        type="button"
        className="link link--center link--back"
        onClick={() => onNavigate("login")}
        disabled={submitting}
      >
        <ArrowLeftIcon width={16} height={16} />
        Volver al acceso general
      </button>
    </form>
  );
}
