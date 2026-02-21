const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.MYSQL_HOST || 'localhost',
  user: process.env.MYSQL_USER || 'root',
  password: process.env.MYSQL_PASSWORD || '',
  database: process.env.MYSQL_DATABASE || 'ciber_ciudadanos',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

async function initDb() {
  const conn = await pool.getConnection();
  try {
    await conn.query(`
      CREATE TABLE IF NOT EXISTS usuarios (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(64) NOT NULL UNIQUE,
        email VARCHAR(255) NOT NULL UNIQUE,
        password_hash VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
  } finally {
    conn.release();
  }
}

async function emailExists(email) {
  const [rows] = await pool.query(
    'SELECT 1 FROM usuarios WHERE email = ? LIMIT 1',
    [email]
  );
  return rows.length > 0;
}

async function usernameExists(username) {
  const [rows] = await pool.query(
    'SELECT 1 FROM usuarios WHERE username = ? LIMIT 1',
    [username]
  );
  return rows.length > 0;
}

async function insertUser(username, email, passwordHash) {
  const [result] = await pool.query(
    'INSERT INTO usuarios (username, email, password_hash) VALUES (?, ?, ?)',
    [username, email, passwordHash]
  );
  return result.insertId;
}

module.exports = { pool, initDb, emailExists, usernameExists, insertUser };
