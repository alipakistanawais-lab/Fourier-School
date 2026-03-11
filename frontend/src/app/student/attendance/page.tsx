'use client';

import { useEffect, useState } from 'react';
import StudentLayout from '@/components/student/StudentLayout';
import { fetchJson, fetchStudentRecord, getStoredStudentRecord } from '@/lib/studentPortal';

interface AttendanceRecord {
  id: string;
  date: string;
  status: string;
  remarks?: string;
}

export default function StudentAttendance() {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [stats, setStats] = useState({ present: 0, absent: 0, late: 0, excused: 0, rate: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAttendance();
  }, []);

  const fetchAttendance = async () => {
    try {
      setError('');
      setLoading(true);
      const studentRecord = (await fetchStudentRecord()) || getStoredStudentRecord();
      
      if (!studentRecord?.id) {
        console.error('No student record found');
        setError('Unable to load your student profile. Please sign in again.');
        setLoading(false);
        return;
      }
      
      const classId = studentRecord.classes?.[0]?.id;
      const url = classId
        ? `${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/attendance/student/${studentRecord.id}/${classId}`
        : `${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/attendance/student/${studentRecord.id}`;

      const { response, result } = await fetchJson(url);

      if (response.ok) {
        setRecords(result?.data?.records || []);
        setStats(result?.data?.stats || { present: 0, absent: 0, late: 0, excused: 0, rate: 0 });
      } else {
        setError(result?.error || 'Failed to load attendance records.');
      }
    } catch (error) {
      console.error('Error fetching attendance:', error);
      setError('Unable to load attendance right now. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PRESENT': return 'bg-green-100 text-green-800';
      case 'ABSENT': return 'bg-red-100 text-red-800';
      case 'LATE': return 'bg-yellow-100 text-yellow-800';
      case 'EXCUSED': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <StudentLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Attendance</h1>
          <p className="text-gray-600 mt-1">View your attendance records</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4">
            {error}
          </div>
        )}

        {loading && (
          <div className="bg-white rounded-xl p-4 text-gray-600 shadow">Loading attendance...</div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="bg-green-50 rounded-xl p-6 border-2 border-green-200">
            <p className="text-sm text-green-700 font-medium">Present</p>
            <p className="text-3xl font-bold text-green-600">{stats.present}</p>
          </div>
          <div className="bg-red-50 rounded-xl p-6 border-2 border-red-200">
            <p className="text-sm text-red-700 font-medium">Absent</p>
            <p className="text-3xl font-bold text-red-600">{stats.absent}</p>
          </div>
          <div className="bg-yellow-50 rounded-xl p-6 border-2 border-yellow-200">
            <p className="text-sm text-yellow-700 font-medium">Late</p>
            <p className="text-3xl font-bold text-yellow-600">{stats.late}</p>
          </div>
          <div className="bg-blue-50 rounded-xl p-6 border-2 border-blue-200">
            <p className="text-sm text-blue-700 font-medium">Excused</p>
            <p className="text-3xl font-bold text-blue-600">{stats.excused}</p>
          </div>
          <div className="bg-purple-50 rounded-xl p-6 border-2 border-purple-200">
            <p className="text-sm text-purple-700 font-medium">Attendance Rate</p>
            <p className="text-3xl font-bold text-purple-600">{stats.rate}%</p>
          </div>
        </div>

        {/* Records Table */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-800">Attendance Records</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Date</th>
                  <th className="px-6 py-3 text-center text-sm font-medium text-gray-700">Status</th>
                  <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {records.map((record) => (
                  <tr key={record.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-gray-900">{new Date(record.date).toLocaleDateString()}</td>
                    <td className="px-6 py-4 text-center">
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(record.status)}`}>
                        {record.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-600">{record.remarks || '-'}</td>
                  </tr>
                ))}
                {!loading && records.length === 0 && (
                  <tr>
                    <td className="px-6 py-6 text-center text-gray-500" colSpan={3}>
                      No attendance records available yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </StudentLayout>
  );
}
