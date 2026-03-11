# PostgreSQL Setup Troubleshooting & Solutions

## Issue: PostgreSQL Permission Denied on Schema Public

This happens when `fourier_user` doesn't have proper permissions on the database/schema.

---

## Solution 1: Using Azure Data Studio (GUI) - RECOMMENDED

### 1. Download and Install
https://learn.microsoft.com/en-us/sql/azure-data-studio/download-azure-data-studio

### 2. Connect to PostgreSQL
- **Server**: localhost
- **Database**: fourier_school  
- **User**: postgres
- **Password**: password123
- **Port**: 5432

### 3. Run These Queries (One at a time)

**Query 1:**
```sql
GRANT ALL PRIVILEGES ON DATABASE fourier_school TO fourier_user;
```

**Query 2:**
```sql
GRANT ALL ON SCHEMA public TO fourier_user;
```

**Query 3:**
```sql
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO fourier_user;
```

**Query 4:**
```sql
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO fourier_user;
```

---

## Solution 2: Using pgAdmin (Web GUI) - Alternative

### 1. Verify pgAdmin is Running
```powershell
# Check if pgAdmin container is available
docker ps | Select-String pgadmin
```

### 2. Access pgAdmin at http://localhost:5050

### 3. Configure Server Connection
- Right-click "Servers" → "Create" → "Server"
- **Name**: Fourier School
- **Host**: localhost (or postgres if using Docker)
- **Port**: 5432
- **Username**: postgres
- **Password**: password123

### 4. Run SQL Queries (see Solution 1 queries above)

---

## Solution 3: Direct Docker Command

If Docker Desktop is installed:

```powershell
# List running containers
docker ps

# If fourier-postgres is running, connect and run SQL:
docker exec -it fourier-postgres psql -U postgres -d fourier_school
```

Then in the `postgre=> ` prompt, paste the SQL queries from Solution 1.

---

## Solution 4: Reset Database (Nuclear Option)

If all else fails, reset and recreate everything:

```powershell
# Stop Docker container
docker stop fourier-postgres
docker rm fourier-postgres

# Recreate with correct permissions
docker run --name fourier-postgres `
  -e POSTGRES_DB=fourier_school `
  -e POSTGRES_USER=fourier_user `
  -e POSTGRES_PASSWORD=password123 `
  -e POSTGRES_INITDB_ARGS="-c shared_preload_libraries=pg_stat_statements" `
  -v fourier-postgres-data:/var/lib/postgresql/data `
  -p 5432:5432 `
  -d postgres:14-alpine

# Wait for container to start
Start-Sleep -Seconds 5

# Now try migration again
cd backend
npx prisma migrate dev --name init
```

---

## Solution 5: Using Node.js Script (If Other Methods Fail)

The permission fix script is in `scripts/fix-postgres-permissions.js`

**If postgres password is different:**

```bash
# Edit the script and change this line:
# password: 'password123',  <- Change to your actual postgres password
```

Then run:
```powershell
node scripts/fix-postgres-permissions.js
```

---

## Verify Permissions Were Granted

Once permissions are fixed, verify with:

```powershell
# Connect as fourier_user to test
# Using Azure Data Studio or similar tool:
```

**SQL Query:**
```sql
-- Check if fourier_user has database permissions
SELECT grantee, privilege_type 
FROM information_schema.role_table_grants 
WHERE table_schema NOT IN ('pg_catalog', 'information_schema') 
LIMIT 10;

-- Should see fourier_user with various privileges
```

---

## Next Steps After Permissions Fixed

Once permissions are granted:

```powershell
cd D:\fourier_school_system\backend

# Initialize database schema
npx prisma migrate dev --name init

# You should see:
# ✔ Generated Prisma Client
# ✔ Created 0 migrations
# Your database schema is now up-to-date
```

---

## Quick Checklist

- [ ] PostgreSQL running (Docker container or local installation)
- [ ] Can connect as postgres user to fourier_school database
- [ ] Ran the 4 GRANT permission queries above
- [ ] `npx prisma migrate dev --name init` succeeds
- [ ] No "permission denied" errors

---

## If You See Different Errors

### "Error: connect ECONNREFUSED"
- PostgreSQL isn't running
- Check: `docker ps` or verify local PostgreSQL service

### "FATAL: database 'fourier_school' does not exist"
- Database wasn't created
- Create it: `CREATE DATABASE fourier_school;`

### "Password authentication failed"
- Wrong password (should be 'password123' for Docker setup)
- Check your .env DATABASE_URL

### "Column does not exist" / "Table does not exist"
- Clean migration: `npx prisma migrate reset --force`

---

## Still Having Issues?

Try this comprehensive reset:

```powershell
# 1. Stop everything
docker stop fourier-postgres
Stop-Process -Name "node" -Force -ErrorAction SilentlyContinue

# 2. Wait
Start-Sleep -Seconds 3

# 3. Delete container and volume
docker rm fourier-postgres
docker volume rm fourier-postgres-data

# 4. Restart clean
docker run --name fourier-postgres `
  -e POSTGRES_DB=fourier_school `
  -e POSTGRES_USER=fourier_user `
  -e POSTGRES_PASSWORD=password123 `
  -v fourier-postgres-data:/var/lib/postgresql/data `
  -p 5432:5432 `
  -d postgres:14-alpine

# 5. Wait for start
Start-Sleep -Seconds 5

# 6. Grant permissions (solution 3 above)
docker exec -it fourier-postgres psql -U postgres -d fourier_school -c "GRANT ALL PRIVILEGES ON DATABASE fourier_school TO fourier_user; GRANT ALL ON SCHEMA public TO fourier_user; ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO fourier_user;"

# 7. Try migration
cd backend
npx prisma migrate dev --name init
```

