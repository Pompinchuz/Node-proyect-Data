import { Router } from 'express';
import { 
  getUsers, 
  getUserById, 
  createUser, 
  updateUser, 
  deleteUser 
} from '../controllers/user.controller';

const router = Router();

// GET /api/users - Obtener todos los usuarios
router.get('/', getUsers);

// GET /api/users/:id - Obtener un usuario por ID
router.get('/:id', getUserById);

// POST /api/users - Crear un nuevo usuario
router.post('/', createUser);

// PUT /api/users/:id - Actualizar un usuario
router.put('/:id', updateUser);

// DELETE /api/users/:id - Eliminar un usuario
router.delete('/:id', deleteUser);

export default router;