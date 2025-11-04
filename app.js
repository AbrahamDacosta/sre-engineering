const express = require('express');
const config = require('./config');

const app = express();
app.use(express.json());

// État de l'application
let healthStatus = {
  database: 'connected',
  cache: 'connected'
};
let requestCount = 0;
let errorCount = 0;

// Simuler des pannes aléatoires (10% de chance toutes les 30s)
setInterval(() => {
  if (Math.random() < 0.1) {
    healthStatus.database = 'disconnected';
    setTimeout(() => { healthStatus.database = 'connected'; }, 5000);
  }
}, 30000);

// Routes API
app.get('/api/products', (req, res) => {
  requestCount++;
  
  if (healthStatus.database === 'disconnected') {
    errorCount++;
    return res.status(503).json({ 
      error: 'Service temporarily unavailable',
      message: 'Database connection lost'
    });
  }
  
  // Simuler latence variable
  const latency = Math.random() * 200;
  setTimeout(() => {
    res.json({
      products: [
        { id: 1, name: 'Laptop', price: 999.99, stock: 15 },
        { id: 2, name: 'Mouse', price: 29.99, stock: 150 },
        { id: 3, name: 'Keyboard', price: 79.99, stock: 75 }
      ],
      timestamp: new Date().toISOString(),
      requestNumber: requestCount
    });
  }, latency);
});

app.post('/api/products', (req, res) => {
  requestCount++;
  const { name, price, stock } = req.body;
  
  if (!name || !price) {
    errorCount++;
    return res.status(400).json({ 
      error: 'Missing required fields',
      required: ['name', 'price']
    });
  }
  
  res.status(201).json({
    id: Math.floor(Math.random() * 1000),
    name,
    price,
    stock: stock || 0,
    created: new Date().toISOString()
  });
});

app.get('/api/orders/:id', (req, res) => {
  requestCount++;
  const { id } = req.params;
  
  // Simuler un ordre
  res.json({
    orderId: id,
    status: 'processing',
    items: 3,
    total: 1109.97,
    createdAt: new Date().toISOString()
  });
});

// Health check basique (à améliorer par le candidat)
app.get('/health', (req, res) => {
  const isHealthy = healthStatus.database === 'connected' && 
                    healthStatus.cache === 'connected';
  
  res.status(isHealthy ? 200 : 503).json({
    status: isHealthy ? 'healthy' : 'unhealthy',
    timestamp: new Date().toISOString()
  });
});

// Readiness check
app.get('/ready', (req, res) => {
  res.json({ ready: true });
});

// Stats basiques (à remplacer par Prometheus)
app.get('/stats', (req, res) => {
  res.json({
    totalRequests: requestCount,
    totalErrors: errorCount,
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    environment: config.environment
  });
});

// Erreur 404
app.use((req, res) => {
  errorCount++;
  res.status(404).json({ error: 'Route not found' });
});

// Gestion des erreurs
app.use((err, req, res, next) => {
  errorCount++;
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

// Démarrage du serveur
const PORT = config.port;
const server = app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📊 Environment: ${config.environment}`);
  console.log(`🔍 Health check: http://localhost:${PORT}/health`);
});

// Graceful shutdown (basique, à améliorer par le candidat)
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    console.log('HTTP server closed');
  });
});

module.exports = app;