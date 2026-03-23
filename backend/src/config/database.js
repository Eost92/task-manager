const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

/**
 * Verifica la conexión con la base de datos.
 * @returns {Promise<void>}
 */
const connectDB = async () => {
  try {
    await pool.query('SELECT 1');
    console.log('PostgreSQL conectado correctamente');
  } catch (error) {
    console.error('Error al conectar con PostgreSQL:', error.message);
    process.exit(1);
  }
};

module.exports = { pool, connectDB };