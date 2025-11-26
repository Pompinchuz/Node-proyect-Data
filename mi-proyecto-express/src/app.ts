import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';

// Importar rutas
import userRoutes from './routes/user.routes';

// Configurar variables de entorno
dotenv.config();

// Crear aplicación Express
const app: Application = express();

// Middlewares globales
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir archivos estáticos (IMPORTANTE)
app.use(express.static(path.join(__dirname, '../public')));

// Rutas API
app.use('/api/users', userRoutes);

// Ruta de prueba API
app.get('/api', (req: Request, res: Response) => {
  res.json({
    message: '¡API funcionando correctamente!',
    version: '1.0.0'
  });
});

// Manejo de rutas no encontradas
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: 'Ruta no encontrada',
    path: req.originalUrl
  });
});

export default app;