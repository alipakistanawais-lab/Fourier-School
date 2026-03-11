import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import { config, validateConfig, logConfigSummary } from './utils/config';
import { logger, requestLogger } from './utils/logger';
import { DatabaseClient } from './utils/database';

// Middleware imports
import { 
  errorHandler, 
  notFoundHandler, 
  timeoutHandler,
  generalRateLimit,
  securityHeaders,
  apiVersion,
  correlationId,
  validateContentType,
  healthCheck
} from './middleware/security';

import { auditMiddleware } from './middleware/auth';

// Route imports
import authRoutes from './routes/auth';
import userRoutes from './routes/users';
import applicationRoutes from './routes/applications';
import messageRoutes from './routes/messages';

class Server {
  private app: Application;
  private port: number;

  constructor() {
    this.app = express();
    this.port = config.port;
    
    this.validateConfiguration();
    this.initializeMiddleware();
    this.initializeRoutes();
    this.initializeErrorHandling();
  }

  private validateConfiguration(): void {
    validateConfig();
    logConfigSummary();
  }

  private initializeMiddleware(): void {
    // Trust proxy headers (for deployment behind reverse proxy)
    this.app.set('trust proxy', 1);

    // Health check (should be first to bypass other middleware)
    this.app.use(healthCheck);

    // Request correlation ID
    this.app.use(correlationId);

    // API versioning
    this.app.use(apiVersion('v1'));

    // Security middleware
    this.app.use(helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          scriptSrc: ["'self'"],
          imgSrc: ["'self'", "data:", "https:"],
          connectSrc: ["'self'"],
          fontSrc: ["'self'"],
          objectSrc: ["'none'"],
          mediaSrc: ["'self'"],
          frameSrc: ["'none'"]
        }
      }
    }));

    this.app.use(securityHeaders);

    // CORS configuration
    this.app.use(cors({
      origin: [
        config.frontendUrl,
        config.adminUrl,
        'http://localhost:3000',
        'http://localhost:3001',
        'http://localhost:3002'
      ],
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: [
        'Origin',
        'X-Requested-With',
        'Content-Type',
        'Authorization',
        'X-Correlation-ID',
        'X-API-Version'
      ],
      exposedHeaders: ['X-Correlation-ID', 'X-API-Version']
    }));

    // Rate limiting
    this.app.use(generalRateLimit);

    // Request timeout
    this.app.use(timeoutHandler(30000)); // 30 seconds

    // Body parsing middleware
    this.app.use(express.json({ 
      limit: '10mb',
      verify: (req, res, buffer) => {
        // Store raw buffer for webhook verification if needed
        (req as any).rawBody = buffer;
      }
    }));
    
    this.app.use(express.urlencoded({ 
      extended: true, 
      limit: '10mb' 
    }));

    // Content type validation
    this.app.use(validateContentType(['application/json', 'multipart/form-data']));

    // Compression
    this.app.use(compression({
      filter: (req, res) => {
        if (req.headers['x-no-compression']) {
          return false;
        }
        return compression.filter(req, res);
      },
      level: 6,
      threshold: 1024
    }));

    // Logging middleware
    if (config.nodeEnv === 'development') {
      this.app.use(morgan('dev'));
    } else {
      this.app.use(morgan('combined', {
        stream: {
          write: (message: string) => {
            logger.info(message.trim());
          }
        }
      }));
    }

    // Custom request logging
    this.app.use(requestLogger);

    // Audit middleware for tracking actions
    this.app.use(auditMiddleware);

    logger.info('✅ Middleware initialized successfully');
  }

  private initializeRoutes(): void {
    // API base route
    this.app.get('/api', (req, res) => {
      res.json({
        success: true,
        message: 'Fourier School Management System API',
        version: 'v1',
        timestamp: new Date().toISOString(),
        endpoints: {
          auth: '/api/auth',
          users: '/api/users',
          students: '/api/students',
          staff: '/api/staff',
          applications: '/api/applications',
          classes: '/api/classes',
          subjects: '/api/subjects',
          grades: '/api/grades',
          attendance: '/api/attendance',
          announcements: '/api/announcements',
          dashboard: '/api/dashboard'
        }
      });
    });

    // Root route
    this.app.get('/', (req, res) => {
      res.json({
        success: true,
        message: 'Welcome to Fourier School Management System API',
        version: 'v1',
        documentation: '/api',
        status: 'online',
        timestamp: new Date().toISOString()
      });
    });

    // API routes
    this.app.use('/api/auth', authRoutes);
    this.app.use('/api/users', userRoutes);
    this.app.use('/api/applications', applicationRoutes);
    this.app.use('/api/messages', messageRoutes);
    // this.app.use('/api/students', studentRoutes);
    // this.app.use('/api/staff', staffRoutes);
    // this.app.use('/api/classes', classRoutes);
    // this.app.use('/api/subjects', subjectRoutes);
    // this.app.use('/api/grades', gradeRoutes);
    // this.app.use('/api/attendance', attendanceRoutes);
    // this.app.use('/api/announcements', announcementRoutes);
    // this.app.use('/api/dashboard', dashboardRoutes);

    logger.info('✅ Routes initialized successfully');
  }

  private initializeErrorHandling(): void {
    // 404 handler (must be before error handler)
    this.app.use(notFoundHandler);

    // Global error handler (must be last)
    this.app.use(errorHandler);

    logger.info('✅ Error handling initialized successfully');
  }

  public async start(): Promise<void> {
    try {
      // Connect to database
      await DatabaseClient.connect();
      
      // Start server
      this.app.listen(this.port, () => {
        logger.info(`🚀 Fourier School Backend Server started successfully!`);
        logger.info(`📍 Server running on port ${this.port}`);
        logger.info(`🌍 Environment: ${config.nodeEnv}`);
        logger.info(`📧 School Email: ${config.schoolEmail}`);
        logger.info(`🏫 School: ${config.schoolName}`);
        
        if (config.nodeEnv === 'development') {
          logger.info(`🔗 API Base URL: http://localhost:${this.port}/api`);
          logger.info(`🩺 Health Check: http://localhost:${this.port}/health`);
          logger.info(`📚 API Documentation: http://localhost:${this.port}/api`);
        }
      });

      // Graceful shutdown handlers
      this.setupGracefulShutdown();

    } catch (error) {
      logger.error('❌ Failed to start server:', error);
      process.exit(1);
    }
  }

  private setupGracefulShutdown(): void {
    const gracefulShutdown = async (signal: string) => {
      logger.info(`🛑 Received ${signal}. Starting graceful shutdown...`);
      
      try {
        // Disconnect from database
        await DatabaseClient.disconnect();
        
        logger.info('✅ Graceful shutdown completed');
        process.exit(0);
      } catch (error) {
        logger.error('❌ Error during graceful shutdown:', error);
        process.exit(1);
      }
    };

    // Handle different termination signals
    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));
    
    // Handle uncaught exceptions
    process.on('uncaughtException', (error) => {
      logger.error('❌ Uncaught Exception:', error);
      gracefulShutdown('UNCAUGHT_EXCEPTION');
    });

    // Handle unhandled promise rejections
    process.on('unhandledRejection', (reason, promise) => {
      logger.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
      gracefulShutdown('UNHANDLED_REJECTION');
    });
  }

  public getApp(): Application {
    return this.app;
  }
}

export default Server;