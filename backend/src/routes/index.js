const express = require('express');
const { registerController, loginController } = require('../controllers/authController');
const { getTasksController, createTaskController, updateTaskController, deleteTaskController } = require('../controllers/taskController');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Auth — rutas públicas
router.post('/auth/register', registerController);
router.post('/auth/login', loginController);

// Tasks — rutas protegidas
router.get('/tasks', authMiddleware, getTasksController);
router.post('/tasks', authMiddleware, createTaskController);
router.put('/tasks/:id', authMiddleware, updateTaskController);
router.delete('/tasks/:id', authMiddleware, deleteTaskController);

module.exports = router;