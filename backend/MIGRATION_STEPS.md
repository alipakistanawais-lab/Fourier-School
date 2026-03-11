# PostgreSQL Migration - Step-by-Step Execution Guide

This guide walks you through migrating from JSON database to PostgreSQL.

**Estimated Time: 20-30 minutes**

---

## Pre-Migration Checklist

- [ ] PostgreSQL 14+ installed or Docker available
- [ ] Backend code on latest version
- [ ] All JSON data files in sync (latest backup)
- [ ] No active users/transactions
- [ ] Node.js 18+ installed

---

## Phase 1: PostgreSQL Installation (5-10 minutes)

Choose ONE option based on your preference:

### Option A: Docker (Recommended for Quick Setup)

**Windows:**
```powershell
# Open PowerShell and run:
docker run --name fourier-postgres `
  -e POSTGRES_DB=fourier_school `
  -e POSTGRES_USER=fourier_user `
  -e POSTGRES_PASSWORD=password123 `
  -v fourier-postgres-data:/var/lib/postgresql/data `
  -p 5432:5432 `
  -d postgres:14-alpine

# Wait 5 seconds, then verify:
docker ps
# You should see fourier-postgres container running
```

**Mac/Linux:**
```bash
docker run --name fourier-postgres \
  -e POSTGRES_DB=fourier_school \
  -e POSTGRES_USER=fourier_user \
  -e POSTGRES_PASSWORD=password123 \
  -v fourier-postgres-data:/var/lib/postgresql/data \
  -p 5432:5432 \
  -d postgres:14-alpine

# Verify:
docker ps
```

### Option B: Local Installation

Follow the platform-specific instructions in [POSTGRES_QUICKSTART.md](./POSTGRES_QUICKSTART.md)

---

## Phase 2: Verify Connection (2 minutes)

### Test Database Connection

**Windows:**
```powershell
# Using psql directly
psql -h localhost -U fourier_user -d fourier_school -c "SELECT 1"

# Expected output:
#  ?column? 
# ----------
#         1
```

**Mac/Linux:**
```bash
psql -h localhost -U fourier_user -d fourier_school -c "SELECT 1"
```

**If connection fails:**
- Verify PostgreSQL is running: `docker ps` or `psql --version`
- Check credentials match: username=fourier_user, password=password123, database=fourier_school
- See troubleshooting section in POSTGRES_QUICKSTART.md

---

## Phase 3: Prisma Setup (5 minutes)

### 1. Install PostgreSQL Driver

```bash
cd backend

# Install pg driver for PostgreSQL
npm install pg

# Verify everything is installed
npm list @prisma/client prisma pg
```

### 2. Configure Environment File

```bash
# Create .env from template if not exists
cp .env.example .env

# Edit .env with these critical values:
# DATABASE_TYPE=postgresql
# DATABASE_URL=postgresql://fourier_user:password123@localhost:5432/fourier_school
# NODE_ENV=development

# On Windows PowerShell, edit .env manually:
notepad .env

# On Mac/Linux:
nano .env
```

**Critical values in .env:**
```
DATABASE_TYPE=postgresql
DATABASE_URL=postgresql://fourier_user:password123@localhost:5432/fourier_school
NODE_ENV=development
JWT_SECRET=your-secret-key-here
```

### 3. Generate Prisma Client

```bash
cd backend

# Generate the Prisma client
npx prisma generate

# You should see: ✔ Generated Prisma Client
```

---

## Phase 4: Initialize Database Schema (3-5 minutes)

### Create Tables with Prisma Migrations

```bash
cd backend

# Create migration and apply to database
npx prisma migrate dev --name init

# This will:
# 1. Create SQL migration file
# 2. Apply schema to PostgreSQL
# 3. Generate updated Prisma client

# You should see:
# ✔ Prisma schema loaded from prisma/schema.prisma
# ✔ Datasource "db": PostgreSQL database "fourier_school" at "localhost:5432"
# ✔ Enter a name for the new migration: init
# ✔ Created migration: 20240115_init
# ✔ Run `npx prisma db push` to apply migrations
```

### Verify Schema Creation

```bash
# Open Prisma Studio (GUI database viewer)
npx prisma studio

# Opens http://localhost:5555
# You should see all tables: User, Application, Student, etc.
# Tables should be empty (ready for data)
```

---

## Phase 5: Migrate Data from JSON (3-5 minutes)

### Run Migration Script

```bash
cd backend

# Execute the migration script
node scripts/migrate-json-to-postgres.js

# This will:
# 1. Read all JSON files from ./data/
# 2. Insert data into PostgreSQL tables
# 3. Report progress and summary

# Expected output:
# ✓ Users migrated: X
# ✓ Applications migrated: X
# ✓ Students migrated: X
# ...
# Migration completed successfully!
```

### Verify Data Migration

**Option 1: Prisma Studio (GUI)**
```bash
npx prisma studio
# Check counts: User, Application, Student, etc.
```

**Option 2: Direct SQL Query**
```bash
psql -U fourier_user -d fourier_school

# In psql prompt:
SELECT COUNT(*) as "Total Users" FROM "User";
SELECT COUNT(*) as "Total Applications" FROM "Application";
SELECT COUNT(*) as "Total Students" FROM "Student";
SELECT COUNT(*) as "Total Invoices" FROM "Invoice";
\q
```

**Option 3: Check Backend Logs**
```bash
cd backend
npm run dev

# Logs should show:
# Connected to PostgreSQL database
# [Or similar database connection message]
```

---

## Phase 6: Start Backend with PostgreSQL (2 minutes)

### Launch Backend Server

```bash
cd backend

# Set environment variable (ensure .env has DATABASE_TYPE=postgresql)
npm run dev

# Expected output:
# Server running on http://localhost:5000
# Database connected: PostgreSQL fourier_school
# All routes initialized

# If JSON still used, you'll see:
# Database: JSON (file-based)
# Switch to PostgreSQL by setting DATABASE_TYPE=postgresql in .env
```

---

## Phase 7: Test All Endpoints (5 minutes)

### Run Complete API Test Suite

```bash
# Open new terminal, test endpoints:

# 1. Health Check
curl http://localhost:5000/api/health

# 2. Login and Get Token
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@fourierschool.com","password":"admin123"}'

# (Copy the token from response)

# 3. Get Applications (replace TOKEN with token from login)
curl http://localhost:5000/api/applications \
  -H "Authorization: Bearer TOKEN"

# 4. Get Students
curl http://localhost:5000/api/students \
  -H "Authorization: Bearer TOKEN"

# All should return 200 status
```

### OR Test via Frontend

1. Open http://localhost:3000 in browser
2. Go to /admin/login
3. Login with: admin@fourierschool.com / admin123
4. Navigate through all pages:
   - Dashboard (loads stats from PostgreSQL)
   - Applications
   - Students
   - Classes
   - Attendance
   - Grades
   - Fees
   - Invoices
   - Payments

---

## Phase 8: Backup Verification (Bonus)

### Create PostgreSQL Backup

```bash
# Backup entire database to file
pg_dump -U fourier_user -d fourier_school > fourier_backup.sql

# File created: fourier_backup.sql
# Size: ~1-10 MB depending on data volume
```

### Restore from Backup

```bash
# If needed, restore database:
psql -U fourier_user -d fourier_school < fourier_backup.sql
```

---

## Troubleshooting

### Database Connection Errors

**Error:** `error: connect ECONNREFUSED 127.0.0.1:5432`

**Solution:**
```bash
# Check PostgreSQL is running
docker ps | grep fourier-postgres
# or
psql --version

# Verify DATABASE_URL in .env
cat .env | grep DATABASE_URL

# Should be: postgresql://fourier_user:password123@localhost:5432/fourier_school
```

### Migration Script Errors

**Error:** `FATAL: role "fourier_user" does not exist`

**Solution:**
```bash
# Recreate user
psql -U postgres -d fourier_school -c "CREATE USER fourier_user WITH PASSWORD 'password123';"
psql -U postgres -d fourier_school -c "GRANT ALL PRIVILEGES ON DATABASE fourier_school TO fourier_user;"
```

### Prisma Migration Errors

**Error:** `migration already applied`

**Solution:**
```bash
# Reset migrations (WARNING: deletes all data!)
npx prisma migrate reset

# Then re-run migration script:
node scripts/migrate-json-to-postgres.js
```

### Port 5432 Already in Use

**Error:** `Port 5432 already in use`

**Solution:**
```bash
# Stop existing PostgreSQL:
docker stop fourier-postgres
docker rm fourier-postgres

# Then restart
docker run --name fourier-postgres ...
```

---

## Post-Migration Checklist

- [ ] Backend server running with PostgreSQL
- [ ] All data migrated (users, applications, students, etc.)
- [ ] Login works correctly
- [ ] Pages load data from PostgreSQL
- [ ] Can create new applications/students
- [ ] Can update records
- [ ] Can delete records
- [ ] Email notifications still working
- [ ] Report generation works
- [ ] Invoice/payment system works
- [ ] Database backup created

---

## Next Steps

1. **Performance Optimization**
   ```bash
   npx prisma studio  # View data and performance tips
   ```

2. **Setup Production Database**
   - Use managed PostgreSQL (AWS RDS, Azure Database, etc.)
   - Update DATABASE_URL in production .env
   - Run migrations on production

3. **Automated Backups**
   - Setup daily pg_dump backups
   - Store backups in separate location
   - Test restore procedure

4. **Monitoring**
   - Monitor database size
   - Track query performance
   - Setup alerts for errors

---

## Rollback to JSON (Emergency Only)

If you need to revert to JSON database:

```bash
# 1. Stop backend
# Ctrl+C

# 2. Edit .env
# Change: DATABASE_TYPE=json

# 3. Restart backend
npm run dev

# All JSON files in ./data/ are intact!
```

---

## Duration Summary

| Phase | Time | Status |
|-------|------|--------|
| 1. PostgreSQL Install | 5-10 min | Pick one option |
| 2. Verify Connection | 2 min | Quick test |
| 3. Prisma Setup | 5 min | Install + config |
| 4. Initialize Schema | 3-5 min | Create tables |
| 5. Migrate Data | 3-5 min | Transfer data |
| 6. Start Backend | 2 min | Launch server |
| 7. Test Endpoints | 5 min | Verify all works |
| **Total** | **25-35 min** | **Complete!** |

---

## Support

If you encounter issues:
1. Check [POSTGRES_QUICKSTART.md](./POSTGRES_QUICKSTART.md) for detailed instructions
2. Check [POSTGRESQL_SETUP.md](./POSTGRESQL_SETUP.md) for comprehensive guide
3. Review troubleshooting sections above
4. Check backend logs: `npm run dev` and watch output

---

**Migration Date:** Document the date you complete this migration for records.

