// Re-validación en backend: formato y coherencia (nunca confiar en el cliente)

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_REGEX = /^(?=.*[A-Z])(?=.*[0-9]).{8,}$/;

function isNonEmptyString(x) {
  return typeof x === 'string' && x.trim().length > 0;
}

function validateRegisterBody(body) {
  const errors = [];
  if (!body || typeof body !== 'object') {
    return { valid: false, errors: ['Cuerpo JSON inválido.'] };
  }

  if (!isNonEmptyString(body.username)) {
    errors.push('username inválido o vacío.');
  } else if (body.username.trim().length < 8) {
    errors.push('username debe tener al menos 8 caracteres.');
  }

  if (!isNonEmptyString(body.email)) {
    errors.push('email inválido o vacío.');
  } else if (!EMAIL_REGEX.test(body.email.trim())) {
    errors.push('email con formato inválido.');
  }

  if (!isNonEmptyString(body.password)) {
    errors.push('password inválido o vacío.');
  } else if (!PASSWORD_REGEX.test(body.password)) {
    errors.push('password debe tener al menos 8 caracteres, una mayúscula y un número.');
  }

  // Coherencia: confirmación debe coincidir exactamente con password
  if (body.password !== body.passwordConfirm) {
    errors.push('La confirmación de contraseña no coincide.');
  }

  if (body.captchaId == null || body.captchaId === '') {
    errors.push('captchaId requerido.');
  }
  const answer = body.captchaAnswer;
  if (answer === undefined || answer === null || (typeof answer !== 'number' && Number.isNaN(Number(answer)))) {
    errors.push('captchaAnswer inválido.');
  }

  return {
    valid: errors.length === 0,
    errors,
    normalized: errors.length === 0 ? {
      username: body.username.trim(),
      email: body.email.trim().toLowerCase(),
      password: body.password,
      captchaId: String(body.captchaId),
      captchaAnswer: Number(body.captchaAnswer)
    } : null
  };
}

module.exports = { validateRegisterBody };
