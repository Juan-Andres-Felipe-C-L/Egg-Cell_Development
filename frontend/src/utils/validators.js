const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const ACCESS_CODE_LENGTH = 8;

export function validateCode(value) {
  if (value.length === 0) return "Ingresa el código de acceso.";
  if (value.length < ACCESS_CODE_LENGTH) {
    return `Completa los ${ACCESS_CODE_LENGTH} caracteres del código de acceso.`;
  }
  return "";
}

export function validateEmail(value) {
  if (value.trim().length === 0) return "Escribe tu correo electrónico.";
  if (EMAIL_PATTERN.test(value.trim()) === false) return "Escribe un correo electrónico válido.";
  return "";
}

export function validatePassword(value) {
  if (value.length === 0) return "Escribe tu contraseña.";
  if (value.length < 8) return "La contraseña debe tener al menos 8 caracteres.";
  return "";
}

export function validateStrongPassword(value) {
  const base = validatePassword(value);
  if (base) return base;
  if (/[A-Z]/.test(value) === false) return "Incluye al menos una letra mayúscula.";
  if (/[a-z]/.test(value) === false) return "Incluye al menos una letra minúscula.";
  if (/\d/.test(value) === false) return "Incluye al menos un número.";
  return "";
}

export function validateName(value) {
  if (value.trim().length === 0) return "Escribe tu nombre completo.";
  if (value.trim().length < 3) return "Escribe tu nombre completo.";
  return "";
}

export function validateConfirm(password, confirm) {
  if (confirm.length === 0) return "Confirma tu contraseña.";
  if (password !== confirm) return "Las contraseñas no coinciden.";
  return "";
}

export function passwordStrength(value) {
  let score = 0;
  if (value.length >= 8) score += 1;
  if (/[A-Z]/.test(value)) {
    if (/[a-z]/.test(value)) score += 1;
  }
  if (/\d/.test(value)) score += 1;
  if (/[^A-Za-z0-9]/.test(value)) score += 1;
  return score;
}
