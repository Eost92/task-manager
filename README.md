# Task Manager

Aplicación full stack para gestión de tareas con autenticación de usuarios.

**Autor:** Ernesto  
**Email:** ebarcina92@gmail.com

---

## Tecnologías

- **Frontend:** React, React Router, Axios
- **Backend:** Node.js, Express
- **Base de datos:** PostgreSQL (via Docker)
- **Autenticación:** JWT

---

## Requisitos previos

Instala estas herramientas antes de empezar:

| Herramienta | Descarga | Para qué sirve |
|-------------|----------|----------------|
| Node.js LTS | nodejs.org/es | Ejecutar el backend y frontend |
| Docker Desktop | docker.com/products/docker-desktop | Ejecutar PostgreSQL sin instalarlo |
| Git | git-scm.com | Clonar el repositorio |

> Durante la instalación de Docker activa la opción **WSL2** si estás en Windows.

---

## Instalación paso a paso

### 1. Clonar el repositorio

```bash
git clone https://github.com/tu-usuario/task-manager.git
cd task-manager
```

### 2. Iniciar la base de datos con Docker

```bash
docker run --name postgres-taskmanager -e POSTGRES_PASSWORD=admin1234 -e POSTGRES_DB=task_manager -p 5432:5432 -d postgres:16
```

Verifica que está corriendo:
```bash
docker ps
```

Debes ver `postgres-taskmanager` con estado `Up`.

### 3. Crear las tablas

```bash
docker exec -it postgres-taskmanager psql -U postgres -d task_manager -c "CREATE TABLE IF NOT EXISTS users (id SERIAL PRIMARY KEY, name VARCHAR(100) NOT NULL, email VARCHAR(150) UNIQUE NOT NULL, password VARCHAR(255) NOT NULL, created_at TIMESTAMPTZ DEFAULT NOW()); CREATE TABLE IF NOT EXISTS tasks (id SERIAL PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, title VARCHAR(200) NOT NULL, description TEXT, status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed')), priority VARCHAR(10) NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')), due_date DATE, created_at TIMESTAMPTZ DEFAULT NOW(), updated_at TIMESTAMPTZ DEFAULT NOW());"
```

Verifica que se crearon:
```bash
docker exec -it postgres-taskmanager psql -U postgres -d task_manager -c "\dt"
```

Debes ver las tablas `users` y `tasks`.

### 4. Configurar el backend

```bash
cd backend
npm install
```

Crea el archivo `.env` en la carpeta `backend`:

```
PORT=3000
NODE_ENV=development
DB_HOST=localhost
DB_PORT=5432
DB_NAME=task_manager
DB_USER=postgres
DB_PASSWORD=admin1234
JWT_SECRET=cambia_esto_por_una_clave_segura
JWT_EXPIRES_IN=7d
```

Arranca el backend:
```bash
npm run dev
```

Debes ver:
```
PostgreSQL conectado correctamente
Servidor corriendo en http://localhost:3000
```

### 5. Configurar el frontend

Abre una nueva terminal:

```bash
cd frontend
npm install
npm start
```

El navegador se abrirá automáticamente en `http://localhost:3001`.

> Si el puerto 3000 ya está ocupado por el backend, React te preguntará si usar otro puerto. Escribe **Y** y pulsa Enter.

---

## Uso

1. Abre `http://localhost:3001` en el navegador
2. Crea una cuenta nueva con **Regístrate**
3. Inicia sesión con tu email y contraseña
4. Empieza a crear y gestionar tus tareas

---

## Estructura del proyecto

```
task-manager/
  backend/
    src/
      controllers/    # Lógica de rutas HTTP
      services/       # Lógica de negocio
      middleware/     # Autenticación JWT
      config/         # Conexión a base de datos
      routes/         # Definición de endpoints
    .env.example
    package.json
  frontend/
    src/
      components/     # Componentes reutilizables
      pages/          # Páginas de la app
      hooks/          # Custom hooks
      services/       # Llamadas a la API
      context/        # Estado global de autenticación
      styles/         # CSS global y variables
    package.json
  README.md
```

---

## API Endpoints

### Autenticación
| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | /api/auth/register | Registrar usuario |
| POST | /api/auth/login | Iniciar sesión |

### Tareas (requieren token JWT)
| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | /api/tasks | Obtener tareas |
| POST | /api/tasks | Crear tarea |
| PUT | /api/tasks/:id | Actualizar tarea |
| DELETE | /api/tasks/:id | Eliminar tarea |

#### Filtros disponibles en GET /api/tasks
- `?status=pending` — `in_progress` — `completed`
- `?priority=low` — `medium` — `high`

---

## Solución de problemas comunes

**Docker no arranca**
Abre Docker Desktop y espera a que el icono de la ballena esté en verde antes de ejecutar comandos.

**Error de conexión a la base de datos**
Verifica que el contenedor está corriendo con `docker ps`. Si no aparece, arráncalo con:
```bash
docker start postgres-taskmanager
```

**Puerto 3000 ocupado**
El backend usa el puerto 3000. Si ya tienes algo corriendo en ese puerto, cambia `PORT=3001` en el `.env` del backend y actualiza la URL en `frontend/src/services/api.js`.
