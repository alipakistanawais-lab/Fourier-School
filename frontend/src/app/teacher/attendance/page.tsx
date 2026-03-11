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

interface AttendanceRecord {
  studentId: string;
  status: 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED';
  remarks: string;
}

interface AttendanceHistoryItem {
  id: string;
  date: string;
  status: string;
  studentId: string;
  student?: {
    firstName: string;
    lastName: string;
    studentNumber: string;
  } | null;
}

function AttendancePageContent() {
  const searchParams = useSearchParams();
  const presetClassId = searchParams.get('classId');

  const [classes, setClasses] = useState<Class[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedClassId, setSelectedClassId] = useState(presetClassId || '');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [attendanceHistory, setAttendanceHistory] = useState<AttendanceHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchClasses();
  }, []);

  useEffect(() => {
    if (selectedClassId) {
      fetchStudents();
      fetchAttendanceHistory(selectedClassId, selectedDate);
    }
  }, [selectedClassId, selectedDate]);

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

  const fetchStudents = async () => {
    try {
      setLoadingStudents(true);
      setError('');
      const token = getTeacherToken();
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/teacher/classes/${selectedClassId}/students`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Unable to fetch class students');
      }

      const studentList: Student[] = Array.isArray(result.data?.students) ? result.data.students : [];
      setStudents(studentList);
      setAttendanceRecords(
        studentList.map((student) => ({
          studentId: student.id,
          status: 'PRESENT',
          remarks: '',
        }))
      );
    } catch (err: any) {
      setError(err.message || 'Unable to fetch class students');
      setStudents([]);
      setAttendanceRecords([]);
    } finally {
      setLoadingStudents(false);
    }
  };

  const fetchAttendanceHistory = async (classId: string, date: string) => {
    try {
      setLoadingHistory(true);
      const token = getTeacherToken();
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/teacher/attendance/history?classId=${classId}&date=${date}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const result = await response.json();

      if (!response.ok || !result.success) {
        setAttendanceHistory([]);
        return;
      }

      setAttendanceHistory(Array.isArray(result.data) ? result.data : []);
    } catch {
      setAttendanceHistory([]);
    } finally {
      setLoadingHistory(false);
    }
  };

  const updateAttendanceStatus = (studentId: string, status: AttendanceRecord['status']) => {
    setAttendanceRecords((prev) =>
      prev.map((record) => (record.studentId === studentId ? { ...record, status } : record))
    );
  };

  const updateRemarks = (studentId: string, remarks: string) => {
    setAttendanceRecords((prev) =>
      prev.map((record) => (record.studentId === studentId ? { ...record, remarks } : record))
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage('');

    try {
      const token = getTeacherToken();
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/teacher/attendance/bulk`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          classId: selectedClassId,
          date: selectedDate,
          attendanceRecords,
        }),
      });
      const result = await response.json();

      if (response.ok && result.success) {
        setMessage('Attendance saved successfully!');
        fetchAttendanceHistory(selectedClassId, selectedDate);
      } else {
        setMessage(result.error || 'Failed to save attendance');
      }
    } catch {
      setMessage('An error occurred. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PRESENT':
        return 'bg-green-100 text-green-800 border-green-300';
      case 'ABSENT':
        return 'bg-red-100 text-red-800 border-red-300';
      case 'LATE':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'EXCUSED':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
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
          <h1 className="text-3xl font-bold text-gray-900">Take Attendance</h1>
          <p className="text-gray-600 mt-2">Mark student attendance for the selected class</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        )}

        <div className="bg-white rounded-lg shadow p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Class *</label>
              <select
                value={selectedClassId}
                onChange={(e) => setSelectedClassId(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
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
              <label className="block text-sm font-medium text-gray-700 mb-2">Date *</label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                max={new Date().toISOString().split('T')[0]}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>
          </div>
        </div>

        {selectedClassId && loadingStudents ? (
          <div className="bg-white rounded-lg shadow p-8 text-center text-gray-500">Loading students...</div>
        ) : selectedClassId && students.length > 0 ? (
          <form onSubmit={handleSubmit}>
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-xl font-bold text-gray-900">Students</h2>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Remarks</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {students.map((student) => {
                      const record = attendanceRecords.find((item) => item.studentId === student.id);
                      return (
                        <tr key={student.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div>
                              <div className="text-sm font-medium text-gray-900">{student.firstName} {student.lastName}</div>
                              <div className="text-sm text-gray-500">{student.studentNumber}</div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex gap-2 flex-wrap">
                              {(['PRESENT', 'ABSENT', 'LATE', 'EXCUSED'] as const).map((status) => (
                                <button
                                  key={status}
                                  type="button"
                                  onClick={() => updateAttendanceStatus(student.id, status)}
                                  className={`px-3 py-1 text-xs font-medium rounded-full border-2 transition-colors ${
                                    record?.status === status
                                      ? getStatusColor(status)
                                      : 'bg-white text-gray-600 border-gray-300 hover:border-gray-400'
                                  }`}
                                >
                                  {status}
                                </button>
                              ))}
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <input
                              type="text"
                              value={record?.remarks || ''}
                              onChange={(e) => updateRemarks(student.id, e.target.value)}
                              placeholder="Optional remarks..."
                              className="w-full px-3 py-1 text-sm border border-gray-300 rounded focus:ring-blue-500 focus:border-blue-500"
                            />
                          </td>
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
                  className="w-full md:w-auto px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                >
                  {submitting ? 'Saving...' : 'Save Attendance'}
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
              <h2 className="text-xl font-bold text-gray-900">Attendance History ({selectedDate})</h2>
            </div>
            {loadingHistory ? (
              <div className="p-6 text-center text-gray-500">Loading attendance history...</div>
            ) : attendanceHistory.length === 0 ? (
              <div className="p-6 text-center text-gray-500">No attendance history found for this date.</div>
            ) : (
              <div className="divide-y divide-gray-100">
                {attendanceHistory.map((record) => (
                  <div key={record.id} className="px-6 py-3 flex items-center justify-between text-sm">
                    <div>
                      <p className="font-medium text-gray-800">{record.student ? `${record.student.firstName} ${record.student.lastName}` : record.studentId}</p>
                      <p className="text-xs text-gray-500">{record.student?.studentNumber || ''}</p>
                    </div>
                    <span className="font-semibold text-gray-700">{record.status}</span>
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

export default function AttendancePage() {
  return (
    <Suspense
      fallback={
        <TeacherLayout>
          <div className="text-center py-12 text-gray-500">Loading attendance page...</div>
        </TeacherLayout>
      }
    >
      <AttendancePageContent />
    </Suspense>
  );
}
