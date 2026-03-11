import express, { Request, Response, NextFunction } from 'express';
import { prisma } from '../utils/database';
import { logger } from '../utils/logger';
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
import { applicationValidations } from '../utils/validation';
import { 
  UpdateApplicationRequest,
  ApplicationStatus,
  UserRole 
} from '../types';

const router = express.Router();

/**
 * @route   POST /api/applications
 * @desc    Create a new admission application
 * @access  Public
 */
router.post('/', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const {
      firstName,
      lastName,
      dateOfBirth,
      gender,
      grade,
      address,
      guardianName,
      guardianPhone,
      guardianEmail,
      phone,
      email,
      previousSchool,
      emergencyContact,
      medicalInfo,
      fatherName,
      motherName,
      fatherOccupation,
      motherOccupation,
      currentGrade,
      academicStrengths,
      hearAboutUs,
      educationalGoals,
      preferredStartDate
    } = req.body;

    if (!firstName || !lastName || !dateOfBirth || !gender || !grade || !address) {
      res.status(400).json(errorResponse('Student information is incomplete'));
      return;
    }

    if (!guardianName || !guardianPhone || !guardianEmail || !email || !phone) {
      res.status(400).json(errorResponse('Guardian contact information is required'));
      return;
    }

    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    const recentApplication = await prisma.application.findFirst({
      where: {
        email,
        submittedAt: {
          gt: oneHourAgo
        }
      },
      orderBy: { submittedAt: 'desc' }
    });

    if (recentApplication) {
      res.status(400).json(errorResponse('An application with this email was already submitted recently. Please check your inbox for confirmation.'));
      return;
    }

    // Generate unique application number
    const currentYear = new Date().getFullYear();
    const count = await prisma.application.count();
    const applicationNumber = `FIS${currentYear}${String(count + 1).padStart(4, '0')}`;

    // Create application
    const application = await prisma.application.create({
      data: {
        applicationNumber,
        firstName,
        lastName,
        dateOfBirth,
        gender,
        grade,
        address,
        guardianName,
        guardianPhone,
        guardianEmail,
        fatherName: fatherName || guardianName,
        motherName: motherName || null,
        fatherOccupation: fatherOccupation || null,
        motherOccupation: motherOccupation || null,
        phone,
        email,
        emergencyContact: emergencyContact || phone,
        previousSchool: previousSchool || 'Not specified',
        currentGrade: currentGrade || null,
        academicStrengths: academicStrengths || null,
        medicalInfo: medicalInfo || 'None',
        hearAboutUs: hearAboutUs || null,
        educationalGoals: educationalGoals || null,
        preferredStartDate: preferredStartDate || null,
        status: ApplicationStatus.PENDING
      }
    });

    logger.info('Application created successfully:', {
      applicationId: application.id,
      applicationNumber: application.applicationNumber,
      grade
    });

    res.status(201).json(successResponse(application, 'Application submitted successfully'));
  } catch (error) {
    logger.error('Create application error:', error);
    next(error);
  }
});

/**
 * @route   GET /api/applications
 * @desc    Get all applications (Admin) or user's applications (Applicant)
 * @access  Private
 */
router.get('/', authenticateToken, async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { page, limit, search, sortBy, sortOrder, filter } = parseQueryParams(req.query);
    const userId = req.user!.id;
    const userRole = req.user!.role;

    // Build where clause based on user role
    let where: any = {};

    if ([UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.PRINCIPAL].includes(userRole)) {
      // Admins can see all applications with filtering
      if (filter.status) {
        where.status = filter.status;
      }
      if (filter.grade) {
        where.grade = filter.grade;
      }
      if (filter.academicYear) {
        where.academicYear = filter.academicYear;
      }
      if (search) {
        where.OR = [
          { applicationNumber: { contains: search, mode: 'insensitive' } },
          { user: { firstName: { contains: search, mode: 'insensitive' } } },
          { user: { lastName: { contains: search, mode: 'insensitive' } } },
          { user: { email: { contains: search, mode: 'insensitive' } } }
        ];
      }
    } else {
      // Regular users can only see their own applications
      where.userId = userId;
      if (search) {
        where.applicationNumber = { contains: search, mode: 'insensitive' };
      }
    }

    // Get total count for pagination
    const total = await prisma.application.count({ where });

    // Get applications with pagination
    const applications = await prisma.application.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            phone: true
          }
        }
      },
      orderBy: {
        [sortBy]: sortOrder
      },
      skip: (page - 1) * limit,
      take: limit
    });

    const pagination = calculatePagination(page, limit, total);

    res.json(successResponse(applications, 'Applications retrieved successfully', pagination));
  } catch (error) {
    logger.error('Get applications error:', error);
    next(error);
  }
});

/**
 * @route   GET /api/applications/:id
 * @desc    Get application by ID
 * @access  Private (Owner or Admin)
 */
router.get('/:id', authenticateToken, async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;

    const application = await prisma.application.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            phone: true,
            role: true
          }
        }
      }
    });

    if (!application) {
      res.status(404).json(errorResponse('Application not found'));
      return;
    }

    // Check authorization
    const isOwner = application.userId === req.user!.id;
    const isAdmin = [UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.PRINCIPAL].includes(req.user!.role);

    if (!isOwner && !isAdmin) {
      res.status(403).json(errorResponse('Access denied'));
      return;
    }

    res.json(successResponse(application, 'Application retrieved successfully'));
  } catch (error) {
    logger.error('Get application error:', error);
    next(error);
  }
});

/**
 * @route   PUT /api/applications/:id
 * @desc    Update application
 * @access  Private (Owner for personal info, Admin for status)
 */
router.put('/:id', authenticateToken, applicationValidations.update, async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const updateData: UpdateApplicationRequest = req.body;

    const application = await prisma.application.findUnique({
      where: { id }
    });

    if (!application) {
      res.status(404).json(errorResponse('Application not found'));
      return;
    }

    const isOwner = application.userId === req.user!.id;
    const isAdmin = [UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.PRINCIPAL].includes(req.user!.role);

    // Check authorization
    if (!isOwner && !isAdmin) {
      res.status(403).json(errorResponse('Access denied'));
      return;
    }

    // Restrict what users can update based on role
    let allowedUpdates: any = {};

    if (isAdmin) {
      // Admins can update everything
      allowedUpdates = updateData;
    } else {
      // Regular users can only update personal info if application is still pending
      if (application.status !== ApplicationStatus.PENDING) {
        res.status(400).json(errorResponse('Cannot update submitted application'));
        return;
      }
      
      // Only allow personal/parent/previous school info updates
      const { status, interviewDate, notes, ...personalUpdates } = updateData;
      allowedUpdates = personalUpdates;
    }

    // Update application
    const updatedApplication = await prisma.application.update({
      where: { id },
      data: {
        ...allowedUpdates,
        updatedAt: new Date()
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            phone: true
          }
        }
      }
    });

    logger.info('Application updated successfully:', {
      applicationId: id,
      updatedBy: req.user!.id,
      updates: Object.keys(allowedUpdates)
    });

    res.json(successResponse(updatedApplication, 'Application updated successfully'));
  } catch (error) {
    logger.error('Update application error:', error);
    next(error);
  }
});

/**
 * @route   DELETE /api/applications/:id
 * @desc    Delete/Cancel application
 * @access  Private (Owner or Admin)
 */
router.delete('/:id', authenticateToken, async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;

    const application = await prisma.application.findUnique({
      where: { id }
    });

    if (!application) {
      res.status(404).json(errorResponse('Application not found'));
      return;
    }

    const isOwner = application.userId === req.user!.id;
    const isAdmin = [UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.PRINCIPAL].includes(req.user!.role);

    if (!isOwner && !isAdmin) {
      res.status(403).json(errorResponse('Access denied'));
      return;
    }

    // Only allow deletion if application is pending (for owners) or any status (for admins)
    if (!isAdmin && application.status !== ApplicationStatus.PENDING) {
      res.status(400).json(errorResponse('Cannot delete application that is already under review'));
      return;
    }

    await prisma.application.delete({
      where: { id }
    });

    logger.info('Application deleted successfully:', {
      applicationId: id,
      deletedBy: req.user!.id
    });

    res.json(successResponse(null, 'Application deleted successfully'));
  } catch (error) {
    logger.error('Delete application error:', error);
    next(error);
  }
});

/**
 * @route   GET /api/applications/stats/overview
 * @desc    Get application statistics (Admin only)
 * @access  Private (Admin)
 */
router.get('/stats/overview', authenticateToken, authorizeRoles(UserRole.SUPER_ADMIN, UserRole.ADMIN, UserRole.PRINCIPAL), async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const currentYear = new Date().getFullYear();
    const academicYear = `${currentYear}-${currentYear + 1}`;

    // Get application statistics
    const stats = await prisma.application.groupBy({
      by: ['status'],
      where: {
        academicYear
      },
      _count: {
        status: true
      }
    });

    // Get applications by grade
    const gradeStats = await prisma.application.groupBy({
      by: ['grade'],
      where: {
        academicYear
      },
      _count: {
        grade: true
      }
    });

    // Format statistics
    const statusStats = stats.reduce((acc, stat) => {
      acc[stat.status] = stat._count.status;
      return acc;
    }, {} as Record<string, number>);

    const gradeDistribution = gradeStats.reduce((acc, stat) => {
      acc[stat.grade] = stat._count.grade;
      return acc;
    }, {} as Record<string, number>);

    const overview = {
      totalApplications: stats.reduce((sum, stat) => sum + stat._count.status, 0),
      statusDistribution: statusStats,
      gradeDistribution,
      academicYear
    };

    res.json(successResponse(overview, 'Application statistics retrieved successfully'));
  } catch (error) {
    logger.error('Get application stats error:', error);
    next(error);
  }
});

export default router;