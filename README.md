# Práctica: Validación de Formularios — Registro Ciber-Ciudadanos

Formulario de registro con validación en frontend (Vue.js + HTML5), backend (Node.js + Express) y **MySQL** para comprobar datos únicos. Incluye captcha simple tipo desafío-respuesta.

## Requisitos

- Node.js 18+
- **MySQL** (local o remoto)

## 1. Base de datos MySQL

Crea la base de datos (el servidor crea la tabla `usuarios` al arrancar):

```sql
CREATE DATABASE IF NOT EXISTS ciber_ciudadanos
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```

## 2. Variables de entorno (opcional)

Copia `.env.example` a `.env` y ajusta los valores de MySQL:

```bash
cp .env.example .env
```

- `MYSQL_HOST` — por defecto `localhost`
- `MYSQL_USER` — por defecto `root`
- `MYSQL_PASSWORD` — contraseña de MySQL
- `MYSQL_DATABASE` — por defecto `ciber_ciudadanos`
- `PORT` — puerto del servidor (por defecto 3000)

## 3. Instalar y ejecutar

```bash
npm install
npm run server
```

Abre en el navegador: **http://localhost:3000**

---

## Contenido de la práctica

### Frontend (Vue.js + HTML5)

- **HTML5:** `required`, `type="email"`, `minlength="8"` en usuario y contraseña.
- **Regex en JavaScript:** contraseña con al menos una mayúscula y un número:  
  `^(?=.*[A-Z])(?=.*[0-9]).{8,}$`
- **UX:** el botón de envío se deshabilita (`:disabled="!formValid"`) si el formulario es inválido.

### Backend (Node.js + Express)

- **Datos únicos:** MySQL para comprobar si el **email** (y el **username**) ya existen antes de insertar.
- **Formato:** re-validación del JSON en `validate.js` (por si se usa Postman u otro cliente).
- **Coherencia:** comprobación de que `password` y `passwordConfirm` coinciden exactamente.

### Verificación humana (captcha simple)

- Desafío-respuesta lógico: pregunta del tipo *“¿Cuánto es 5 + 3?”*.
- El servidor genera la pregunta y la respuesta correcta; el cliente envía `captchaId` y `captchaAnswer`.
- El backend verifica la respuesta antes de registrar.
