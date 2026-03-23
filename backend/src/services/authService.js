const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/database');

/**
 * Registra un nuevo usuario en la base de datos.
 * @param {string} name - Nombre del usuario
 * @param {string} email - Email único del usuario
 * @param {string} password - Contraseña en texto plano
 * @returns {Promise<{token: string, user: object}>}
 */
const register = async (name, email, password) => {
  const existing = await pool.query(
    'SELECT id FROM users WHERE email = $1',
    [email]
  );

  if (existing.rows.length > 0) {
    throw new Error('El email ya está registrado');
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  const result = await pool.query(
    'INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING id, name, email',
    [name, email, hashedPassword]
  );

  const user = result.rows[0];
  const token = generateToken(user.id);

  return { token, user };
};

/**
 * Autentica un usuario con email y contraseña.
 * @param {string} email
 * @param {string} password
 * @returns {Promise<{token: string, user: object}>}
 */
const login = async (email, password) => {
  const result = await pool.query(
    'SELECT id, name, email, password FROM users WHERE email = $1',
    [email]
  );

  const user = result.rows[0];

  if (!user) {
    throw new Error('Credenciales incorrectas');
  }

  const isValid = await bcrypt.compare(password, user.password);

  if (!isValid) {
    throw new Error('Credenciales incorrectas');
  }

  const token = generateToken(user.id);
  const { password: _, ...userWithoutPassword } = user;

  return { token, user: userWithoutPassword };
};

/**
 * Genera un token JWT firmado.
 * @param {number} userId
 * @returns {string}
 */
const generateToken = (userId) => {
  return jwt.sign(
    { userId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN }
  );
};

module.exports = { register, login };