-- Fix PostgreSQL permissions for fourier_user
-- Run this as the postgres superuser to grant proper permissions

-- Grant all privileges on the database
GRANT ALL PRIVILEGES ON DATABASE fourier_school TO fourier_user;

-- Grant all privileges on the public schema
GRANT ALL ON SCHEMA public TO fourier_user;

-- Grant default privileges for future tables
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO fourier_user;

-- Grant default privileges for future sequences
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO fourier_user;

-- Verify permissions
SELECT grantee, privilege_type 
FROM information_schema.role_table_grants 
WHERE table_schema NOT IN ('pg_catalog', 'information_schema') 
  AND grantee = 'fourier_user';
