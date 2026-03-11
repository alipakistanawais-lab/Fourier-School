# Fourier School Management System - Backend

A comprehensive, enterprise-grade backend API for school management built with Node.js, TypeScript, Express.js, Prisma, and PostgreSQL.

## ðŸš€ Quick Start

### Prerequisites

- **Node.js** (v18.0.0 or higher)
- **PostgreSQL** (v12 or higher)
- **npm** or **yarn**

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Database Setup

#### Option A: Local PostgreSQL
1. Install PostgreSQL on your system
2. Create a database:
```sql
CREATE DATABASE fourier_school_db;
```

#### Option B: Docker PostgreSQL
```bash
docker run --name fourier-postgres \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=fourier_school_db \
  -p 5432:5432 \
  -d postgres:14
```

### 3. Environment Configuration

```bash
# Copy environment template
cp .env.example .env

# Edit .env file with your settings
DATABASE_URL="postgresql://postgres:password@localhost:5432/fourier_school_db"
```

### 4. Database Migration & Seeding

```bash
# Generate Prisma client
npm run db:generate

# Push database schema
npm run db:push

# Seed initial data
npm run db:seed
```

### 5. Start Development Server

```bash
npm run dev
```

The API will be available at: **http://localhost:5000**

## ðŸ—ï¸ Project Architecture

### Directory Structure
```
backend/
â”œâ”€â”€ src/
â”‚   â”œâ”€â”€ controllers/          # Route controllers
â”‚   â”œâ”€â”€ middleware/          # Express middleware
â”‚   â”‚   â”œâ”€â”€ auth.ts         # Authentication & authorization
â”‚   â”‚   â””â”€â”€ security.ts     # Security & rate limiting
â”‚   â”œâ”€â”€ routes/             # API route definitions
â”‚   â”‚   â”œâ”€â”€ auth.ts         # Authentication routes
â”‚   â”‚   â”œâ”€â”€ users.ts        # User management
â”‚   â”‚   â””â”€â”€ applications.ts # Admission applications
â”‚   â”œâ”€â”€ services/           # Business logic layer
â”‚   â”œâ”€â”€ types/              # TypeScript type definitions
â”‚   â”œâ”€â”€ utils/              # Utility functions
â”‚   â”‚   â”œâ”€â”€ config.ts       # Environment configuration
â”‚   â”‚   â”œâ”€â”€ database.ts     # Database connection
â”‚   â”‚   â”œâ”€â”€ helpers.ts      # Helper functions
â”‚   â”‚   â”œâ”€â”€ logger.ts       # Winston logging setup
â”‚   â”‚   â””â”€â”€ validation.ts   # Input validation rules
â”‚   â”œâ”€â”€ app.ts              # Express application setup
â”‚   â””â”€â”€ index.ts            # Application entry point
â”œâ”€â”€ prisma/
â”‚   â”œâ”€â”€ schema.prisma       # Database schema
â”‚   â””â”€â”€ seed.ts             # Database seeding
â”œâ”€â”€ logs/                   # Application logs
â”œâ”€â”€ package.json
â”œâ”€â”€ tsconfig.json
â””â”€â”€ .env
```

### Technology Stack
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT with bcrypt
- **Validation**: express-validator
- **Logging**: Winston
- **Security**: Helmet, CORS, Rate Limiting

## ðŸ“Š Database Schema

### Core Entities
- **Users**: Authentication & user management
- **Students**: Student profiles & academic info
- **Staff**: Teacher & administrative staff
- **Applications**: Admission applications
- **Classes**: Course scheduling
- **Subjects**: Academic subjects
- **Grades**: Student assessments
- **Attendance**: Attendance tracking
- **Announcements**: School communications

## ðŸ” Authentication & Authorization

### Default Admin Accounts
After seeding, these test accounts are available:

```
Super Admin:
Email: admin@fourierschool.com
Password: Admin123!

Teacher:
Email: admin@fourierschool.com 
Password: Teacher123!

Student:
Email: admin@fourierschool.com
Password: Student123!

Applicant:
Email: admin@fourierschool.com
Password: Applicant123!
```

### Security Features
- JWT token-based authentication
- Role-based access control (RBAC)
- Password hashing with bcrypt
- Request rate limiting
- Input validation & sanitization
- Security headers with Helmet
- CORS protection
- Audit logging

## ðŸ› ï¸ Available Scripts

```bash
# Development
npm run dev              # Start development server with hot reload

# Building
npm run build            # Compile TypeScript to JavaScript
npm start               # Start production server

# Database
npm run db:generate     # Generate Prisma client
npm run db:push         # Push schema changes to database
npm run db:migrate      # Run database migrations
npm run db:studio       # Open Prisma Studio (database GUI)
npm run db:seed         # Seed database with initial data

# Production
npm run build           # Build for production
npm start               # Start production server
```

## ðŸŒ API Endpoints

### Authentication (`/api/auth`)
- `POST /register` - Create new account
- `POST /login` - User login
- `POST /refresh` - Refresh access token
- `POST /logout` - User logout
- `POST /change-password` - Change password
- `GET /me` - Get current user profile
- `GET /verify-token` - Verify token validity

### Users (`/api/users`)
- `GET /` - List all users (Admin)
- `GET /:id` - Get user by ID
- `POST /` - Create new user (Admin)
- `PUT /:id` - Update user profile
- `PATCH /:id/status` - Update user status (Admin)
- `DELETE /:id` - Delete user (Super Admin)
- `GET /stats/overview` - User statistics (Admin)

### Applications (`/api/applications`)
- `GET /` - List applications
- `POST /` - Create new application
- `GET /:id` - Get application details
- `PUT /:id` - Update application
- `DELETE /:id` - Delete application
- `GET /stats/overview` - Application statistics (Admin)

### Health Check (`/health`)
- `GET /` - Server health status

## ðŸš¦ API Response Format

All API responses follow this standardized format:

```json
{
  "success": true,
  "data": { ... },
  "message": "Operation completed successfully",
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "totalPages": 10,
    "hasNext": true,
    "hasPrev": false
  }
}
```

### Error Response
```json
{
  "success": false,
  "error": "Error message",
  "errors": [
    {
      "field": "email",
      "message": "Please provide a valid email address"
    }
  ]
}
```

## ðŸ“ˆ Monitoring & Logging

### Log Files (in `logs/` directory)
- `app.log` - All application logs
- `error.log` - Error-level logs only
- `exceptions.log` - Uncaught exceptions
- `rejections.log` - Unhandled promise rejections

### Log Levels
- `error` - Error conditions
- `warn` - Warning conditions  
- `info` - Informational messages
- `debug` - Debug-level messages (development only)

## ðŸ”§ Configuration

### Environment Variables
All configuration is managed through environment variables in `.env`:

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/fourier_school_db"

# Server
PORT=5000
NODE_ENV=development

# JWT Security
JWT_SECRET="your-super-secret-jwt-key"
JWT_EXPIRES_IN="7d"

# Email (for notifications)
SMTP_HOST=smtp.gmail.com
SMTP_USER=admin@fourierschool.com
SMTP_PASS=your-app-password

# File Upload
MAX_FILE_SIZE=10485760  # 10MB
UPLOAD_PATH=./uploads

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000    # 15 minutes
RATE_LIMIT_MAX_REQUESTS=100     # 100 requests per window

# School Information
SCHOOL_NAME="Fourier Academic Institution"
SCHOOL_EMAIL="admin@fourierschool.com"
SCHOOL_PHONE="+2349035090858"
```

## ðŸ§ª Testing

### Manual Testing
Use tools like Postman or curl to test API endpoints:

```bash
# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@fourierschool.com","password":"Admin123!"}'

# Get applications (requires authentication)
curl -X GET http://localhost:5000/api/applications \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Database GUI
View and manage your database:
```bash
npm run db:studio
```
Opens Prisma Studio at http://localhost:5555

## ðŸš€ Production Deployment

### 1. Build Application
```bash
npm run build
```

### 2. Set Production Environment
```env
NODE_ENV=production
DATABASE_URL="your-production-database-url"
JWT_SECRET="secure-production-jwt-secret"
```

### 3. Database Migration
```bash
npm run db:migrate
```

### 4. Start Application
```bash
npm start
```

## ðŸ“‹ Next Development Steps

1. **Frontend Integration** - Connect your Next.js frontend
2. **Email Service** - Setup email notifications
3. **File Upload** - Implement document upload system
4. **Payment Gateway** - Add fee payment processing
5. **Reporting** - Build analytics and reports
6. **Mobile API** - Add mobile app endpoints

## ðŸ”’ Security Checklist

- [x] Input validation on all endpoints
- [x] SQL injection prevention (Prisma ORM)
- [x] XSS protection with security headers
- [x] Rate limiting on authentication endpoints
- [x] Password hashing with bcrypt
- [x] JWT token-based authentication
- [x] Role-based access control
- [x] Audit logging for sensitive operations
- [x] CORS protection
- [x] Request size limiting
- [x] Timeout protection

## ðŸ“ž Support

For questions or issues with the backend setup:

1. Check the logs in `logs/` directory
2. Verify environment variables in `.env`
3. Ensure PostgreSQL is running and accessible
4. Check database connection with `npm run db:studio`

## ðŸ“„ License

MIT License - See LICENSE file for details

---

**ðŸŽ“ Fourier School Management System Backend - Ready for Production! ðŸš€**
