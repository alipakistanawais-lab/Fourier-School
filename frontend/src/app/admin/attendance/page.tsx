'use client';

import { useEffect, useState } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';

interface AttendanceRecord {
  id: string;
  studentId: string;
  classId: string;
  status: 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED';
  date: string;
  notes?: string;
}

interface ClassData {
  id: string;
  name: string;
  section: string;
  students: string[];
  capacity: number;
}

interface StudentData {
  id: string;
  firstName: string;
  lastName: string;
  studentNumber: string;
}

export default function AttendancePage() {
  const [classes, setClasses] = useState<ClassData[]>([]);
  const [students, setStudents] = useState<StudentData[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [loadingClasses, setLoadingClasses] = useState(false);
  const [savingAttendance, setSavingAttendance] = useState(false);

  // Form for bulk attendance marking
  const [attendanceForm, setAttendanceForm] = useState<Record<string, string>>({});
  const [showHistoryView, setShowHistoryView] = useState(false);
  const [historyMap, setHistoryMap] = useState<Record<string, string>>({});

  useEffect(() => {
    fetchClasses();
    fetchStudents();
  }, []);

  useEffect(() => {
    if (showHistoryView && selectedClass && selectedDate) {
      fetchHistory();
    }
  }, [showHistoryView, selectedClass, selectedDate]);

  const fetchClasses = async () => {
    setLoadingClasses(true);
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/classes`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const result = await response.json();
        setClasses(result.data);
        if (result.data.length > 0) {
          setSelectedClass(result.data[0].id);
        }
      }
    } catch (error) {
      console.error('Error fetching classes:', error);
    } finally {
      setLoadingClasses(false);
    }
  };

  const fetchStudents = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/students`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const result = await response.json();
        setStudents(result.data);
      }
    } catch (error) {
      console.error('Error fetching students:', error);
    }
  };

  const handleAttendanceChange = (studentId: string, status: string) => {
    setAttendanceForm({
      ...attendanceForm,
      [studentId]: status,
    });
  };

  const fetchHistory = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/attendance/class/${selectedClass}/date/${selectedDate}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const result = await response.json();
        const map: Record<string, string> = {};
        (result.data || []).forEach((record: AttendanceRecord) => {
          map[record.studentId] = record.status;
        });
        setHistoryMap(map);
      } else {
        setHistoryMap({});
      }
    } catch (error) {
      console.error('Error fetching attendance history:', error);
      setHistoryMap({});
    }
  };

  const handleSubmitAttendance = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedClass) {
      alert('Please select a class');
      return;
    }

    setSavingAttendance(true);
    try {
      const token = localStorage.getItem('adminToken');

      for (const [studentId, status] of Object.entries(attendanceForm)) {
        if (status) {
          await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/attendance`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              studentId,
              classId: selectedClass,
              status,
              date: selectedDate,
            }),
          });
        }
      }

      alert('Attendance recorded successfully!');
      setAttendanceForm({});
    } catch (error) {
      console.error('Error saving attendance:', error);
      alert('Error saving attendance');
    } finally {
      setSavingAttendance(false);
    }
  };

  const getClassStudents = () => {
    const classData = classes.find(c => c.id === selectedClass);
    if (!classData) return [];
    const classStudentIds = Array.isArray(classData.students)
      ? classData.students.map((student: any) => (typeof student === 'string' ? student : student.id))
      : [];
    return students.filter((student) => classStudentIds.includes(student.id));
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PRESENT':
        return 'bg-green-100 border-green-300';
      case 'ABSENT':
        return 'bg-red-100 border-red-300';
      case 'LATE':
        return 'bg-yellow-100 border-yellow-300';
      case 'EXCUSED':
        return 'bg-blue-100 border-blue-300';
      default:
        return 'bg-gray-100 border-gray-300';
    }
  };

  const getStatusButtonStyle = (studentId: string, status: string) => {
    const isSelected = attendanceForm[studentId] === status;
    switch (status) {
      case 'PRESENT':
        return isSelected
          ? 'bg-green-600 text-white'
          : 'bg-green-100 text-green-700 hover:bg-green-200';
      case 'ABSENT':
        return isSelected
          ? 'bg-red-600 text-white'
          : 'bg-red-100 text-red-700 hover:bg-red-200';
      case 'LATE':
        return isSelected
          ? 'bg-yellow-600 text-white'
          : 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200';
      case 'EXCUSED':
        return isSelected
          ? 'bg-blue-600 text-white'
          : 'bg-blue-100 text-blue-700 hover:bg-blue-200';
      default:
        return 'bg-gray-100 text-gray-700 hover:bg-gray-200';
    }
  };

  const selectedClassData = classes.find(c => c.id === selectedClass);
  const classStudents = getClassStudents();

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Attendance Management</h1>
            <p className="text-gray-600 mt-1">Record and track student attendance</p>
          </div>
          <button
            onClick={() => setShowHistoryView(!showHistoryView)}
            className="bg-purple-800 hover:bg-purple-900 text-white px-6 py-3 rounded-lg font-medium transition"
          >
            {showHistoryView ? '📝 Mark Attendance' : '📊 View History'}
          </button>
        </div>

        {/* Selection Form */}
        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Class *
              </label>
              <select
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600"
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
              >
                <option value="">Choose a class...</option>
                {classes.map((cls) => (
                  <option key={cls.id} value={cls.id}>
                    {cls.name} - Section {cls.section}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date *
              </label>
              <input
                type="date"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Attendance Marking Form */}
        {!showHistoryView && selectedClass && (
          <form onSubmit={handleSubmitAttendance} className="space-y-4">
            <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
                <h2 className="text-xl font-bold text-gray-900">
                  {selectedClassData?.name} - Section {selectedClassData?.section}
                </h2>
                <p className="text-sm text-gray-600 mt-1">
                  {classStudents.length} students
                </p>
              </div>

              {classStudents.length > 0 ? (
                <div className="divide-y divide-gray-200">
                  {classStudents.map((student) => (
                    <div
                      key={student.id}
                      className="px-6 py-4 hover:bg-gray-50 transition flex items-center justify-between"
                    >
                      <div>
                        <p className="font-medium text-gray-900">
                          {student.firstName} {student.lastName}
                        </p>
                        <p className="text-sm text-gray-600">{student.studentNumber}</p>
                      </div>

                      <div className="flex gap-2">
                        {['PRESENT', 'ABSENT', 'LATE', 'EXCUSED'].map((status) => (
                          <button
                            key={status}
                            type="button"
                            onClick={() => handleAttendanceChange(student.id, status)}
                            className={`px-4 py-2 rounded-lg font-medium text-sm transition border ${getStatusButtonStyle(
                              student.id,
                              status
                            )} border-current`}
                          >
                            {status === 'PRESENT'
                              ? '✓'
                              : status === 'ABSENT'
                              ? '✕'
                              : status === 'LATE'
                              ? '⏱'
                              : '⊕'}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-12 text-center text-gray-500">
                  <p className="text-lg">No students in this class</p>
                </div>
              )}

              <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex justify-between">
                <button
                  type="button"
                  onClick={() => setAttendanceForm({})}
                  className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition font-medium"
                >
                  Reset
                </button>
                <button
                  type="submit"
                  disabled={savingAttendance || Object.keys(attendanceForm).length === 0}
                  className="px-6 py-2 bg-purple-800 hover:bg-purple-900 disabled:bg-gray-400 text-white rounded-lg transition font-medium"
                >
                  {savingAttendance ? '⏳ Saving...' : '💾 Submit Attendance'}
                </button>
              </div>
            </div>
          </form>
        )}

        {/* History View */}
        {showHistoryView && (
          <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
              <h2 className="text-xl font-bold text-gray-900">
                Attendance History - {selectedDate}
              </h2>
            </div>

            {classStudents.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Student
                      </th>
                      <th className="px-6 py-4 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {classStudents.map((student) => {
                      const status = historyMap[student.id] || '—';
                      return (
                        <tr key={student.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 text-sm">
                            <p className="font-medium text-gray-900">
                              {student.firstName} {student.lastName}
                            </p>
                            <p className="text-xs text-gray-600">{student.studentNumber}</p>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-bold ${
                                status === 'PRESENT'
                                  ? 'bg-green-100 text-green-800'
                                  : status === 'ABSENT'
                                  ? 'bg-red-100 text-red-800'
                                  : status === 'LATE'
                                  ? 'bg-yellow-100 text-yellow-800'
                                  : status === 'EXCUSED'
                                  ? 'bg-blue-100 text-blue-800'
                                  : 'bg-gray-100 text-gray-800'
                              }`}
                            >
                              {status}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-12 text-center text-gray-500">
                <p className="text-lg">No students in this class</p>
              </div>
            )}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
