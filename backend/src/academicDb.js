const fs = require('fs').promises;
const path = require('path');

const CLASSES_FILE = path.join(__dirname, '../data/classes.json');
const ATTENDANCE_FILE = path.join(__dirname, '../data/attendance.json');
const GRADES_FILE = path.join(__dirname, '../data/grades.json');

// Initialize files
async function initAcademicFiles() {
  try {
    await fs.access(CLASSES_FILE);
  } catch {
    await fs.writeFile(CLASSES_FILE, JSON.stringify([], null, 2));
  }

  try {
    await fs.access(ATTENDANCE_FILE);
  } catch {
    await fs.writeFile(ATTENDANCE_FILE, JSON.stringify([], null, 2));
  }

  try {
    await fs.access(GRADES_FILE);
  } catch {
    await fs.writeFile(GRADES_FILE, JSON.stringify([], null, 2));
  }
}

// ========== CLASSES ==========

async function readClasses() {
  try {
    const data = await fs.readFile(CLASSES_FILE, 'utf8');
    return JSON.parse(data);
  } catch {
    return [];
  }
}

async function writeClasses(classes) {
  await fs.writeFile(CLASSES_FILE, JSON.stringify(classes, null, 2));
}

async function getAllClasses() {
  return await readClasses();
}

async function getClassById(id) {
  const classes = await readClasses();
  return classes.find(c => c.id === id);
}

async function getClassByGradeAndSection(grade, section) {
  const classes = await readClasses();
  return classes.find(c => c.grade === grade && c.section === section);
}

async function createClass(classData) {
  const classes = await readClasses();
  
  const newClass = {
    id: classData.id || `cls-${Date.now()}`,
    classCode: classData.classCode || `${classData.grade}-${classData.section}`,
    grade: classData.grade,
    section: classData.section,
    classTeacher: classData.classTeacher || null,
    capacity: classData.capacity || 40,
    studentCount: classData.studentCount || 0,
    students: classData.students || [],
    subjects: classData.subjects || [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  
  classes.push(newClass);
  await writeClasses(classes);
  return newClass;
}

async function updateClass(id, updates) {
  const classes = await readClasses();
  const index = classes.findIndex(c => c.id === id);
  
  if (index === -1) throw new Error('Class not found');
  
  classes[index] = {
    ...classes[index],
    ...updates,
    updatedAt: new Date().toISOString()
  };
  
  await writeClasses(classes);
  return classes[index];
}

async function addStudentToClass(classId, studentId) {
  const classes = await readClasses();
  const classIndex = classes.findIndex(c => c.id === classId);
  
  if (classIndex === -1) throw new Error('Class not found');
  
  if (!classes[classIndex].students.includes(studentId)) {
    classes[classIndex].students.push(studentId);
    classes[classIndex].studentCount = classes[classIndex].students.length;
  }
  
  await writeClasses(classes);
  return classes[classIndex];
}

async function removeStudentFromClass(classId, studentId) {
  const classes = await readClasses();
  const classIndex = classes.findIndex(c => c.id === classId);
  
  if (classIndex === -1) throw new Error('Class not found');
  
  classes[classIndex].students = classes[classIndex].students.filter(s => s !== studentId);
  classes[classIndex].studentCount = classes[classIndex].students.length;
  
  await writeClasses(classes);
  return classes[classIndex];
}

// ========== ATTENDANCE ==========

async function readAttendance() {
  try {
    const data = await fs.readFile(ATTENDANCE_FILE, 'utf8');
    return JSON.parse(data);
  } catch {
    return [];
  }
}

async function writeAttendance(attendance) {
  await fs.writeFile(ATTENDANCE_FILE, JSON.stringify(attendance, null, 2));
}

async function recordAttendance(attendanceData) {
  const attendance = await readAttendance();
  
  const record = {
    id: `att-${Date.now()}`,
    classId: attendanceData.classId,
    studentId: attendanceData.studentId,
    date: attendanceData.date,
    status: attendanceData.status, // 'PRESENT', 'ABSENT', 'LATE', 'EXCUSED'
    remarks: attendanceData.remarks || '',
    recordedBy: attendanceData.recordedBy,
    recordedAt: new Date().toISOString()
  };
  
  attendance.push(record);
  await writeAttendance(attendance);
  return record;
}

async function getStudentAttendance(studentId, classId) {
  const attendance = await readAttendance();
  return attendance.filter(a => a.studentId === studentId && a.classId === classId);
}

async function getClassAttendanceByDate(classId, date) {
  const attendance = await readAttendance();
  return attendance.filter(a => a.classId === classId && a.date === date);
}

async function getAttendanceStats(studentId, classId) {
  const records = await getStudentAttendance(studentId, classId);
  
  return {
    totalDays: records.length,
    presentDays: records.filter(a => a.status === 'PRESENT').length,
    absentDays: records.filter(a => a.status === 'ABSENT').length,
    lateDays: records.filter(a => a.status === 'LATE').length,
    excusedDays: records.filter(a => a.status === 'EXCUSED').length,
    attendancePercentage: records.length > 0 
      ? Math.round((records.filter(a => a.status === 'PRESENT').length / records.length) * 100)
      : 0
  };
}

// ========== GRADES ==========

async function readGrades() {
  try {
    const data = await fs.readFile(GRADES_FILE, 'utf8');
    return JSON.parse(data);
  } catch {
    return [];
  }
}

async function writeGrades(grades) {
  await fs.writeFile(GRADES_FILE, JSON.stringify(grades, null, 2));
}

async function recordGrade(gradeData) {
  const grades = await readGrades();
  
  // Check if grade already exists
  const existingIndex = grades.findIndex(g => 
    g.studentId === gradeData.studentId && 
    g.classId === gradeData.classId && 
    g.subject === gradeData.subject &&
    g.term === gradeData.term &&
    g.year === gradeData.year
  );
  
  if (existingIndex !== -1) {
    // Update existing grade
    grades[existingIndex] = {
      ...grades[existingIndex],
      ...gradeData,
      updatedAt: new Date().toISOString()
    };
    await writeGrades(grades);
    return grades[existingIndex];
  }
  
  // Create new grade record
  const record = {
    id: `gr-${Date.now()}`,
    studentId: gradeData.studentId,
    classId: gradeData.classId,
    subject: gradeData.subject,
    term: gradeData.term, // TERM1, TERM2, TERM3
    year: gradeData.year,
    
    // Assessment scores
    firstAssessment: gradeData.firstAssessment || 0,
    secondAssessment: gradeData.secondAssessment || 0,
    exam: gradeData.exam || 0,
    
    // Calculated
    totalScore: 0,
    grade: '',
    gradePoint: 0,
    
    recordedBy: gradeData.recordedBy,
    recordedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  
  // Calculate total and grade
  calculateGrade(record);
  
  grades.push(record);
  await writeGrades(grades);
  return record;
}

function calculateGrade(gradeRecord) {
  // Total: 70% exam + 30% continuous assessment
  const continuousAssessment = (gradeRecord.firstAssessment + gradeRecord.secondAssessment) / 2;
  gradeRecord.totalScore = Math.round((gradeRecord.exam * 0.7) + (continuousAssessment * 0.3));
  
  // Grade scale (based on total score)
  if (gradeRecord.totalScore >= 90) {
    gradeRecord.grade = 'A';
    gradeRecord.gradePoint = 4.0;
  } else if (gradeRecord.totalScore >= 80) {
    gradeRecord.grade = 'B';
    gradeRecord.gradePoint = 3.0;
  } else if (gradeRecord.totalScore >= 70) {
    gradeRecord.grade = 'C';
    gradeRecord.gradePoint = 2.0;
  } else if (gradeRecord.totalScore >= 60) {
    gradeRecord.grade = 'D';
    gradeRecord.gradePoint = 1.0;
  } else {
    gradeRecord.grade = 'F';
    gradeRecord.gradePoint = 0.0;
  }
}

async function getStudentGrades(studentId, term, year) {
  const grades = await readGrades();
  return grades.filter(g => g.studentId === studentId && g.term === term && g.year === year);
}

async function getStudentGradesBySubject(studentId, subject) {
  const grades = await readGrades();
  return grades.filter(g => g.studentId === studentId && g.subject === subject);
}

async function getClassGrades(classId, subject, term, year) {
  const grades = await readGrades();
  return grades.filter(g => g.classId === classId && g.subject === subject && g.term === term && g.year === year);
}

async function calculateGPA(studentId) {
  const grades = await readGrades();
  const studentGrades = grades.filter(g => g.studentId === studentId);
  
  if (studentGrades.length === 0) return 0;
  
  const totalPoints = studentGrades.reduce((sum, g) => sum + g.gradePoint, 0);
  return (totalPoints / studentGrades.length).toFixed(2);
}

module.exports = {
  initAcademicFiles,
  
  // Classes
  getAllClasses,
  getClassById,
  getClassByGradeAndSection,
  createClass,
  updateClass,
  addStudentToClass,
  removeStudentFromClass,
  
  // Attendance
  recordAttendance,
  getStudentAttendance,
  getClassAttendanceByDate,
  getAttendanceStats,
  
  // Grades
  recordGrade,
  getStudentGrades,
  getStudentGradesBySubject,
  getClassGrades,
  calculateGPA,
  calculateGrade
};
