// API Configuration and Services
const API_BASE_URL = `${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api`;

// Types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: 'APPLICANT' | 'PARENT' | 'STUDENT' | 'TEACHER' | 'ADMIN' | 'SUPER_ADMIN';
}

export interface ApplicationFormData {
  // Student Information
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: 'Male' | 'Female';
  grade: string;
  address: string;
  
  // Parent/Guardian Information
  guardianName: string;
  guardianPhone: string;
  guardianEmail: string;
  fatherName?: string;
  motherName?: string;
  fatherOccupation?: string;
  motherOccupation?: string;
  
  // Educational Background
  previousSchool?: string;
  currentGrade?: string;
  academicStrengths?: string;
  
  // Additional Information
  medicalInfo?: string;
  hearAboutUs?: string;
  educationalGoals?: string;
  preferredStartDate?: string;
  
  // Emergency Contact
  emergencyContact?: string;
  
  // Required fields for backend compatibility
  phone: string;
  email: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  errors?: any;
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  isActive: boolean;
  isVerified: boolean;
  createdAt: string;
}

export interface Application {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  gender: string;
  grade: string;
  previousSchool: string;
  guardianName: string;
  guardianPhone: string;
  guardianEmail: string;
  address: string;
  emergencyContact: string;
  medicalInfo: string;
  status: 'PENDING' | 'REVIEWED' | 'APPROVED' | 'REJECTED';
  submittedAt: string;
}

// API Client Class
class ApiClient {
  private baseURL: string;
  private token: string | null = null;
  private refreshToken: string | null = null;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
    // Try to get token from localStorage
    if (typeof window !== 'undefined') {
      this.token = localStorage.getItem('authToken');
      this.refreshToken = localStorage.getItem('authRefreshToken');
    }
  }

  setToken(accessToken: string) {
    this.token = accessToken;
    if (typeof window !== 'undefined') {
      localStorage.setItem('authToken', accessToken);
    }
  }

  setRefreshToken(refreshToken: string | null) {
    this.refreshToken = refreshToken;
    if (typeof window !== 'undefined') {
      if (refreshToken) {
        localStorage.setItem('authRefreshToken', refreshToken);
      } else {
        localStorage.removeItem('authRefreshToken');
      }
    }
  }

  setAuthTokens(accessToken: string, refreshToken?: string) {
    this.setToken(accessToken);
    if (typeof refreshToken !== 'undefined') {
      this.setRefreshToken(refreshToken || null);
    }
  }

  clearToken() {
    this.token = null;
    this.refreshToken = null;
    if (typeof window !== 'undefined') {
      localStorage.removeItem('authToken');
      localStorage.removeItem('authRefreshToken');
    }
  }

  private async makeRequest<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseURL}${endpoint}`;
    
    const headers = new Headers(options.headers);
    if (!headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }

    if (this.token) {
      headers.set('Authorization', `Bearer ${this.token}`);
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `HTTP error! status: ${response.status}`);
      }

      return data;
    } catch (error) {
      console.error('API Request failed:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Network error occurred',
      };
    }
  }

  // Authentication Methods
  async login(credentials: LoginRequest): Promise<ApiResponse<{ user: User; accessToken: string; refreshToken?: string }>> {
    const response = await this.makeRequest<{ user: User; accessToken: string; refreshToken?: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });

    if (response.success && response.data?.accessToken) {
      this.setAuthTokens(response.data.accessToken, response.data.refreshToken);
    }

    return response;
  }

  async register(userData: RegisterRequest): Promise<ApiResponse<{ user: User; accessToken: string; refreshToken?: string }>> {
    const response = await this.makeRequest<{ user: User; accessToken: string; refreshToken?: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });

    if (response.success && response.data?.accessToken) {
      this.setAuthTokens(response.data.accessToken, response.data.refreshToken);
    }

    return response;
  }

  async logout(): Promise<void> {
    if (this.token) {
      await this.makeRequest('/auth/logout', {
        method: 'POST',
        body: JSON.stringify({ refreshToken: this.refreshToken }),
      });
    }
    this.clearToken();
  }

  async refreshAccessToken(): Promise<ApiResponse<{ accessToken: string; refreshToken: string }>> {
    if (!this.refreshToken) {
      return { success: false, error: 'No refresh token available' };
    }

    const response = await this.makeRequest<{ accessToken: string; refreshToken: string }>('/auth/refresh', {
      method: 'POST',
      body: JSON.stringify({ refreshToken: this.refreshToken }),
    });

    if (response.success && response.data?.accessToken) {
      this.setAuthTokens(response.data.accessToken, response.data.refreshToken);
    }

    return response;
  }

  // Application Methods
  async submitApplication(applicationData: ApplicationFormData): Promise<ApiResponse<Application>> {
    return this.makeRequest<Application>('/applications', {
      method: 'POST',
      body: JSON.stringify(applicationData),
    });
  }

  async getApplications(): Promise<ApiResponse<Application[]>> {
    return this.makeRequest<Application[]>('/applications');
  }

  async getApplication(id: string): Promise<ApiResponse<Application>> {
    return this.makeRequest<Application>(`/applications/${id}`);
  }

  async updateApplication(id: string, applicationData: Partial<ApplicationFormData>): Promise<ApiResponse<Application>> {
    return this.makeRequest<Application>(`/applications/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(applicationData),
    });
  }

  // Health Check
  async healthCheck(): Promise<ApiResponse<any>> {
    return this.makeRequest('/health', {
      method: 'GET',
    });
  }
}

// Create and export the API client instance
export const apiClient = new ApiClient(API_BASE_URL);

// Utility functions
export const formatFormDataForAPI = (formData: any): ApplicationFormData => {
  return {
    firstName: formData.studentName?.split(' ')[0] || formData.firstName || '',
    lastName: formData.studentName?.split(' ').slice(1).join(' ') || formData.lastName || '',
    dateOfBirth: formData.dateOfBirth || '',
    gender: formData.gender || 'Male',
    grade: formData.grade || '',
    address: formData.address || '',
    
    guardianName: formData.fatherName || formData.guardianName || '',
    guardianPhone: formData.primaryPhone || formData.guardianPhone || '',
    guardianEmail: formData.parentEmail || formData.guardianEmail || '',
    fatherName: formData.fatherName,
    motherName: formData.motherName,
    fatherOccupation: formData.fatherOccupation,
    motherOccupation: formData.motherOccupation,
    
    previousSchool: formData.previousSchool,
    currentGrade: formData.currentGrade,
    academicStrengths: formData.academicStrengths,
    
    medicalInfo: formData.medicalInfo || 'None',
    hearAboutUs: formData.hearAboutUs,
    educationalGoals: formData.educationalGoals,
    preferredStartDate: formData.preferredStartDate,
    
    emergencyContact: formData.primaryPhone || formData.emergencyContact || '',
    
    // Map required fields for backend compatibility
    phone: formData.primaryPhone || formData.guardianPhone || '',
    email: formData.parentEmail || formData.guardianEmail || '',
  };
};

// Error handler utility
export const handleApiError = (error: any): string => {
  if (error.response?.data?.error) {
    return error.response.data.error;
  }
  if (error.message) {
    return error.message;
  }
  return 'An unexpected error occurred. Please try again.';
};

// Form validation utility
export const validateApplicationForm = (formData: any): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];
  
  if (!formData.studentName?.trim()) {
    errors.push('Student name is required');
  }
  
  if (!formData.dateOfBirth) {
    errors.push('Date of birth is required');
  }
  
  if (!formData.gender) {
    errors.push('Gender is required');
  }
  
  if (!formData.grade) {
    errors.push('Grade level is required');
  }
  
  if (!formData.address?.trim()) {
    errors.push('Address is required');
  }
  
  if (!formData.fatherName?.trim()) {
    errors.push('Father\'s name is required');
  }
  
  if (!formData.motherName?.trim()) {
    errors.push('Mother\'s name is required');
  }
  
  if (!formData.primaryPhone?.trim()) {
    errors.push('Primary contact phone is required');
  }
  
  if (!formData.parentEmail?.trim()) {
    errors.push('Email address is required');
  }
  
  if (formData.parentEmail && !isValidEmail(formData.parentEmail)) {
    errors.push('Please enter a valid email address');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export default apiClient;