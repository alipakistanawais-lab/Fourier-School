import express, { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../utils/database';
import { logger, securityLogger } from '../utils/logger';
import { config } from '../utils/config';
import { 
  successResponse, 
  errorResponse, 
  isValidEmail, 
  isValidPassword 
} from '../utils/helpers';
import { 
  generateAccessToken, 
  generateRefreshToken, 
  verifyRefreshToken,
  authenticateToken
} from '../middleware/auth';
import { authRateLimit } from '../middleware/security';
import { userValidations } from '../utils/validation';
import { 
  LoginRequest, 
  LoginResponse, 
  CreateUserRequest, 
  ChangePasswordRequest,
  RefreshTokenRequest,
  SafeUser 
} from '../types';

const router = express.Router();

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user account
 * @access  Public (but may be restricted based on role)
 */
router.post('/register', authRateLimit, userValidations.register, async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { email, password, firstName, lastName, phone, role }: CreateUserRequest = req.body;

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      securityLogger.suspiciousActivity(`Registration attempt with existing email: ${email}`, undefined, req.ip);
      res.status(400).json(errorResponse('User with this email already exists'));
      return;
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, config.bcryptRounds);

    // Create user
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        firstName,
        lastName,
        phone,
        role,
        isActive: true,
        isVerified: false // Email verification required
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        isActive: true,
        isVerified: true,
        avatar: true,
        createdAt: true
      }
    });

    logger.info('User registered successfully:', {
      userId: user.id,
      email: user.email,
      role: user.role,
      ip: req.ip
    });

    // Generate tokens
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    const response: LoginResponse = {
      user,
      accessToken,
      refreshToken
    };

    res.status(201).json(successResponse(response, 'Account created successfully. Please verify your email.'));
  } catch (error) {
    logger.error('Registration error:', error);
    next(error);
  }
});

/**
 * @route   POST /api/auth/login
 * @desc    Authenticate user and return tokens
 * @access  Public
 */
router.post('/login', authRateLimit, userValidations.login, async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { email, password }: LoginRequest = req.body;

    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        password: true,
        firstName: true,
        lastName: true,
        role: true,
        isActive: true,
        isVerified: true,
        avatar: true,
        createdAt: true
      }
    });

    if (!user) {
      securityLogger.loginAttempt(email, false, req.ip);
      res.status(401).json(errorResponse('Invalid credentials'));
      return;
    }

    // Check if account is active
    if (!user.isActive) {
      securityLogger.loginAttempt(email, false, req.ip);
      res.status(401).json(errorResponse('Account is inactive. Please contact administrator.'));
      return;
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      securityLogger.loginAttempt(email, false, req.ip);
      res.status(401).json(errorResponse('Invalid credentials'));
      return;
    }

    // Remove password from response
    const { password: _, ...safeUser }: { password?: string } & SafeUser = user;

    // Generate tokens
    const accessToken = generateAccessToken(safeUser as SafeUser);
    const refreshToken = generateRefreshToken(safeUser as SafeUser);

    securityLogger.loginAttempt(email, true, req.ip);
    logger.info('User logged in successfully:', {
      userId: user.id,
      email: user.email,
      role: user.role,
      ip: req.ip
    });

    const response: LoginResponse = {
      user: safeUser as SafeUser,
      accessToken,
      refreshToken
    };

    res.json(successResponse(response, 'Login successful'));
  } catch (error) {
    logger.error('Login error:', error);
    next(error);
  }
});

/**
 * @route   POST /api/auth/refresh
 * @desc    Refresh access token using refresh token
 * @access  Public
 */
router.post('/refresh', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { refreshToken }: RefreshTokenRequest = req.body;

    if (!refreshToken) {
      res.status(400).json(errorResponse('Refresh token is required'));
      return;
    }

    // Verify refresh token
    const decoded = verifyRefreshToken(refreshToken);

    // Get current user data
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
        avatar: true,
        createdAt: true
      }
    });

    if (!user || !user.isActive) {
      securityLogger.suspiciousActivity('Refresh token used for inactive/missing user', decoded.userId, req.ip);
      res.status(401).json(errorResponse('Invalid refresh token'));
      return;
    }

    // Generate new tokens
    const newAccessToken = generateAccessToken(user);
    const newRefreshToken = generateRefreshToken(user);

    const response: LoginResponse = {
      user,
      accessToken: newAccessToken,
      refreshToken: newRefreshToken
    };

    res.json(successResponse(response, 'Tokens refreshed successfully'));
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      securityLogger.suspiciousActivity('Invalid refresh token used', undefined, req.ip);
      res.status(401).json(errorResponse('Invalid refresh token'));
      return;
    }
    
    logger.error('Token refresh error:', error);
    next(error);
  }
});

/**
 * @route   POST /api/auth/logout
 * @desc    Logout user (invalidate tokens)
 * @access  Private
 */
router.post('/logout', authenticateToken, async (req: Request, res: Response): Promise<void> => {
  try {
    // In a more advanced implementation, you would add the token to a blacklist
    // For now, we'll just return success (client should discard tokens)
    
    logger.info('User logged out:', {
      userId: req.user?.id,
      email: req.user?.email,
      ip: req.ip
    });

    res.json(successResponse(null, 'Logout successful'));
  } catch (error) {
    logger.error('Logout error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

/**
 * @route   POST /api/auth/change-password
 * @desc    Change user password
 * @access  Private
 */
router.post('/change-password', authenticateToken, userValidations.changePassword, async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { currentPassword, newPassword }: ChangePasswordRequest = req.body;
    const userId = req.user!.id;

    // Get current user with password
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, password: true }
    });

    if (!user) {
      res.status(404).json(errorResponse('User not found'));
      return;
    }

    // Verify current password
    const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password);
    if (!isCurrentPasswordValid) {
      securityLogger.suspiciousActivity('Invalid current password during password change', userId, req.ip);
      res.status(400).json(errorResponse('Current password is incorrect'));
      return;
    }

    // Hash new password
    const hashedNewPassword = await bcrypt.hash(newPassword, config.bcryptRounds);

    // Update password
    await prisma.user.update({
      where: { id: userId },
      data: { password: hashedNewPassword }
    });

    logger.info('Password changed successfully:', {
      userId,
      email: req.user!.email,
      ip: req.ip
    });

    res.json(successResponse(null, 'Password changed successfully'));
  } catch (error) {
    logger.error('Change password error:', error);
    next(error);
  }
});

/**
 * @route   GET /api/auth/me
 * @desc    Get current user profile
 * @access  Private
 */
router.get('/me', authenticateToken, async (req: Request, res: Response): Promise<void> => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        role: true,
        isActive: true,
        isVerified: true,
        avatar: true,
        createdAt: true,
        updatedAt: true
      }
    });

    if (!user) {
      res.status(404).json(errorResponse('User not found'));
      return;
    }

    res.json(successResponse(user, 'User profile retrieved successfully'));
  } catch (error) {
    logger.error('Get profile error:', error);
    res.status(500).json(errorResponse('Internal server error'));
  }
});

/**
 * @route   GET /api/auth/verify-token
 * @desc    Verify if token is valid
 * @access  Private
 */
router.get('/verify-token', authenticateToken, async (req: Request, res: Response): Promise<void> => {
  res.json(successResponse({ valid: true }, 'Token is valid'));
});

export default router;