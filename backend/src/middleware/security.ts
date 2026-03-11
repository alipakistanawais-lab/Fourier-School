import { Request, Response, NextFunction } from 'express';
import rateLimit from 'express-rate-limit';
import { config } from '../utils/config';
import { logger } from '../utils/logger';
import { errorResponse } from '../utils/helpers';

/**
 * Global error handling middleware
 */
export const errorHandler = (
  error: any,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  logger.error('Unhandled error:', {
    error: error.message,
    stack: error.stack,
    url: req.url,
    method: req.method,
    userId: req.user?.id,
    ip: req.ip
  });

  // Handle specific error types
  if (error.name === 'ValidationError') {
    res.status(400).json(errorResponse('Validation error', error.details));
    return;
  }

  if (error.name === 'UnauthorizedError') {
    res.status(401).json(errorResponse('Unauthorized access'));
    return;
  }

  if (error.code === 'P2002') { // Prisma unique constraint error
    res.status(409).json(errorResponse('A record with this information already exists'));
    return;
  }

  if (error.code === 'P2025') { // Prisma record not found error
    res.status(404).json(errorResponse('Requested record not found'));
    return;
  }

  // Default error response
  const statusCode = error.statusCode || error.status || 500;
  const message = config.nodeEnv === 'production' 
    ? 'Internal server error' 
    : error.message || 'Internal server error';

  res.status(statusCode).json(errorResponse(message));
};

/**
 * 404 Not Found middleware
 */
export const notFoundHandler = (req: Request, res: Response): void => {
  logger.warn('404 Not Found:', {
    url: req.url,
    method: req.method,
    ip: req.ip,
    userAgent: req.get('User-Agent')
  });

  res.status(404).json(errorResponse(`Route ${req.method} ${req.url} not found`));
};

/**
 * Request timeout middleware
 */
export const timeoutHandler = (timeout: number = 30000) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const timer = setTimeout(() => {
      if (!res.headersSent) {
        logger.warn('Request timeout:', {
          url: req.url,
          method: req.method,
          timeout,
          ip: req.ip
        });
        res.status(408).json(errorResponse('Request timeout'));
      }
    }, timeout);

    res.on('finish', () => {
      clearTimeout(timer);
    });

    res.on('close', () => {
      clearTimeout(timer);
    });

    next();
  };
};

/**
 * General rate limiting
 */
export const generalRateLimit = rateLimit({
  windowMs: config.rateLimitWindowMs,
  max: config.rateLimitMaxRequests,
  message: {
    success: false,
    error: 'Too many requests, please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req: Request, res: Response) => {
    logger.warn('Rate limit exceeded:', {
      url: req.url,
      method: req.method,
      ip: req.ip,
      userAgent: req.get('User-Agent')
    });
    
    res.status(429).json(errorResponse('Too many requests, please try again later.'));
  }
});

/**
 * Strict rate limiting for authentication endpoints
 */
export const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts per window
  message: {
    success: false,
    error: 'Too many authentication attempts, please try again after 15 minutes.'
  },
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  handler: (req: Request, res: Response) => {
    logger.warn('Auth rate limit exceeded:', {
      url: req.url,
      method: req.method,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      email: req.body.email
    });
    
    res.status(429).json(errorResponse('Too many authentication attempts, please try again after 15 minutes.'));
  }
});

/**
 * File upload rate limiting
 */
export const uploadRateLimit = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10, // 10 uploads per minute
  message: {
    success: false,
    error: 'Too many file uploads, please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req: Request, res: Response) => {
    logger.warn('Upload rate limit exceeded:', {
      url: req.url,
      method: req.method,
      ip: req.ip,
      userId: req.user?.id
    });
    
    res.status(429).json(errorResponse('Too many file uploads, please try again later.'));
  }
});

/**
 * Request size limiting middleware
 */
export const requestSizeLimit = (maxSize: string = '10mb') => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const contentLength = req.get('Content-Length');
    
    if (contentLength) {
      const size = parseInt(contentLength, 10);
      const maxSizeBytes = parseSize(maxSize);
      
      if (size > maxSizeBytes) {
        logger.warn('Request size exceeded:', {
          url: req.url,
          method: req.method,
          size,
          maxSize: maxSizeBytes,
          ip: req.ip
        });
        
        res.status(413).json(errorResponse('Request entity too large'));
        return;
      }
    }
    
    next();
  };
};

/**
 * Security headers middleware
 */
export const securityHeaders = (req: Request, res: Response, next: NextFunction): void => {
  // Remove sensitive headers
  res.removeHeader('X-Powered-By');
  
  // Set security headers
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  
  if (req.secure || req.get('X-Forwarded-Proto') === 'https') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  
  next();
};

/**
 * API versioning middleware
 */
export const apiVersion = (version: string = 'v1') => {
  return (req: Request, res: Response, next: NextFunction): void => {
    req.apiVersion = version;
    res.setHeader('API-Version', version);
    next();
  };
};

/**
 * Request correlation ID middleware
 */
export const correlationId = (req: Request, res: Response, next: NextFunction): void => {
  const correlationId = req.get('X-Correlation-ID') || generateCorrelationId();
  req.correlationId = correlationId;
  res.setHeader('X-Correlation-ID', correlationId);
  next();
};

/**
 * Content type validation middleware
 */
export const validateContentType = (allowedTypes: string[] = ['application/json']) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (['POST', 'PUT', 'PATCH'].includes(req.method)) {
      const contentType = req.get('Content-Type');
      
      if (!contentType || !allowedTypes.some(type => contentType.includes(type))) {
        res.status(415).json(errorResponse('Unsupported media type'));
        return;
      }
    }
    
    next();
  };
};

/**
 * Health check middleware bypass
 */
export const healthCheck = (req: Request, res: Response, next: NextFunction): void => {
  if (req.path === '/health' || req.path === '/api/health') {
    res.status(200).json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      version: process.env.npm_package_version || '1.0.0'
    });
    return;
  }
  
  next();
};

// Helper functions
function parseSize(size: string): number {
  const units: { [key: string]: number } = {
    b: 1,
    kb: 1024,
    mb: 1024 * 1024,
    gb: 1024 * 1024 * 1024
  };
  
  const match = size.toLowerCase().match(/^(\d+)(b|kb|mb|gb)$/);
  if (!match) {
    throw new Error(`Invalid size format: ${size}`);
  }
  
  return parseInt(match[1], 10) * units[match[2]];
}

function generateCorrelationId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2)}`;
}

// Extend Express Request interface
declare global {
  namespace Express {
    interface Request {
      correlationId?: string;
      apiVersion?: string;
    }
  }
}

export default {
  errorHandler,
  notFoundHandler,
  timeoutHandler,
  generalRateLimit,
  authRateLimit,
  uploadRateLimit,
  requestSizeLimit,
  securityHeaders,
  apiVersion,
  correlationId,
  validateContentType,
  healthCheck
};