import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import { config } from 'dotenv';
import { testConnection, closeConnection } from './db/connection.js';
import { connectRedis, disconnectRedis } from './db/redis.js';

// Import routes
import facilitiesRoutes from './routes/facilities.js';
import locationRoutes from './routes/location.js';

// Load environment variables
config();

const app: Application = express();
const PORT = process.env.PORT || 3001;

// ================================================
// Middleware
// ================================================

// Security headers
app.use(helmet());

// CORS
app.use(cors({
  origin: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:3000'],
  credentials: true,
}));

// Body parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Compression
app.use(compression());

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'), // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100'),
  message: { 
    success: false, 
    error: { message: 'Too many requests, please try again later.' }
  },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/api/', limiter);

// Request logging (development only)
if (process.env.NODE_ENV === 'development') {
  app.use((req: Request, res: Response, next: NextFunction) => {
    console.log(`${req.method} ${req.path}`, {
      query: req.query,
      body: Object.keys(req.body).length > 0 ? req.body : undefined,
    });
    next();
  });
}

// ================================================
// Routes
// ================================================

// Health check
app.get('/health', (req: Request, res: Response) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
  });
});

// API routes
app.use('/api/facilities', facilitiesRoutes);
app.use('/api/location', locationRoutes);

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: { message: 'Endpoint not found', code: 'NOT_FOUND' },
  });
});

// Error handler
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    success: false,
    error: { 
      message: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error',
      code: 'INTERNAL_ERROR',
    },
  });
});

// ================================================
// Server initialization
// ================================================

async function startServer() {
  try {
    console.log('🚀 Starting MedPulse API Server...\n');

    // Test database connection
    console.log('📊 Connecting to PostgreSQL...');
    const dbConnected = await testConnection();
    if (!dbConnected) {
      throw new Error('Database connection failed');
    }

    // Connect to Redis
    console.log('💾 Connecting to Redis...');
    await connectRedis();

    // Start server
    app.listen(PORT, () => {
      console.log(`\n✅ MedPulse API Server running!`);
      console.log(`📍 Port: ${PORT}`);
      console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`🔗 Health check: http://localhost:${PORT}/health`);
      console.log(`\n📚 API Endpoints:`);
      console.log(`   GET  /api/location/counties`);
      console.log(`   GET  /api/location/constituencies/:countyId`);
      console.log(`   GET  /api/location/wards/:constituencyId`);
      console.log(`   POST /api/location/reverse-geocode`);
      console.log(`   POST /api/facilities/search`);
      console.log(`   POST /api/facilities/nearby`);
      console.log(`   GET  /api/facilities/:id`);
      console.log(`\n💡 Ready to serve healthcare data for Kenya! 🇰🇪\n`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n⚠️  Shutting down gracefully...');
  await closeConnection();
  await disconnectRedis();
  console.log('✅ Server closed');
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\n⚠️  SIGTERM received, shutting down...');
  await closeConnection();
  await disconnectRedis();
  process.exit(0);
});

// Start the server
startServer();

export default app;
