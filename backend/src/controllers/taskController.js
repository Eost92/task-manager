const taskService = require('../services/taskService');

/**
 * GET /api/tasks
 * Obtiene todas las tareas del usuario autenticado.
 */
const getTasksController = async (req, res) => {
  try {
    const { status, priority } = req.query;
    const tasks = await taskService.getTasks(req.userId, { status, priority });
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * POST /api/tasks
 * Crea una nueva tarea.
 */
const createTaskController = async (req, res) => {
  try {
    const { title, description, priority, due_date } = req.body;

    if (!title) {
      return res.status(400).json({ error: 'El título es obligatorio' });
    }

    const task = await taskService.createTask(req.userId, { title, description, priority, due_date });
    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * PUT /api/tasks/:id
 * Actualiza una tarea existente.
 */
const updateTaskController = async (req, res) => {
  try {
    const task = await taskService.updateTask(
      parseInt(req.params.id),
      req.userId,
      req.body
    );
    res.json(task);
  } catch (error) {
    res.status(404).json({ error: error.message });
  }
};

/**
 * DELETE /api/tasks/:id
 * Elimina una tarea.
 */
const deleteTaskController = async (req, res) => {
  try {
    await taskService.deleteTask(parseInt(req.params.id), req.userId);
    res.json({ message: 'Tarea eliminada correctamente' });
  } catch (error) {
    res.status(404).json({ error: error.message });
  }
};

module.exports = { getTasksController, createTaskController, updateTaskController, deleteTaskController };