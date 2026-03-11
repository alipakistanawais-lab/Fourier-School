#!/usr/bin/env node

/**
 * Create Admin User in PostgreSQL
 * Creates a super admin user with known credentials
 */

const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function createAdmin() {
  try {
    console.log('🔗 Connecting to PostgreSQL...');
    
    // Check if admin exists
    const existingAdmin = await prisma.user.findUnique({
      where: { email: 'admin@fourierschool.com' }
    });

    if (existingAdmin) {
      console.log('✓ Admin user already exists');
      console.log(`  Email: ${existingAdmin.email}`);
      console.log(`  Role: ${existingAdmin.role}`);
      console.log(`  ID: ${existingAdmin.id}`);
      
      // Update password to ensure it's correct
      console.log('\n🔄 Updating admin password to: Admin123!');
      const hashedPassword = await bcrypt.hash('Admin123!', 12);
      
      await prisma.user.update({
        where: { email: 'admin@fourierschool.com' },
        data: { password: hashedPassword }
      });
      
      console.log('✓ Password updated successfully');
    } else {
      console.log('📝 Creating new admin user...');
      
      // Create admin user
      const hashedPassword = await bcrypt.hash('Admin123!', 12);
      
      const admin = await prisma.user.create({
        data: {
          id: 'admin-001',
          email: 'admin@fourierschool.com',
          password: hashedPassword,
          firstName: 'System',
          lastName: 'Administrator',
          role: 'SUPER_ADMIN',
          isActive: true,
          isVerified: true,
        }
      });
      
      console.log('✓ Admin user created successfully');
      console.log(`  Email: ${admin.email}`);
      console.log(`  Role: ${admin.role}`);
      console.log(`  ID: ${admin.id}`);
    }

    console.log('\n✅ Admin Credentials:');
    console.log('   Email: admin@fourierschool.com');
    console.log('   Password: Admin123!');
    console.log('\nYou can now login with these credentials.\n');

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

createAdmin();
