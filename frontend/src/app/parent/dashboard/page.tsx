'use client';

import { useEffect, useState } from 'react';
import ParentLayout from '@/components/parent/ParentLayout';
import Link from 'next/link';

interface AssignmentSummary {
  id: string;
  submissions?: Array<{
    id: string;
    status?: string | null;
  }>;
}

export default function ParentDashboard() {
  const [identifier, setIdentifier] = useState('');
  const [linkRequests, setLinkRequests] = useState<any[]>([]);
  const [childrenOverview, setChildrenOverview] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [requestLoading, setRequestLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [assignmentStats, setAssignmentStats] = useState({
    assignments: 0,
    childSubmissions: 0,
    reviewed: 0,
    pendingReview: 0
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    const token = localStorage.getItem('parentToken');
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      setError('');
      const [requestsRes, overviewRes, assignmentsRes] = await Promise.all([
        fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/parent/link-requests`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/parent/children-overview`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/assignments`, {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      const requestsJson = await requestsRes.json().catch(() => null);
      const overviewJson = await overviewRes.json().catch(() => null);
      const assignmentsJson = await assignmentsRes.json().catch(() => null);

      if (requestsRes.ok && requestsJson?.success) {
        setLinkRequests(Array.isArray(requestsJson.data) ? requestsJson.data : []);
      }

      if (overviewRes.ok && overviewJson?.success) {
        setChildrenOverview(Array.isArray(overviewJson.data) ? overviewJson.data : []);
      }

      if (assignmentsRes.ok && assignmentsJson?.success && Array.isArray(assignmentsJson.data)) {
        const assignments = assignmentsJson.data as AssignmentSummary[];
        const submissions = assignments.flatMap((assignment) => Array.isArray(assignment.submissions) ? assignment.submissions : []);
        const reviewed = submissions.filter((submission) => {
          const status = String(submission.status || '').toUpperCase();
          return status === 'REVIEWED' || status === 'APPROVED' || status === 'REJECTED';
        }).length;

        setAssignmentStats({
          assignments: assignments.length,
          childSubmissions: submissions.length,
          reviewed,
          pendingReview: Math.max(submissions.length - reviewed, 0)
        });
      }
    } catch (fetchError) {
      console.error('Parent dashboard fetch error:', fetchError);
      setError('Unable to load parent dashboard data right now.');
    } finally {
      setLoading(false);
    }
  };

  const submitLinkRequest = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage('');
    setError('');

    const token = localStorage.getItem('parentToken');
    if (!token) {
      setError('Session expired. Please sign in again.');
      return;
    }

    if (!identifier.trim()) {
      setError('Enter student email, student ID, or registration number.');
      return;
    }

    try {
      setRequestLoading(true);
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/parent/link-requests`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ identifier })
      });

      const result = await response.json().catch(() => null);

      if (!response.ok || !result?.success) {
        throw new Error(result?.error || 'Unable to submit link request');
      }

      setMessage('Link request submitted. The student will review it in their portal.');
      setIdentifier('');
      await fetchDashboardData();
    } catch (submitError: any) {
      setError(submitError?.message || 'Unable to submit request right now.');
    } finally {
      setRequestLoading(false);
    }
  };

  const pendingCount = linkRequests.filter((item) => item.status === 'PENDING').length;

  return (
    <ParentLayout>
      <div className="space-y-6">
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl p-5 sm:p-8 text-white">
          <h1 className="text-2xl sm:text-3xl font-bold mb-2">Parent Dashboard</h1>
          <p className="text-sm sm:text-base text-indigo-100">Manage your children's education</p>
        </div>

        <div className="bg-white rounded-xl p-4 sm:p-6 shadow-lg space-y-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-gray-800">Link to Your Child</h2>
              <p className="text-sm text-gray-600">Enter student email, student ID, or registration number to send a link request.</p>
            </div>
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
              Pending Requests: {pendingCount}
            </span>
          </div>

          <form onSubmit={submitLinkRequest} className="flex flex-col md:flex-row gap-3">
            <input
              type="text"
              value={identifier}
              onChange={(event) => setIdentifier(event.target.value)}
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-600 outline-none"
              placeholder="admin@fourierschool.com or STUDENT-ID or FIS202600001"
            />
            <button
              type="submit"
              disabled={requestLoading}
              className="px-4 sm:px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 disabled:opacity-50"
            >
              {requestLoading ? 'Submitting...' : 'Send Request'}
            </button>
          </form>

          {message && <p className="text-sm text-green-700 bg-green-50 border border-green-200 rounded-md px-3 py-2">{message}</p>}
          {error && <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-md px-3 py-2">{error}</p>}

          <div className="overflow-x-auto">
            <table className="min-w-[560px] text-sm">
              <thead>
                <tr className="text-left text-gray-500 border-b">
                  <th className="py-2 pr-4">Student</th>
                  <th className="py-2 pr-4">Reg No.</th>
                  <th className="py-2 pr-4">Requested</th>
                  <th className="py-2 pr-4">Status</th>
                </tr>
              </thead>
              <tbody>
                {linkRequests.slice(0, 6).map((request) => (
                  <tr key={request.id} className="border-b last:border-b-0">
                    <td className="py-2 pr-4 text-gray-800">{request.studentName || '-'}</td>
                    <td className="py-2 pr-4 text-gray-600">{request.studentNumber || '-'}</td>
                    <td className="py-2 pr-4 text-gray-600">{new Date(request.createdAt).toLocaleString()}</td>
                    <td className="py-2 pr-4">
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
                {linkRequests.length === 0 && !loading && (
                  <tr>
                    <td colSpan={4} className="py-4 text-gray-500">No link requests yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 sm:gap-6">
          <Link href="/parent/children" className="bg-white rounded-xl p-4 sm:p-6 shadow-lg hover:shadow-xl transition">
            <span className="text-3xl sm:text-4xl mb-3 sm:mb-4 block">👶</span>
            <h3 className="text-lg sm:text-xl font-bold text-gray-800 mb-2">My Children</h3>
            <p className="text-gray-600">View and manage your children's profiles</p>
          </Link>
          <Link href="/parent/academics" className="bg-white rounded-xl p-4 sm:p-6 shadow-lg hover:shadow-xl transition">
            <span className="text-3xl sm:text-4xl mb-3 sm:mb-4 block">📚</span>
            <h3 className="text-lg sm:text-xl font-bold text-gray-800 mb-2">Academic Reports</h3>
            <p className="text-gray-600">Check grades and report cards</p>
          </Link>
          <Link href="/parent/payments" className="bg-white rounded-xl p-4 sm:p-6 shadow-lg hover:shadow-xl transition">
            <span className="text-3xl sm:text-4xl mb-3 sm:mb-4 block">💰</span>
            <h3 className="text-lg sm:text-xl font-bold text-gray-800 mb-2">Fees & Payments</h3>
            <p className="text-gray-600">View invoices and payment history</p>
          </Link>
          <Link href="/parent/assignments" className="bg-white rounded-xl p-4 sm:p-6 shadow-lg hover:shadow-xl transition">
            <span className="text-3xl sm:text-4xl mb-3 sm:mb-4 block">📤</span>
            <h3 className="text-lg sm:text-xl font-bold text-gray-800 mb-2">Assignments</h3>
            <p className="text-gray-600">{assignmentStats.childSubmissions} submissions • {assignmentStats.pendingReview} pending review</p>
          </Link>
        </div>

        <div className="bg-white rounded-xl p-4 sm:p-6 shadow-lg">
          <h3 className="text-xl font-bold text-gray-800 mb-4">My Children Summary</h3>
          {loading ? (
            <p className="text-gray-500">Loading summaries...</p>
          ) : childrenOverview.length === 0 ? (
            <p className="text-gray-500">No approved children links yet.</p>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {childrenOverview.map((child) => (
                <div key={child.id} className="border border-gray-200 rounded-lg p-4">
                  <p className="font-semibold text-gray-800">{child.studentName}</p>
                  <p className="text-sm text-gray-600">{child.class} • {child.studentNumber}</p>
                  <div className="mt-3 text-sm text-gray-700 space-y-1">
                    <p>Attendance: {child.attendance?.rate || 0}% ({child.attendance?.present || 0} present)</p>
                    <p>Grades: GPA {Number(child.grades?.gpa || 0).toFixed(2)} ({child.grades?.subjects || 0} subjects)</p>
                    <p>Fees: {child.fees?.status || 'N/A'} (₦{Number(child.fees?.outstanding || 0).toLocaleString()})</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </ParentLayout>
  );
}
