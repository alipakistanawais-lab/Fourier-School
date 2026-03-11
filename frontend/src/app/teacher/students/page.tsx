'use client';

import { useEffect, useState } from 'react';
import TeacherLayout from '@/components/teacher/TeacherLayout';
import { getTeacherToken } from '@/lib/teacherSession';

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
  guardianEmail?: string;
  currentGrade?: string;
  section?: string;
  classes?: Array<{
    id: string;
    name: string;
    grade: string;
    section: string;
  }>;
}

export default function TeacherStudentsPage() {
  const [classes, setClasses] = useState<Class[]>([]);
  const [selectedClassId, setSelectedClassId] = useState('');
  const [allStudents, setAllStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);

  useEffect(() => {
    fetchClasses();
  }, []);

  useEffect(() => {
    if (!selectedClassId && classes.length > 0) {
      setSelectedClassId(classes[0].id);
    }
  }, [classes, selectedClassId]);

  const students = selectedClassId
    ? allStudents.filter((student) => (student.classes || []).some((cls) => cls.id === selectedClassId))
    : allStudents;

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

      setClasses(Array.isArray(result.data) ? result.data : []);
      await fetchStudents(token);
    } catch (error: any) {
      console.error('Error fetching classes:', error);
      setError(error.message || 'Unable to fetch classes and students');
    } finally {
      setLoading(false);
    }
  };

  const fetchStudents = async (token: string) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/teacher/students`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Unable to fetch students');
      }

      setAllStudents(Array.isArray(result.data) ? result.data : []);
    } catch (error: any) {
      console.error('Error fetching students:', error);
      setError(error.message || 'Unable to fetch students');
    }
  };

  if (loading) {
    return (
      <TeacherLayout>
        <div className="text-center py-12">
          <p className="text-gray-500">Loading...</p>
        </div>
      </TeacherLayout>
    );
  }

  return (
    <TeacherLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Students</h1>
          <p className="text-gray-600 mt-2">View students in your classes</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        )}

        <div className="bg-white rounded-lg shadow p-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Class
          </label>
          <select
            value={selectedClassId}
            onChange={(e) => setSelectedClassId(e.target.value)}
            className="w-full md:w-96 px-4 py-2 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
          >
            <option value="">All my classes</option>
            {classes.map((cls) => (
              <option key={cls.id} value={cls.id}>
                {cls.name} ({cls.grade}-{cls.section})
              </option>
            ))}
          </select>
        </div>

        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900">Student List</h2>
          </div>

          {students.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-gray-500">No students found for this class.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Student Number
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Grade
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {students.map((student) => (
                    <tr key={student.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {student.studentNumber}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {student.firstName} {student.lastName}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {student.currentGrade || 'N/A'} {student.section ? `- ${student.section}` : ''}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <button
                          onClick={() => setSelectedStudent(student)}
                          className="text-green-700 hover:text-green-900 font-medium"
                        >
                          View Student
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {selectedStudent && (
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-bold text-gray-900">Student Details</h3>
              <button className="text-gray-500 hover:text-gray-700" onClick={() => setSelectedStudent(null)}>
                Close
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
              <p><span className="font-semibold">Name:</span> {selectedStudent.firstName} {selectedStudent.lastName}</p>
              <p><span className="font-semibold">Student Number:</span> {selectedStudent.studentNumber}</p>
              <p><span className="font-semibold">Guardian Email:</span> {selectedStudent.guardianEmail || 'N/A'}</p>
              <p><span className="font-semibold">Class:</span> {selectedStudent.currentGrade || 'N/A'} {selectedStudent.section ? `- ${selectedStudent.section}` : ''}</p>
            </div>
          </div>
        )}
      </div>
    </TeacherLayout>
  );
}
