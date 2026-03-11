const fs = require('fs').promises;
const path = require('path');

const STUDENTS_FILE = path.join(__dirname, '../data/students.json');

// Initialize students file
async function initStudentsFile() {
  try {
    await fs.access(STUDENTS_FILE);
  } catch {
    await fs.writeFile(STUDENTS_FILE, JSON.stringify([], null, 2));
  }
}

// Read students from file
async function readStudents() {
  try {
    const data = await fs.readFile(STUDENTS_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading students file:', error);
    return [];
  }
}

// Write students to file
async function writeStudents(students) {
  await fs.writeFile(STUDENTS_FILE, JSON.stringify(students, null, 2));
}

// Get all students
async function getAllStudents() {
  return await readStudents();
}

// Get student by ID
async function getStudentById(id) {
  const students = await readStudents();
  return students.find(s => s.id === id);
}

// Get student by student number
async function getStudentByNumber(studentNumber) {
  const students = await readStudents();
  return students.find(s => s.studentNumber === studentNumber);
}

// Get next student number
async function getNextStudentNumber() {
  const students = await readStudents();
  const year = new Date().getFullYear();
  const yearPrefix = `FIS${year}`;
  
  const studentNumbers = students
    .map(s => s.studentNumber)
    .filter(num => num && num.startsWith(yearPrefix))
    .map(num => parseInt(num.replace(yearPrefix, '')))
    .filter(num => !isNaN(num));
  
  const maxNumber = studentNumbers.length > 0 ? Math.max(...studentNumbers) : 0;
  return maxNumber + 1;
}

// Create student (from approved application)
async function createStudent(studentData) {
  const students = await readStudents();
  
  // Generate student number if not provided
  if (!studentData.studentNumber) {
    const nextNumber = await getNextStudentNumber();
    studentData.studentNumber = `FIS${new Date().getFullYear()}${String(nextNumber).padStart(5, '0')}`;
  }
  
  const student = {
    id: studentData.id || `stu-${Date.now()}`,
    userId: studentData.userId || null,
    studentNumber: studentData.studentNumber,
    
    // Personal Information
    firstName: studentData.firstName,
    lastName: studentData.lastName,
    dateOfBirth: studentData.dateOfBirth,
    gender: studentData.gender,
    address: studentData.address,
    
    // Academic Information
    currentGrade: studentData.currentGrade || studentData.grade,
    classRoom: studentData.classRoom || null,
    section: studentData.section || null,
    enrollmentDate: studentData.enrollmentDate || new Date().toISOString(),
    academicStatus: studentData.academicStatus || 'ACTIVE',
    
    // Guardian Information
    guardianName: studentData.guardianName,
    guardianEmail: studentData.guardianEmail,
    guardianPhone: studentData.guardianPhone,
    fatherName: studentData.fatherName,
    motherName: studentData.motherName,
    fatherOccupation: studentData.fatherOccupation || '',
    motherOccupation: studentData.motherOccupation || '',
    emergencyContact: studentData.emergencyContact,
    
    // Medical & Additional Info
    medicalInfo: studentData.medicalInfo || 'None',
    previousSchool: studentData.previousSchool || '',
    
    // Application Reference
    applicationId: studentData.applicationId || null,
    applicationNumber: studentData.applicationNumber || null,
    
    // Timestamps
    createdAt: studentData.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  
  students.push(student);
  await writeStudents(students);
  return student;
}

// Update student
async function updateStudent(id, updates) {
  const students = await readStudents();
  const index = students.findIndex(s => s.id === id);
  
  if (index === -1) {
    throw new Error('Student not found');
  }
  
  students[index] = {
    ...students[index],
    ...updates,
    updatedAt: new Date().toISOString()
  };
  
  await writeStudents(students);
  return students[index];
}

// Delete student
async function deleteStudent(id) {
  const students = await readStudents();
  const filtered = students.filter(s => s.id !== id);
  
  if (students.length === filtered.length) {
    throw new Error('Student not found');
  }
  
  await writeStudents(filtered);
  return true;
}

// Get students by grade
async function getStudentsByGrade(grade) {
  const students = await readStudents();
  return students.filter(s => s.currentGrade === grade && s.academicStatus === 'ACTIVE');
}

// Get students by status
async function getStudentsByStatus(status) {
  const students = await readStudents();
  return students.filter(s => s.academicStatus === status);
}

module.exports = {
  initStudentsFile,
  getAllStudents,
  getStudentById,
  getStudentByNumber,
  createStudent,
  updateStudent,
  deleteStudent,
  getStudentsByGrade,
  getStudentsByStatus,
  getNextStudentNumber
};
