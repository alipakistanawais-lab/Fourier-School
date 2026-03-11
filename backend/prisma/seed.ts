import { PrismaClient, UserRole } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Create System Settings
  console.log('📋 Creating system settings...');
  await prisma.systemSetting.createMany({
    data: [
      {
        key: 'SCHOOL_NAME',
        value: 'Fourier Academic Institution',
        description: 'Official school name'
      },
      {
        key: 'ACADEMIC_YEAR',
        value: '2024-2025',
        description: 'Current academic year'
      },
      {
        key: 'ADMISSION_OPEN',
        value: 'true',
        description: 'Whether admissions are currently open'
      },
      {
        key: 'MAX_STUDENTS_PER_CLASS',
        value: '30',
        description: 'Maximum number of students per class'
      },
      {
        key: 'SCHOOL_EMAIL',
        value: 'admin@fourierschool.com',
        description: 'Primary school contact email'
      }
    ],
    skipDuplicates: true
  });

  // Create Academic Year
  console.log('📅 Creating academic year...');
  const academicYear = await prisma.academicYear.upsert({
    where: { year: '2024-2025' },
    update: {},
    create: {
      year: '2024-2025',
      startDate: new Date('2024-08-15'),
      endDate: new Date('2025-06-15'),
      isActive: true
    }
  });

  // Create Terms
  console.log('🗓️ Creating academic terms...');
  const fallTerm = await prisma.term.upsert({
    where: { id: 'fall-2024' },
    update: {},
    create: {
      id: 'fall-2024',
      name: 'Fall Semester 2024',
      academicYearId: academicYear.id,
      startDate: new Date('2024-08-15'),
      endDate: new Date('2024-12-20'),
      isActive: false
    }
  });

  const springTerm = await prisma.term.upsert({
    where: { id: 'spring-2025' },
    update: {},
    create: {
      id: 'spring-2025',
      name: 'Spring Semester 2025',
      academicYearId: academicYear.id,
      startDate: new Date('2025-01-08'),
      endDate: new Date('2025-06-15'),
      isActive: true
    }
  });

  // Create Subjects
  console.log('📚 Creating subjects...');
  const subjects = [
    { name: 'Mathematics', code: 'MATH', department: 'Science', credits: 4 },
    { name: 'English Language Arts', code: 'ELA', department: 'Language Arts', credits: 4 },
    { name: 'Science', code: 'SCI', department: 'Science', credits: 4 },
    { name: 'Social Studies', code: 'SS', department: 'Social Studies', credits: 3 },
    { name: 'Physical Education', code: 'PE', department: 'Physical Education', credits: 2 },
    { name: 'Art', code: 'ART', department: 'Fine Arts', credits: 2 },
    { name: 'Music', code: 'MUS', department: 'Fine Arts', credits: 2 },
    { name: 'Computer Science', code: 'CS', department: 'Technology', credits: 3 }
  ];

  for (const subject of subjects) {
    await prisma.subject.upsert({
      where: { code: subject.code },
      update: {},
      create: subject
    });
  }

  // Create Admin User
  console.log('👤 Creating admin user...');
  const hashedPassword = await bcrypt.hash('Admin123!', 12);
  
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@fourierschool.com' },
    update: {},
    create: {
      email: 'admin@fourierschool.com',
      password: hashedPassword,
      firstName: 'System',
      lastName: 'Administrator',
      role: UserRole.SUPER_ADMIN,
      isActive: true,
      isVerified: true,
      phone: '+1-555-0123'
    }
  });

  // Create Staff/Teacher User
  console.log('👩‍🏫 Creating teacher user...');
  const teacherPassword = await bcrypt.hash('Teacher123!', 12);
  
  const teacherUser = await prisma.user.upsert({
    where: { email: 'admin@fourierschool.com' },
    update: {},
    create: {
      email: 'admin@fourierschool.com',
      password: teacherPassword,
      firstName: 'Sarah',
      lastName: 'Johnson',
      role: UserRole.TEACHER,
      isActive: true,
      isVerified: true,
      phone: '+1-555-0124'
    }
  });

  const teacherStaff = await prisma.staff.upsert({
    where: { userId: teacherUser.id },
    update: {},
    create: {
      userId: teacherUser.id,
      employeeId: 'TCH001',
      department: 'Science',
      position: 'Mathematics Teacher',
      hireDate: new Date('2023-08-01'),
      qualification: {
        degree: 'M.Ed in Mathematics',
        certifications: ['Teaching License', 'Mathematics Specialist']
      },
      experience: 8,
      status: 'ACTIVE'
    }
  });

  // Create Sample Student User
  console.log('👨‍🎓 Creating sample student...');
  const studentPassword = await bcrypt.hash('Student123!', 12);
  
  const studentUser = await prisma.user.upsert({
    where: { email: 'admin@fourierschool.com' },
    update: {},
    create: {
      email: 'admin@fourierschool.com',
      password: studentPassword,
      firstName: 'John',
      lastName: 'Doe',
      role: UserRole.STUDENT,
      isActive: true,
      isVerified: true,
      phone: '+1-555-0125'
    }
  });

  const student = await prisma.student.upsert({
    where: { userId: studentUser.id },
    update: {},
    create: {
      userId: studentUser.id,
      studentId: 'STU2024001',
      dateOfBirth: new Date('2007-05-15'),
      gender: 'MALE',
      address: '123 Student Lane',
      city: 'Learning City',
      state: 'LC',
      zipCode: '12345',
      country: 'United States',
      currentGrade: '10',
      emergencyContact: {
        primary: {
          name: 'Jane Doe',
          relationship: 'Mother',
          phone: '+1-555-0126',
          email: 'admin@fourierschool.com'
        },
        secondary: {
          name: 'Bob Doe',
          relationship: 'Father', 
          phone: '+1-555-0127',
          email: 'admin@fourierschool.com'
        }
      },
      medicalInfo: {
        allergies: ['None'],
        medications: [],
        conditions: []
      },
      status: 'ACTIVE'
    }
  });

  // Create Sample Class
  console.log('🏫 Creating sample class...');
  const mathSubject = await prisma.subject.findFirst({
    where: { code: 'MATH' }
  });

  if (mathSubject) {
    const mathClass = await prisma.class.upsert({
      where: { id: 'math-10a-2024' },
      update: {},
      create: {
        id: 'math-10a-2024',
        name: 'Grade 10A Mathematics',
        subjectId: mathSubject.id,
        teacherId: teacherStaff.id,
        academicYearId: academicYear.id,
        grade: '10',
        section: 'A',
        capacity: 30,
        schedule: {
          days: ['Monday', 'Wednesday', 'Friday'],
          time: '09:00-10:30',
          room: 'Math-101'
        },
        room: 'Math-101',
        isActive: true
      }
    });

    // Enroll student in the class
    await prisma.enrollment.upsert({
      where: {
        studentId_classId_academicYearId: {
          studentId: student.id,
          classId: mathClass.id,
          academicYearId: academicYear.id
        }
      },
      update: {},
      create: {
        userId: studentUser.id,
        studentId: student.id,
        classId: mathClass.id,
        academicYearId: academicYear.id,
        grade: '10',
        status: 'ACTIVE'
      }
    });
  }

  // Create Sample Application
  console.log('📝 Creating sample application...');
  const applicantPassword = await bcrypt.hash('Applicant123!', 12);
  
  const applicantUser = await prisma.user.upsert({
    where: { email: 'admin@fourierschool.com' },
    update: {},
    create: {
      email: 'admin@fourierschool.com',
      password: applicantPassword,
      firstName: 'Emma',
      lastName: 'Wilson',
      role: UserRole.APPLICANT,
      isActive: true,
      isVerified: false,
      phone: '+1-555-0128'
    }
  });

  await prisma.application.upsert({
    where: { applicationNumber: 'APP2024001' },
    update: {},
    create: {
      userId: applicantUser.id,
      applicationNumber: 'APP2024001',
      grade: '9',
      academicYear: '2024-2025',
      status: 'PENDING',
      personalInfo: {
        dateOfBirth: '2008-03-20',
        gender: 'FEMALE',
        nationality: 'American',
        previousSchool: 'Lincoln Middle School'
      },
      parentInfo: {
        father: {
          name: 'Michael Wilson',
          occupation: 'Engineer',
          phone: '+1-555-0129',
          email: 'admin@fourierschool.com'
        },
        mother: {
          name: 'Lisa Wilson',
          occupation: 'Teacher',
          phone: '+1-555-0130',
          email: 'admin@fourierschool.com'
        }
      },
      documents: [
        {
          type: 'birth_certificate',
          filename: 'birth_certificate.pdf',
          uploaded: true
        },
        {
          type: 'previous_school_records',
          filename: 'school_records.pdf',
          uploaded: true
        }
      ]
    }
  });

  // Create Sample Announcement
  console.log('📢 Creating sample announcement...');
  await prisma.announcement.upsert({
    where: { id: 'welcome-2024' },
    update: {},
    create: {
      id: 'welcome-2024',
      title: 'Welcome to Academic Year 2024-2025',
      content: 'We are excited to welcome all students, staff, and families to the new academic year. Please check your schedules and prepare for an amazing year of learning and growth.',
      type: 'GENERAL',
      priority: 'HIGH',
      isActive: true,
      publishedAt: new Date(),
      createdBy: adminUser.id
    }
  });

  console.log('✅ Database seeding completed successfully!');
  console.log('\n🔑 Default Login Credentials:');
  console.log('Admin: admin@fourierschool.com / Admin123!');
  console.log('Teacher: admin@fourierschool.com / Teacher123!');
  console.log('Student: admin@fourierschool.com / Student123!');
  console.log('Applicant: admin@fourierschool.com / Applicant123!');
}

main()
  .catch((e) => {
    console.error('❌ Database seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });