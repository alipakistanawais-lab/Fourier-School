'use client';

import { useEffect, useState } from 'react';
import ParentLayout from '@/components/parent/ParentLayout';

interface Child {
  id: string;
  firstName: string;
  lastName: string;
  studentNumber: string;
  currentGrade: string;
  section: string;
}

interface AttendanceRecord {
  id: string;
  date: string;
  status: string;
  remarks?: string;
}

export default function ParentAttendancePage() {
  const [children, setChildren] = useState<Child[]>([]);
  const [selectedChildId, setSelectedChildId] = useState('');
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [stats, setStats] = useState({ present: 0, absent: 0, late: 0, excused: 0, rate: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchChildren();
  }, []);

  useEffect(() => {
    if (selectedChildId) {
      fetchAttendance(selectedChildId);
    } else {
      setRecords([]);
      setStats({ present: 0, absent: 0, late: 0, excused: 0, rate: 0 });
    }
  }, [selectedChildId]);

  const fetchChildren = async () => {
    try {
      const token = localStorage.getItem('parentToken');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/parent/children`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const result = await response.json();
        setChildren(result.data || []);
        if (result.data && result.data.length > 0) {
          setSelectedChildId(result.data[0].id);
        }
      }
    } catch (error) {
      console.error('Error fetching children:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAttendance = async (childId: string) => {
    try {
      const token = localStorage.getItem('parentToken');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/parent/children/${childId}/attendance`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        const result = await response.json();
        const attendance = result.data || [];
        setRecords(attendance);
        setStats(calculateStats(attendance));
      }
    } catch (error) {
      console.error('Error fetching attendance:', error);
    }
  };

  const calculateStats = (attendance: AttendanceRecord[]) => {
    const present = attendance.filter((r) => r.status === 'PRESENT').length;
    const absent = attendance.filter((r) => r.status === 'ABSENT').length;
    const late = attendance.filter((r) => r.status === 'LATE').length;
    const excused = attendance.filter((r) => r.status === 'EXCUSED').length;
    const total = attendance.length;
    const rate = total > 0 ? Math.round((present / total) * 100) : 0;

    return { present, absent, late, excused, rate };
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

  if (loading) {
    return (
      <ParentLayout>
        <div className="text-center py-12">
          <p className="text-gray-500">Loading...</p>
        </div>
      </ParentLayout>
    );
  }

  return (
    <ParentLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Attendance</h1>
          <p className="text-gray-600 mt-1">Track your child's attendance records</p>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Child
          </label>
          <select
            value={selectedChildId}
            onChange={(e) => setSelectedChildId(e.target.value)}
            className="w-full md:w-96 px-4 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
          >
            {children.map((child) => (
              <option key={child.id} value={child.id}>
                {child.firstName} {child.lastName} ({child.currentGrade}-{child.section})
              </option>
            ))}
          </select>
        </div>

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
                {records.length === 0 && (
                  <tr>
                    <td colSpan={3} className="px-6 py-8 text-center text-gray-500">
                      No attendance records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </ParentLayout>
  );
}
