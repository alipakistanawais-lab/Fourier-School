# PostgreSQL Migration Guide for Fourier School System

## Overview
This guide walks you through migrating the Fourier School Management System from JSON file-based persistence to PostgreSQL with Prisma ORM.

## Prerequisites

Before starting, ensure you have:
- Node.js 20+ installed
- PostgreSQL 14+ installed locally or accessible via connection string
- npm or yarn package manager
- Basic understanding of PostgreSQL and environment variables

## Option 1: Using Docker (Recommended)

If you don't have PostgreSQL installed, use Docker for quick setup:

### Step 1: Install Docker
Download and install Docker from https://www.docker.com/

### Step 2: Start PostgreSQL Container
```bash
docker run --name fourier-postgres \
  -e POSTGRES_USER=fourier_user \
  -e POSTGRES_PASSWORD=fourier_secure_password \
  -e POSTGRES_DB=fourier_school \
  -p 5432:5432 \
  -d postgres:15
```

### Step 3: Verify Connection
```bash
# Test the connection (install psql if needed)
psql -h localhost -U fourier_user -d fourier_school -c "\dt"
```

## Option 2: Local PostgreSQL Installation

### Windows
1. Download PostgreSQL installer from https://www.postgresql.org/download/windows/
2. Run installer and follow the setup wizard
3. Note your password for the `postgres` user
4. Verify installation:
   ```bash
   psql --version
   ```

### macOS
```bash
# Using Homebrew
brew install postgresql@15
brew services start postgresql@15

# Create database
createdb fourier_school
```

### Linux (Ubuntu/Debian)
```bash
sudo apt-get update
sudo apt-get install postgresql postgresql-contrib

# Start service
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

## Step-by-Step Migration

### Step 1: Install Prisma and Dependencies
```bash
cd backend

# Install Prisma CLI and client
npm install @prisma/client prisma pg

# Or if using yarn
yarn add @prisma/client
yarn add -D prisma pg
```

### Step 2: Configure Database Connection

Edit `.env` file (copy from `.env.example` if needed):

```env
# PostgreSQL Connection String
DATABASE_URL="postgresql://fourier_user:fourier_secure_password@localhost:5432/fourier_school"

# Application Mode - Use 'postgresql' for Prisma/PostgreSQL
DATABASE_TYPE=postgresql

# Rest of your configuration...
```

**Format**: `postgresql://username:password@host:port/database`

### Step 3: Initialize Prisma

```bash
# Generate Prisma client
npx prisma generate

# Create migration (first time)
npx prisma migrate dev --name init

# If asked, type: yes to create the database
# If asked, type: yes to run the migration
```

### Step 4: Verify Database Setup

```bash
# Open Prisma Studio (GUI for database)
npx prisma studio

# Or verify via psql
psql -h localhost -U fourier_user -d fourier_school

# List tables
\dt

# Exit
\q
```

### Step 5: Migrate Data from JSON to PostgreSQL

Run the migration script:

```bash
# From backend directory
node scripts/migrate-json-to-postgres.js
```

This script will:
- Read all JSON files from `data/` directory
- Convert and insert data into PostgreSQL
- Display migration progress
- Report any errors

### Step 6: Update Backend Code

The backend automatically detects `DATABASE_TYPE` in `.env`:
- If `DATABASE_TYPE=postgresql` → Uses Prisma/PostgreSQL
- If `DATABASE_TYPE=json` → Uses existing JSON files (fallback)

**Update index.js to support both:**

```javascript
const db = require('./db');
const dbType = process.env.DATABASE_TYPE || 'json';

if (dbType === 'postgresql') {
  console.log('✅ Using PostgreSQL database');
} else {
  console.log('✅ Using JSON file-based database');
}
```

### Step 7: Start Backend

```bash
# From backend directory
npm run dev
# or
node src/index.js
```

Expected output:
```
✅ Fourier School Backend Server started successfully!
✅ Using PostgreSQL database
🔗 API Base URL: http://localhost:5000/api
```

### Step 8: Test the Connection

```bash
# Test API endpoint
curl http://localhost:5000/health

# Login and get token
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@fourierschool.com","password":"Admin123!"}'
```

## Useful Prisma Commands

```bash
# View database in GUI
npx prisma studio

# Create a new migration
npx prisma migrate dev --name <migration_name>

# Check migration status
npx prisma migrate status

# Reset database (WARNING: deletes all data)
npx prisma migrate reset

# Generate Prisma client
npx prisma generate

# View database schema
npx prisma db pull
```

## Troubleshooting

### "Connection refused"
- Verify PostgreSQL is running: `psql -U postgres`
- Check DATABASE_URL format in `.env`
- Verify port 5432 is accessible

### "Database does not exist"
```bash
# Create database manually
createdb -U fourier_user fourier_school

# Or in psql
CREATE DATABASE fourier_school;
```

### "Role does not exist"
```bash
# Create user manually in psql
CREATE USER fourier_user WITH PASSWORD 'fourier_secure_password';
ALTER ROLE fourier_user CREATEDB;
```

### "Foreign key constraint failed"
- Ensure migrations ran in correct order
- Check data integrity during JSON migration

### Reset and Start Fresh
```bash
# WARNING: This deletes all data!
npx prisma migrate reset

# Confirm with 'y' when prompted
```

## Backup and Recovery

### Backup PostgreSQL Database
```bash
# Using pg_dump
pg_dump -U fourier_user -d fourier_school > backup.sql

# Or using Docker
docker exec fourier-postgres pg_dump -U fourier_user fourier_school > backup.sql
```

### Restore from Backup
```bash
# Using psql
psql -U fourier_user -d fourier_school < backup.sql

# Or using Docker
docker exec -i fourier-postgres psql -U fourier_user -d fourier_school < backup.sql
```

## Performance Tips

1. **Add Indexes** for frequently queried fields:
   ```prisma
   model Student {
     id String @id @default(cuid())
     studentNumber String @unique
     email String? @db.VarChar(100)
     
     @@index([studentNumber])
     @@index([email])
   }
   ```

2. **Use Connection Pooling** (for production):
   ```env
   DATABASE_URL="postgresql://user:password@localhost/db?schema=public&pool_size=20"
   ```

3. **Monitor Query Performance**:
   ```bash
   # Enable Postgres query logs
   ALTER DATABASE fourier_school SET log_statement = 'all';
   ```

## Production Deployment

For production environments:

1. Use managed PostgreSQL (AWS RDS, Heroku, DigitalOcean, etc.)
2. Use strong passwords (at least 16 characters)
3. Enable SSL connections:
   ```env
   DATABASE_URL="postgresql://user:password@host/db?schema=public&sslmode=require"
   ```
4. Regular backups: Set up automated daily backups
5. Monitoring: Use tools like pgAdmin or AWS CloudWatch
6. Prisma Studio: Disable in production

## Rollback to JSON

If you need to revert to JSON persistence:

1. Edit `.env`:
   ```env
   DATABASE_TYPE=json
   ```

2. Restart backend:
   ```bash
   npm run dev
   ```

The system will automatically use JSON files from the `data/` directory.

## Next Steps

- Configure email notifications (SMTP settings)
- Set up SSL certificates for HTTPS
- Configure automated backups
- Set up monitoring and logging
- Plan database maintenance schedule

---

For issues or questions, refer to:
- Prisma Docs: https://www.prisma.io/docs/
- PostgreSQL Docs: https://www.postgresql.org/docs/
