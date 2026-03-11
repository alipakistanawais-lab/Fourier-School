// Shared enum-like constants and types
export const UserRole = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  ADMIN: 'ADMIN',
  PRINCIPAL: 'PRINCIPAL',
  TEACHER: 'TEACHER',
  STAFF: 'STAFF',
  PARENT: 'PARENT',
  STUDENT: 'STUDENT',
  APPLICANT: 'APPLICANT'
} as const;

export type UserRole = (typeof UserRole)[keyof typeof UserRole];

export const Gender = {
  MALE: 'MALE',
  FEMALE: 'FEMALE',
  OTHER: 'OTHER'
} as const;

export type Gender = (typeof Gender)[keyof typeof Gender];

export const StudentStatus = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
  TRANSFERRED: 'TRANSFERRED',
  GRADUATED: 'GRADUATED'
} as const;

export type StudentStatus = (typeof StudentStatus)[keyof typeof StudentStatus];

export const StaffStatus = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
  ON_LEAVE: 'ON_LEAVE',
  TERMINATED: 'TERMINATED'
} as const;

export type StaffStatus = (typeof StaffStatus)[keyof typeof StaffStatus];

export const ApplicationStatus = {
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED'
} as const;

export type ApplicationStatus = (typeof ApplicationStatus)[keyof typeof ApplicationStatus];

export const EnrollmentStatus = {
  ENROLLED: 'ENROLLED',
  WITHDRAWN: 'WITHDRAWN',
  GRADUATED: 'GRADUATED',
  SUSPENDED: 'SUSPENDED'
} as const;

export type EnrollmentStatus = (typeof EnrollmentStatus)[keyof typeof EnrollmentStatus];

export const AttendanceStatus = {
  PRESENT: 'PRESENT',
  ABSENT: 'ABSENT',
  LATE: 'LATE',
  EXCUSED: 'EXCUSED'
} as const;

export type AttendanceStatus = (typeof AttendanceStatus)[keyof typeof AttendanceStatus];

export const AnnouncementType = {
  GENERAL: 'GENERAL',
  EVENT: 'EVENT',
  ACADEMIC: 'ACADEMIC',
  EMERGENCY: 'EMERGENCY'
} as const;

export type AnnouncementType = (typeof AnnouncementType)[keyof typeof AnnouncementType];

export const AnnouncementPriority = {
  LOW: 'LOW',
  NORMAL: 'NORMAL',
  HIGH: 'HIGH',
  URGENT: 'URGENT'
} as const;

export type AnnouncementPriority = (typeof AnnouncementPriority)[keyof typeof AnnouncementPriority];

// Authentication & Authorization Types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  user: SafeUser;
  accessToken: string;
  refreshToken: string;
}

export interface SafeUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  isActive: boolean;
  isVerified: boolean;
  avatar?: string;
  createdAt: Date;
}

export interface JWTPayload {
  userId: string;
  email: string;
  role: UserRole;
  iat?: number;
  exp?: number;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

// User Management Types
export interface CreateUserRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role: UserRole;
}

export interface UpdateUserRequest {
  firstName?: string;
  lastName?: string;
  phone?: string;
  avatar?: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
}

// Student Types
export interface CreateStudentRequest {
  userId: string;
  studentId: string;
  dateOfBirth: string;
  gender: Gender;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  country?: string;
  emergencyContact: EmergencyContact;
  medicalInfo?: MedicalInfo;
  currentGrade?: string;
}

export interface UpdateStudentRequest {
  dateOfBirth?: string;
  gender?: Gender;
  address?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  country?: string;
  emergencyContact?: EmergencyContact;
  medicalInfo?: MedicalInfo;
  currentGrade?: string;
  status?: StudentStatus;
}

export interface EmergencyContact {
  primary: {
    name: string;
    relationship: string;
    phone: string;
    email: string;
  };
  secondary?: {
    name: string;
    relationship: string;
    phone: string;
    email: string;
  };
}

export interface MedicalInfo {
  allergies: string[];
  medications: string[];
  conditions: string[];
  notes?: string;
}

// Staff Types
export interface CreateStaffRequest {
  userId: string;
  employeeId: string;
  department: string;
  position: string;
  salary?: number;
  hireDate?: string;
  qualification: StaffQualification;
  experience?: number;
}

export interface UpdateStaffRequest {
  department?: string;
  position?: string;
  salary?: number;
  qualification?: StaffQualification;
  experience?: number;
  status?: StaffStatus;
}

export interface StaffQualification {
  degree: string;
  certifications: string[];
  specializations?: string[];
}

// Application Types
export interface CreateApplicationRequest {
  grade: string;
  academicYear: string;
  personalInfo: ApplicationPersonalInfo;
  parentInfo: ParentInfo;
  previousSchool?: PreviousSchoolInfo;
  documents: ApplicationDocument[];
}

export interface UpdateApplicationRequest {
  personalInfo?: ApplicationPersonalInfo;
  parentInfo?: ParentInfo;
  previousSchool?: PreviousSchoolInfo;
  status?: ApplicationStatus;
  interviewDate?: string;
  notes?: string;
}

export interface ApplicationPersonalInfo {
  dateOfBirth: string;
  gender: Gender;
  nationality: string;
  previousSchool?: string;
  interests?: string[];
  achievements?: string[];
}

export interface ParentInfo {
  father: {
    name: string;
    occupation: string;
    phone: string;
    email: string;
    workAddress?: string;
  };
  mother: {
    name: string;
    occupation: string;
    phone: string;
    email: string;
    workAddress?: string;
  };
  guardian?: {
    name: string;
    relationship: string;
    occupation: string;
    phone: string;
    email: string;
    workAddress?: string;
  };
}

export interface PreviousSchoolInfo {
  name: string;
  address: string;
  yearsAttended: string;
  lastGrade: string;
  reason: string;
}

export interface ApplicationDocument {
  type: string;
  filename: string;
  filepath?: string;
  uploaded: boolean;
  required: boolean;
}

// Academic Types
export interface CreateClassRequest {
  name: string;
  subjectId: string;
  teacherId: string;
  academicYearId: string;
  grade: string;
  section?: string;
  capacity?: number;
  schedule: ClassSchedule;
  room?: string;
}

export interface UpdateClassRequest {
  name?: string;
  teacherId?: string;
  capacity?: number;
  schedule?: ClassSchedule;
  room?: string;
  isActive?: boolean;
}

export interface ClassSchedule {
  days: string[];
  time: string;
  room?: string;
}

export interface CreateSubjectRequest {
  name: string;
  code: string;
  description?: string;
  credits?: number;
  department: string;
}

export interface UpdateSubjectRequest {
  name?: string;
  description?: string;
  credits?: number;
  department?: string;
  isActive?: boolean;
}

// Enrollment Types
export interface CreateEnrollmentRequest {
  userId: string;
  studentId: string;
  classId: string;
  academicYearId: string;
  grade: string;
}

export interface UpdateEnrollmentRequest {
  status: EnrollmentStatus;
}

// Grade Types
export interface CreateGradeRequest {
  studentId: string;
  classId: string;
  subjectId: string;
  termId: string;
  assessmentType: string;
  assessmentName: string;
  score: number;
  maxScore: number;
}

export interface UpdateGradeRequest {
  score?: number;
  maxScore?: number;
  assessmentType?: string;
  assessmentName?: string;
}

export interface GradeStatistics {
  average: number;
  highest: number;
  lowest: number;
  totalAssessments: number;
  letterGrade: string;
}

// Attendance Types
export interface CreateAttendanceRequest {
  userId: string;
  studentId: string;
  classId: string;
  date: string;
  status: AttendanceStatus;
  notes?: string;
}

export interface UpdateAttendanceRequest {
  status: AttendanceStatus;
  notes?: string;
}

export interface AttendanceStatistics {
  totalDays: number;
  presentDays: number;
  absentDays: number;
  lateDays: number;
  excusedDays: number;
  attendanceRate: number;
}

// Announcement Types
export interface CreateAnnouncementRequest {
  title: string;
  content: string;
  type?: AnnouncementType;
  targetRole?: UserRole;
  priority?: AnnouncementPriority;
  publishedAt?: string;
  expiresAt?: string;
}

export interface UpdateAnnouncementRequest {
  title?: string;
  content?: string;
  type?: AnnouncementType;
  targetRole?: UserRole;
  priority?: AnnouncementPriority;
  publishedAt?: string;
  expiresAt?: string;
  isActive?: boolean;
}

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  errors?: ValidationError[];
  pagination?: PaginationInfo;
}

export interface ValidationError {
  field: string;
  message: string;
}

export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface QueryParams {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  filter?: Record<string, any>;
}

// File Upload Types
export interface FileUploadResponse {
  filename: string;
  originalName: string;
  mimetype: string;
  size: number;
  path: string;
  url: string;
}

// Email Types
export interface EmailTemplate {
  to: string | string[];
  subject: string;
  template: string;
  data: Record<string, any>;
}

export interface EmailOptions {
  to: string | string[];
  cc?: string | string[];
  bcc?: string | string[];
  subject: string;
  html?: string;
  text?: string;
  attachments?: EmailAttachment[];
}

export interface EmailAttachment {
  filename: string;
  path: string;
  contentType?: string;
}

// Audit Types
export interface AuditLogEntry {
  userId?: string;
  action: string;
  entityType: string;
  entityId: string;
  oldValues?: any;
  newValues?: any;
  ipAddress?: string;
  userAgent?: string;
}

// Dashboard Types
export interface DashboardStats {
  totalStudents: number;
  totalStaff: number;
  totalClasses: number;
  pendingApplications: number;
  todayAttendance: number;
  recentActivities: ActivityLog[];
}

export interface ActivityLog {
  id: string;
  action: string;
  description: string;
  userId?: string;
  userName?: string;
  timestamp: Date;
  entityType: string;
}
