#!/usr/bin/env node

const fs = require('fs').promises;
const path = require('path');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const DATABASE_TYPE = String(process.env.DATABASE_TYPE || 'json').toLowerCase();
const args = process.argv.slice(2);

const shouldBootstrapAdmin = !args.includes('--no-bootstrap-admin');
const adminEmailArg = args.find((arg) => arg.startsWith('--admin-email='));
const adminPasswordArg = args.find((arg) => arg.startsWith('--admin-password='));
const adminFirstNameArg = args.find((arg) => arg.startsWith('--admin-first-name='));
const adminLastNameArg = args.find((arg) => arg.startsWith('--admin-last-name='));

const adminEmail = adminEmailArg ? adminEmailArg.split('=')[1] : 'admin@fourierschool.com';
const adminPassword = adminPasswordArg ? adminPasswordArg.split('=')[1] : 'Admin123!';
const adminFirstName = adminFirstNameArg ? adminFirstNameArg.split('=')[1] : 'System';
const adminLastName = adminLastNameArg ? adminLastNameArg.split('=')[1] : 'Administrator';

async function writeJsonFileSafe(filePath, value) {
  const dir = path.dirname(filePath);
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(filePath, JSON.stringify(value, null, 2));
}

async function wipeJsonDataStore() {
  const dataDir = path.join(__dirname, '..', 'data');

  const resetPlan = {
    'admin-audit-log.json': [],
    'announcement-posts.json': [],
    'applications.json': [],
    'assignment-posts.json': [],
    'attendance.json': [],
    'auth-sessions.json': [],
    'classes.json': [],
    'contact-inquiries.json': [],
    'fees.json': [],
    'grades.json': [],
    'invoices.json': [],
    'messages.json': [],
    'parent-student-link-audit.json': [],
    'parent-student-relationships.json': [],
    'parent-student-requests.json': [],
    'password-reset-tokens.json': {},
    'payments.json': [],
    'student-documents.json': [],
    'students.json': [],
    'teacher-account-requests.json': [],
    'teacher-password-setup.json': {},
    'users.json': []
  };

  for (const [filename, value] of Object.entries(resetPlan)) {
    await writeJsonFileSafe(path.join(dataDir, filename), value);
  }

  if (shouldBootstrapAdmin) {
    const hashedPassword = await bcrypt.hash(adminPassword, 12);
    const adminUser = {
      id: 'admin-001',
      email: adminEmail,
      password: hashedPassword,
      firstName: adminFirstName,
      lastName: adminLastName,
      role: 'SUPER_ADMIN',
      isActive: true,
      isVerified: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    await writeJsonFileSafe(path.join(dataDir, 'users.json'), [adminUser]);
  }

  return {
    mode: 'json',
    filesReset: Object.keys(resetPlan).length,
  };
}

async function wipePostgresDataStore() {
  const { PrismaClient } = require('@prisma/client');
  const prisma = new PrismaClient();

  try {
    await prisma.$transaction(async (tx) => {
      if (tx.parentStudentRelationship) {
        await tx.parentStudentRelationship.deleteMany({});
      }

      if (tx.parentStudentRequest) {
        await tx.parentStudentRequest.deleteMany({});
      }

      await tx.payment.deleteMany({});
      await tx.invoiceFee.deleteMany({});
      await tx.invoice.deleteMany({});
      await tx.grade.deleteMany({});
      await tx.attendance.deleteMany({});
      await tx.student.deleteMany({});
      await tx.application.deleteMany({});
      await tx.academicClass.deleteMany({});
      await tx.fee.deleteMany({});
      await tx.user.deleteMany({});

      if (shouldBootstrapAdmin) {
        const hashedPassword = await bcrypt.hash(adminPassword, 12);
        await tx.user.create({
          data: {
            email: adminEmail,
            password: hashedPassword,
            firstName: adminFirstName,
            lastName: adminLastName,
            role: 'SUPER_ADMIN',
            isActive: true,
            isVerified: true,
          }
        });
      }
    });

    return { mode: 'postgresql', filesReset: 0 };
  } finally {
    await prisma.$disconnect();
  }
}

async function main() {
  console.log(`🧨 Wiping all portal data using ${DATABASE_TYPE.toUpperCase()} datastore...`);

  const result = DATABASE_TYPE === 'postgresql'
    ? await wipePostgresDataStore()
    : await wipeJsonDataStore();

  console.log('✅ Data wipe complete.');
  console.log(`   Mode: ${result.mode}`);
  if (result.filesReset) {
    console.log(`   JSON files reset: ${result.filesReset}`);
  }

  if (shouldBootstrapAdmin) {
    console.log('🔐 Bootstrap admin created:');
    console.log(`   Email: ${adminEmail}`);
    console.log(`   Password: ${adminPassword}`);
  } else {
    console.log('⚠️ No admin was bootstrapped (--no-bootstrap-admin used).');
  }
}

main().catch((error) => {
  console.error('❌ Failed to wipe all data:', error.message);
  process.exit(1);
});
