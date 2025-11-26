import { Request, Response } from 'express';

// Simulación de base de datos
let users = [
  { id: 1, name: 'Juan Pérez', email: 'juan@example.com' },
  { id: 2, name: 'María García', email: 'maria@example.com' }
];

// GET /api/users
export const getUsers = (req: Request, res: Response): void => {
  res.status(200).json({
    success: true,
    data: users
  });
};

// GET /api/users/:id
export const getUserById = (req: Request, res: Response): void => {
  const { id } = req.params;
  const user = users.find(u => u.id === parseInt(id));

  if (!user) {
    res.status(404).json({
      success: false,
      message: 'Usuario no encontrado'
    });
    return;
  }

  res.status(200).json({
    success: true,
    data: user
  });
};

// POST /api/users
export const createUser = (req: Request, res: Response): void => {
  const { name, email } = req.body;

  if (!name || !email) {
    res.status(400).json({
      success: false,
      message: 'Nombre y email son requeridos'
    });
    return;
  }

  const newUser = {
    id: users.length + 1,
    name,
    email
  };

  users.push(newUser);

  res.status(201).json({
    success: true,
    message: 'Usuario creado exitosamente',
    data: newUser
  });
};

// PUT /api/users/:id
export const updateUser = (req: Request, res: Response): void => {
  const { id } = req.params;
  const { name, email } = req.body;

  const userIndex = users.findIndex(u => u.id === parseInt(id));

  if (userIndex === -1) {
    res.status(404).json({
      success: false,
      message: 'Usuario no encontrado'
    });
    return;
  }

  users[userIndex] = {
    ...users[userIndex],
    ...(name && { name }),
    ...(email && { email })
  };

  res.status(200).json({
    success: true,
    message: 'Usuario actualizado exitosamente',
    data: users[userIndex]
  });
};

// DELETE /api/users/:id
export const deleteUser = (req: Request, res: Response): void => {
  const { id } = req.params;
  const userIndex = users.findIndex(u => u.id === parseInt(id));

  if (userIndex === -1) {
    res.status(404).json({
      success: false,
      message: 'Usuario no encontrado'
    });
    return;
  }

  const deletedUser = users.splice(userIndex, 1)[0];

  res.status(200).json({
    success: true,
    message: 'Usuario eliminado exitosamente',
    data: deletedUser
  });
};