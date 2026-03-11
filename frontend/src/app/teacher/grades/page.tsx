'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import TeacherLayout from '../../../components/teacher/TeacherLayout';
import { getTeacherToken } from '../../../lib/teacherSession';

interface Class {
  id: string;
  name: string;
  grade: string;
  section: string;
}

interface Student {
  id: string;
  studentNumber: string;
  firstName: string;
  lastName: string;
}

interface GradeRecord {
  studentId: string;
  firstAssessment: number;
  secondAssessment: number;
  exam: number;
}

interface SavedGrade {
  id: string;
  studentId: string;
  subject: string;
  term: string;
  year: number;
  totalScore: number;
  grade: string;
}

function GradesPageContent() {
  const searchParams = useSearchParams();
  const presetClassId = searchParams.get('classId');

  const [classes, setClasses] = useState<Class[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [savedGrades, setSavedGrades] = useState<SavedGrade[]>([]);
  const [selectedClassId, setSelectedClassId] = useState(presetClassId || '');
  const [subject, setSubject] = useState('');
  const [term, setTerm] = useState<'TERM1' | 'TERM2' | 'TERM3'>('TERM1');
  const [year, setYear] = useState(new Date().getFullYear());
  const [gradeRecords, setGradeRecords] = useState<GradeRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchClasses();
  }, []);

  useEffect(() => {
    if (selectedClassId) {
      fetchStudentsAndGrades();
    }
  }, [selectedClassId, term, year, subject]);

  const fetchClasses = async () => {
    try {
      setError('');
      const token = getTeacherToken();
      if (!token) {
        setError('Teacher session expired. Please login again.');
        return;
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/teacher/classes`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Unable to fetch classes');
      }

      const classList = Array.isArray(result.data) ? result.data : [];
      setClasses(classList);
      if (!selectedClassId && classList.length > 0) {
        setSelectedClassId(classList[0].id);
      }
    } catch (err: any) {
      setError(err.message || 'Unable to fetch classes');
    } finally {
      setLoading(false);
    }
  };

  const fetchStudentsAndGrades = async () => {
    try {
      const token = getTeacherToken();

      const studentsResponse = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/teacher/classes/${selectedClassId}/students`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const studentsResult = await studentsResponse.json();
      if (!studentsResponse.ok || !studentsResult.success) {
        throw new Error(studentsResult.error || 'Unable to fetch class students');
      }

      const fetchedStudents: Student[] = Array.isArray(studentsResult.data?.students) ? studentsResult.data.students : [];
      setStudents(fetchedStudents);
      setGradeRecords(
        fetchedStudents.map((student) => ({
          studentId: student.id,
          firstAssessment: 0,
          secondAssessment: 0,
          exam: 0,
        }))
      );

      const subjectQuery = subject.trim() ? `&subject=${encodeURIComponent(subject.trim())}` : '';
      const gradesResponse = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/teacher/grades?classId=${selectedClassId}&term=${term}&year=${year}${subjectQuery}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const gradesResult = await gradesResponse.json();
      if (!gradesResponse.ok || !gradesResult.success) {
        setSavedGrades([]);
        return;
      }

      setSavedGrades(Array.isArray(gradesResult.data) ? gradesResult.data : []);
    } catch (err: any) {
      setError(err.message || 'Unable to fetch class grades');
      setStudents([]);
      setSavedGrades([]);
    }
  };

  const updateGrade = (studentId: string, field: keyof GradeRecord, value: number) => {
    setGradeRecords((prev) =>
      prev.map((record) => (record.studentId === studentId ? { ...record, [field]: value } : record))
    );
  };

  const calculateTotal = (record: GradeRecord) => record.firstAssessment + record.secondAssessment + record.exam;

  const calculateGrade = (total: number) => {
    if (total >= 70) return 'A';
    if (total >= 60) return 'B';
    if (total >= 50) return 'C';
    if (total >= 40) return 'D';
    return 'F';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!subject.trim()) {
      setMessage('Please enter a subject name');
      return;
    }

    setSubmitting(true);
    setMessage('');

    try {
      const token = getTeacherToken();
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/teacher/grades/bulk`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          classId: selectedClassId,
          subject: subject.trim(),
          term,
          year,
          gradeRecords,
        }),
      });
      const result = await response.json();

      if (response.ok && result.success) {
        setMessage('Grades saved successfully!');
        fetchStudentsAndGrades();
      } else {
        setMessage(result.error || 'Failed to save grades');
      }
    } catch {
      setMessage('An error occurred. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <TeacherLayout>
        <div className="text-center py-12 text-gray-500">Loading...</div>
      </TeacherLayout>
    );
  }

  return (
    <TeacherLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Enter Grades</h1>
          <p className="text-gray-600 mt-2">Record assessment marks for students</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        )}

        <div className="bg-white rounded-lg shadow p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Class *</label>
              <select
                value={selectedClassId}
                onChange={(e) => setSelectedClassId(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-purple-500 focus:border-purple-500"
                required
              >
                <option value="">Select a class</option>
                {classes.map((cls) => (
                  <option key={cls.id} value={cls.id}>
                    {cls.name} ({cls.grade}-{cls.section})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Subject *</label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g., Mathematics"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-purple-500 focus:border-purple-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Term *</label>
              <select
                value={term}
                onChange={(e) => setTerm(e.target.value as 'TERM1' | 'TERM2' | 'TERM3')}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-purple-500 focus:border-purple-500"
              >
                <option value="TERM1">Term 1</option>
                <option value="TERM2">Term 2</option>
                <option value="TERM3">Term 3</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Year *</label>
              <select
                value={year}
                onChange={(e) => setYear(parseInt(e.target.value, 10))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-purple-500 focus:border-purple-500"
              >
                {[2024, 2025, 2026].map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {selectedClassId && students.length > 0 ? (
          <form onSubmit={handleSubmit}>
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-xl font-bold text-gray-900">Student Grades</h2>
                <p className="text-sm text-gray-600 mt-1">1st CA (30) + 2nd CA (30) + Exam (40) = Total (100)</p>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">1st CA (30)</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">2nd CA (30)</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Exam (40)</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Grade</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {students.map((student) => {
                      const record = gradeRecords.find((item) => item.studentId === student.id);
                      const current = record || { studentId: student.id, firstAssessment: 0, secondAssessment: 0, exam: 0 };
                      const total = calculateTotal(current);
                      const grade = calculateGrade(total);

                      return (
                        <tr key={student.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div>
                              <div className="text-sm font-medium text-gray-900">{student.firstName} {student.lastName}</div>
                              <div className="text-sm text-gray-500">{student.studentNumber}</div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <input
                              type="number"
                              min="0"
                              max="30"
                              value={current.firstAssessment}
                              onChange={(e) => updateGrade(student.id, 'firstAssessment', parseFloat(e.target.value) || 0)}
                              className="w-20 px-3 py-2 text-sm border border-gray-300 rounded"
                            />
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <input
                              type="number"
                              min="0"
                              max="30"
                              value={current.secondAssessment}
                              onChange={(e) => updateGrade(student.id, 'secondAssessment', parseFloat(e.target.value) || 0)}
                              className="w-20 px-3 py-2 text-sm border border-gray-300 rounded"
                            />
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <input
                              type="number"
                              min="0"
                              max="40"
                              value={current.exam}
                              onChange={(e) => updateGrade(student.id, 'exam', parseFloat(e.target.value) || 0)}
                              className="w-20 px-3 py-2 text-sm border border-gray-300 rounded"
                            />
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">{total}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">{grade}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
                {message && (
                  <p className={`mb-4 text-sm ${message.toLowerCase().includes('success') ? 'text-green-600' : 'text-red-600'}`}>
                    {message}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full md:w-auto px-6 py-3 bg-purple-600 text-white font-medium rounded-lg hover:bg-purple-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                  {submitting ? 'Saving...' : 'Save Grades'}
                </button>
              </div>
            </div>
          </form>
        ) : selectedClassId ? (
          <div className="bg-white rounded-lg shadow p-8 text-center text-gray-500">No students found in this class.</div>
        ) : null}

        {selectedClassId && (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900">Recorded Grades</h2>
            </div>
            {savedGrades.length === 0 ? (
              <div className="p-6 text-sm text-gray-500">No grades recorded for this filter.</div>
            ) : (
              <div className="divide-y divide-gray-100">
                {savedGrades.slice(0, 15).map((grade) => (
                  <div key={grade.id} className="px-6 py-3 flex items-center justify-between text-sm">
                    <span className="text-gray-700">{grade.subject} • {grade.term} {grade.year}</span>
                    <span className="font-semibold text-gray-900">{grade.totalScore}/100 ({grade.grade})</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </TeacherLayout>
  );
}

export default function GradesPage() {
  return (
    <Suspense
      fallback={
        <TeacherLayout>
          <div className="text-center py-12 text-gray-500">Loading grades page...</div>
        </TeacherLayout>
      }
    >
      <GradesPageContent />
    </Suspense>
  );
}
