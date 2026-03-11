'use client';

import { useEffect, useMemo, useState } from 'react';
import AdminLayout from '../../../components/admin/AdminLayout';

interface ParentStudentLinkRequest {
  id: string;
  parentName: string;
  parentEmail: string;
  studentName: string;
  studentNumber: string;
  studentClass: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdAt: string;
  approvedAt?: string | null;
}

export default function AdminParentLinksPage() {
  const [requests, setRequests] = useState<ParentStudentLinkRequest[]>([]);
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED'>('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchRequests = async () => {
    try {
      setError('');
      const token = localStorage.getItem('adminToken');
      const query = statusFilter === 'ALL' ? '' : `?status=${statusFilter}`;
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/admin/parent-student-link-requests${query}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const result = await response.json().catch(() => null);
      if (!response.ok || !result?.success) {
        throw new Error(result?.error || 'Failed to fetch parent-student link requests');
      }

      setRequests(Array.isArray(result.data) ? result.data : []);
    } catch (fetchError: any) {
      setError(fetchError?.message || 'Failed to fetch parent-student link requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [statusFilter]);

  const stats = useMemo(() => ({
    all: requests.length,
    pending: requests.filter((item) => item.status === 'PENDING').length,
    approved: requests.filter((item) => item.status === 'APPROVED').length,
    rejected: requests.filter((item) => item.status === 'REJECTED').length
  }), [requests]);

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Parent–Student Link Requests</h1>
            <p className="text-gray-600 mt-1">Visibility into all parent linking activity and student decisions.</p>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 mr-2">Status:</label>
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value as 'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED')}
              className="px-3 py-2 border border-gray-300 rounded-lg"
            >
              <option value="ALL">All</option>
              <option value="PENDING">Pending</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg shadow p-4"><p className="text-sm text-gray-500">All</p><p className="text-2xl font-bold">{stats.all}</p></div>
          <div className="bg-white rounded-lg shadow p-4"><p className="text-sm text-gray-500">Pending</p><p className="text-2xl font-bold text-amber-600">{stats.pending}</p></div>
          <div className="bg-white rounded-lg shadow p-4"><p className="text-sm text-gray-500">Approved</p><p className="text-2xl font-bold text-green-600">{stats.approved}</p></div>
          <div className="bg-white rounded-lg shadow p-4"><p className="text-sm text-gray-500">Rejected</p><p className="text-2xl font-bold text-red-600">{stats.rejected}</p></div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="bg-white rounded-lg shadow overflow-x-auto">
          {loading ? (
            <div className="p-8 text-center text-gray-500">Loading link requests...</div>
          ) : requests.length === 0 ? (
            <div className="p-8 text-center text-gray-500">No link requests found.</div>
          ) : (
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Parent</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Student</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Class</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Requested</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {requests.map((request) => (
                  <tr key={request.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm text-gray-700">
                      <p className="font-medium text-gray-900">{request.parentName}</p>
                      <p className="text-xs text-gray-500">{request.parentEmail}</p>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700">
                      <p className="font-medium text-gray-900">{request.studentName}</p>
                      <p className="text-xs text-gray-500">{request.studentNumber}</p>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700">{request.studentClass || '-'}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{new Date(request.createdAt).toLocaleString()}</td>
                    <td className="px-6 py-4 text-sm">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        request.status === 'APPROVED'
                          ? 'bg-green-100 text-green-700'
                          : request.status === 'REJECTED'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-amber-100 text-amber-700'
                      }`}>
                        {request.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
