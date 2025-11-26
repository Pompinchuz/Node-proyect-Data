"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteUser = exports.updateUser = exports.createUser = exports.getUserById = exports.getUsers = void 0;
// Simulación de base de datos
let users = [
    { id: 1, name: 'Juan Pérez', email: 'juan@example.com' },
    { id: 2, name: 'María García', email: 'maria@example.com' }
];
// GET /api/users
const getUsers = (req, res) => {
    res.status(200).json({
        success: true,
        data: users
    });
};
exports.getUsers = getUsers;
// GET /api/users/:id
const getUserById = (req, res) => {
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
exports.getUserById = getUserById;
// POST /api/users
const createUser = (req, res) => {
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
exports.createUser = createUser;
// PUT /api/users/:id
const updateUser = (req, res) => {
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
exports.updateUser = updateUser;
// DELETE /api/users/:id
const deleteUser = (req, res) => {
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
exports.deleteUser = deleteUser;
