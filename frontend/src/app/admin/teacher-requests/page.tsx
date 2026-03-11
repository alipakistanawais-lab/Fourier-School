'use client';

import { useEffect, useMemo, useState } from 'react';
import AdminLayout from '../../../components/admin/AdminLayout';

interface TeacherAccountRequest {
  id: string;
  role: 'TEACHER' | 'PARENT' | 'STUDENT';
  firstName: string;
  lastName: string;
  email: string;
  phone?: string | null;
  message?: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  submittedAt: string;
  reviewedAt?: string | null;
  reviewedBy?: string | null;
  reviewNote?: string;
  provisionedTeacherId?: string | null;
  provisionedAt?: string | null;
  credentialDeliveryStatus?: 'SENT' | 'SIMULATED' | 'FAILED' | 'NOT_REQUIRED' | null;
  credentialDeliveryAt?: string | null;
  credentialDeliveryMessage?: string;
}

const SIMULATED_BANNER_DISMISS_KEY = 'adminTeacherRequestSimulatedDeliveryDismissed';

export default function TeacherRequestsPage() {
  const [requests, setRequests] = useState<TeacherAccountRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState('');
  const [roleFilter, setRoleFilter] = useState<'ALL' | 'TEACHER' | 'PARENT' | 'STUDENT'>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED'>('ALL');
  const [deliveryFilter, setDeliveryFilter] = useState<'ALL' | 'SENT' | 'SIMULATED' | 'FAILED'>('ALL');
  const [error, setError] = useState('');
  const [dismissedSimulatedIds, setDismissedSimulatedIds] = useState<string[]>([]);

  const fetchRequests = async () => {
    try {
      setError('');
      const token = localStorage.getItem('adminToken');
      const roleQuery = roleFilter === 'ALL' ? '' : `?role=${roleFilter}`;
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/account-requests${roleQuery}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Failed to fetch account requests');
      }

      setRequests(Array.isArray(result.data) ? result.data : []);
    } catch (err: any) {
      setError(err?.message || 'Failed to fetch account requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const raw = localStorage.getItem(SIMULATED_BANNER_DISMISS_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setDismissedSimulatedIds(parsed.filter((item) => typeof item === 'string'));
        }
      } catch {
      }
    }

    fetchRequests();

    const intervalId = window.setInterval(() => {
      fetchRequests();
    }, 30000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [roleFilter]);

  const updateRequestStatus = async (requestId: string, status: 'APPROVED' | 'REJECTED') => {
    try {
      setUpdatingId(requestId);
      const token = localStorage.getItem('adminToken');
      const note = window.prompt(`Optional review note for ${status.toLowerCase()}:`, '') || '';

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/account-requests/${requestId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status, reviewNote: note }),
      });

      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Failed to update request status');
      }

      setRequests((prev) => prev.map((request) => (
        request.id === requestId ? result.data : request
      )));
    } catch (err: any) {
      alert(err?.message || 'Failed to update request status');
    } finally {
      setUpdatingId('');
    }
  };

  const filteredRequests = useMemo(() => {
    return requests.filter((request) => {
      const roleMatches = roleFilter === 'ALL' || request.role === roleFilter;
      const statusMatches = statusFilter === 'ALL' || request.status === statusFilter;
      const deliveryMatches = deliveryFilter === 'ALL' || request.credentialDeliveryStatus === deliveryFilter;
      return roleMatches && statusMatches && deliveryMatches;
    });
  }, [requests, roleFilter, statusFilter, deliveryFilter]);

  const counts = useMemo(() => ({
    all: requests.length,
    pending: requests.filter((request) => request.status === 'PENDING').length,
    approved: requests.filter((request) => request.status === 'APPROVED').length,
    rejected: requests.filter((request) => request.status === 'REJECTED').length,
  }), [requests]);

  const simulatedDeliveryRequests = useMemo(() => (
    requests.filter((request) => (
      request.status === 'APPROVED' &&
      request.credentialDeliveryStatus === 'SIMULATED' &&
      !dismissedSimulatedIds.includes(request.id)
    ))
  ), [requests, dismissedSimulatedIds]);

  const dismissSimulatedBanner = () => {
    const ids = simulatedDeliveryRequests.map((request) => request.id);
    if (ids.length === 0) return;

    const next = Array.from(new Set([...dismissedSimulatedIds, ...ids]));
    setDismissedSimulatedIds(next);
    localStorage.setItem(SIMULATED_BANNER_DISMISS_KEY, JSON.stringify(next));
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Account Requests</h1>
            <p className="text-gray-600 mt-2">Review and approve teacher, parent, and student access requests</p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
            <div>
              <label className="text-sm font-medium text-gray-700 mr-2">Role:</label>
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value as 'ALL' | 'TEACHER' | 'PARENT' | 'STUDENT')}
                className="px-3 py-2 border border-gray-300 rounded-lg"
              >
                <option value="ALL">All</option>
                <option value="TEACHER">Teacher</option>
                <option value="PARENT">Parent</option>
                <option value="STUDENT">Student</option>
              </select>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 mr-2">Status:</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED')}
                className="px-3 py-2 border border-gray-300 rounded-lg"
              >
                <option value="ALL">All</option>
                <option value="PENDING">Pending</option>
                <option value="APPROVED">Approved</option>
                <option value="REJECTED">Rejected</option>
              </select>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 mr-2">Delivery:</label>
              <select
                value={deliveryFilter}
                onChange={(e) => setDeliveryFilter(e.target.value as 'ALL' | 'SENT' | 'SIMULATED' | 'FAILED')}
                className="px-3 py-2 border border-gray-300 rounded-lg"
              >
                <option value="ALL">All</option>
                <option value="SENT">Sent</option>
                <option value="SIMULATED">Simulated</option>
                <option value="FAILED">Failed</option>
              </select>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-lg shadow"><p className="text-sm text-gray-600">All</p><p className="text-2xl font-bold">{counts.all}</p></div>
          <div className="bg-white p-4 rounded-lg shadow"><p className="text-sm text-gray-600">Pending</p><p className="text-2xl font-bold text-amber-600">{counts.pending}</p></div>
          <div className="bg-white p-4 rounded-lg shadow"><p className="text-sm text-gray-600">Approved</p><p className="text-2xl font-bold text-green-600">{counts.approved}</p></div>
          <div className="bg-white p-4 rounded-lg shadow"><p className="text-sm text-gray-600">Rejected</p><p className="text-2xl font-bold text-red-600">{counts.rejected}</p></div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        )}

        {simulatedDeliveryRequests.length > 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <p className="text-amber-800 text-sm">
              Credential emails for {simulatedDeliveryRequests.length} approved request(s) were simulated because SMTP is not configured.
            </p>
            <button
              onClick={dismissSimulatedBanner}
              className="px-3 py-1.5 bg-amber-600 text-white rounded hover:bg-amber-700 text-sm"
            >
              Dismiss
            </button>
          </div>
        )}

        <div className="bg-white rounded-lg shadow overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-gray-500">Loading requests...</div>
          ) : filteredRequests.length === 0 ? (
            <div className="p-8 text-center text-gray-500">No requests found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Requester</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Message</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Submitted</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredRequests.map((request) => (
                    <tr key={request.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {request.firstName} {request.lastName}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-xs text-gray-700 font-semibold">
                        {request.role}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700">
                        <div>{request.email}</div>
                        <div className="text-xs text-gray-500">{request.phone || 'No phone'}</div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600 max-w-xs">
                        {request.message || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2 py-1 text-xs font-semibold rounded-full ${
                            request.status === 'APPROVED'
                              ? 'bg-green-100 text-green-800'
                              : request.status === 'REJECTED'
                                ? 'bg-red-100 text-red-800'
                                : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {request.status}
                        </span>
                        {request.status === 'APPROVED' && request.provisionedTeacherId && (
                          <div className="text-[11px] text-green-700 mt-1">
                            Account ready{request.provisionedAt ? ` • ${new Date(request.provisionedAt).toLocaleString()}` : ''}
                          </div>
                        )}
                        {request.status === 'APPROVED' && request.credentialDeliveryStatus && (
                          <div className={`text-[11px] mt-1 ${
                            request.credentialDeliveryStatus === 'FAILED'
                              ? 'text-red-700'
                              : request.credentialDeliveryStatus === 'SIMULATED'
                                ? 'text-amber-700'
                                : 'text-gray-600'
                          }`}>
                            Credentials: {request.credentialDeliveryStatus}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {new Date(request.submittedAt).toLocaleString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        {request.status === 'PENDING' ? (
                          <div className="flex gap-2">
                            <button
                              disabled={updatingId === request.id}
                              onClick={() => updateRequestStatus(request.id, 'APPROVED')}
                              className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50"
                            >
                              Approve
                            </button>
                            <button
                              disabled={updatingId === request.id}
                              onClick={() => updateRequestStatus(request.id, 'REJECTED')}
                              className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50"
                            >
                              Reject
                            </button>
                          </div>
                        ) : (
                          <span className="text-gray-500">Reviewed</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
