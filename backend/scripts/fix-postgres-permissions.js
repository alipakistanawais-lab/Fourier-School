#!/usr/bin/env node

/**
 * Fix PostgreSQL Permissions
 * Run this to grant fourier_user proper permissions on the database/schema
 */

const { Client } = require('pg');

async function fixPermissions() {
  const client = new Client({
    host: 'localhost',
    port: 5432,
    database: 'fourier_school',
    user: 'postgres',
    password: 'password123', // Change if different
  });

  try {
    console.log('🔗 Connecting to PostgreSQL as postgres superuser...');
    await client.connect();
    console.log('✓ Connected');

    console.log('\n🔐 Granting permissions to fourier_user...');

    const permissions = [
      'GRANT ALL PRIVILEGES ON DATABASE fourier_school TO fourier_user;',
      'GRANT ALL ON SCHEMA public TO fourier_user;',
      'ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO fourier_user;',
      'ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO fourier_user;',
      'ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT USAGE ON SCHEMAS TO fourier_user;',
    ];

    for (const sql of permissions) {
      try {
        await client.query(sql);
        console.log(`✓ ${sql}`);
      } catch (error) {
        console.error(`✗ Failed: ${sql}`);
        console.error(`  Error: ${error.message}`);
      }
    }

    console.log('\n✓ Permissions granted successfully!');
    console.log('\nNext step: Run `npx prisma migrate dev --name init`\n');

  } catch (error) {
    console.error('❌ Connection failed:', error.message);
    console.error('\nMake sure:');
    console.error('  1. PostgreSQL is running');
    console.error('  2. fourier-postgres container is running (if using Docker)');
    console.error('  3. Postgres password is "password" (edit script if different)');
    process.exit(1);
  } finally {
    await client.end();
  }
}

fixPermissions();
