const { pool } = require('../config/database');

/**
 * Obtiene todas las tareas de un usuario con filtros opcionales.
 * @param {number} userId
 * @param {object} filters - { status, priority }
 * @returns {Promise<Array>}
 */
const getTasks = async (userId, filters = {}) => {
  let query = 'SELECT * FROM tasks WHERE user_id = $1';
  const params = [userId];
  let paramIndex = 2;

  if (filters.status) {
    query += ` AND status = $${paramIndex++}`;
    params.push(filters.status);
  }

  if (filters.priority) {
    query += ` AND priority = $${paramIndex++}`;
    params.push(filters.priority);
  }

  query += ' ORDER BY created_at DESC';

  const result = await pool.query(query, params);
  return result.rows;
};

/**
 * Crea una nueva tarea para el usuario.
 * @param {number} userId
 * @param {object} data - { title, description, priority, due_date }
 * @returns {Promise<object>}
 */
const createTask = async (userId, data) => {
  const { title, description, priority = 'medium', due_date } = data;

  const result = await pool.query(
    `INSERT INTO tasks (user_id, title, description, priority, due_date)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [userId, title, description, priority, due_date]
  );

  return result.rows[0];
};

/**
 * Actualiza una tarea existente verificando que pertenece al usuario.
 * @param {number} taskId
 * @param {number} userId
 * @param {object} data - Campos a actualizar
 * @returns {Promise<object>}
 */
const updateTask = async (taskId, userId, data) => {
  const { title, description, status, priority, due_date } = data;

  const result = await pool.query(
    `UPDATE tasks
     SET title = COALESCE($1, title),
         description = COALESCE($2, description),
         status = COALESCE($3, status),
         priority = COALESCE($4, priority),
         due_date = COALESCE($5, due_date)
     WHERE id = $6 AND user_id = $7
     RETURNING *`,
    [title, description, status, priority, due_date, taskId, userId]
  );

  if (result.rows.length === 0) {
    throw new Error('Tarea no encontrada');
  }

  return result.rows[0];
};

/**
 * Elimina una tarea verificando que pertenece al usuario.
 * @param {number} taskId
 * @param {number} userId
 * @returns {Promise<void>}
 */
const deleteTask = async (taskId, userId) => {
  const result = await pool.query(
    'DELETE FROM tasks WHERE id = $1 AND user_id = $2 RETURNING id',
    [taskId, userId]
  );

  if (result.rows.length === 0) {
    throw new Error('Tarea no encontrada');
  }
};

module.exports = { getTasks, createTask, updateTask, deleteTask };