#!/usr/bin/env node

/**
 * Reset development accounts and related student-linked records.
 * Supports both PostgreSQL (Prisma) and JSON file datastore.
 *
 * Usage:
 *   node scripts/reset-dev-accounts.js --bootstrap-admin
 *   node scripts/reset-dev-accounts.js --bootstrap-admin --admin-email="admin@fourierschool.com" --admin-password="StrongPass123!"
 */

const fs = require('fs').promises;
const path = require('path');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const DATABASE_TYPE = process.env.DATABASE_TYPE || 'json';
const args = process.argv.slice(2);

const shouldBootstrapAdmin = args.includes('--bootstrap-admin');
const adminEmailArg = args.find((arg) => arg.startsWith('--admin-email='));
const adminPasswordArg = args.find((arg) => arg.startsWith('--admin-password='));
const adminFirstNameArg = args.find((arg) => arg.startsWith('--admin-first-name='));
const adminLastNameArg = args.find((arg) => arg.startsWith('--admin-last-name='));

const adminEmail = adminEmailArg ? adminEmailArg.split('=')[1] : 'admin@fourierschool.com';
const adminPassword = adminPasswordArg ? adminPasswordArg.split('=')[1] : 'Admin123!';
const adminFirstName = adminFirstNameArg ? adminFirstNameArg.split('=')[1] : 'System';
const adminLastName = adminLastNameArg ? adminLastNameArg.split('=')[1] : 'Administrator';

const RESET_ROLES = new Set(['SUPER_ADMIN', 'ADMIN', 'TEACHER', 'STUDENT', 'PARENT']);

function parseJsonSafe(raw, fallback) {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

async function resetJsonDataStore() {
  const dataDir = path.join(__dirname, '..', 'data');

  const usersPath = path.join(dataDir, 'users.json');
  const studentsPath = path.join(dataDir, 'students.json');
  const parentRequestsPath = path.join(dataDir, 'parent-student-requests.json');
  const parentRelationsPath = path.join(dataDir, 'parent-student-relationships.json');
  const parentAuditPath = path.join(dataDir, 'parent-student-link-audit.json');
  const teacherRequestsPath = path.join(dataDir, 'teacher-account-requests.json');
  const teacherPasswordSetupPath = path.join(dataDir, 'teacher-password-setup.json');
  const attendancePath = path.join(dataDir, 'attendance.json');
  const gradesPath = path.join(dataDir, 'grades.json');
  const invoicesPath = path.join(dataDir, 'invoices.json');
  const paymentsPath = path.join(dataDir, 'payments.json');

  const [usersRaw, studentsRaw] = await Promise.all([
    fs.readFile(usersPath, 'utf8').catch(() => '[]'),
    fs.readFile(studentsPath, 'utf8').catch(() => '[]'),
  ]);

  const users = parseJsonSafe(usersRaw, []);
  const students = parseJsonSafe(studentsRaw, []);

  const remainingUsers = [];

  if (shouldBootstrapAdmin) {
    const hashedPassword = await bcrypt.hash(adminPassword, 12);
    remainingUsers.push({
      id: 'admin-001',
      email: adminEmail,
      password: hashedPassword,
      firstName: adminFirstName,
      lastName: adminLastName,
      role: 'SUPER_ADMIN',
      isActive: true,
      isVerified: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  }

  const removedUsersCount = users.filter((user) => RESET_ROLES.has(String(user.role || '').toUpperCase())).length;
  const removedStudentsCount = students.length;

  await Promise.all([
    fs.writeFile(usersPath, JSON.stringify(remainingUsers, null, 2)),
    fs.writeFile(studentsPath, JSON.stringify([], null, 2)),
    fs.writeFile(parentRequestsPath, JSON.stringify([], null, 2)).catch(() => Promise.resolve()),
    fs.writeFile(parentRelationsPath, JSON.stringify([], null, 2)).catch(() => Promise.resolve()),
    fs.writeFile(parentAuditPath, JSON.stringify([], null, 2)).catch(() => Promise.resolve()),
    fs.writeFile(teacherRequestsPath, JSON.stringify([], null, 2)).catch(() => Promise.resolve()),
    fs.writeFile(teacherPasswordSetupPath, JSON.stringify([], null, 2)).catch(() => Promise.resolve()),
    fs.writeFile(attendancePath, JSON.stringify([], null, 2)).catch(() => Promise.resolve()),
    fs.writeFile(gradesPath, JSON.stringify([], null, 2)).catch(() => Promise.resolve()),
    fs.writeFile(invoicesPath, JSON.stringify([], null, 2)).catch(() => Promise.resolve()),
    fs.writeFile(paymentsPath, JSON.stringify([], null, 2)).catch(() => Promise.resolve()),
  ]);

  return {
    removedUsersCount,
    removedStudentsCount,
    mode: 'json',
  };
}

async function resetPostgresDataStore() {
  const { PrismaClient } = require('@prisma/client');
  const prisma = new PrismaClient();

  try {
    const usersToDelete = await prisma.user.findMany({
      where: {
        role: { in: Array.from(RESET_ROLES) },
      },
      select: { id: true, email: true },
    });

    const userIdsToDelete = usersToDelete.map((user) => user.id);

    const removedStudentsCount = await prisma.student.count();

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

      if (userIdsToDelete.length > 0) {
        await tx.user.deleteMany({
          where: {
            id: { in: userIdsToDelete },
          },
        });
      }

      if (shouldBootstrapAdmin) {
        const hashedPassword = await bcrypt.hash(adminPassword, 12);

        await tx.user.upsert({
          where: { email: adminEmail },
          update: {
            password: hashedPassword,
            firstName: adminFirstName,
            lastName: adminLastName,
            role: 'SUPER_ADMIN',
            isActive: true,
            isVerified: true,
          },
          create: {
            email: adminEmail,
            password: hashedPassword,
            firstName: adminFirstName,
            lastName: adminLastName,
            role: 'SUPER_ADMIN',
            isActive: true,
            isVerified: true,
          },
        });
      }
    });

    return {
      removedUsersCount: usersToDelete.length,
      removedStudentsCount,
      mode: 'postgresql',
    };
  } finally {
    await prisma.$disconnect();
  }
}

async function main() {
  console.log(`🧹 Resetting development accounts using ${DATABASE_TYPE.toUpperCase()} datastore...`);

  const result = DATABASE_TYPE === 'postgresql'
    ? await resetPostgresDataStore()
    : await resetJsonDataStore();

  console.log('✅ Reset complete');
  console.log(`   Mode: ${result.mode}`);
  console.log(`   Removed users (roles: admin/teacher/student/parent): ${result.removedUsersCount}`);
  console.log(`   Removed student records: ${result.removedStudentsCount}`);

  if (shouldBootstrapAdmin) {
    console.log('🔐 Bootstrap admin ready:');
    console.log(`   Email: ${adminEmail}`);
    console.log(`   Password: ${adminPassword}`);
  } else {
    console.log('ℹ️ No bootstrap admin created.');
  }
}

main().catch((error) => {
  console.error('❌ Failed to reset development accounts:', error.message);
  process.exit(1);
});
