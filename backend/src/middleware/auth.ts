import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { config } from '../utils/config';
import { logger, securityLogger } from '../utils/logger';
import { errorResponse } from '../utils/helpers';
import { JWTPayload, SafeUser, UserRole } from '../types';

// Extend Express Request interface to include user
declare global {
  namespace Express {
    interface Request {
      user?: SafeUser;
      userId?: string;
    }
  }
}

const prisma = new PrismaClient();

/**
 * Middleware to authenticate JWT tokens
 */
export const authenticateToken = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      securityLogger.accessDenied('Missing authentication token', undefined, req.ip);
      res.status(401).json(errorResponse('Access denied. No token provided.'));
      return;
    }

    // Verify token
    const decoded = jwt.verify(token, config.jwtSecret) as JWTPayload;
    
    // Get user from database
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        isActive: true,
        isVerified: true,
        createdAt: true
      }
    });

    if (!user) {
      securityLogger.accessDenied('User not found for token', decoded.userId, req.ip);
      res.status(401).json(errorResponse('Access denied. User not found.'));
      return;
    }

    if (!user.isActive) {
      securityLogger.accessDenied('Inactive user account', user.id, req.ip);
      res.status(401).json(errorResponse('Access denied. Account is inactive.'));
      return;
    }

    // Attach user to request
    req.user = user;
    req.userId = user.id;

    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      securityLogger.accessDenied('Invalid JWT token', undefined, req.ip);
      res.status(401).json(errorResponse('Access denied. Invalid token.'));
      return;
    }

    if (error instanceof jwt.TokenExpiredError) {
      securityLogger.accessDenied('Expired JWT token', undefined, req.ip);
      res.status(401).json(errorResponse('Access denied. Token expired.'));
      return;
    }

    logger.error('Authentication error:', error);
    res.status(500).json(errorResponse('Internal server error during authentication.'));
  }
};

/**
 * Middleware to authorize specific roles
 */
export const authorizeRoles = (...roles: UserRole[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      securityLogger.accessDenied('Authorization check without authentication', undefined, req.ip);
      res.status(401).json(errorResponse('Access denied. Authentication required.'));
      return;
    }

    if (!roles.includes(req.user.role)) {
      securityLogger.accessDenied(
        `Insufficient permissions for role: ${req.user.role}`, 
        req.user.id, 
        req.ip
      );
      res.status(403).json(errorResponse('Access denied. Insufficient permissions.'));
      return;
    }

    next();
  };
};

/**
 * Middleware to check if user owns the resource or has admin privileges
 */
export const authorizeOwnerOrAdmin = (userIdParam: string = 'userId') => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json(errorResponse('Access denied. Authentication required.'));
      return;
    }

    const resourceUserId = req.params[userIdParam] || req.body[userIdParam];
    const isOwner = req.user.id === resourceUserId;
    const isAdmin = [UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.PRINCIPAL].includes(req.user.role);

    if (!isOwner && !isAdmin) {
      securityLogger.accessDenied(
        `Unauthorized access to resource owned by ${resourceUserId}`,
        req.user.id,
        req.ip
      );
      res.status(403).json(errorResponse('Access denied. You can only access your own resources.'));
      return;
    }

    next();
  };
};

/**
 * Middleware to verify user account is verified
 */
export const requireVerifiedAccount = (req: Request, res: Response, next: NextFunction): void => {
  if (!req.user) {
    res.status(401).json(errorResponse('Access denied. Authentication required.'));
    return;
  }

  if (!req.user.isVerified) {
    res.status(403).json(errorResponse('Access denied. Please verify your account first.'));
    return;
  }

  next();
};

/**
 * Middleware to check if user is a student
 */
export const requireStudent = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  if (!req.user) {
    res.status(401).json(errorResponse('Access denied. Authentication required.'));
    return;
  }

  if (req.user.role !== UserRole.STUDENT) {
    res.status(403).json(errorResponse('Access denied. Student account required.'));
    return;
  }

  try {
    // Verify student record exists
    const student = await prisma.student.findFirst({
      where: { userId: req.user.id }
    });

    if (!student) {
      res.status(404).json(errorResponse('Student record not found.'));
      return;
    }

    next();
  } catch (error) {
    logger.error('Student verification error:', error);
    res.status(500).json(errorResponse('Internal server error.'));
  }
};

/**
 * Middleware to check if user is a teacher/staff
 */
export const requireStaff = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  if (!req.user) {
    res.status(401).json(errorResponse('Access denied. Authentication required.'));
    return;
  }

  if (![UserRole.TEACHER, UserRole.STAFF, UserRole.PRINCIPAL, UserRole.ADMIN, UserRole.SUPER_ADMIN].includes(req.user.role)) {
    res.status(403).json(errorResponse('Access denied. Staff account required.'));
    return;
  }

  try {
    // Verify staff record exists for non-admin roles
    if ([UserRole.TEACHER, UserRole.STAFF].includes(req.user.role)) {
      // No staff model in the current schema; role check is sufficient.
    }

    next();
  } catch (error) {
    logger.error('Staff verification error:', error);
    res.status(500).json(errorResponse('Internal server error.'));
  }
};

/**
 * Middleware to log API requests for audit purposes
 */
export const auditMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  const startTime = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - startTime;
    
    // Log significant actions
    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
      logger.info('API Action', {
        method: req.method,
        url: req.url,
        userId: req.user?.id,
        userEmail: req.user?.email,
        userRole: req.user?.role,
        statusCode: res.statusCode,
        duration: `${duration}ms`,
        ip: req.ip,
        userAgent: req.get('User-Agent')
      });
    }
  });

  next();
};

/**
 * Generate JWT access token
 */
export const generateAccessToken = (user: SafeUser): string => {
  const payload: JWTPayload = {
    userId: user.id,
    email: user.email,
    role: user.role
  };

  return jwt.sign(payload, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
    issuer: 'fourier-school-system',
    subject: user.id
  });
};

/**
 * Generate JWT refresh token
 */
export const generateRefreshToken = (user: SafeUser): string => {
  const payload: JWTPayload = {
    userId: user.id,
    email: user.email,
    role: user.role
  };

  return jwt.sign(payload, config.jwtRefreshSecret, {
    expiresIn: config.jwtRefreshExpiresIn,
    issuer: 'fourier-school-system',
    subject: user.id
  });
};

/**
 * Verify refresh token
 */
export const verifyRefreshToken = (token: string): JWTPayload => {
  return jwt.verify(token, config.jwtRefreshSecret) as JWTPayload;
};

export default {
  authenticateToken,
  authorizeRoles,
  authorizeOwnerOrAdmin,
  requireVerifiedAccount,
  requireStudent,
  requireStaff,
  auditMiddleware,
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken
};