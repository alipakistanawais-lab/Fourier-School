import { body, param, query, ValidationChain, validationResult } from 'express-validator';
import { Request, Response, NextFunction } from 'express';
import { UserRole, Gender, ApplicationStatus, AttendanceStatus } from '../types';
import { ValidationError, ApiResponse } from '../types';
import { isValidEmail, isValidPhone, isValidPassword } from './helpers';

/**
 * Handle validation results
 */
export const handleValidation = (req: Request, res: Response, next: NextFunction): void => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    const validationErrors: ValidationError[] = errors.array().map(error => ({
      field: 'field' in error ? error.field : error.param,
      message: error.msg
    }));

    const response: ApiResponse = {
      success: false,
      error: 'Validation failed',
      errors: validationErrors
    };

    res.status(400).json(response);
    return;
  }
  
  next();
};

// Common validation rules
export const commonValidations = {
  email: body('email')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  
  password: body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])/)
    .withMessage('Password must contain at least one lowercase letter, one uppercase letter, one number, and one special character'),
  
  firstName: body('firstName')
    .trim()
    .isLength({ min: 1 })
    .withMessage('First name is required')
    .isLength({ max: 50 })
    .withMessage('First name cannot exceed 50 characters'),
  
  lastName: body('lastName')
    .trim()
    .isLength({ min: 1 })
    .withMessage('Last name is required')
    .isLength({ max: 50 })
    .withMessage('Last name cannot exceed 50 characters'),
  
  phone: body('phone')
    .optional()
    .isMobilePhone('en-US')
    .withMessage('Please provide a valid phone number'),
  
  date: (field: string) => 
    body(field)
      .isISO8601()
      .withMessage(`${field} must be a valid date`)
      .toDate(),
  
  objectId: (field: string) =>
    body(field)
      .matches(/^[a-zA-Z0-9]{25}$/)
      .withMessage(`${field} must be a valid ID`),
  
  requiredString: (field: string, minLength: number = 1, maxLength: number = 255) =>
    body(field)
      .trim()
      .isLength({ min: minLength })
      .withMessage(`${field} is required`)
      .isLength({ max: maxLength })
      .withMessage(`${field} cannot exceed ${maxLength} characters`),
  
  optionalString: (field: string, maxLength: number = 255) =>
    body(field)
      .optional()
      .trim()
      .isLength({ max: maxLength })
      .withMessage(`${field} cannot exceed ${maxLength} characters`)
};

// User validation rules
export const userValidations = {
  register: [
    commonValidations.email,
    commonValidations.password,
    commonValidations.firstName,
    commonValidations.lastName,
    commonValidations.phone,
    body('role')
      .isIn(Object.values(UserRole))
      .withMessage('Invalid user role'),
    handleValidation
  ],
  
  login: [
    commonValidations.email,
    body('password')
      .isLength({ min: 1 })
      .withMessage('Password is required'),
    handleValidation
  ],
  
  updateProfile: [
    commonValidations.firstName,
    commonValidations.lastName,
    commonValidations.phone,
    body('avatar')
      .optional()
      .isURL()
      .withMessage('Avatar must be a valid URL'),
    handleValidation
  ],
  
  changePassword: [
    body('currentPassword')
      .isLength({ min: 1 })
      .withMessage('Current password is required'),
    commonValidations.password,
    handleValidation
  ],
  
  forgotPassword: [
    commonValidations.email,
    handleValidation
  ],
  
  resetPassword: [
    body('token')
      .isLength({ min: 1 })
      .withMessage('Reset token is required'),
    commonValidations.password,
    handleValidation
  ]
};

// Student validation rules
export const studentValidations = {
  create: [
    commonValidations.objectId('userId'),
    commonValidations.requiredString('studentId', 1, 20),
    commonValidations.date('dateOfBirth'),
    body('gender')
      .isIn(Object.values(Gender))
      .withMessage('Invalid gender'),
    commonValidations.requiredString('address', 1, 255),
    commonValidations.requiredString('city', 1, 100),
    commonValidations.requiredString('state', 1, 100),
    commonValidations.requiredString('zipCode', 1, 20),
    commonValidations.optionalString('country', 100),
    body('emergencyContact')
      .notEmpty()
      .withMessage('Emergency contact is required'),
    body('emergencyContact.primary.name')
      .trim()
      .isLength({ min: 1 })
      .withMessage('Primary emergency contact name is required'),
    body('emergencyContact.primary.phone')
      .isMobilePhone('en-US')
      .withMessage('Primary emergency contact phone must be valid'),
    body('emergencyContact.primary.email')
      .isEmail()
      .withMessage('Primary emergency contact email must be valid'),
    handleValidation
  ],
  
  update: [
    param('id').isLength({ min: 1 }).withMessage('Student ID is required'),
    commonValidations.date('dateOfBirth').optional(),
    body('gender')
      .optional()
      .isIn(Object.values(Gender))
      .withMessage('Invalid gender'),
    commonValidations.optionalString('address'),
    commonValidations.optionalString('city', 100),
    commonValidations.optionalString('state', 100),
    commonValidations.optionalString('zipCode', 20),
    commonValidations.optionalString('country', 100),
    commonValidations.optionalString('currentGrade', 10),
    handleValidation
  ]
};

// Application validation rules
export const applicationValidations = {
  create: [
    commonValidations.requiredString('grade', 1, 10),
    commonValidations.requiredString('academicYear', 1, 20),
    body('personalInfo')
      .notEmpty()
      .withMessage('Personal information is required'),
    body('personalInfo.dateOfBirth')
      .isISO8601()
      .withMessage('Date of birth must be valid'),
    body('personalInfo.gender')
      .isIn(Object.values(Gender))
      .withMessage('Invalid gender'),
    body('parentInfo')
      .notEmpty()
      .withMessage('Parent information is required'),
    body('parentInfo.father.name')
      .trim()
      .isLength({ min: 1 })
      .withMessage('Father\'s name is required'),
    body('parentInfo.mother.name')
      .trim()
      .isLength({ min: 1 })
      .withMessage('Mother\'s name is required'),
    handleValidation
  ],
  
  update: [
    param('id').isLength({ min: 1 }).withMessage('Application ID is required'),
    body('status')
      .optional()
      .isIn(Object.values(ApplicationStatus))
      .withMessage('Invalid application status'),
    body('interviewDate')
      .optional()
      .isISO8601()
      .withMessage('Interview date must be valid'),
    commonValidations.optionalString('notes', 1000),
    handleValidation
  ]
};

// Class validation rules
export const classValidations = {
  create: [
    commonValidations.requiredString('name', 1, 100),
    commonValidations.objectId('subjectId'),
    commonValidations.objectId('teacherId'),
    commonValidations.objectId('academicYearId'),
    commonValidations.requiredString('grade', 1, 10),
    commonValidations.optionalString('section', 5),
    body('capacity')
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage('Capacity must be between 1 and 100'),
    body('schedule')
      .notEmpty()
      .withMessage('Schedule is required'),
    commonValidations.optionalString('room', 50),
    handleValidation
  ],
  
  update: [
    param('id').isLength({ min: 1 }).withMessage('Class ID is required'),
    commonValidations.optionalString('name', 100),
    commonValidations.objectId('teacherId').optional(),
    body('capacity')
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage('Capacity must be between 1 and 100'),
    commonValidations.optionalString('room', 50),
    body('isActive')
      .optional()
      .isBoolean()
      .withMessage('isActive must be boolean'),
    handleValidation
  ]
};

// Grade validation rules
export const gradeValidations = {
  create: [
    commonValidations.objectId('studentId'),
    commonValidations.objectId('classId'),
    commonValidations.objectId('subjectId'),
    commonValidations.objectId('termId'),
    commonValidations.requiredString('assessmentType', 1, 50),
    commonValidations.requiredString('assessmentName', 1, 100),
    body('score')
      .isNumeric()
      .withMessage('Score must be a number'),
    body('maxScore')
      .isNumeric()
      .withMessage('Max score must be a number'),
    handleValidation
  ],
  
  update: [
    param('id').isLength({ min: 1 }).withMessage('Grade ID is required'),
    body('score')
      .optional()
      .isNumeric()
      .withMessage('Score must be a number'),
    body('maxScore')
      .optional()
      .isNumeric()
      .withMessage('Max score must be a number'),
    commonValidations.optionalString('assessmentType', 50),
    commonValidations.optionalString('assessmentName', 100),
    handleValidation
  ]
};

// Attendance validation rules
export const attendanceValidations = {
  create: [
    commonValidations.objectId('userId'),
    commonValidations.objectId('studentId'),
    commonValidations.objectId('classId'),
    commonValidations.date('date'),
    body('status')
      .isIn(Object.values(AttendanceStatus))
      .withMessage('Invalid attendance status'),
    commonValidations.optionalString('notes', 500),
    handleValidation
  ],
  
  update: [
    param('id').isLength({ min: 1 }).withMessage('Attendance ID is required'),
    body('status')
      .isIn(Object.values(AttendanceStatus))
      .withMessage('Invalid attendance status'),
    commonValidations.optionalString('notes', 500),
    handleValidation
  ]
};

// Query validation for pagination and filtering
export const queryValidations = {
  pagination: [
    query('page')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Page must be a positive integer'),
    query('limit')
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage('Limit must be between 1 and 100'),
    query('search')
      .optional()
      .trim()
      .isLength({ max: 100 })
      .withMessage('Search term cannot exceed 100 characters'),
    query('sortBy')
      .optional()
      .trim()
      .isLength({ min: 1, max: 50 })
      .withMessage('Sort field is invalid'),
    query('sortOrder')
      .optional()
      .isIn(['asc', 'desc'])
      .withMessage('Sort order must be asc or desc'),
    handleValidation
  ]
};

// File upload validation
export const fileValidations = {
  documents: [
    body('type')
      .isIn(['birth_certificate', 'previous_school_records', 'medical_records', 'photo', 'transcript'])
      .withMessage('Invalid document type'),
    handleValidation
  ]
};

export default {
  userValidations,
  studentValidations,
  applicationValidations,
  classValidations,
  gradeValidations,
  attendanceValidations,
  queryValidations,
  fileValidations,
  commonValidations
};