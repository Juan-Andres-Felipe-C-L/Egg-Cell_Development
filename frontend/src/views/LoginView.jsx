import { useState } from "react";
import Field from "../components/Field.jsx";
import { AlertIcon, LockIcon, MailIcon, ShieldIcon } from "../components/Icons.jsx";
import { signIn } from "../services/auth.js";
import { validateEmail, validatePassword } from "../utils/validators.js";

export default function LoginView({ onNavigate, onAuthenticated }) {
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const validators = {
    email: () => validateEmail(form.email),
    password: () => validatePassword(form.password),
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
      email: validators.email(),
      password: validators.password(),
    };
    setErrors(nextErrors);
    if (nextErrors.email) return;
    if (nextErrors.password) return;

    try {
      setSubmitting(true);
      setFormError("");
      const session = await signIn({ user: form.email, password: form.password });
      onAuthenticated(session);
    } catch (error) {
      const message = error.message ? error.message : "No fue posible iniciar sesión. Intenta de nuevo.";
      setFormError(message);
    } finally {
      setSubmitting(false);
    }
  };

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
        value={form.email}
        onChange={update("email")}
        onBlur={touch("email")}
        error={errors.email}
        placeholder="admin@egg-cell.com"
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

      <button className="btn btn--primary" type="submit" disabled={submitting}>
        {submitting ? (
          <>
            <span className="spinner" aria-hidden="true" />
            Verificando credenciales
          </>
        ) : (
          "Ingresar al panel seguro"
        )}
      </button>

      <p className="form__switch">
        ¿No tienes una cuenta?{" "}
        <button
          type="button"
          className="link"
          onClick={() => onNavigate("register")}
          disabled={submitting}
        >
          Solicitar acceso
        </button>
      </p>

      <button
        type="button"
        className="staff-link"
        onClick={() => onNavigate("staff")}
        disabled={submitting}
      >
        <ShieldIcon width={16} height={16} />
        Acceso para administrador o propietario
      </button>
    </form>
  );
}
