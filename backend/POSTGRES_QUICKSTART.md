# PostgreSQL Quick Start Guide

## Option 1: Docker (Fastest - 5 minutes)

### Windows with Docker Desktop

```powershell
# 1. Pull and run PostgreSQL container
docker run --name fourier-postgres \
  -e POSTGRES_DB=fourier_school \
  -e POSTGRES_USER=fourier_user \
  -e POSTGRES_PASSWORD=password123 \
  -p 5432:5432 \
  -d postgres:14-alpine

# 2. Verify container is running
docker ps

# 3. Test connection
docker exec -it fourier-postgres psql -U fourier_user -d fourier_school -c "SELECT 1"
```

### Mac with Docker Desktop

```bash
# 1. Pull and run PostgreSQL container
docker run --name fourier-postgres \
  -e POSTGRES_DB=fourier_school \
  -e POSTGRES_USER=fourier_user \
  -e POSTGRES_PASSWORD=password123 \
  -p 5432:5432 \
  -d postgres:14-alpine

# 2. Verify container is running
docker ps

# 3. Test connection
docker exec -it fourier-postgres psql -U fourier_user -d fourier_school -c "SELECT 1"
```

### Linux (Ubuntu/Debian)

```bash
# 1. Pull and run PostgreSQL container
docker run --name fourier-postgres \
  -e POSTGRES_DB=fourier_school \
  -e POSTGRES_USER=fourier_user \
  -e POSTGRES_PASSWORD=password123 \
  -p 5432:5432 \
  -d postgres:14-alpine

# 2. Verify container is running
docker ps

# 3. Test connection
docker exec -it fourier-postgres psql -U fourier_user -d fourier_school -c "SELECT 1"
```

---

## Option 2: Local Installation

### Windows

```powershell
# Download from https://www.postgresql.org/download/windows/
# 1. Run installer and set password: password123
# 2. Keep default port: 5432
# 3. Verify installation:
psql --version

# 4. Connect to create database
psql -U postgres

# In psql:
CREATE DATABASE fourier_school;
CREATE USER fourier_user WITH PASSWORD 'password123';
ALTER ROLE fourier_user SET client_encoding TO 'utf8';
ALTER ROLE fourier_user SET default_transaction_isolation TO 'read committed';
ALTER ROLE fourier_user SET default_transaction_deferrable TO on;
ALTER ROLE fourier_user SET default_transaction_read_only TO off;
GRANT ALL PRIVILEGES ON DATABASE fourier_school TO fourier_user;
\q
```

### Mac (Homebrew)

```bash
# 1. Install PostgreSQL
brew install postgresql@14

# 2. Start PostgreSQL
brew services start postgresql@14

# 3. Create database
createdb -U postgres fourier_school

# 4. Create user with password
psql -U postgres -d fourier_school << EOF
CREATE USER fourier_user WITH PASSWORD 'password123';
GRANT ALL PRIVILEGES ON DATABASE fourier_school TO fourier_user;
EOF

# 5. Verify
psql -U fourier_user -d fourier_school -c "SELECT 1"
```

### Linux (Ubuntu/Debian)

```bash
# 1. Install PostgreSQL
sudo apt update
sudo apt install postgresql postgresql-contrib

# 2. Start service
sudo systemctl start postgresql
sudo systemctl enable postgresql

# 3. Switch to postgres user
sudo -u postgres psql

# In psql:
CREATE DATABASE fourier_school;
CREATE USER fourier_user WITH PASSWORD 'password123';
ALTER ROLE fourier_user SET client_encoding TO 'utf8';
ALTER ROLE fourier_user SET default_transaction_isolation TO 'read committed';
GRANT ALL PRIVILEGES ON DATABASE fourier_school TO fourier_user;
\q

# 4. Test connection
psql -U fourier_user -d fourier_school -c "SELECT 1"
```

---

## Connect from Node.js

### Test Connection

```bash
# From the backend directory
cd backend

# 1. Use psql to verify connection
psql -h localhost -U fourier_user -d fourier_school -c "SELECT 1"

# Expected output: Should show " ?column? 
#         1
```

---

## Backend Setup

### 1. Install Dependencies

```bash
cd backend

# Install Prisma and PostgreSQL driver
npm install @prisma/client prisma pg

# Generate Prisma client
npx prisma generate
```

### 2. Configure Environment

```bash
# Copy .env.example to .env
cp .env.example .env

# Edit .env file and set:
DATABASE_TYPE=postgresql
DATABASE_URL=postgresql://fourier_user:password123@localhost:5432/fourier_school
NODE_ENV=development
```

### 3. Initialize Database

```bash
# Create tables with migrations
npx prisma migrate dev --name init

# View the database GUI (optional)
npx prisma studio
```

### 4. Migrate Data from JSON

```bash
# Run the migration script
node scripts/migrate-json-to-postgres.js

# You should see:
# ✓ Users migrated
# ✓ Applications migrated
# ✓ Students migrated
# ... etc
```

### 5. Start Backend with PostgreSQL

```bash
# Set DATABASE_TYPE to postgresql
npm run dev

# You should see:
# Server running on http://localhost:5000
# Connected to PostgreSQL database: fourier_school
```

---

## Verify Migration

### Method 1: Prisma Studio (GUI)

```bash
cd backend
npx prisma studio

# Opens http://localhost:5555 with database GUI
```

### Method 2: Direct SQL Query

```bash
# Connect to database
psql -U fourier_user -d fourier_school

# Check tables
\dt

# Count records
SELECT COUNT(*) FROM "User";
SELECT COUNT(*) FROM "Application";
SELECT COUNT(*) FROM "Student";
\q
```

### Method 3: Test API

```powershell
# Get all applications
curl -X GET http://localhost:5000/api/applications `
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Test users
curl http://localhost:5000/api/health
```

---

## Common Issues & Solutions

### Issue: "password authentication failed"

```powershell
# Make sure DATABASE_URL matches PostgreSQL credentials
# Check in .env file
cat .env | grep DATABASE_URL

# Should be: postgresql://fourier_user:password123@localhost:5432/fourier_school
```

### Issue: "database does not exist"

```bash
# Create database manually
psql -U postgres -c "CREATE DATABASE fourier_school;"

# Or restart from scratch:
docker stop fourier-postgres
docker rm fourier-postgres
docker run --name fourier-postgres -e POSTGRES_DB=fourier_school -e POSTGRES_USER=fourier_user -e POSTGRES_PASSWORD=password123 -p 5432:5432 -d postgres:14-alpine
```

### Issue: "role does not exist"

```bash
# Create user manually
psql -U postgres -d fourier_school -c "CREATE USER fourier_user WITH PASSWORD 'password123';"
psql -U postgres -d fourier_school -c "GRANT ALL PRIVILEGES ON DATABASE fourier_school TO fourier_user;"
```

### Issue: Prisma can't connect

```bash
# Check connection string
npx prisma db execute --stdin < test.sql

# Verify PostgreSQL is running
psql -U fourier_user -d fourier_school -c "SELECT 1"

# Check if port 5432 is listening
netstat -an | grep 5432  # Windows
lsof -i :5432          # Mac/Linux
```

---

## Rollback to JSON

If you need to revert to JSON database:

```bash
# 1. Stop backend
# Ctrl+C

# 2. Update .env
# Change: DATABASE_TYPE=json

# 3. Restart backend
npm run dev

# Your JSON files in ./data/ are still intact
```

---

## Next Steps

1. ✅ Install PostgreSQL (Docker or local)
2. ✅ Install Prisma: `npm install @prisma/client prisma pg`
3. ✅ Configure .env with DATABASE_URL
4. ✅ Initialize database: `npx prisma migrate dev --name init`
5. ✅ Migrate data: `node scripts/migrate-json-to-postgres.js`
6. ✅ Test API endpoints
7. 🔜 Update configuration for production
8. 🔜 Setup automated backups

---

## Docker Container Management

### Important: Persistence

If using Docker, add volume to persist data:

```bash
# Stop current container
docker stop fourier-postgres
docker rm fourier-postgres

# Run with volume (data survives restart)
docker run --name fourier-postgres \
  -e POSTGRES_DB=fourier_school \
  -e POSTGRES_USER=fourier_user \
  -e POSTGRES_PASSWORD=password123 \
  -v fourier-postgres-data:/var/lib/postgresql/data \
  -p 5432:5432 \
  -d postgres:14-alpine

# List volumes
docker volume ls
```

### View Container Logs

```bash
docker logs fourier-postgres

# Follow logs
docker logs -f fourier-postgres
```

### Connect to Container Shell

```bash
docker exec -it fourier-postgres bash

# Inside container, connect to psql:
psql -U fourier_user -d fourier_school
```

---

## Performance Tips

After migration, optimize PostgreSQL:

```bash
# In psql:
psql -U fourier_user -d fourier_school

-- Create indexes for common queries
CREATE INDEX idx_student_number ON "Student"("studentNumber");
CREATE INDEX idx_application_number ON "Application"("applicationNumber");
CREATE INDEX idx_invoice_number ON "Invoice"("invoiceNumber");
CREATE INDEX idx_student_class ON "Attendance"("studentId", "classId");
CREATE INDEX idx_payment_invoice ON "Payment"("invoiceId");

-- Analyze query plans
ANALYZE;

\q
```

---

## Production Checklist

- [ ] Use PostgreSQL 14+ LTS version
- [ ] Enable SSL/TLS connections
- [ ] Setup automated daily backups with pg_dump
- [ ] Configure connection pooling (PgBouncer)
- [ ] Monitor database performance
- [ ] Setup replication for high availability
- [ ] Regular VACUUM ANALYZE maintenance
- [ ] Monitor disk space
- [ ] Test disaster recovery procedures
- [ ] Document connection strings and credentials

---

## Useful Links

- PostgreSQL Docs: https://www.postgresql.org/docs/
- Prisma Docs: https://www.prisma.io/docs/
- Docker PostgreSQL: https://hub.docker.com/_/postgres
- Connection Pooling: https://github.com/pgbouncer/pgbouncer/wiki

