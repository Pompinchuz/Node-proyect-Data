// ========================================
// SERVIDOR 1: SERVICIO DE USUARIOS
// Puerto: 3001
// ========================================

const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3001;

// Middlewares
app.use(cors());
app.use(express.json());

// Base de datos simulada
let users = [
  { id: 1, name: 'Juan Pérez', email: 'juan@example.com', role: 'admin' },
  { id: 2, name: 'María García', email: 'maria@example.com', role: 'user' },
  { id: 3, name: 'Pedro López', email: 'pedro@example.com', role: 'user' }
];

// ========== RUTAS DE USUARIOS ==========

// GET - Obtener todos los usuarios
app.get('/users', (req, res) => {
  console.log('📥 [USERS SERVICE] GET /users');
  res.json({
    success: true,
    service: 'users-service',
    data: users
  });
});

// GET - Obtener usuario por ID
app.get('/users/:id', (req, res) => {
  const { id } = req.params;
  console.log(`📥 [USERS SERVICE] GET /users/${id}`);
  
  const user = users.find(u => u.id === parseInt(id));
  
  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'Usuario no encontrado'
    });
  }
  
  res.json({
    success: true,
    service: 'users-service',
    data: user
  });
});

// POST - Crear usuario
app.post('/users', (req, res) => {
  console.log('📥 [USERS SERVICE] POST /users');
  const { name, email, role = 'user' } = req.body;
  
  if (!name || !email) {
    return res.status(400).json({
      success: false,
      message: 'Nombre y email son requeridos'
    });
  }
  
  const newUser = {
    id: users.length + 1,
    name,
    email,
    role
  };
  
  users.push(newUser);
  
  res.status(201).json({
    success: true,
    service: 'users-service',
    message: 'Usuario creado',
    data: newUser
  });
});

// PUT - Actualizar usuario
app.put('/users/:id', (req, res) => {
  const { id } = req.params;
  console.log(`📥 [USERS SERVICE] PUT /users/${id}`);
  const { name, email, role } = req.body;
  
  const userIndex = users.findIndex(u => u.id === parseInt(id));
  
  if (userIndex === -1) {
    return res.status(404).json({
      success: false,
      message: 'Usuario no encontrado'
    });
  }
  
  users[userIndex] = {
    ...users[userIndex],
    ...(name && { name }),
    ...(email && { email }),
    ...(role && { role })
  };
  
  res.json({
    success: true,
    service: 'users-service',
    message: 'Usuario actualizado',
    data: users[userIndex]
  });
});

// DELETE - Eliminar usuario
app.delete('/users/:id', (req, res) => {
  const { id } = req.params;
  console.log(`📥 [USERS SERVICE] DELETE /users/${id}`);
  
  const userIndex = users.findIndex(u => u.id === parseInt(id));
  
  if (userIndex === -1) {
    return res.status(404).json({
      success: false,
      message: 'Usuario no encontrado'
    });
  }
  
  const deletedUser = users.splice(userIndex, 1)[0];
  
  res.json({
    success: true,
    service: 'users-service',
    message: 'Usuario eliminado',
    data: deletedUser
  });
});

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'users-service',
    port: PORT,
    timestamp: new Date().toISOString()
  });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════╗
║    USERS SERVICE                     ║
║   Puerto: ${PORT}                         ║
║   URL: http://localhost:${PORT}         ║
║   Status: ✅ RUNNING                    ║
╚════════════════════════════════════════╝
  `);
});