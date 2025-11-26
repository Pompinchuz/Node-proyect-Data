// ========================================
// SERVIDOR 2: SERVICIO DE PRODUCTOS
// Puerto: 3002
// ========================================

const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3002;

// Middlewares
app.use(cors());
app.use(express.json());

// Base de datos simulada
let products = [
  { id: 1, name: 'Laptop HP', price: 899.99, stock: 15, category: 'Electronics' },
  { id: 2, name: 'Mouse Logitech', price: 29.99, stock: 50, category: 'Accessories' },
  { id: 3, name: 'Teclado Mecánico', price: 79.99, stock: 30, category: 'Accessories' },
  { id: 4, name: 'Monitor Dell 24"', price: 199.99, stock: 20, category: 'Electronics' }
];

// ========== RUTAS DE PRODUCTOS ==========

// GET - Obtener todos los productos
app.get('/products', (req, res) => {
  console.log('📦 [PRODUCTS SERVICE] GET /products');
  const { category } = req.query;
  
  let filteredProducts = products;
  
  if (category) {
    filteredProducts = products.filter(p => 
      p.category.toLowerCase() === category.toLowerCase()
    );
  }
  
  res.json({
    success: true,
    service: 'products-service',
    data: filteredProducts,
    total: filteredProducts.length
  });
});

// GET - Obtener producto por ID
app.get('/products/:id', (req, res) => {
  const { id } = req.params;
  console.log(`📦 [PRODUCTS SERVICE] GET /products/${id}`);
  
  const product = products.find(p => p.id === parseInt(id));
  
  if (!product) {
    return res.status(404).json({
      success: false,
      message: 'Producto no encontrado'
    });
  }
  
  res.json({
    success: true,
    service: 'products-service',
    data: product
  });
});

// POST - Crear producto
app.post('/products', (req, res) => {
  console.log('📦 [PRODUCTS SERVICE] POST /products');
  const { name, price, stock, category } = req.body;
  
  if (!name || !price) {
    return res.status(400).json({
      success: false,
      message: 'Nombre y precio son requeridos'
    });
  }
  
  const newProduct = {
    id: products.length + 1,
    name,
    price: parseFloat(price),
    stock: stock || 0,
    category: category || 'General'
  };
  
  products.push(newProduct);
  
  res.status(201).json({
    success: true,
    service: 'products-service',
    message: 'Producto creado',
    data: newProduct
  });
});

// PUT - Actualizar producto
app.put('/products/:id', (req, res) => {
  const { id } = req.params;
  console.log(`📦 [PRODUCTS SERVICE] PUT /products/${id}`);
  const { name, price, stock, category } = req.body;
  
  const productIndex = products.findIndex(p => p.id === parseInt(id));
  
  if (productIndex === -1) {
    return res.status(404).json({
      success: false,
      message: 'Producto no encontrado'
    });
  }
  
  products[productIndex] = {
    ...products[productIndex],
    ...(name && { name }),
    ...(price && { price: parseFloat(price) }),
    ...(stock !== undefined && { stock }),
    ...(category && { category })
  };
  
  res.json({
    success: true,
    service: 'products-service',
    message: 'Producto actualizado',
    data: products[productIndex]
  });
});

// DELETE - Eliminar producto
app.delete('/products/:id', (req, res) => {
  const { id } = req.params;
  console.log(`📦 [PRODUCTS SERVICE] DELETE /products/${id}`);
  
  const productIndex = products.findIndex(p => p.id === parseInt(id));
  
  if (productIndex === -1) {
    return res.status(404).json({
      success: false,
      message: 'Producto no encontrado'
    });
  }
  
  const deletedProduct = products.splice(productIndex, 1)[0];
  
  res.json({
    success: true,
    service: 'products-service',
    message: 'Producto eliminado',
    data: deletedProduct
  });
});

// GET - Estadísticas de productos
app.get('/products/stats/summary', (req, res) => {
  console.log('📊 [PRODUCTS SERVICE] GET /products/stats/summary');
  
  const totalProducts = products.length;
  const totalValue = products.reduce((sum, p) => sum + (p.price * p.stock), 0);
  const lowStock = products.filter(p => p.stock < 20).length;
  
  const categoryCounts = products.reduce((acc, p) => {
    acc[p.category] = (acc[p.category] || 0) + 1;
    return acc;
  }, {});
  
  res.json({
    success: true,
    service: 'products-service',
    data: {
      totalProducts,
      totalValue: totalValue.toFixed(2),
      lowStockProducts: lowStock,
      categories: categoryCounts
    }
  });
});

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'products-service',
    port: PORT,
    timestamp: new Date().toISOString()
  });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════╗
║   📦 PRODUCTS SERVICE                  ║
║   Puerto: ${PORT}                         ║
║   URL: http://localhost:${PORT}         ║
║   Status: ✅ RUNNING                    ║
╚════════════════════════════════════════╝
  `);
});