/**
 * Database abstraction layer
 * Supports both JSON file-based and PostgreSQL via Prisma
 */

const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const DATABASE_TYPE = process.env.DATABASE_TYPE || 'json';
const prisma = DATABASE_TYPE === 'postgresql' ? new PrismaClient() : null;
const hasParentStudentPrismaModels = Boolean(
  prisma &&
  prisma.parentStudentRequest &&
  prisma.parentStudentRelationship
);

// Import JSON DB modules
const jsonDb = DATABASE_TYPE === 'json' ? require('./db') : null;
const jsonStudentsDb = DATABASE_TYPE === 'json' ? require('./studentsDb') : null;
const jsonAcademicDb = DATABASE_TYPE === 'json' ? require('./academicDb') : null;
const jsonFeesDb = DATABASE_TYPE === 'json' ? require('./feesDb') : null;
const parentStudentLinksDb = require('./parentStudentLinksDb');

console.log(`🗃️  Database Type: ${DATABASE_TYPE.toUpperCase()}`);

/**
 * User Provider
 */
const userProvider = {
  async findByEmail(email) {
    if (DATABASE_TYPE === 'postgresql') {
      return await prisma.user.findUnique({ where: { email } });
    }
    return jsonDb.getUserByEmail(email);
  },

  async findById(id) {
    if (DATABASE_TYPE === 'postgresql') {
      return await prisma.user.findUnique({ where: { id } });
    }
    return jsonDb.getUserById(id);
  },

  async create(userData) {
    if (DATABASE_TYPE === 'postgresql') {
      return await prisma.user.create({ data: userData });
    }
    const users = jsonDb.getUsers();
    const newUser = { id: `user-${Date.now()}`, ...userData };
    users.push(newUser);
    await jsonDb.saveUsers(users);
    return newUser;
  },

  async getAll() {
    if (DATABASE_TYPE === 'postgresql') {
      return await prisma.user.findMany();
    }
    return jsonDb.getUsers();
  },

  async update(id, updateData) {
    if (DATABASE_TYPE === 'postgresql') {
      return await prisma.user.update({ where: { id }, data: updateData });
    }
    const users = jsonDb.getUsers();
    const index = users.findIndex(user => user.id === id);
    if (index === -1) return null;
    users[index] = { ...users[index], ...updateData };
    await jsonDb.saveUsers(users);
    return users[index];
  }
};

/**
 * Application Provider
 */
const applicationProvider = {
  async getAll() {
    if (DATABASE_TYPE === 'postgresql') {
      return await prisma.application.findMany({ orderBy: { submittedAt: 'desc' } });
    }
    return jsonDb.getApplications();
  },

  async findById(id) {
    if (DATABASE_TYPE === 'postgresql') {
      return await prisma.application.findUnique({ where: { id } });
    }
    return jsonDb.getApplicationById(id);
  },

  async findByNumber(applicationNumber) {
    if (DATABASE_TYPE === 'postgresql') {
      return await prisma.application.findUnique({ where: { applicationNumber } });
    }
    return jsonDb.getApplicationByNumber(applicationNumber);
  },

  async findByEmail(email) {
    if (DATABASE_TYPE === 'postgresql') {
      return await prisma.application.findFirst({ 
        where: { email },
        orderBy: { submittedAt: 'desc' }
      });
    }
    return jsonDb && jsonDb.getApplicationByEmail ? jsonDb.getApplicationByEmail(email) : null;
  },

  async getNextApplicationNumber() {
    if (DATABASE_TYPE === 'postgresql') {
      const count = await prisma.application.count();
      return count + 1;
    }
    return jsonDb && jsonDb.getNextApplicationNumber ? jsonDb.getNextApplicationNumber() : 1;
  },

  async create(applicationData) {
    if (DATABASE_TYPE === 'postgresql') {
      return await prisma.application.create({ data: applicationData });
    }
    const applications = jsonDb.getApplications();
    const newApplication = { id: `app-${Date.now()}`, ...applicationData };
    applications.push(newApplication);
    await jsonDb.saveApplications(applications);
    return newApplication;
  },

  async update(id, updateData) {
    if (DATABASE_TYPE === 'postgresql') {
      return await prisma.application.update({ where: { id }, data: updateData });
    }
    const applications = jsonDb.getApplications();
    const index = applications.findIndex(app => app.id === id);
    if (index === -1) return null;
    applications[index] = { ...applications[index], ...updateData };
    await jsonDb.saveApplications(applications);
    return applications[index];
  },

  async delete(id) {
    if (DATABASE_TYPE === 'postgresql') {
      return await prisma.application.delete({ where: { id } });
    }
    const applications = jsonDb.getApplications();
    const filtered = applications.filter(app => app.id !== id);
    await jsonDb.saveApplications(filtered);
    return true;
  }
};

/**
 * Student Provider
 */
const studentProvider = {
  async getAll() {
    if (DATABASE_TYPE === 'postgresql') {
      return await prisma.student.findMany({ orderBy: { enrollmentDate: 'desc' } });
    }
    return jsonStudentsDb.getAllStudents();
  },

  async findById(id) {
    if (DATABASE_TYPE === 'postgresql') {
      return await prisma.student.findUnique({
        where: { id },
        include: { classes: true }
      });
    }
    return jsonStudentsDb.getStudentById(id);
  },

  async findByUserId(userId) {
    if (DATABASE_TYPE === 'postgresql') {
      return await prisma.student.findFirst({
        where: { userId },
        include: { classes: true }
      });
    }
    const students = jsonStudentsDb.getAllStudents();
    return students.find(student => student.userId === userId);
  },

  async findByNumber(studentNumber) {
    if (DATABASE_TYPE === 'postgresql') {
      return await prisma.student.findUnique({ where: { studentNumber } });
    }
    return jsonStudentsDb.getStudentByNumber(studentNumber);
  },

  async create(studentData) {
    if (DATABASE_TYPE === 'postgresql') {
      return await prisma.student.create({ data: studentData });
    }
    return jsonStudentsDb.createStudent(studentData);
  },

  async update(id, updateData) {
    if (DATABASE_TYPE === 'postgresql') {
      return await prisma.student.update({ where: { id }, data: updateData });
    }
    return jsonStudentsDb.updateStudent(id, updateData);
  }
};

/**
 * Parent-Student Request Provider
 */
const parentStudentRequestProvider = {
  async getAll(filters = {}) {
    if (DATABASE_TYPE === 'postgresql' && hasParentStudentPrismaModels) {
      const where = {};
      if (filters.parentId) where.parentId = filters.parentId;
      if (filters.studentId) where.studentId = filters.studentId;
      if (filters.status) where.status = filters.status;

      return await prisma.parentStudentRequest.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        include: {
          parent: { select: { id: true, firstName: true, lastName: true, email: true } },
          student: { select: { id: true, firstName: true, lastName: true, studentNumber: true, currentGrade: true, section: true } }
        }
      });
    }
    return parentStudentLinksDb.getRequests(filters);
  },

  async findById(id) {
    if (DATABASE_TYPE === 'postgresql' && hasParentStudentPrismaModels) {
      return await prisma.parentStudentRequest.findUnique({
        where: { id },
        include: {
          parent: { select: { id: true, firstName: true, lastName: true, email: true } },
          student: { select: { id: true, firstName: true, lastName: true, studentNumber: true, currentGrade: true, section: true } }
        }
      });
    }
    return parentStudentLinksDb.getRequestById(id);
  },

  async findPair(parentId, studentId) {
    if (DATABASE_TYPE === 'postgresql' && hasParentStudentPrismaModels) {
      return await prisma.parentStudentRequest.findFirst({
        where: { parentId, studentId },
        orderBy: { createdAt: 'desc' }
      });
    }
    return parentStudentLinksDb.findLatestRequestByPair(parentId, studentId);
  },

  async create(data) {
    if (DATABASE_TYPE === 'postgresql' && hasParentStudentPrismaModels) {
      return await prisma.parentStudentRequest.create({ data });
    }
    return parentStudentLinksDb.createRequest(data);
  },

  async update(id, updateData) {
    if (DATABASE_TYPE === 'postgresql' && hasParentStudentPrismaModels) {
      return await prisma.parentStudentRequest.update({ where: { id }, data: updateData });
    }
    return parentStudentLinksDb.updateRequest(id, updateData);
  }
};

/**
 * Parent-Student Relationship Provider
 */
const parentStudentRelationshipProvider = {
  async getAll(filters = {}) {
    if (DATABASE_TYPE === 'postgresql' && hasParentStudentPrismaModels) {
      const where = {};
      if (filters.parentId) where.parentId = filters.parentId;
      if (filters.studentId) where.studentId = filters.studentId;
      if (typeof filters.active === 'boolean') where.active = filters.active;

      return await prisma.parentStudentRelationship.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        include: {
          parent: { select: { id: true, firstName: true, lastName: true, email: true } },
          student: { select: { id: true, firstName: true, lastName: true, studentNumber: true, currentGrade: true, section: true } }
        }
      });
    }
    return parentStudentLinksDb.getRelationships(filters);
  },

  async findByPair(parentId, studentId) {
    if (DATABASE_TYPE === 'postgresql' && hasParentStudentPrismaModels) {
      return await prisma.parentStudentRelationship.findUnique({
        where: {
          parentId_studentId: {
            parentId,
            studentId
          }
        }
      });
    }
    return parentStudentLinksDb.findRelationshipByPair(parentId, studentId);
  },

  async create(data) {
    if (DATABASE_TYPE === 'postgresql' && hasParentStudentPrismaModels) {
      return await prisma.parentStudentRelationship.create({ data });
    }
    return parentStudentLinksDb.createRelationship(data);
  },

  async update(id, updateData) {
    if (DATABASE_TYPE === 'postgresql' && hasParentStudentPrismaModels) {
      return await prisma.parentStudentRelationship.update({ where: { id }, data: updateData });
    }
    return parentStudentLinksDb.updateRelationship(id, updateData);
  }
};

/**
 * Grade Provider
 */
const gradeProvider = {
  async getAll() {
    if (DATABASE_TYPE === 'postgresql') {
      return await prisma.grade.findMany({ orderBy: { createdAt: 'desc' } });
    }
    return jsonAcademicDb.getAllGrades();
  },

  async findById(id) {
    if (DATABASE_TYPE === 'postgresql') {
      return await prisma.grade.findUnique({ where: { id } });
    }
    return jsonAcademicDb.getGradeById(id);
  },

  async findByStudent(studentId, term = null, year = null) {
    if (DATABASE_TYPE === 'postgresql') {
      const where = { studentId };
      if (term) where.term = term;
      if (year) where.year = parseInt(year);
      return await prisma.grade.findMany({ where, orderBy: { subject: 'asc' } });
    }
    return jsonAcademicDb.getStudentGrades(studentId, term, year);
  },

  async create(gradeData) {
    if (DATABASE_TYPE === 'postgresql') {
      return await prisma.grade.create({ data: gradeData });
    }
    return jsonAcademicDb.recordGrade(gradeData);
  },

  async update(id, updateData) {
    if (DATABASE_TYPE === 'postgresql') {
      return await prisma.grade.update({ where: { id }, data: updateData });
    }
    return jsonAcademicDb.updateGrade(id, updateData);
  }
};

/**
 * Attendance Provider
 */
const attendanceProvider = {
  async getAll() {
    if (DATABASE_TYPE === 'postgresql') {
      return await prisma.attendance.findMany({ orderBy: { date: 'desc' } });
    }
    return jsonAcademicDb.getAllAttendance();
  },

  async findByStudent(studentId, classId = null) {
    if (DATABASE_TYPE === 'postgresql') {
      const where = { studentId };
      if (classId) where.classId = classId;
      return await prisma.attendance.findMany({ where, orderBy: { date: 'desc' } });
    }
    return jsonAcademicDb.getStudentAttendance(studentId, classId);
  },

  async findByClassAndDate(classId, date) {
    if (DATABASE_TYPE === 'postgresql') {
      return await prisma.attendance.findMany({ 
        where: { classId, date },
        include: { student: true }
      });
    }
    return jsonAcademicDb.getClassAttendanceByDate(classId, date);
  },

  async create(attendanceData) {
    if (DATABASE_TYPE === 'postgresql') {
      return await prisma.attendance.create({ data: attendanceData });
    }
    return jsonAcademicDb.recordAttendance(attendanceData);
  },

  async upsert(attendanceData) {
    if (DATABASE_TYPE === 'postgresql') {
      return await prisma.attendance.upsert({
        where: {
          studentId_classId_date: {
            studentId: attendanceData.studentId,
            classId: attendanceData.classId,
            date: attendanceData.date
          }
        },
        update: {
          status: attendanceData.status,
          remarks: attendanceData.remarks,
          recordedBy: attendanceData.recordedBy
        },
        create: attendanceData
      });
    }
    return jsonAcademicDb.recordAttendance(attendanceData);
  }
};

/**
 * Class Provider
 */
const classProvider = {
  async getAll() {
    if (DATABASE_TYPE === 'postgresql') {
      return await prisma.academicClass.findMany({
        orderBy: { name: 'asc' },
        include: { students: true, teacher: true }
      });
    }
    return jsonAcademicDb.getClasses();
  },

  async findById(id) {
    if (DATABASE_TYPE === 'postgresql') {
      return await prisma.academicClass.findUnique({
        where: { id },
        include: { students: true, teacher: true }
      });
    }
    return jsonAcademicDb.getClassById(id);
  },

  async create(classData) {
    if (DATABASE_TYPE === 'postgresql') {
      return await prisma.academicClass.create({ data: classData });
    }
    return jsonAcademicDb.createClass(classData);
  }
};

/**
 * Fee Provider
 */
const feeProvider = {
  async getAll() {
    if (DATABASE_TYPE === 'postgresql') {
      return await prisma.fee.findMany({ orderBy: { createdAt: 'desc' } });
    }
    return jsonFeesDb.getFees();
  },

  async findByTerm(term, year) {
    if (DATABASE_TYPE === 'postgresql') {
      const where = {};
      if (term) where.term = term;
      if (year) where.year = parseInt(year);
      return await prisma.fee.findMany({ where, orderBy: { createdAt: 'desc' } });
    }
    if (term && year) {
      return jsonFeesDb.getFeesByTerm(term, parseInt(year));
    }
    return jsonFeesDb.getFees();
  },

  async findById(id) {
    if (DATABASE_TYPE === 'postgresql') {
      return await prisma.fee.findUnique({ where: { id } });
    }
    return jsonFeesDb.getFeeById(id);
  },

  async create(feeData) {
    if (DATABASE_TYPE === 'postgresql') {
      return await prisma.fee.create({ data: feeData });
    }
    return jsonFeesDb.createFee(feeData);
  }
};

/**
 * Invoice Provider
 */
const invoiceProvider = {
  async getAll() {
    if (DATABASE_TYPE === 'postgresql') {
      return await prisma.invoice.findMany({ 
        orderBy: { createdAt: 'desc' },
        include: { fees: { include: { fee: true } } }
      });
    }
    return jsonFeesDb.getInvoices();
  },

  async findById(id) {
    if (DATABASE_TYPE === 'postgresql') {
      return await prisma.invoice.findUnique({ 
        where: { id },
        include: { fees: { include: { fee: true } }, payments: true }
      });
    }
    return jsonFeesDb.getInvoiceById(id);
  },

  async findByStudent(studentId) {
    if (DATABASE_TYPE === 'postgresql') {
      return await prisma.invoice.findMany({ 
        where: { studentId },
        orderBy: { createdAt: 'desc' },
        include: { fees: { include: { fee: true } } }
      });
    }
    return jsonFeesDb.getStudentInvoices(studentId);
  },

  async create(invoiceData) {
    if (DATABASE_TYPE === 'postgresql') {
      return await prisma.invoice.create({ 
        data: invoiceData,
        include: { fees: { include: { fee: true } } }
      });
    }
    return jsonFeesDb.createInvoice(invoiceData);
  },

  async update(id, updateData) {
    if (DATABASE_TYPE === 'postgresql') {
      return await prisma.invoice.update({ 
        where: { id }, 
        data: updateData 
      });
    }
    return jsonFeesDb.updateInvoice(id, updateData);
  }
};

/**
 * Payment Provider
 */
const paymentProvider = {
  async getAll() {
    if (DATABASE_TYPE === 'postgresql') {
      return await prisma.payment.findMany({ orderBy: { createdAt: 'desc' } });
    }
    return jsonFeesDb.getPayments();
  },

  async findById(id) {
    if (DATABASE_TYPE === 'postgresql') {
      return await prisma.payment.findUnique({ where: { id } });
    }
    return jsonFeesDb.getPaymentById(id);
  },

  async findByStudent(studentId) {
    if (DATABASE_TYPE === 'postgresql') {
      return await prisma.payment.findMany({ 
        where: { studentId },
        orderBy: { paymentDate: 'desc' }
      });
    }
    return jsonFeesDb.getStudentPayments(studentId);
  },

  async findByInvoice(invoiceId) {
    if (DATABASE_TYPE === 'postgresql') {
      return await prisma.payment.findMany({ 
        where: { invoiceId },
        orderBy: { paymentDate: 'desc' }
      });
    }
    return jsonFeesDb.getInvoicePayments(invoiceId);
  },

  async create(paymentData) {
    if (DATABASE_TYPE === 'postgresql') {
      return await prisma.payment.create({ data: paymentData });
    }
    return jsonFeesDb.recordPayment(paymentData);
  }
};

/**
 * Initialize databases
 */
async function initDatabases() {
  await parentStudentLinksDb.initParentStudentLinkFiles();

  if (DATABASE_TYPE === 'postgresql') {
    try {
      await prisma.$connect();
      console.log('✅ Connected to PostgreSQL database');
    } catch (error) {
      console.error('❌ PostgreSQL connection failed:', error.message);
      throw error;
    }
  } else {
    await jsonDb.init();
    await jsonStudentsDb.initStudentsFile();
    await jsonAcademicDb.initAcademicFiles();
    await jsonFeesDb.initFeeFiles();
    console.log('✅ JSON file database initialized');
  }
}

/**
 * Disconnect from database
 */
async function disconnect() {
  if (DATABASE_TYPE === 'postgresql' && prisma) {
    await prisma.$disconnect();
  }
}

module.exports = {
  DATABASE_TYPE,
  prisma,
  userProvider,
  applicationProvider,
  studentProvider,
  gradeProvider,
  attendanceProvider,
  classProvider,
  feeProvider,
  invoiceProvider,
  paymentProvider,
  parentStudentRequestProvider,
  parentStudentRelationshipProvider,
  initDatabases,
  disconnect,
  
  // Keep compatibility with existing code
  jsonDb,
  jsonStudentsDb,
  jsonAcademicDb,
  jsonFeesDb,
  parentStudentLinksDb
};
