const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...\n');

  // Create test student account
  console.log('Creating STUDENT account...');
  const studentPassword = await bcrypt.hash('Student123!', 10);
  
  const studentUser = await prisma.user.upsert({
    where: { email: 'admin@fourierschool.com' },
    update: {},
    create: {
      email: 'admin@fourierschool.com',
      password: studentPassword,
      firstName: 'John',
      lastName: 'Student',
      phone: '+2349035090858',
      role: 'STUDENT',
      isActive: true,
      isVerified: true,
    },
  });

  // Create student record
  const studentRecord = await prisma.student.upsert({
    where: { studentNumber: 'STU-2024-001' },
    update: {},
    create: {
      studentNumber: 'STU-2024-001',
      firstName: 'John',
      lastName: 'Student',
      dateOfBirth: '2010-05-15',
      gender: 'Male',
      address: '123 Student Street, Lagos, Nigeria',
      currentGrade: 'JSS1',
      section: 'A',
      guardianName: 'Mary Student',
      guardianEmail: 'admin@fourierschool.com',
      guardianPhone: '+2349035090858',
      fatherName: 'Michael Student',
      motherName: 'Mary Student',
      emergencyContact: '+2349035090858',
      enrollmentDate: new Date('2024-01-15'),
      status: 'ACTIVE',
      userId: studentUser.id,
    },
  });

  console.log(`✅ Created Student: ${studentRecord.firstName} ${studentRecord.lastName} (${studentRecord.studentNumber})`);
  console.log(`   Email: admin@fourierschool.com | Password: Student123!\n`);

  // Create test parent account
  console.log('Creating PARENT account...');
  const parentPassword = await bcrypt.hash('Parent123!', 10);
  
  const parentUser = await prisma.user.upsert({
    where: { email: 'admin@fourierschool.com' },
    update: {},
    create: {
      email: 'admin@fourierschool.com',
      password: parentPassword,
      firstName: 'Mary',
      lastName: 'Parent',
      phone: '+2349035090858',
      role: 'PARENT',
      isActive: true,
      isVerified: true,
    },
  });

  console.log(`✅ Created Parent: ${parentUser.firstName} ${parentUser.lastName}`);
  console.log(`   Email: admin@fourierschool.com | Password: Parent123!\n`);

  // Create test teacher account
  console.log('Creating TEACHER account...');
  const teacherPassword = await bcrypt.hash('Teacher123!', 10);
  
  const teacherUser = await prisma.user.upsert({
    where: { email: 'admin@fourierschool.com' },
    update: {},
    create: {
      email: 'admin@fourierschool.com',
      password: teacherPassword,
      firstName: 'Jane',
      lastName: 'Teacher',
      phone: '+2349035090858',
      role: 'TEACHER',
      isActive: true,
      isVerified: true,
    },
  });

  console.log(`✅ Created Teacher: ${teacherUser.firstName} ${teacherUser.lastName}`);
  console.log(`   Email: admin@fourierschool.com | Password: Teacher123!\n`);

  // Create a class and assign teacher
  console.log('Creating academic class...');
  const academicClass = await prisma.academicClass.upsert({
    where: { 
      grade_section: {
        grade: 'JSS1',
        section: 'A'
      }
    },
    update: {},
    create: {
      name: 'JSS1-A',
      grade: 'JSS1',
      section: 'A',
      classTeacher: 'Jane Teacher',
      capacity: 40,
      teacherId: teacherUser.id,
    },
  });

  // Link student to class
  await prisma.student.update({
    where: { id: studentRecord.id },
    data: {
      classes: {
        connect: { id: academicClass.id }
      }
    }
  });

  console.log(`✅ Created Class: ${academicClass.name}`);
  console.log(`   Teacher: Jane Teacher\n`);

  // Create sample grades for student
  console.log('Creating sample grades...');
  const subjects = ['Mathematics', 'English Language', 'Basic Science', 'Social Studies', 'Computer Science'];
  
  for (const subject of subjects) {
    const firstAssessment = Math.floor(Math.random() * 20) + 10; // 10-30
    const secondAssessment = Math.floor(Math.random() * 20) + 10; // 10-30
    const exam = Math.floor(Math.random() * 40) + 30; // 30-70
    const totalScore = firstAssessment + secondAssessment + exam;
    
    let grade, gpa;
    if (totalScore >= 70) {
      grade = 'A';
      gpa = 4.0;
    } else if (totalScore >= 60) {
      grade = 'B';
      gpa = 3.0;
    } else if (totalScore >= 50) {
      grade = 'C';
      gpa = 2.0;
    } else if (totalScore >= 40) {
      grade = 'D';
      gpa = 1.0;
    } else {
      grade = 'F';
      gpa = 0.0;
    }

    await prisma.grade.create({
      data: {
        subject,
        firstAssessment,
        secondAssessment,
        exam,
        totalScore,
        grade,
        gpa,
        term: 'TERM1',
        year: 2024,
        studentId: studentRecord.id,
        classId: academicClass.id,
        recordedBy: teacherUser.email,
      },
    });
  }

  console.log(`✅ Created grades for ${subjects.length} subjects\n`);

  // Create sample attendance records
  console.log('Creating sample attendance records...');
  const statuses = ['PRESENT', 'PRESENT', 'PRESENT', 'PRESENT', 'LATE', 'PRESENT', 'ABSENT', 'PRESENT', 'PRESENT', 'EXCUSED'];
  const today = new Date();
  
  for (let i = 0; i < 10; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    
    try {
      await prisma.attendance.upsert({
        where: {
          studentId_classId_date: {
            studentId: studentRecord.id,
            classId: academicClass.id,
            date: dateStr,
          },
        },
        update: {},
        create: {
          status: statuses[i],
          date: dateStr,
          remarks: statuses[i] === 'LATE' ? 'Arrived 15 minutes late' : statuses[i] === 'ABSENT' ? 'No reason provided' : null,
          studentId: studentRecord.id,
          classId: academicClass.id,
          recordedBy: teacherUser.email,
        },
      });
    } catch (error) {
      console.log(`   Skipping attendance for ${dateStr} (already exists)`);
    }
  }

  console.log(`✅ Created/updated ${statuses.length} attendance records\n`);

  // Create sample fees and invoices
  console.log('Creating sample fees and invoices...');
  
  const tuitionFee = await prisma.fee.create({
    data: {
      name: 'Tuition Fee - Term 1',
      amount: 150000,
      category: 'tuition',
      term: 'TERM1',
      year: 2024,
    },
  });

  const uniformFee = await prisma.fee.create({
    data: {
      name: 'School Uniform',
      amount: 25000,
      category: 'other',
      term: 'TERM1',
      year: 2024,
    },
  });

  // Create invoice for student
  const invoice = await prisma.invoice.create({
    data: {
      invoiceNumber: 'INV-2024-001',
      studentId: studentRecord.id,
      studentName: `${studentRecord.firstName} ${studentRecord.lastName}`,
      studentNumber: studentRecord.studentNumber,
      class: `${studentRecord.currentGrade}-${studentRecord.section}`,
      term: 'TERM1',
      year: 2024,
      dueDate: '2024-03-31',
      status: 'PARTIAL',
      totalAmount: tuitionFee.amount + uniformFee.amount,
      amountPaid: 100000,
      balanceDue: 75000,
      createdBy: 'admin@fourierschool.com',
    },
  });

  // Link fees to invoice
  await prisma.invoiceFee.createMany({
    data: [
      {
        invoiceId: invoice.id,
        feeId: tuitionFee.id,
      },
      {
        invoiceId: invoice.id,
        feeId: uniformFee.id,
      },
    ],
  });

  // Create payment record
  await prisma.payment.create({
    data: {
      receiptNumber: 'PAY-2024-001',
      amount: 100000,
      paymentMethod: 'BANK_TRANSFER',
      paymentDate: '2024-02-01',
      status: 'COMPLETED',
      referenceNumber: 'TXN-2024-001',
      description: 'Partial payment for Term 1 fees',
      studentId: studentRecord.id,
      studentName: `${studentRecord.firstName} ${studentRecord.lastName}`,
      invoiceId: invoice.id,
      recordedBy: 'admin@fourierschool.com',
    },
  });

  console.log(`✅ Created fees, invoice, and payment\n`);

  console.log('🎉 Database seeding completed successfully!\n');
  console.log('=====================================');
  console.log('TEST ACCOUNTS CREATED:');
  console.log('=====================================');
  console.log('\n📚 STUDENT LOGIN:');
  console.log('   URL: http://localhost:3000/student/login');
  console.log('   Email: admin@fourierschool.com');
  console.log('   Password: Student123!');
  console.log('\n👨‍👩‍👧 PARENT LOGIN:');
  console.log('   URL: http://localhost:3000/parent/login');
  console.log('   Email: admin@fourierschool.com');
  console.log('   Password: Parent123!');
  console.log('\n👩‍🏫 TEACHER LOGIN:');
  console.log('   URL: http://localhost:3000/teacher/login');
  console.log('   Email: admin@fourierschool.com');
  console.log('   Password: Teacher123!');
  console.log('\n👔 ADMIN LOGIN (existing):');
  console.log('   URL: http://localhost:3000/admin/login');
  console.log('   Email: admin@fourierschool.com');
  console.log('   Password: Admin123!');
  console.log('\n=====================================\n');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
