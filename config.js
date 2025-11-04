module.exports = {
  port: process.env.PORT || 3000,
  environment: process.env.NODE_ENV || 'development',
  logLevel: process.env.LOG_LEVEL || 'info',
  databaseUrl: process.env.DATABASE_URL || 'postgresql://localhost:5432/mydb',
  cacheUrl: process.env.REDIS_URL || 'redis://localhost:6379'
};