const { validateRegisterBody } = require('./validate');
const { emailExists, usernameExists, insertUser } = require('./db');
const { generate, verify } = require('./captcha');

// En ejercicio académico guardamos contraseña hasheada; aquí simplificado con placeholder.
// En producción usar bcrypt: const hash = await bcrypt.hash(password, 10);
function hashPassword(password) {
  return `${Buffer.from(password, 'utf8').toString('base64')}`;
}

function captchaHandler(req, res) {
  try {
    const { id, question } = generate();
    res.json({ id, question });
  } catch (e) {
    res.status(500).json({ error: 'Error al generar captcha' });
  }
}

async function registerHandler(req, res) {
  try {
    const validation = validateRegisterBody(req.body);
    if (!validation.valid) {
      return res.status(400).json({
        ok: false,
        message: validation.errors[0] || 'Datos inválidos.',
        errors: validation.errors
      });
    }

    const { username, email, password, captchaId, captchaAnswer } = validation.normalized;

    const captchaResult = verify(captchaId, captchaAnswer);
    if (!captchaResult.valid) {
      return res.status(400).json({
        ok: false,
        message: 'Prueba de humanidad incorrecta o caducada. Responde de nuevo.',
        captchaInvalid: true
      });
    }

    const emailTaken = await emailExists(email);
    if (emailTaken) {
      return res.status(409).json({
        ok: false,
        message: 'Ese email ya está registrado.'
      });
    }

    const userTaken = await usernameExists(username);
    if (userTaken) {
      return res.status(409).json({
        ok: false,
        message: 'Ese nombre de usuario ya está en uso.'
      });
    }

    const passwordHash = hashPassword(password);
    await insertUser(username, email, passwordHash);

    res.status(201).json({
      ok: true,
      message: 'Registro completado. Ya eres un Ciber-Ciudadano.'
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, message: 'Error en el servidor.' });
  }
}

module.exports = { registerHandler, captchaHandler };
