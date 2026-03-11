#!/usr/bin/env node

/**
 * Migration Script: JSON to PostgreSQL
 * Converts existing JSON file data to PostgreSQL using Prisma
 * 
 * Usage: node scripts/migrate-json-to-postgres.js
 */

const fs = require('fs').promises;
const path = require('path');
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();
const DATA_DIR = path.join(__dirname, '../data');

// Color codes for console output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

function log(type, message) {
  const timestamp = new Date().toLocaleTimeString();
  const prefix = {
    info: `${colors.blue}ℹ${colors.reset}`,
    success: `${colors.green}✓${colors.reset}`,
    warning: `${colors.yellow}⚠${colors.reset}`,
    error: `${colors.red}✕${colors.reset}`,
    start: `${colors.cyan}»${colors.reset}`,
  };

  console.log(`${prefix[type] || ''} ${timestamp} ${message}`);
}

async function readJsonFile(filename) {
  try {
    const filePath = path.join(DATA_DIR, filename);
    const data = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    if (error.code === 'ENOENT') {
      return [];
    }
    throw error;
  }
}

async function migrateUsers() {
  log('start', 'Migrating users...');
  try {
    const users = await readJsonFile('users.json');
    let created = 0;

    for (const userData of users) {
      try {
        await prisma.user.upsert({
          where: { email: userData.email },
          update: {},
          create: {
            id: userData.id,
            email: userData.email,
            password: userData.password,
            firstName: userData.firstName,
            lastName: userData.lastName,
            phone: userData.phone,
            role: userData.role || 'APPLICANT',
            isActive: userData.isActive !== false,
            isVerified: userData.isVerified !== false,
          },
        });
        created++;
      } catch (error) {
        log('warning', `Failed to migrate user ${userData.email}: ${error.message}`);
      }
    }

    log('success', `Migrated ${created} users`);
    return created;
  } catch (error) {
    log('error', `Error migrating users: ${error.message}`);
    throw error;
  }
}

async function migrateApplications() {
  log('start', 'Migrating applications...');
  try {
    const applications = await readJsonFile('applications.json');
    let created = 0;

    for (const appData of applications) {
      try {
        await prisma.application.upsert({
          where: { id: appData.id },
          update: {},
          create: {
            id: appData.id,
            applicationNumber: appData.applicationNumber,
            firstName: appData.firstName,
            lastName: appData.lastName,
            dateOfBirth: appData.dateOfBirth,
            gender: appData.gender,
            grade: appData.grade,
            address: appData.address,
            guardianName: appData.guardianName,
            guardianPhone: appData.guardianPhone,
            guardianEmail: appData.guardianEmail,
            fatherName: appData.fatherName,
            motherName: appData.motherName,
            fatherOccupation: appData.fatherOccupation,
            motherOccupation: appData.motherOccupation,
            phone: appData.phone,
            email: appData.email,
            emergencyContact: appData.emergencyContact,
            previousSchool: appData.previousSchool,
            currentGrade: appData.currentGrade,
            academicStrengths: appData.academicStrengths,
            medicalInfo: appData.medicalInfo,
            hearAboutUs: appData.hearAboutUs,
            educationalGoals: appData.educationalGoals,
            preferredStartDate: appData.preferredStartDate,
            status: appData.status || 'PENDING',
            notes: appData.notes,
            submittedAt: appData.submittedAt ? new Date(appData.submittedAt) : new Date(),
            reviewedAt: appData.reviewedAt ? new Date(appData.reviewedAt) : null,
            reviewedBy: appData.reviewedBy,
          },
        });
        created++;
      } catch (error) {
        log('warning', `Failed to migrate application ${appData.applicationNumber}: ${error.message}`);
      }
    }

    log('success', `Migrated ${created} applications`);
    return created;
  } catch (error) {
    log('error', `Error migrating applications: ${error.message}`);
    throw error;
  }
}

async function migrateStudents() {
  log('start', 'Migrating students...');
  try {
    const students = await readJsonFile('students.json');
    let created = 0;

    for (const studentData of students) {
      try {
        await prisma.student.upsert({
          where: { id: studentData.id },
          update: {},
          create: {
            id: studentData.id,
            studentNumber: studentData.studentNumber,
            firstName: studentData.firstName,
            lastName: studentData.lastName,
            dateOfBirth: studentData.dateOfBirth,
            gender: studentData.gender,
            address: studentData.address,
            currentGrade: studentData.currentGrade,
            section: studentData.section,
            guardianName: studentData.guardianName,
            guardianEmail: studentData.guardianEmail,
            guardianPhone: studentData.guardianPhone,
            fatherName: studentData.fatherName,
            motherName: studentData.motherName,
            fatherOccupation: studentData.fatherOccupation,
            motherOccupation: studentData.motherOccupation,
            emergencyContact: studentData.emergencyContact,
            medicalInfo: studentData.medicalInfo,
            previousSchool: studentData.previousSchool,
            enrollmentDate: studentData.enrollmentDate ? new Date(studentData.enrollmentDate) : new Date(),
            status: studentData.status || 'ACTIVE',
            applicationNumber: studentData.applicationNumber,
          },
        });
        created++;
      } catch (error) {
        log('warning', `Failed to migrate student ${studentData.studentNumber}: ${error.message}`);
      }
    }

    log('success', `Migrated ${created} students`);
    return created;
  } catch (error) {
    log('error', `Error migrating students: ${error.message}`);
    throw error;
  }
}

async function migrateClasses() {
  log('start', 'Migrating classes...');
  try {
    const classes = await readJsonFile('classes.json');
    let created = 0;

    for (const classData of classes) {
      try {
        await prisma.academicClass.upsert({
          where: { id: classData.id },
          update: {},
          create: {
            id: classData.id,
            name: classData.name,
            grade: classData.grade,
            section: classData.section || 'A',
            classTeacher: classData.classTeacher,
            capacity: classData.capacity || 50,
          },
        });
        created++;
      } catch (error) {
        log('warning', `Failed to migrate class ${classData.name}: ${error.message}`);
      }
    }

    log('success', `Migrated ${created} classes`);
    return created;
  } catch (error) {
    log('error', `Error migrating classes: ${error.message}`);
    throw error;
  }
}

async function migrateAttendance() {
  log('start', 'Migrating attendance records...');
  try {
    const attendance = await readJsonFile('attendance.json');
    let created = 0;

    for (const record of attendance) {
      try {
        await prisma.attendance.upsert({
          where: { id: record.id },
          update: {},
          create: {
            id: record.id,
            status: record.status,
            date: record.date,
            remarks: record.remarks,
            studentId: record.studentId,
            classId: record.classId,
            recordedBy: record.recordedBy,
          },
        });
        created++;
      } catch (error) {
        log('warning', `Failed to migrate attendance record: ${error.message}`);
      }
    }

    log('success', `Migrated ${created} attendance records`);
    return created;
  } catch (error) {
    log('error', `Error migrating attendance: ${error.message}`);
    throw error;
  }
}

async function migrateGrades() {
  log('start', 'Migrating grades...');
  try {
    const grades = await readJsonFile('grades.json');
    let created = 0;

    for (const gradeData of grades) {
      try {
        await prisma.grade.upsert({
          where: { id: gradeData.id },
          update: {},
          create: {
            id: gradeData.id,
            subject: gradeData.subject,
            firstAssessment: gradeData.firstAssessment || 0,
            secondAssessment: gradeData.secondAssessment || 0,
            exam: gradeData.exam || 0,
            totalScore: gradeData.totalScore,
            grade: gradeData.grade,
            gpa: gradeData.gpa || 0,
            term: gradeData.term || 'TERM1',
            year: gradeData.year,
            studentId: gradeData.studentId,
            classId: gradeData.classId,
            recordedBy: gradeData.recordedBy,
          },
        });
        created++;
      } catch (error) {
        log('warning', `Failed to migrate grade: ${error.message}`);
      }
    }

    log('success', `Migrated ${created} grade records`);
    return created;
  } catch (error) {
    log('error', `Error migrating grades: ${error.message}`);
    throw error;
  }
}

async function migrateFees() {
  log('start', 'Migrating fees...');
  try {
    const fees = await readJsonFile('fees.json');
    let created = 0;

    for (const feeData of fees) {
      try {
        await prisma.fee.upsert({
          where: { id: feeData.id },
          update: {},
          create: {
            id: feeData.id,
            name: feeData.name,
            amount: feeData.amount,
            category: feeData.category,
            term: feeData.term || 'TERM1',
            year: feeData.year,
          },
        });
        created++;
      } catch (error) {
        log('warning', `Failed to migrate fee ${feeData.name}: ${error.message}`);
      }
    }

    log('success', `Migrated ${created} fees`);
    return created;
  } catch (error) {
    log('error', `Error migrating fees: ${error.message}`);
    throw error;
  }
}

async function migrateInvoices() {
  log('start', 'Migrating invoices...');
  try {
    const invoices = await readJsonFile('invoices.json');
    let created = 0;

    for (const invoiceData of invoices) {
      try {
        // Create invoice
        const invoice = await prisma.invoice.upsert({
          where: { id: invoiceData.id },
          update: {},
          create: {
            id: invoiceData.id,
            invoiceNumber: invoiceData.invoiceNumber,
            studentId: invoiceData.studentId,
            studentName: invoiceData.studentName,
            studentNumber: invoiceData.studentNumber,
            class: invoiceData.class,
            totalAmount: invoiceData.totalAmount,
            amountPaid: invoiceData.amountPaid || 0,
            balanceDue: invoiceData.balanceDue,
            status: invoiceData.status || 'PENDING',
            dueDate: invoiceData.dueDate,
            term: invoiceData.term,
            year: invoiceData.year,
            notes: invoiceData.notes,
            createdBy: invoiceData.createdBy,
          },
        });

        // Create invoice fees junction records
        if (invoiceData.fees && invoiceData.fees.length > 0) {
          for (const fee of invoiceData.fees) {
            await prisma.invoiceFee.create({
              data: {
                invoiceId: invoice.id,
                feeId: fee.id,
              },
            }).catch(err => {
              // Ignore if already exists
            });
          }
        }

        created++;
      } catch (error) {
        log('warning', `Failed to migrate invoice ${invoiceData.invoiceNumber}: ${error.message}`);
      }
    }

    log('success', `Migrated ${created} invoices`);
    return created;
  } catch (error) {
    log('error', `Error migrating invoices: ${error.message}`);
    throw error;
  }
}

async function migratePayments() {
  log('start', 'Migrating payments...');
  try {
    const payments = await readJsonFile('payments.json');
    let created = 0;

    for (const paymentData of payments) {
      try {
        await prisma.payment.upsert({
          where: { id: paymentData.id },
          update: {},
          create: {
            id: paymentData.id,
            receiptNumber: paymentData.receiptNumber,
            amount: paymentData.amount,
            paymentMethod: paymentData.paymentMethod,
            paymentDate: paymentData.paymentDate,
            status: paymentData.status || 'COMPLETED',
            referenceNumber: paymentData.referenceNumber,
            description: paymentData.description,
            notes: paymentData.notes,
            invoiceId: paymentData.invoiceId,
            studentId: paymentData.studentId,
            studentName: paymentData.studentName,
            recordedBy: paymentData.recordedBy,
          },
        });
        created++;
      } catch (error) {
        log('warning', `Failed to migrate payment ${paymentData.receiptNumber}: ${error.message}`);
      }
    }

    log('success', `Migrated ${created} payments`);
    return created;
  } catch (error) {
    log('error', `Error migrating payments: ${error.message}`);
    throw error;
  }
}

async function main() {
  console.log(`
${colors.cyan}╔════════════════════════════════════════════════════╗${colors.reset}
${colors.cyan}║  Fourier School - JSON to PostgreSQL Migration     ║${colors.reset}
${colors.cyan}╚════════════════════════════════════════════════════╝${colors.reset}
  `);

  try {
    // Test database connection
    log('info', 'Testing database connection...');
    await prisma.$queryRaw`SELECT 1`;
    log('success', 'Database connection successful');

    console.log('');

    // Run migrations in order (respecting foreign keys)
    const results = {
      users: await migrateUsers(),
      applications: await migrateApplications(),
      students: await migrateStudents(),
      classes: await migrateClasses(),
      attendance: await migrateAttendance(),
      grades: await migrateGrades(),
      fees: await migrateFees(),
      invoices: await migrateInvoices(),
      payments: await migratePayments(),
    };

    console.log('');
    log('success', '═══════════════════════════════════════════');
    log('success', 'Migration completed successfully!');
    log('success', '═══════════════════════════════════════════');

    // Summary
    console.log(`
${colors.green}Migration Summary:${colors.reset}
  • Users:        ${results.users}
  • Applications: ${results.applications}
  • Students:     ${results.students}
  • Classes:      ${results.classes}
  • Attendance:   ${results.attendance}
  • Grades:       ${results.grades}
  • Fees:         ${results.fees}
  • Invoices:     ${results.invoices}
  • Payments:     ${results.payments}

${colors.yellow}Next Steps:${colors.reset}
  1. Verify data in database: npx prisma studio
  2. Update .env: DATABASE_TYPE=postgresql
  3. Start backend: npm run dev
  4. Test API endpoints

${colors.blue}Migration completed at: ${new Date().toLocaleString()}${colors.reset}
    `);

  } catch (error) {
    log('error', 'Migration failed!');
    console.error(error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Run migration
main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
