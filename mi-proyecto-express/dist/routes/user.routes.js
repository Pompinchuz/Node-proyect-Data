"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const user_controller_1 = require("../controllers/user.controller");
const router = (0, express_1.Router)();
// GET /api/users - Obtener todos los usuarios
router.get('/', user_controller_1.getUsers);
// GET /api/users/:id - Obtener un usuario por ID
router.get('/:id', user_controller_1.getUserById);
// POST /api/users - Crear un nuevo usuario
router.post('/', user_controller_1.createUser);
// PUT /api/users/:id - Actualizar un usuario
router.put('/:id', user_controller_1.updateUser);
// DELETE /api/users/:id - Eliminar un usuario
router.delete('/:id', user_controller_1.deleteUser);
exports.default = router;
