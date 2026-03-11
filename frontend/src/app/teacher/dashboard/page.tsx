'use client';

import { useEffect, useState } from 'react';
import TeacherLayout from '@/components/teacher/TeacherLayout';
import Link from 'next/link';
import { getTeacherToken } from '@/lib/teacherSession';

interface DashboardData {
  totalClasses: number;
  totalStudents: number;
  todayAttendance: {
    date: string;
    recordsCount: number;
    presentCount: number;
    attendanceRate: number;
  };
  recentGradeActivity: Array<{
    id: string;
    subject: string;
    totalScore: number;
    grade: string;
    term: string;
    year: number;
    updatedAt: string;
  }>;
}

interface AssignmentSummary {
  id: string;
  submissions?: Array<{
    id: string;
    status?: string | null;
  }>;
}

export default function TeacherDashboard() {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [assignmentStats, setAssignmentStats] = useState({
    assignments: 0,
    submissions: 0,
    pendingReview: 0,
    reviewed: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setError('');
        const token = getTeacherToken();
        if (!token) {
          setError('Teacher session expired. Please login again.');
          return;
        }

        const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/teacher/dashboard`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        const result = await response.json();
        if (!response.ok || !result.success) {
          throw new Error(result.error || 'Unable to load dashboard data');
        }

        setDashboardData(result.data);

        const assignmentsResponse = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/assignments`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const assignmentsResult = await assignmentsResponse.json().catch(() => null);
        if (assignmentsResponse.ok && assignmentsResult?.success && Array.isArray(assignmentsResult.data)) {
          const assignments = assignmentsResult.data as AssignmentSummary[];
          const submissions = assignments.flatMap((item) => Array.isArray(item.submissions) ? item.submissions : []);
          const reviewedCount = submissions.filter((submission) => {
            const status = String(submission.status || '').toUpperCase();
            return status === 'REVIEWED' || status === 'APPROVED' || status === 'REJECTED';
          }).length;

          setAssignmentStats({
            assignments: assignments.length,
            submissions: submissions.length,
            pendingReview: Math.max(submissions.length - reviewedCount, 0),
            reviewed: reviewedCount
          });
        }
      } catch (err: any) {
        setError(err.message || 'Unable to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  return (
    <TeacherLayout>
      <div className="space-y-6">
        <div className="bg-gradient-to-r from-green-600 to-teal-600 rounded-xl p-5 sm:p-8 text-white">
          <h1 className="text-2xl sm:text-3xl font-bold mb-2">Teacher Dashboard</h1>
          <p className="text-sm sm:text-base text-green-100">Manage your classes and students</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 sm:gap-6">
          <div className="bg-white rounded-xl p-4 sm:p-6 shadow-lg">
            <h3 className="text-sm text-gray-600 mb-2">My Classes</h3>
            <p className="text-3xl sm:text-4xl font-bold text-green-600">{loading ? '...' : dashboardData?.totalClasses ?? 0}</p>
          </div>
          <div className="bg-white rounded-xl p-4 sm:p-6 shadow-lg">
            <h3 className="text-sm text-gray-600 mb-2">Total Students</h3>
            <p className="text-3xl sm:text-4xl font-bold text-blue-600">{loading ? '...' : dashboardData?.totalStudents ?? 0}</p>
          </div>
          <div className="bg-white rounded-xl p-4 sm:p-6 shadow-lg">
            <h3 className="text-sm text-gray-600 mb-2">Attendance Today</h3>
            <p className="text-3xl sm:text-4xl font-bold text-purple-600">
              {loading ? '...' : `${dashboardData?.todayAttendance?.attendanceRate ?? 0}%`}
            </p>
          </div>
          <div className="bg-white rounded-xl p-4 sm:p-6 shadow-lg">
            <h3 className="text-sm text-gray-600 mb-2">Recent Grades</h3>
            <p className="text-3xl sm:text-4xl font-bold text-orange-600">
              {loading ? '...' : dashboardData?.recentGradeActivity?.length ?? 0}
            </p>
          </div>
          <div className="bg-white rounded-xl p-4 sm:p-6 shadow-lg">
            <h3 className="text-sm text-gray-600 mb-2">Submissions Pending</h3>
            <p className="text-3xl sm:text-4xl font-bold text-rose-600">{loading ? '...' : assignmentStats.pendingReview}</p>
            {!loading && (
              <p className="text-xs text-gray-500 mt-2">
                {assignmentStats.submissions} total • {assignmentStats.reviewed} reviewed
              </p>
            )}
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        )}

        {!loading && !error && (
          <div className="bg-white rounded-xl p-6 shadow-lg">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Grade Activity</h3>
            {dashboardData?.recentGradeActivity?.length ? (
              <div className="space-y-3">
                {dashboardData.recentGradeActivity.map((item) => (
                  <div key={item.id} className="flex items-center justify-between border-b border-gray-100 pb-2 last:border-b-0">
                    <div>
                      <p className="font-medium text-gray-800">{item.subject}</p>
                      <p className="text-xs text-gray-500">{item.term} {item.year}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">{item.totalScore}/100</p>
                      <p className="text-xs text-gray-500">Grade {item.grade}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500">No grade activity yet.</p>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3 sm:gap-4">
          <Link href="/teacher/classes" className="bg-white rounded-xl p-4 sm:p-6 shadow hover:shadow-lg transition text-center">
            <span className="text-3xl sm:text-4xl mb-2 block">📚</span>
            <p className="font-medium text-gray-800">My Classes</p>
          </Link>
          <Link href="/teacher/students" className="bg-white rounded-xl p-4 sm:p-6 shadow hover:shadow-lg transition text-center">
            <span className="text-3xl sm:text-4xl mb-2 block">👥</span>
            <p className="font-medium text-gray-800">Students</p>
          </Link>
          <Link href="/teacher/attendance" className="bg-white rounded-xl p-4 sm:p-6 shadow hover:shadow-lg transition text-center">
            <span className="text-3xl sm:text-4xl mb-2 block">📅</span>
            <p className="font-medium text-gray-800">Attendance</p>
          </Link>
          <Link href="/teacher/grades" className="bg-white rounded-xl p-4 sm:p-6 shadow hover:shadow-lg transition text-center">
            <span className="text-3xl sm:text-4xl mb-2 block">📝</span>
            <p className="font-medium text-gray-800">Enter Grades</p>
          </Link>
          <Link href="/teacher/assignments" className="bg-white rounded-xl p-4 sm:p-6 shadow hover:shadow-lg transition text-center">
            <span className="text-3xl sm:text-4xl mb-2 block">📤</span>
            <p className="font-medium text-gray-800">Assignments ({loading ? '...' : assignmentStats.assignments})</p>
          </Link>
        </div>
      </div>
    </TeacherLayout>
  );
}
