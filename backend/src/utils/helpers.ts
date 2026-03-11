import { ApiResponse, ValidationError, PaginationInfo, QueryParams } from '../types';

/**
 * Create a standardized API response
 */
export function createResponse<T>(
  success: boolean,
  data?: T,
  message?: string,
  error?: string,
  errors?: ValidationError[],
  pagination?: PaginationInfo
): ApiResponse<T> {
  return {
    success,
    data,
    message,
    error,
    errors,
    pagination
  };
}

/**
 * Create a success response
 */
export function successResponse<T>(
  data?: T,
  message?: string,
  pagination?: PaginationInfo
): ApiResponse<T> {
  return createResponse(true, data, message, undefined, undefined, pagination);
}

/**
 * Create an error response
 */
export function errorResponse(
  error: string,
  errors?: ValidationError[]
): ApiResponse {
  return createResponse(false, undefined, undefined, error, errors);
}

/**
 * Create validation error response
 */
export function validationErrorResponse(errors: ValidationError[]): ApiResponse {
  return createResponse(false, undefined, 'Validation failed', undefined, errors);
}

/**
 * Calculate pagination info
 */
export function calculatePagination(
  page: number,
  limit: number,
  total: number
): PaginationInfo {
  const totalPages = Math.ceil(total / limit);
  
  return {
    page,
    limit,
    total,
    totalPages,
    hasNext: page < totalPages,
    hasPrev: page > 1
  };
}

/**
 * Parse query parameters for pagination and filtering
 */
export function parseQueryParams(query: any): QueryParams {
  const page = parseInt(query.page || '1');
  const limit = Math.min(parseInt(query.limit || '10'), 100); // Max 100 items per page
  const search = query.search?.toString() || undefined;
  const sortBy = query.sortBy?.toString() || 'createdAt';
  const sortOrder = query.sortOrder === 'asc' ? 'asc' : 'desc';
  
  // Parse filter parameters
  const filter: Record<string, any> = {};
  Object.keys(query).forEach(key => {
    if (key.startsWith('filter.')) {
      const filterKey = key.replace('filter.', '');
      filter[filterKey] = query[key];
    }
  });

  return {
    page,
    limit,
    search,
    sortBy,
    sortOrder,
    filter
  };
}

/**
 * Generate unique ID with prefix
 */
export function generateId(prefix: string): string {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2);
  return `${prefix}${timestamp}${random}`.toUpperCase();
}

/**
 * Generate student ID
 */
export function generateStudentId(year: number): string {
  const yearStr = year.toString();
  const random = Math.floor(Math.random() * 9999).toString().padStart(4, '0');
  return `STU${yearStr}${random}`;
}

/**
 * Generate application number
 */
export function generateApplicationNumber(year: number): string {
  const yearStr = year.toString();
  const timestamp = Date.now().toString().slice(-6);
  return `APP${yearStr}${timestamp}`;
}

/**
 * Generate employee ID
 */
export function generateEmployeeId(department: string): string {
  const deptCode = department.substring(0, 3).toUpperCase();
  const random = Math.floor(Math.random() * 999).toString().padStart(3, '0');
  return `${deptCode}${random}`;
}

/**
 * Validate email format
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validate phone number format
 */
export function isValidPhone(phone: string): boolean {
  const phoneRegex = /^\+?1?[-.\s]?\(?[0-9]{3}\)?[-.\s]?[0-9]{3}[-.\s]?[0-9]{4}$/;
  return phoneRegex.test(phone);
}

/**
 * Validate password strength
 */
export function isValidPassword(password: string): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];
  
  if (password.length < 8) {
    errors.push('Password must be at least 8 characters long');
  }
  
  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }
  
  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }
  
  if (!/[0-9]/.test(password)) {
    errors.push('Password must contain at least one number');
  }
  
  if (!/[!@#$%^&*]/.test(password)) {
    errors.push('Password must contain at least one special character (!@#$%^&*)');
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

/**
 * Calculate age from date of birth
 */
export function calculateAge(dateOfBirth: Date): number {
  const today = new Date();
  let age = today.getFullYear() - dateOfBirth.getFullYear();
  const monthDiff = today.getMonth() - dateOfBirth.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dateOfBirth.getDate())) {
    age--;
  }
  
  return age;
}

/**
 * Format date to string
 */
export function formatDate(date: Date, format: 'short' | 'long' = 'short'): string {
  if (format === 'long') {
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }
  
  return date.toLocaleDateString('en-US');
}

/**
 * Calculate grade percentage
 */
export function calculateGradePercentage(score: number, maxScore: number): number {
  return Math.round((score / maxScore) * 100 * 100) / 100; // Round to 2 decimal places
}

/**
 * Get letter grade from percentage
 */
export function getLetterGrade(percentage: number): string {
  if (percentage >= 97) return 'A+';
  if (percentage >= 93) return 'A';
  if (percentage >= 90) return 'A-';
  if (percentage >= 87) return 'B+';
  if (percentage >= 83) return 'B';
  if (percentage >= 80) return 'B-';
  if (percentage >= 77) return 'C+';
  if (percentage >= 73) return 'C';
  if (percentage >= 70) return 'C-';
  if (percentage >= 67) return 'D+';
  if (percentage >= 63) return 'D';
  if (percentage >= 60) return 'D-';
  return 'F';
}

/**
 * Sanitize file name
 */
export function sanitizeFileName(fileName: string): string {
  return fileName
    .replace(/[^a-z0-9.-]/gi, '_')
    .replace(/_{2,}/g, '_')
    .toLowerCase();
}

/**
 * Convert bytes to human readable format
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

/**
 * Sleep utility for testing/delays
 */
export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Capitalize first letter of each word
 */
export function capitalizeWords(text: string): string {
  return text.replace(/\b\w/g, l => l.toUpperCase());
}

/**
 * Generate random password
 */
export function generateRandomPassword(length: number = 12): string {
  const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
  let password = '';
  
  for (let i = 0; i < length; i++) {
    password += charset.charAt(Math.floor(Math.random() * charset.length));
  }
  
  return password;
}