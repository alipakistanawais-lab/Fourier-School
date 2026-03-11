'use client';

import { useEffect, useState } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';

interface DashboardStats {
  totalApplications: number;
  pendingApplications: number;
  approvedApplications: number;
  rejectedApplications: number;
  totalStudents: number;
  totalTeachers: number;
  pendingTeacherRequests: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalApplications: 0,
    pendingApplications: 0,
    approvedApplications: 0,
    rejectedApplications: 0,
    totalStudents: 0,
    totalTeachers: 0,
    pendingTeacherRequests: 0,
  });
  const [recentApplications, setRecentApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
    const intervalId = window.setInterval(fetchDashboardData, 30000);
    return () => window.clearInterval(intervalId);
  }, []);

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      console.log('Dashboard: Fetching data with token:', token ? 'Token exists' : 'No token');
      
      if (!token) {
        console.error('Dashboard: No admin token found');
        setLoading(false);
        return;
      }

      const [applicationsResponse, teacherRequestsResponse] = await Promise.all([
        fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/applications`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/account-requests`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      console.log('Dashboard: Response status:', applicationsResponse.status);

      if (applicationsResponse.ok) {
        const result = await applicationsResponse.json();
        const applications = Array.isArray(result.data) ? result.data : [];
        console.log('Dashboard: Applications loaded:', applications.length);

        let pendingTeacherRequests = 0;
        if (teacherRequestsResponse.ok) {
          const teacherRequestsResult = await teacherRequestsResponse.json();
          const teacherRequests = Array.isArray(teacherRequestsResult.data) ? teacherRequestsResult.data : [];
          pendingTeacherRequests = teacherRequests.filter((request: any) => request.status === 'PENDING').length;
        }

        // Calculate stats
        setStats({
          totalApplications: applications.length,
          pendingApplications: applications.filter((app: any) => app.status === 'PENDING').length,
          approvedApplications: applications.filter((app: any) => app.status === 'APPROVED').length,
          rejectedApplications: applications.filter((app: any) => app.status === 'REJECTED').length,
          totalStudents: 0, // Will be implemented in Student Management
          totalTeachers: 0, // Will be implemented in Teacher Management
          pendingTeacherRequests,
        });

        // Get 5 most recent applications
        setRecentApplications(applications.slice(0, 5));
      } else {
        console.error('Dashboard: Failed to fetch:', applicationsResponse.status, applicationsResponse.statusText);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    { label: 'Total Applications', value: stats.totalApplications, icon: '📝', color: 'bg-blue-500' },
    { label: 'Pending Review', value: stats.pendingApplications, icon: '⏳', color: 'bg-yellow-500' },
    { label: 'Approved', value: stats.approvedApplications, icon: '✅', color: 'bg-green-500' },
    { label: 'Rejected', value: stats.rejectedApplications, icon: '❌', color: 'bg-red-500' },
    { label: 'Account Requests', value: stats.pendingTeacherRequests, icon: '📥', color: 'bg-purple-500' },
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm sm:text-base text-gray-600 mt-1">Welcome back! Here's what's happening today.</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-6">
          {statCards.map((stat) => (
            <div key={stat.label} className="bg-white rounded-xl shadow-md p-4 sm:p-6 border border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-medium">{stat.label}</p>
                  <p className="text-2xl sm:text-3xl font-bold text-gray-900 mt-2">
                    {loading ? '...' : stat.value}
                  </p>
                </div>
                <div className={`${stat.color} w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center text-xl sm:text-2xl`}>
                  {stat.icon}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Recent Applications */}
        <div className="bg-white rounded-xl shadow-md border border-gray-100">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900">Recent Applications</h2>
          </div>
          <div className="overflow-x-auto">
            {loading ? (
              <div className="p-8 text-center text-gray-500">Loading...</div>
            ) : recentApplications.length === 0 ? (
              <div className="p-8 text-center text-gray-500">No applications yet</div>
            ) : (
              <table className="w-full min-w-[640px]">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Application #
                    </th>
                    <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Student Name
                    </th>
                    <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Grade
                    </th>
                    <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {recentApplications.map((app) => (
                    <tr key={app.id} className="hover:bg-gray-50">
                      <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm font-medium text-purple-800">
                        {app.applicationNumber}
                      </td>
                      <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {app.firstName} {app.lastName}
                      </td>
                      <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {app.grade}
                      </td>
                      <td className="px-3 sm:px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            app.status === 'PENDING'
                              ? 'bg-yellow-100 text-yellow-800'
                              : app.status === 'APPROVED'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {app.status}
                        </span>
                      </td>
                      <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {new Date(app.submittedAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
          <div className="px-6 py-4 border-t border-gray-200">
            <a
              href="/admin/applications"
              className="text-purple-800 hover:text-purple-900 font-medium text-sm"
            >
              View all applications →
            </a>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-6">
          <a
            href="/admin/applications"
            className="bg-purple-800 hover:bg-purple-900 text-white rounded-xl p-4 sm:p-6 transition group"
          >
            <div className="text-2xl sm:text-3xl mb-2 sm:mb-3">📝</div>
            <h3 className="text-base sm:text-lg font-bold mb-1">Review Applications</h3>
            <p className="text-purple-200 text-sm">Process pending admission requests</p>
          </a>

          <a
            href="/admin/students"
            className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl p-4 sm:p-6 transition group"
          >
            <div className="text-2xl sm:text-3xl mb-2 sm:mb-3">👥</div>
            <h3 className="text-base sm:text-lg font-bold mb-1">Manage Students</h3>
            <p className="text-blue-200 text-sm">View and update student records</p>
          </a>

          <a
            href="/admin/fees"
            className="bg-green-600 hover:bg-green-700 text-white rounded-xl p-4 sm:p-6 transition group"
          >
            <div className="text-2xl sm:text-3xl mb-2 sm:mb-3">💰</div>
            <h3 className="text-base sm:text-lg font-bold mb-1">Fee Management</h3>
            <p className="text-green-200 text-sm">Track payments and invoices</p>
          </a>

          <a
            href="/admin/account-requests"
            className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl p-4 sm:p-6 transition group"
          >
            <div className="flex items-start justify-between">
              <div className="text-2xl sm:text-3xl mb-2 sm:mb-3">📥</div>
              {stats.pendingTeacherRequests > 0 && (
                <span className="bg-red-500 text-white text-xs font-semibold px-2 py-1 rounded-full">
                  {stats.pendingTeacherRequests}
                </span>
              )}
            </div>
            <h3 className="text-base sm:text-lg font-bold mb-1">Account Requests</h3>
            <p className="text-indigo-200 text-sm">Review pending teacher, parent, and student account requests</p>
          </a>

          <a
            href="/admin/settings#invite-admin"
            className="bg-slate-700 hover:bg-slate-800 text-white rounded-xl p-4 sm:p-6 transition group"
          >
            <div className="text-2xl sm:text-3xl mb-2 sm:mb-3">🔐</div>
            <h3 className="text-base sm:text-lg font-bold mb-1">Invite Admin</h3>
            <p className="text-slate-200 text-sm">Send secure admin invitation link</p>
          </a>
        </div>
      </div>
    </AdminLayout>
  );
}
