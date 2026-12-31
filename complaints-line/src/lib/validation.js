const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CI_REGEX = /^\d{5,10}$/;

const PASSWORD_POLICY_ERROR =
  'La contraseña debe tener al menos 8 caracteres, con mayúscula, minúscula, número y símbolo.';

function asTrimmedString(value) {
  if (value === null || value === undefined) return '';
  return String(value).trim();
}

function isBlank(value) {
  return asTrimmedString(value) === '';
}

export function isValidEmail(value) {
  return EMAIL_REGEX.test(String(value ?? '').trim().toLowerCase());
}

export function isValidCi(value) {
  return CI_REGEX.test(asTrimmedString(value));
}

export function validatePassword(value) {
  const password = String(value ?? '');

  if (password.length < 8) return PASSWORD_POLICY_ERROR;
  if (!/[A-Z]/.test(password)) return PASSWORD_POLICY_ERROR;
  if (!/[a-z]/.test(password)) return PASSWORD_POLICY_ERROR;
  if (!/\d/.test(password)) return PASSWORD_POLICY_ERROR;
  if (!/[^A-Za-z0-9\s]/.test(password)) return PASSWORD_POLICY_ERROR;

  return null;
}

export function validateLoginForm({ identifier, password } = {}) {
  const errors = {};

  if (isBlank(identifier)) {
    errors.identifier = 'Ingresa tu cédula o correo.';
  }
  if (isBlank(password)) {
    errors.password = 'Ingresa tu contraseña.';
  }

  return errors;
}

export function validateRegisterForm({
  name,
  lastname,
  ci,
  email,
  password,
  confirmPassword,
} = {}) {
  const errors = {};

  if (isBlank(name)) {
    errors.name = 'Ingresa tu nombre.';
  }
  if (isBlank(lastname)) {
    errors.lastname = 'Ingresa tu apellido.';
  }
  if (isBlank(ci)) {
    errors.ci = 'Ingresa tu cédula.';
  } else if (!isValidCi(ci)) {
    errors.ci = 'La cédula debe tener entre 5 y 10 dígitos numéricos.';
  }
  if (isBlank(email)) {
    errors.email = 'Ingresa tu correo electrónico.';
  } else if (!isValidEmail(email)) {
    errors.email = 'Ingresa un correo electrónico válido.';
  }

  const passwordError = validatePassword(password);
  if (passwordError) {
    errors.password = passwordError;
  }

  if (isBlank(confirmPassword)) {
    errors.confirmPassword = 'Ingresa nuevamente tu contraseña.';
  } else if (String(confirmPassword) !== String(password ?? '')) {
    errors.confirmPassword = 'Las contraseñas no coinciden.';
  }

  return errors;
}

export function validateForgotPasswordForm({ email } = {}) {
  const errors = {};

  if (isBlank(email)) {
    errors.email = 'Ingresa tu correo electrónico.';
  } else if (!isValidEmail(email)) {
    errors.email = 'Ingresa un correo electrónico válido.';
  }

  return errors;
}

export function validateComplaintForm({
  description,
  typeId,
  locationLat,
  locationLon,
} = {}) {
  const errors = {};
  const trimmedDescription = asTrimmedString(description);

  if (trimmedDescription === '') {
    errors.description = 'La descripción es obligatoria.';
  } else if (trimmedDescription.length < 10) {
    errors.description = 'La descripción debe tener al menos 10 caracteres.';
  } else if (trimmedDescription.length > 2000) {
    errors.description = 'La descripción no puede superar los 2000 caracteres.';
  }

  if (isBlank(typeId)) {
    errors.typeId = 'Selecciona un tipo de queja.';
  }

  const hasLocation =
    typeof locationLat === 'number' &&
    typeof locationLon === 'number' &&
    Number.isFinite(locationLat) &&
    Number.isFinite(locationLon);

  if (!hasLocation) {
    errors.location = 'Marca la ubicación en el mapa o usa "Usar mi ubicación".';
  }

  return errors;
}

export function validateProfileForm({ name, lastname, email } = {}) {
  const errors = {};

  if (isBlank(name)) {
    errors.name = 'Ingresa tu nombre.';
  }
  if (isBlank(lastname)) {
    errors.lastname = 'Ingresa tu apellido.';
  }
  if (isBlank(email)) {
    errors.email = 'Ingresa tu correo electrónico.';
  } else if (!isValidEmail(email)) {
    errors.email = 'Ingresa un correo electrónico válido.';
  }

  return errors;
}

export function validateChangePasswordForm({
  currentPassword,
  newPassword,
  confirmPassword,
} = {}) {
  const errors = {};

  if (isBlank(currentPassword)) {
    errors.currentPassword = 'Ingresa tu contraseña actual.';
  }

  const newPasswordError = validatePassword(newPassword);
  if (newPasswordError) {
    errors.newPassword = newPasswordError;
  }

  if (isBlank(confirmPassword)) {
    errors.confirmPassword = 'Ingresa nuevamente tu contraseña.';
  } else if (String(confirmPassword) !== String(newPassword ?? '')) {
    errors.confirmPassword = 'Las contraseñas no coinciden.';
  }

  return errors;
}

export function hasErrors(errorsObject) {
  if (!errorsObject || typeof errorsObject !== 'object') return false;
  return Object.keys(errorsObject).length > 0;
}
