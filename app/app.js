const express = require('express');
const config = require('./config');
const client = require('prom-client');
const winston = require('winston');
const { Pool } = require('pg');
const redis = require('redis');
const crypto = require('crypto');

function uuidv4() {
  return crypto.randomUUID();
}


const app = express();
app.use(express.json());

// ---------------- Logger (JSON structuré) ----------------
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.json(),
  transports: [new winston.transports.Console()],
});

// ---------------- PostgreSQL & Redis ----------------
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const redisClient = redis.createClient({
  url: process.env.REDIS_URL,
});

redisClient.connect().catch(() => {
  logger.error({ message: "Redis connection failed" });
});

// ---------------- Prometheus Metrics ----------------
const register = new client.Registry();
client.collectDefaultMetrics({ register });

const httpRequestsTotal = new client.Counter({
  name: 'http_requests_total',
  help: 'Total HTTP requests',
  labelNames: ['method', 'route', 'status']
});

const httpDuration = new client.Histogram({
  name: 'http_request_duration_seconds',
  help: 'HTTP request duration',
  labelNames: ['method', 'route']
});

const inProgress = new client.Gauge({
  name: 'http_requests_in_progress',
  help: 'Requests in progress'
});

const productsCreated = new client.Counter({
  name: 'products_created_total',
  help: 'Total products created'
});

register.registerMetric(httpRequestsTotal);
register.registerMetric(httpDuration);
register.registerMetric(inProgress);
register.registerMetric(productsCreated);

// ---------------- State Simulation ----------------
let healthStatus = {
  database: 'connected',
  cache: 'connected'
};

let requestCount = 0;
let errorCount = 0;

// Simuler pannes aléatoires
setInterval(() => {
  if (Math.random() < 0.1) {
    healthStatus.database = 'disconnected';
    setTimeout(() => {
      healthStatus.database = 'connected';
    }, 5000);
  }
}, 30000);

// ---------------- Middleware global ----------------
app.use((req, res, next) => {
  const start = Date.now();
  const correlationId = uuidv4();
  inProgress.inc();

  res.on('finish', () => {
    const duration = Date.now() - start;

    httpRequestsTotal.inc({
      method: req.method,
      route: req.path,
      status: res.statusCode
    });

    httpDuration.observe(
      { method: req.method, route: req.path },
      duration / 1000
    );

    inProgress.dec();

    logger.info({
      timestamp: new Date().toISOString(),
      level: "info",
      message: "Request processed",
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      duration,
      correlationId
    });
  });

  next();
});

// ---------------- API Routes ----------------
app.get('/api/products', async (req, res) => {
  requestCount++;

  if (healthStatus.database === 'disconnected') {
    errorCount++;
    return res.status(503).json({
      error: 'Service Unavailable',
      message: 'Database connection lost'
    });
  }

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

app.post('/api/products', async (req, res) => {
  requestCount++;
  const { name, price, stock } = req.body;

  if (!name || !price) {
    errorCount++;
    return res.status(400).json({
      error: 'Missing required fields',
      required: ['name', 'price']
    });
  }

  productsCreated.inc();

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
  res.json({
    orderId: req.params.id,
    status: 'processing',
    items: 3,
    total: 1109.97,
    createdAt: new Date().toISOString()
  });
});

// ---------------- Advanced Health Check ----------------
app.get('/health', async (req, res) => {
  let dbStatus = 'ok';
  let cacheStatus = 'ok';

  const startDb = Date.now();
  try {
    await pool.query('SELECT 1');
  } catch (e) {
    dbStatus = 'error';
  }

  const startRedis = Date.now();
  try {
    await redisClient.ping();
  } catch (e) {
    cacheStatus = 'error';
  }

  const memoryUsage = process.memoryUsage().rss / 1024 / 1024;
  const memoryOk = memoryUsage < 500;

  const healthy = dbStatus === 'ok' && cacheStatus === 'ok' && memoryOk;

  res.status(healthy ? 200 : 503).json({
    status: healthy ? 'healthy' : 'unhealthy',
    checks: {
      database: {
        status: dbStatus,
        responseTime: `${Date.now() - startDb}ms`
      },
      cache: {
        status: cacheStatus,
        responseTime: `${Date.now() - startRedis}ms`
      },
      memory: {
        status: memoryOk ? 'ok' : 'high',
        usage: `${Math.round(memoryUsage)}MB`
      }
    },
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// ---------------- Metrics endpoint ----------------
app.get('/metrics', async (req, res) => {
  res.set('Content-Type', register.contentType);
  res.end(await register.metrics());
});

// ---------------- Readiness ----------------
app.get('/ready', (req, res) => {
  res.json({ ready: true });
});

// ---------------- Stats (legacy) ----------------
app.get('/stats', (req, res) => {
  res.json({
    totalRequests: requestCount,
    totalErrors: errorCount,
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    environment: config.environment
  });
});

// ---------------- 404 ----------------
app.use((req, res) => {
  errorCount++;
  res.status(404).json({ error: 'Route not found' });
});

// ---------------- Global Error Handler ----------------
app.use((err, req, res, next) => {
  errorCount++;
  logger.error({
    message: err.message,
    stack: err.stack
  });
  res.status(500).json({ error: 'Internal server error' });
});

// ---------------- Server ----------------
const PORT = config.port;
const server = app.listen(PORT, '0.0.0.0', () => {
  logger.info({
    message: 'Server started',
    port: PORT,
    environment: config.environment
  });
});


// ---------------- Graceful Shutdown (complet) ----------------
const shutdown = async (signal) => {
  logger.info({ message: `Received ${signal}. Shutting down...` });

  server.close(async () => {
    try {
      await pool.end();
      await redisClient.disconnect();
    } catch (err) {
      logger.error({ message: 'Error during shutdown', error: err });
    }

    logger.info({ message: 'Shutdown complete' });
    process.exit(0);
  });

  setTimeout(() => {
    logger.error({ message: 'Force shutdown after timeout' });
    process.exit(1);
  }, 30000);
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

module.exports = app;
