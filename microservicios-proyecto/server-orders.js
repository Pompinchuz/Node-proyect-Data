// ========================================
// SERVIDOR 3: SERVICIO DE ÓRDENES
// Puerto: 3003
// ========================================

const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3003;

// Middlewares
app.use(cors());
app.use(express.json());

// Base de datos simulada
let orders = [
  {
    id: 1,
    userId: 1,
    products: [
      { productId: 1, quantity: 1, price: 899.99 },
      { productId: 2, quantity: 2, price: 29.99 }
    ],
    total: 959.97,
    status: 'completed',
    createdAt: new Date('2024-01-15').toISOString()
  },
  {
    id: 2,
    userId: 2,
    products: [
      { productId: 3, quantity: 1, price: 79.99 }
    ],
    total: 79.99,
    status: 'pending',
    createdAt: new Date('2024-01-16').toISOString()
  }
];

// ========== RUTAS DE ÓRDENES ==========

// GET - Obtener todas las órdenes
app.get('/orders', (req, res) => {
  console.log('🛒 [ORDERS SERVICE] GET /orders');
  const { userId, status } = req.query;
  
  let filteredOrders = orders;
  
  if (userId) {
    filteredOrders = filteredOrders.filter(o => o.userId === parseInt(userId));
  }
  
  if (status) {
    filteredOrders = filteredOrders.filter(o => o.status === status);
  }
  
  res.json({
    success: true,
    service: 'orders-service',
    data: filteredOrders,
    total: filteredOrders.length
  });
});

// GET - Obtener orden por ID
app.get('/orders/:id', (req, res) => {
  const { id } = req.params;
  console.log(`🛒 [ORDERS SERVICE] GET /orders/${id}`);
  
  const order = orders.find(o => o.id === parseInt(id));
  
  if (!order) {
    return res.status(404).json({
      success: false,
      message: 'Orden no encontrada'
    });
  }
  
  res.json({
    success: true,
    service: 'orders-service',
    data: order
  });
});

// POST - Crear orden
app.post('/orders', (req, res) => {
  console.log('🛒 [ORDERS SERVICE] POST /orders');
  const { userId, products } = req.body;
  
  if (!userId || !products || !Array.isArray(products) || products.length === 0) {
    return res.status(400).json({
      success: false,
      message: 'userId y products (array) son requeridos'
    });
  }
  
  // Calcular total
  const total = products.reduce((sum, item) => {
    return sum + (item.price * item.quantity);
  }, 0);
  
  const newOrder = {
    id: orders.length + 1,
    userId,
    products,
    total: parseFloat(total.toFixed(2)),
    status: 'pending',
    createdAt: new Date().toISOString()
  };
  
  orders.push(newOrder);
  
  res.status(201).json({
    success: true,
    service: 'orders-service',
    message: 'Orden creada',
    data: newOrder
  });
});

// PUT - Actualizar estado de orden
app.put('/orders/:id/status', (req, res) => {
  const { id } = req.params;
  console.log(`🛒 [ORDERS SERVICE] PUT /orders/${id}/status`);
  const { status } = req.body;
  
  const validStatuses = ['pending', 'processing', 'shipped', 'completed', 'cancelled'];
  
  if (!status || !validStatuses.includes(status)) {
    return res.status(400).json({
      success: false,
      message: `Status inválido. Debe ser uno de: ${validStatuses.join(', ')}`
    });
  }
  
  const orderIndex = orders.findIndex(o => o.id === parseInt(id));
  
  if (orderIndex === -1) {
    return res.status(404).json({
      success: false,
      message: 'Orden no encontrada'
    });
  }
  
  orders[orderIndex].status = status;
  orders[orderIndex].updatedAt = new Date().toISOString();
  
  res.json({
    success: true,
    service: 'orders-service',
    message: 'Estado de orden actualizado',
    data: orders[orderIndex]
  });
});

// DELETE - Cancelar/Eliminar orden
app.delete('/orders/:id', (req, res) => {
  const { id } = req.params;
  console.log(`🛒 [ORDERS SERVICE] DELETE /orders/${id}`);
  
  const orderIndex = orders.findIndex(o => o.id === parseInt(id));
  
  if (orderIndex === -1) {
    return res.status(404).json({
      success: false,
      message: 'Orden no encontrada'
    });
  }
  
  const deletedOrder = orders.splice(orderIndex, 1)[0];
  
  res.json({
    success: true,
    service: 'orders-service',
    message: 'Orden eliminada',
    data: deletedOrder
  });
});

// GET - Estadísticas de órdenes
app.get('/orders/stats/summary', (req, res) => {
  console.log('📊 [ORDERS SERVICE] GET /orders/stats/summary');
  
  const totalOrders = orders.length;
  const totalRevenue = orders
    .filter(o => o.status === 'completed')
    .reduce((sum, o) => sum + o.total, 0);
  
  const statusCounts = orders.reduce((acc, o) => {
    acc[o.status] = (acc[o.status] || 0) + 1;
    return acc;
  }, {});
  
  res.json({
    success: true,
    service: 'orders-service',
    data: {
      totalOrders,
      totalRevenue: totalRevenue.toFixed(2),
      ordersByStatus: statusCounts
    }
  });
});

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'orders-service',
    port: PORT,
    timestamp: new Date().toISOString()
  });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════╗
║   🛒 ORDERS SERVICE                    ║
║   Puerto: ${PORT}                         ║
║   URL: http://localhost:${PORT}         ║
║   Status: ✅ RUNNING                    ║
╚════════════════════════════════════════╝
  `);
});