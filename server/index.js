require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { registerHandler, captchaHandler } = require('./handlers');
const { initDb } = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

app.get('/api/captcha', captchaHandler);
app.post('/api/register', registerHandler);

initDb()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Servidor en http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Error al conectar con MySQL:', err.message);
    console.error('Crea la base de datos y revisa .env (ver README).');
    process.exit(1);
  });
