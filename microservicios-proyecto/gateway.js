// ========================================
// API GATEWAY - ORQUESTADOR DE SERVICIOS
// Puerto: 4000
// ========================================

const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 4000;

// Middlewares
app.use(cors());
app.use(express.json());

// Configuración de servicios
const SERVICES = {
  users: 'http://localhost:3001',
  products: 'http://localhost:3002',
  orders: 'http://localhost:3003'
};

// ========== FUNCIÓN AUXILIAR PARA FETCH ==========
async function fetchFromService(serviceUrl, options = {}) {
  try {
    const response = await fetch(serviceUrl, options);
    const data = await response.json();
    
    return {
      ok: response.ok,
      status: response.status,
      data
    };
  } catch (error) {
    console.error(`❌ Error conectando a ${serviceUrl}:`, error.message);
    return {
      ok: false,
      status: 503,
      data: {
        success: false,
        message: 'Servicio no disponible',
        error: error.message
      }
    };
  }
}

// ========== MIDDLEWARE DE LOGGING ==========
app.use((req, res, next) => {
  console.log(`🌐 [GATEWAY] ${req.method} ${req.originalUrl}`);
  next();
});

// ========== RUTA PRINCIPAL ==========
app.get('/', (req, res) => {
  res.json({
    message: '🚪 API Gateway - Sistema de Microservicios',
    version: '1.0.0',
    services: {
      users: `${SERVICES.users}/users`,
      products: `${SERVICES.products}/products`,
      orders: `${SERVICES.orders}/orders`
    },
    endpoints: {
      users: '/api/users',
      products: '/api/products',
      orders: '/api/orders',
      dashboard: '/api/dashboard'
    }
  });
});

// ========== RUTAS DE USUARIOS ==========
app.all('/api/users*', async (req, res) => {
  const path = req.originalUrl.replace('/api/users', '/users');
  const url = `${SERVICES.users}${path}`;
  
  const result = await fetchFromService(url, {
    method: req.method,
    headers: { 'Content-Type': 'application/json' },
    ...(req.method !== 'GET' && { body: JSON.stringify(req.body) })
  });
  
  res.status(result.status).json(result.data);
});

// ========== RUTAS DE PRODUCTOS ==========
app.all('/api/products*', async (req, res) => {
  const path = req.originalUrl.replace('/api/products', '/products');
  const url = `${SERVICES.products}${path}`;
  
  const result = await fetchFromService(url, {
    method: req.method,
    headers: { 'Content-Type': 'application/json' },
    ...(req.method !== 'GET' && { body: JSON.stringify(req.body) })
  });
  
  res.status(result.status).json(result.data);
});

// ========== RUTAS DE ÓRDENES ==========
app.all('/api/orders*', async (req, res) => {
  const path = req.originalUrl.replace('/api/orders', '/orders');
  const url = `${SERVICES.orders}${path}`;
  
  const result = await fetchFromService(url, {
    method: req.method,
    headers: { 'Content-Type': 'application/json' },
    ...(req.method !== 'GET' && { body: JSON.stringify(req.body) })
  });
  
  res.status(result.status).json(result.data);
});

// ========== RUTA ESPECIAL: DASHBOARD (COMBINA DATOS DE MÚLTIPLES SERVICIOS) ==========
app.get('/api/dashboard', async (req, res) => {
  console.log('📊 [GATEWAY] Obteniendo datos del dashboard...');
  
  try {
    // Hacer peticiones en paralelo a todos los servicios
    const [usersResult, productsStatsResult, ordersStatsResult] = await Promise.all([
      fetchFromService(`${SERVICES.users}/users`),
      fetchFromService(`${SERVICES.products}/products/stats/summary`),
      fetchFromService(`${SERVICES.orders}/orders/stats/summary`)
    ]);
    
    // Verificar si algún servicio falló
    if (!usersResult.ok || !productsStatsResult.ok || !ordersStatsResult.ok) {
      return res.status(503).json({
        success: false,
        message: 'Uno o más servicios no están disponibles',
        services: {
          users: usersResult.ok ? '✅' : '❌',
          products: productsStatsResult.ok ? '✅' : '❌',
          orders: ordersStatsResult.ok ? '✅' : '❌'
        }
      });
    }
    
    // Combinar datos
    const dashboard = {
      success: true,
      timestamp: new Date().toISOString(),
      data: {
        users: {
          total: usersResult.data.data.length,
          admins: usersResult.data.data.filter(u => u.role === 'admin').length,
          regularUsers: usersResult.data.data.filter(u => u.role === 'user').length
        },
        products: productsStatsResult.data.data,
        orders: ordersStatsResult.data.data
      }
    };
    
    res.json(dashboard);
    
  } catch (error) {
    console.error('❌ Error en dashboard:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener datos del dashboard',
      error: error.message
    });
  }
});

// ========== RUTA ESPECIAL: CREAR ORDEN COMPLETA (CON VALIDACIÓN DE USUARIO Y PRODUCTOS) ==========
app.post('/api/orders/complete', async (req, res) => {
  console.log('🛒 [GATEWAY] Creando orden completa con validaciones...');
  const { userId, items } = req.body; // items: [{ productId, quantity }]
  
  try {
    // 1. Verificar que el usuario existe
    const userResult = await fetchFromService(`${SERVICES.users}/users/${userId}`);
    
    if (!userResult.ok) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado'
      });
    }
    
    // 2. Verificar y obtener información de los productos
    const productPromises = items.map(item => 
      fetchFromService(`${SERVICES.products}/products/${item.productId}`)
    );
    
    const productsResults = await Promise.all(productPromises);
    
    // Verificar que todos los productos existen
    const invalidProducts = productsResults.filter(r => !r.ok);
    if (invalidProducts.length > 0) {
      return res.status(404).json({
        success: false,
        message: 'Uno o más productos no encontrados'
      });
    }
    
    // 3. Construir los productos con precio
    const orderProducts = items.map((item, index) => ({
      productId: item.productId,
      quantity: item.quantity,
      price: productsResults[index].data.data.price
    }));
    
    // 4. Crear la orden
    const orderData = {
      userId,
      products: orderProducts
    };
    
    const orderResult = await fetchFromService(`${SERVICES.orders}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderData)
    });
    
    if (!orderResult.ok) {
      return res.status(orderResult.status).json(orderResult.data);
    }
    
    // 5. Enriquecer respuesta con información del usuario
    res.status(201).json({
      success: true,
      message: 'Orden creada exitosamente',
      data: {
        order: orderResult.data.data,
        user: {
          id: userResult.data.data.id,
          name: userResult.data.data.name,
          email: userResult.data.data.email
        }
      }
    });
    
  } catch (error) {
    console.error('❌ Error creando orden completa:', error);
    res.status(500).json({
      success: false,
      message: 'Error al crear la orden',
      error: error.message
    });
  }
});

// ========== HEALTH CHECK DE TODOS LOS SERVICIOS ==========
app.get('/api/health', async (req, res) => {
  console.log('🏥 [GATEWAY] Verificando salud de servicios...');
  
  const healthChecks = await Promise.all([
    fetchFromService(`${SERVICES.users}/health`),
    fetchFromService(`${SERVICES.products}/health`),
    fetchFromService(`${SERVICES.orders}/health`)
  ]);
  
  const servicesStatus = {
    gateway: {
      status: 'healthy',
      port: PORT
    },
    users: healthChecks[0].ok ? healthChecks[0].data : { status: 'unhealthy' },
    products: healthChecks[1].ok ? healthChecks[1].data : { status: 'unhealthy' },
    orders: healthChecks[2].ok ? healthChecks[2].data : { status: 'unhealthy' }
  };
  
  const allHealthy = healthChecks.every(check => check.ok);
  
  res.status(allHealthy ? 200 : 503).json({
    status: allHealthy ? 'healthy' : 'degraded',
    services: servicesStatus,
    timestamp: new Date().toISOString()
  });
});

// ========== MANEJO DE ERRORES ==========
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Ruta no encontrada',
    path: req.originalUrl
  });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════╗
║   🚪 API GATEWAY                       ║
║   Puerto: ${PORT}                         ║
║   URL: http://localhost:${PORT}         ║
║   Status: ✅ RUNNING                    ║
║                                        ║
║   Servicios conectados:                ║
║    Users:    ${SERVICES.users}      ║
║    Products: ${SERVICES.products}   ║
║    Orders:   ${SERVICES.orders}     ║
╚════════════════════════════════════════╝
  `);
});