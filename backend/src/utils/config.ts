import dotenv from 'dotenv';
import { logger } from './logger';

// Load environment variables
dotenv.config();

interface Config {
  // Server Configuration
  port: number;
  nodeEnv: string;
  
  // Database Configuration
  databaseUrl: string;
  
  // JWT Configuration
  jwtSecret: string;
  jwtExpiresIn: string;
  jwtRefreshSecret: string;
  jwtRefreshExpiresIn: string;
  
  // Email Configuration
  smtpHost: string;
  smtpPort: number;
  smtpUser: string;
  smtpPass: string;
  fromEmail: string;
  
  // File Upload Configuration
  maxFileSize: number;
  uploadPath: string;
  
  // Rate Limiting
  rateLimitWindowMs: number;
  rateLimitMaxRequests: number;
  
  // CORS Configuration
  frontendUrl: string;
  adminUrl: string;
  
  // Security Configuration
  bcryptRounds: number;
  sessionSecret: string;
  
  // Application Configuration
  schoolName: string;
  schoolEmail: string;
  schoolPhone: string;
  schoolAddress: string;
}

function validateEnvVar(name: string, value: string | undefined): string {
  if (!value) {
    logger.error(`❌ Environment variable ${name} is required but not defined`);
    process.exit(1);
  }
  return value;
}

function getEnvVar(name: string, defaultValue?: string): string {
  const value = process.env[name] || defaultValue;
  if (!value) {
    logger.error(`❌ Environment variable ${name} is required but not defined`);
    process.exit(1);
  }
  return value;
}

function getNumberEnvVar(name: string, defaultValue?: number): number {
  const value = process.env[name];
  if (!value && defaultValue === undefined) {
    logger.error(`❌ Environment variable ${name} is required but not defined`);
    process.exit(1);
  }
  return parseInt(value || defaultValue?.toString() || '0', 10);
}

export const config: Config = {
  // Server Configuration
  port: getNumberEnvVar('PORT', 5000),
  nodeEnv: getEnvVar('NODE_ENV', 'development'),
  
  // Database Configuration
  databaseUrl: validateEnvVar('DATABASE_URL', process.env.DATABASE_URL),
  
  // JWT Configuration
  jwtSecret: getEnvVar('JWT_SECRET', 'your-super-secret-jwt-key-change-in-production'),
  jwtExpiresIn: getEnvVar('JWT_EXPIRES_IN', '7d'),
  jwtRefreshSecret: getEnvVar('JWT_REFRESH_SECRET', 'your-refresh-token-secret'),
  jwtRefreshExpiresIn: getEnvVar('JWT_REFRESH_EXPIRES_IN', '30d'),
  
  // Email Configuration
  smtpHost: getEnvVar('SMTP_HOST', 'localhost'),
  smtpPort: getNumberEnvVar('SMTP_PORT', 587),
  smtpUser: getEnvVar('SMTP_USER', ''),
  smtpPass: getEnvVar('SMTP_PASS', ''),
  fromEmail: getEnvVar('FROM_EMAIL', 'admin@fourierschool.com'),
  
  // File Upload Configuration
  maxFileSize: getNumberEnvVar('MAX_FILE_SIZE', 10485760), // 10MB
  uploadPath: getEnvVar('UPLOAD_PATH', './uploads'),
  
  // Rate Limiting
  rateLimitWindowMs: getNumberEnvVar('RATE_LIMIT_WINDOW_MS', 900000), // 15 minutes
  rateLimitMaxRequests: getNumberEnvVar('RATE_LIMIT_MAX_REQUESTS', 100),
  
  // CORS Configuration
  frontendUrl: getEnvVar('FRONTEND_URL', 'http://localhost:3001'),
  adminUrl: getEnvVar('ADMIN_URL', 'http://localhost:3002'),
  
  // Security Configuration
  bcryptRounds: getNumberEnvVar('BCRYPT_ROUNDS', 12),
  sessionSecret: getEnvVar('SESSION_SECRET', 'your-session-secret-change-in-production'),
  
  // Application Configuration
  schoolName: getEnvVar('SCHOOL_NAME', 'Fourier Academic Institution'),
  schoolEmail: getEnvVar('SCHOOL_EMAIL', 'admin@fourierschool.com'),
  schoolPhone: getEnvVar('SCHOOL_PHONE', '+2349035090858'),
  schoolAddress: getEnvVar('SCHOOL_ADDRESS', '123 Education Street, Learning City, LC 12345')
};

// Validate critical configuration on startup
export function validateConfig(): void {
  logger.info('🔧 Validating configuration...');
  
  // Essential validations
  if (!config.databaseUrl) {
    logger.error('❌ DATABASE_URL must be provided');
    process.exit(1);
  }
  
  if (!config.jwtSecret || config.jwtSecret.length < 32) {
    logger.error('❌ JWT_SECRET must be at least 32 characters long');
    process.exit(1);
  }
  
  if (config.port < 1 || config.port > 65535) {
    logger.error('❌ PORT must be between 1 and 65535');
    process.exit(1);
  }
  
  // Development warnings
  if (config.nodeEnv === 'production') {
    if (config.jwtSecret === 'your-super-secret-jwt-key-change-in-production') {
      logger.error('❌ Please change JWT_SECRET in production');
      process.exit(1);
    }
    
    if (config.sessionSecret === 'your-session-secret-change-in-production') {
      logger.error('❌ Please change SESSION_SECRET in production');
      process.exit(1);
    }
  }
  
  logger.info('✅ Configuration validated successfully');
}

// Log configuration summary (without sensitive data)
export function logConfigSummary(): void {
  logger.info('🚀 Fourier School Backend Configuration:', {
    nodeEnv: config.nodeEnv,
    port: config.port,
    schoolName: config.schoolName,
    frontendUrl: config.frontendUrl,
    maxFileSize: `${config.maxFileSize / 1024 / 1024}MB`,
    rateLimit: `${config.rateLimitMaxRequests} requests per ${config.rateLimitWindowMs / 1000 / 60} minutes`
  });
}