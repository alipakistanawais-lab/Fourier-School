'use client';

import { useEffect, useState } from 'react';
import StudentLayout from '@/components/student/StudentLayout';
import Link from 'next/link';
import { fetchJson, fetchStudentRecord, getStoredStudentRecord } from '@/lib/studentPortal';

interface StudentData {
  id: string;
  studentNumber: string;
  firstName: string;
  lastName: string;
  currentGrade: string;
  classRoom: string;
  academicStatus: string;
}

interface Stats {
  attendance: {
    present: number;
    absent: number;
    late: number;
    rate: number;
  };
  fees: {
    totalDue: number;
    totalPaid: number;
    outstanding: number;
  };
  grades: {
    gpa: number;
    subjects: number;
  };
}

interface AssignmentSummary {
  id: string;
  dueDate?: string | null;
  submissions?: Array<{
    id: string;
    status?: string | null;
  }>;
}

export default function StudentDashboard() {
  const [student, setStudent] = useState<StudentData | null>(null);
  const [stats, setStats] = useState<Stats>({
    attendance: { present: 0, absent: 0, late: 0, rate: 0 },
    fees: { totalDue: 0, totalPaid: 0, outstanding: 0 },
    grades: { gpa: 0, subjects: 0 },
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [linkRequests, setLinkRequests] = useState<any[]>([]);
  const [linkedParents, setLinkedParents] = useState<any[]>([]);
  const [actionState, setActionState] = useState<{ requestId: string; action: 'APPROVE' | 'REJECT' } | null>(null);
  const [requestActionLoading, setRequestActionLoading] = useState(false);
  const [linkStatusMessage, setLinkStatusMessage] = useState('');
  const [assignmentStats, setAssignmentStats] = useState({
    assigned: 0,
    submitted: 0,
    reviewed: 0,
    pending: 0
  });

  useEffect(() => {
    fetchStudentData();
  }, []);

  const fetchStudentData = async () => {
    try {
      setError('');
      const studentRecord = (await fetchStudentRecord()) || getStoredStudentRecord();
      
      if (!studentRecord?.id) {
        setError('Unable to load your student profile right now. Please refresh the page.');
        setLoading(false);
        return;
      }

      setStudent(studentRecord as StudentData);

      // Fetch attendance stats
      const classId = studentRecord.classes?.[0]?.id;
      const attendanceUrl = classId
        ? `${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/attendance/student/${studentRecord.id}/${classId}`
        : `${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/attendance/student/${studentRecord.id}`;
      const { response: attendanceResponse, result: attendanceResult } = await fetchJson(attendanceUrl);

      if (attendanceResponse.ok && attendanceResult?.data?.stats) {
        const attendanceStats = attendanceResult.data.stats;
        setStats((prev) => ({
          ...prev,
          attendance: {
            present: Number(attendanceStats.present || 0),
            absent: Number(attendanceStats.absent || 0),
            late: Number(attendanceStats.late || 0),
            rate: Number(attendanceStats.rate || 0)
          },
        }));
      }

      // Fetch grades and calculate GPA
      const { response: gradesResponse, result: gradesResult } = await fetchJson(
        `${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/grades/student/${studentRecord.id}`
      );

      if (gradesResponse.ok) {
        const grades = gradesResult?.data?.grades || [];
        const avgGPA = Number(gradesResult?.data?.gpa || 0);

        setStats((prev) => ({
          ...prev,
          grades: { gpa: avgGPA, subjects: grades.length },
        }));
      }

      // Fetch fees/invoices
      const { response: invoicesResponse, result: invoicesResult } = await fetchJson(
        `${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/invoices/student/${studentRecord.id}`
      );

      if (invoicesResponse.ok) {
        const invoices = invoicesResult?.data || [];
        
        const totalDue = invoices.reduce((sum: number, inv: any) => sum + Number(inv.totalAmount || 0), 0);
        const totalPaid = invoices.reduce((sum: number, inv: any) => sum + Number(inv.amountPaid || 0), 0);
        const outstanding = invoices.reduce((sum: number, inv: any) => sum + Number(inv.balanceDue || 0), 0);

        setStats((prev) => ({
          ...prev,
          fees: { totalDue, totalPaid, outstanding },
        }));
      }

      const { response: linkRequestsResponse, result: linkRequestsResult } = await fetchJson(
        `${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/student/link-requests`
      );

      if (linkRequestsResponse.ok) {
        setLinkRequests(Array.isArray(linkRequestsResult?.data) ? linkRequestsResult.data : []);
      }

      const { response: linkedParentsResponse, result: linkedParentsResult } = await fetchJson(
        `${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/student/linked-parents`
      );

      if (linkedParentsResponse.ok) {
        setLinkedParents(Array.isArray(linkedParentsResult?.data) ? linkedParentsResult.data : []);
      }

      const { response: assignmentsResponse, result: assignmentsResult } = await fetchJson(
        `${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/assignments`
      );

      if (assignmentsResponse.ok && Array.isArray(assignmentsResult?.data)) {
        const assignments = assignmentsResult.data as AssignmentSummary[];
        const submitted = assignments.filter((assignment) => Array.isArray(assignment.submissions) && assignment.submissions.length > 0);
        const reviewed = submitted.filter((assignment) => {
          const status = String(assignment.submissions?.[0]?.status || '').toUpperCase();
          return status === 'REVIEWED' || status === 'APPROVED' || status === 'REJECTED';
        });

        setAssignmentStats({
          assigned: assignments.length,
          submitted: submitted.length,
          reviewed: reviewed.length,
          pending: Math.max(assignments.length - submitted.length, 0)
        });
      }
    } catch (error) {
      console.error('Error fetching student data:', error);
      setError('Unable to load dashboard data right now. Please refresh.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <StudentLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-purple-800">Loading...</div>
        </div>
      </StudentLayout>
    );
  }

  if (error) {
    return (
      <StudentLayout>
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4">
          {error}
        </div>
      </StudentLayout>
    );
  }

  const performLinkAction = async () => {
    if (!actionState) return;
    try {
      setRequestActionLoading(true);
      setLinkStatusMessage('');
      const { response, result } = await fetchJson(
        `${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/student/link-requests/${actionState.requestId}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: actionState.action })
        }
      );

      if (!response.ok || !result?.success) {
        throw new Error(result?.error || 'Unable to update request');
      }

      setLinkRequests((prev) => prev.map((item) => (
        item.id === actionState.requestId ? result.data : item
      )));

      if (actionState.action === 'APPROVE') {
        setLinkedParents((prev) => {
          const exists = prev.some((item) => item.parentId === result.data.parentId);
          if (exists) return prev;
          return [
            {
              id: `temp-${result.data.id}`,
              parentId: result.data.parentId,
              parentName: result.data.parentName,
              parentEmail: result.data.parentEmail,
              active: true,
              linkedAt: new Date().toISOString()
            },
            ...prev
          ];
        });
      }

      setLinkStatusMessage(`Request ${actionState.action === 'APPROVE' ? 'approved' : 'rejected'} successfully.`);
    } catch (requestError: any) {
      setLinkStatusMessage(requestError?.message || 'Unable to process request.');
    } finally {
      setRequestActionLoading(false);
      setActionState(null);
    }
  };

  const pendingRequests = linkRequests.filter((item) => item.status === 'PENDING');

  return (
    <StudentLayout>
      <div className="space-y-6">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl p-5 sm:p-8 text-white">
          <h1 className="text-2xl sm:text-3xl font-bold mb-2">
            Welcome back, {student?.firstName}!
          </h1>
          <p className="text-sm sm:text-base text-purple-100">
            {student?.studentNumber} | {student?.currentGrade} - {student?.classRoom}
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 sm:gap-6">
          {/* Attendance Card */}
          <div className="bg-white rounded-xl p-4 sm:p-6 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-700">Attendance Rate</h3>
              <span className="text-2xl">📅</span>
            </div>
            <div className="space-y-2">
              <div className="flex items-end gap-2">
                <span className="text-2xl sm:text-3xl font-bold text-purple-600">{stats.attendance.rate}%</span>
              </div>
              <div className="text-sm text-gray-600">
                <p>✅ Present: {stats.attendance.present}</p>
                <p>❌ Absent: {stats.attendance.absent}</p>
                <p>⏰ Late: {stats.attendance.late}</p>
              </div>
            </div>
          </div>

          {/* GPA Card */}
          <div className="bg-white rounded-xl p-4 sm:p-6 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-700">Academic Performance</h3>
              <span className="text-2xl">📚</span>
            </div>
            <div className="space-y-2">
              <div className="flex items-end gap-2">
                <span className="text-2xl sm:text-3xl font-bold text-green-600">{stats.grades.gpa.toFixed(2)}</span>
                <span className="text-gray-500 mb-1">/4.0</span>
              </div>
              <div className="text-sm text-gray-600">
                <p>📊 {stats.grades.subjects} Subjects</p>
                <p>
                  {stats.grades.gpa >= 3.5 ? '🌟 Excellent!' : 
                   stats.grades.gpa >= 3.0 ? '👍 Good' : 
                   stats.grades.gpa > 0 ? '💪 Keep improving' : '📚 No grades yet'}
                </p>
              </div>
            </div>
          </div>

          {/* Fees Card */}
          <div className="bg-white rounded-xl p-4 sm:p-6 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-700">Fee Status</h3>
              <span className="text-2xl">💰</span>
            </div>
            <div className="space-y-2">
              <div className="flex items-end gap-2">
                <span className="text-2xl sm:text-3xl font-bold text-orange-600">
                  ₦{stats.fees.outstanding.toLocaleString()}
                </span>
              </div>
              <div className="text-sm text-gray-600">
                <p>💳 Paid: ₦{stats.fees.totalPaid.toLocaleString()}</p>
                <p>📄 Total: ₦{stats.fees.totalDue.toLocaleString()}</p>
              </div>
              {stats.fees.outstanding > 0 && (
                <Link 
                  href="/student/fees" 
                  className="inline-block mt-2 text-purple-600 hover:text-purple-800 text-sm font-medium"
                >
                  View Details →
                </Link>
              )}
            </div>
          </div>

          <div className="bg-white rounded-xl p-4 sm:p-6 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-700">Assignments</h3>
              <span className="text-2xl">📤</span>
            </div>
            <div className="space-y-2">
              <div className="flex items-end gap-2">
                <span className="text-2xl sm:text-3xl font-bold text-indigo-600">{assignmentStats.submitted}/{assignmentStats.assigned}</span>
              </div>
              <div className="text-sm text-gray-600">
                <p>✅ Submitted: {assignmentStats.submitted}</p>
                <p>🧾 Reviewed: {assignmentStats.reviewed}</p>
                <p>⌛ Pending: {assignmentStats.pending}</p>
              </div>
              <Link
                href="/student/assignments"
                className="inline-block mt-2 text-purple-600 hover:text-purple-800 text-sm font-medium"
              >
                Open Assignments →
              </Link>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
          <Link
            href="/student/grades"
            className="bg-white rounded-xl p-4 sm:p-6 shadow hover:shadow-lg transition text-center"
          >
            <span className="text-3xl sm:text-4xl mb-2 block">📊</span>
            <p className="font-medium text-gray-800">View Grades</p>
          </Link>
          <Link
            href="/student/report-cards"
            className="bg-white rounded-xl p-4 sm:p-6 shadow hover:shadow-lg transition text-center"
          >
            <span className="text-3xl sm:text-4xl mb-2 block">📄</span>
            <p className="font-medium text-gray-800">Report Cards</p>
          </Link>
          <Link
            href="/student/attendance"
            className="bg-white rounded-xl p-4 sm:p-6 shadow hover:shadow-lg transition text-center"
          >
            <span className="text-3xl sm:text-4xl mb-2 block">📅</span>
            <p className="font-medium text-gray-800">Attendance</p>
          </Link>
          <Link
            href="/student/fees"
            className="bg-white rounded-xl p-4 sm:p-6 shadow hover:shadow-lg transition text-center"
          >
            <span className="text-3xl sm:text-4xl mb-2 block">💰</span>
            <p className="font-medium text-gray-800">Fees & Payments</p>
          </Link>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl p-6 shadow-lg">
            <h3 className="text-xl font-bold text-gray-800 mb-3">Parent Link Requests</h3>
            <p className="text-sm text-gray-600 mb-4">Review requests from parents/guardians asking to link to your profile.</p>
            {linkStatusMessage && (
              <p className="mb-3 text-sm text-purple-700 bg-purple-50 border border-purple-200 rounded-md px-3 py-2">
                {linkStatusMessage}
              </p>
            )}

            {pendingRequests.length === 0 ? (
              <p className="text-sm text-gray-500">No pending requests.</p>
            ) : (
              <div className="space-y-3">
                {pendingRequests.map((request) => (
                  <div key={request.id} className="border border-gray-200 rounded-lg p-4">
                    <p className="font-semibold text-gray-800">{request.parentName}</p>
                    <p className="text-sm text-gray-600">{request.parentEmail}</p>
                    <p className="text-xs text-gray-500 mt-1">Requested: {new Date(request.createdAt).toLocaleString()}</p>
                    <div className="mt-3 flex gap-2">
                      <button
                        onClick={() => setActionState({ requestId: request.id, action: 'APPROVE' })}
                        className="px-3 py-2 bg-green-600 hover:bg-green-700 text-white rounded text-sm"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => setActionState({ requestId: request.id, action: 'REJECT' })}
                        className="px-3 py-2 bg-red-600 hover:bg-red-700 text-white rounded text-sm"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-4 pt-4 border-t border-gray-100">
              <h4 className="font-semibold text-gray-800 mb-2">Recent Decisions</h4>
              <div className="space-y-2">
                {linkRequests
                  .filter((item) => item.status !== 'PENDING')
                  .slice(0, 4)
                  .map((request) => (
                    <div key={request.id} className="flex items-center justify-between text-sm">
                      <span className="text-gray-700">{request.parentName}</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        request.status === 'APPROVED' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                      }`}>
                        {request.status}
                      </span>
                    </div>
                  ))}
                {linkRequests.filter((item) => item.status !== 'PENDING').length === 0 && (
                  <p className="text-sm text-gray-500">No processed requests yet.</p>
                )}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-lg">
            <h3 className="text-xl font-bold text-gray-800 mb-3">Linked Parents</h3>
            <p className="text-sm text-gray-600 mb-4">Approved parent/guardian accounts connected to your profile.</p>
            {linkedParents.length === 0 ? (
              <p className="text-sm text-gray-500">No linked parents yet.</p>
            ) : (
              <div className="space-y-3">
                {linkedParents.map((parent) => (
                  <div key={parent.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-gray-800">{parent.parentName}</p>
                        <p className="text-sm text-gray-600">{parent.parentEmail}</p>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        parent.active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                      }`}>
                        {parent.active ? 'ACTIVE' : 'INACTIVE'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Recent Announcements */}
        <div className="bg-white rounded-xl p-6 shadow-lg">
          <h3 className="text-xl font-bold text-gray-800 mb-4">📢 Recent Announcements</h3>
          <div className="space-y-4">
            <div className="border-l-4 border-purple-600 pl-4 py-2">
              <p className="font-medium text-gray-800">Mid-Term Exams Schedule Released</p>
              <p className="text-sm text-gray-600">Published 2 days ago</p>
            </div>
            <div className="border-l-4 border-blue-600 pl-4 py-2">
              <p className="font-medium text-gray-800">Sports Day - March 15th</p>
              <p className="text-sm text-gray-600">Published 1 week ago</p>
            </div>
            <div className="border-l-4 border-green-600 pl-4 py-2">
              <p className="font-medium text-gray-800">Parent-Teacher Meeting Invitation</p>
              <p className="text-sm text-gray-600">Published 2 weeks ago</p>
            </div>
          </div>
        </div>
      </div>

      {actionState && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-xl shadow-xl p-6 max-w-md w-full">
            <h4 className="text-lg font-bold text-gray-800 mb-2">Confirm Action</h4>
            <p className="text-sm text-gray-600 mb-4">
              Are you sure you want to {actionState.action === 'APPROVE' ? 'approve' : 'reject'} this parent link request?
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setActionState(null)}
                className="px-4 py-2 border border-gray-300 rounded text-gray-700"
              >
                Cancel
              </button>
              <button
                disabled={requestActionLoading}
                onClick={performLinkAction}
                className={`px-4 py-2 text-white rounded ${actionState.action === 'APPROVE' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'} disabled:opacity-50`}
              >
                {requestActionLoading ? 'Processing...' : actionState.action === 'APPROVE' ? 'Approve' : 'Reject'}
              </button>
            </div>
          </div>
        </div>
      )}
    </StudentLayout>
  );
}
