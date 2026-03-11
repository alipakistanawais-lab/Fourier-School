import express, { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../utils/database';
import { logger } from '../utils/logger';
import { config } from '../utils/config';
import { 
  successResponse, 
  errorResponse, 
  parseQueryParams,
  calculatePagination 
} from '../utils/helpers';
import { 
  authenticateToken, 
  authorizeRoles,
  authorizeOwnerOrAdmin 
} from '../middleware/auth';
import { userValidations } from '../utils/validation';
import { 
  CreateUserRequest,
  UpdateUserRequest,
  UserRole 
} from '../types';

const router = express.Router();

/**
 * @route   GET /api/users
 * @desc    Get all users (Admin only)
 * @access  Private (Admin)
 */
router.get('/', authenticateToken, authorizeRoles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.PRINCIPAL), async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { page, limit, search, sortBy, sortOrder, filter } = parseQueryParams(req.query);

    // Build where clause
    let where: any = {};

    if (filter.role) {
      where.role = filter.role;
    }

    if (filter.isActive !== undefined) {
      where.isActive = filter.isActive === 'true';
    }

    if (filter.isVerified !== undefined) {
      where.isVerified = filter.isVerified === 'true';
    }

    if (search) {
      where.OR = [
        { firstName: { contains: search, mode: 'insensitive' } },
        { lastName: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } }
      ];
    }

    // Get total count for pagination
    const total = await prisma.user.count({ where });

    // Get users with pagination
    const users = await prisma.user.findMany({
      where,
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
      },
      orderBy: {
        [sortBy]: sortOrder
      },
      skip: (page - 1) * limit,
      take: limit
    });

    const pagination = calculatePagination(page, limit, total);

    res.json(successResponse(users, 'Users retrieved successfully', pagination));
  } catch (error) {
    logger.error('Get users error:', error);
    next(error);
  }
});

/**
 * @route   GET /api/users/:id
 * @desc    Get user by ID
 * @access  Private (Owner or Admin)
 */
router.get('/:id', authenticateToken, authorizeOwnerOrAdmin('id'), async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;

    const user = await prisma.user.findUnique({
      where: { id },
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

    res.json(successResponse(user, 'User retrieved successfully'));
  } catch (error) {
    logger.error('Get user error:', error);
    next(error);
  }
});

/**
 * @route   POST /api/users
 * @desc    Create a new user (Admin only)
 * @access  Private (Admin)
 */
router.post('/', authenticateToken, authorizeRoles(UserRole.SUPER_ADMIN, UserRole.ADMIN), userValidations.register, async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { email, password, firstName, lastName, phone, role }: CreateUserRequest = req.body;

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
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
        isVerified: true // Admin-created accounts are auto-verified
      },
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
        createdAt: true
      }
    });

    logger.info('User created by admin:', {
      createdUserId: user.id,
      createdUserEmail: user.email,
      createdUserRole: user.role,
      createdBy: req.user!.id
    });

    res.status(201).json(successResponse(user, 'User created successfully'));
  } catch (error) {
    logger.error('Create user error:', error);
    next(error);
  }
});

/**
 * @route   PUT /api/users/:id
 * @desc    Update user
 * @access  Private (Owner or Admin)
 */
router.put('/:id', authenticateToken, authorizeOwnerOrAdmin('id'), userValidations.updateProfile, async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const { firstName, lastName, phone, avatar }: UpdateUserRequest = req.body;

    const existingUser = await prisma.user.findUnique({
      where: { id }
    });

    if (!existingUser) {
      res.status(404).json(errorResponse('User not found'));
      return;
    }

    // Update user
    const user = await prisma.user.update({
      where: { id },
      data: {
        firstName,
        lastName,
        phone,
        avatar,
        updatedAt: new Date()
      },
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

    logger.info('User updated:', {
      userId: id,
      updatedBy: req.user!.id
    });

    res.json(successResponse(user, 'User updated successfully'));
  } catch (error) {
    logger.error('Update user error:', error);
    next(error);
  }
});

/**
 * @route   PATCH /api/users/:id/status
 * @desc    Update user status (Admin only)
 * @access  Private (Admin)
 */
router.patch('/:id/status', authenticateToken, authorizeRoles(UserRole.SUPER_ADMIN, UserRole.ADMIN), async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const { isActive, isVerified } = req.body;

    const existingUser = await prisma.user.findUnique({
      where: { id }
    });

    if (!existingUser) {
      res.status(404).json(errorResponse('User not found'));
      return;
    }

    // Prevent admins from deactivating themselves
    if (id === req.user!.id && isActive === false) {
      res.status(400).json(errorResponse('Cannot deactivate your own account'));
      return;
    }

    const user = await prisma.user.update({
      where: { id },
      data: {
        isActive,
        isVerified,
        updatedAt: new Date()
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        isActive: true,
        isVerified: true
      }
    });

    logger.info('User status updated:', {
      userId: id,
      isActive,
      isVerified,
      updatedBy: req.user!.id
    });

    res.json(successResponse(user, 'User status updated successfully'));
  } catch (error) {
    logger.error('Update user status error:', error);
    next(error);
  }
});

/**
 * @route   DELETE /api/users/:id
 * @desc    Delete user (Super Admin only)
 * @access  Private (Super Admin)
 */
router.delete('/:id', authenticateToken, authorizeRoles(UserRole.SUPER_ADMIN), async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;

    const existingUser = await prisma.user.findUnique({
      where: { id }
    });

    if (!existingUser) {
      res.status(404).json(errorResponse('User not found'));
      return;
    }

    // Prevent super admin from deleting themselves
    if (id === req.user!.id) {
      res.status(400).json(errorResponse('Cannot delete your own account'));
      return;
    }

    await prisma.user.delete({
      where: { id }
    });

    logger.info('User deleted:', {
      deletedUserId: id,
      deletedUserEmail: existingUser.email,
      deletedBy: req.user!.id
    });

    res.json(successResponse(null, 'User deleted successfully'));
  } catch (error) {
    logger.error('Delete user error:', error);
    next(error);
  }
});

/**
 * @route   GET /api/users/stats/overview
 * @desc    Get user statistics (Admin only)
 * @access  Private (Admin)
 */
router.get('/stats/overview', authenticateToken, authorizeRoles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.PRINCIPAL), async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    // Get user statistics by role
    const usersByRole = await prisma.user.groupBy({
      by: ['role'],
      where: {
        isActive: true
      },
      _count: {
        role: true
      }
    });

    // Get total counts
    const totalUsers = await prisma.user.count();
    const activeUsers = await prisma.user.count({
      where: { isActive: true }
    });
    const verifiedUsers = await prisma.user.count({
      where: { isVerified: true }
    });

    // Format role statistics
    const roleDistribution = usersByRole.reduce((acc, stat) => {
      acc[stat.role] = stat._count.role;
      return acc;
    }, {} as Record<string, number>);

    const overview = {
      totalUsers,
      activeUsers,
      verifiedUsers,
      inactiveUsers: totalUsers - activeUsers,
      unverifiedUsers: totalUsers - verifiedUsers,
      roleDistribution
    };

    res.json(successResponse(overview, 'User statistics retrieved successfully'));
  } catch (error) {
    logger.error('Get user stats error:', error);
    next(error);
  }
});

export default router;