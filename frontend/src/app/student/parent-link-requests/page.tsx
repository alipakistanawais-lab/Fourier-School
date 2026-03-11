'use client';

import { useEffect, useState } from 'react';
import StudentLayout from '@/components/student/StudentLayout';
import { fetchJson } from '@/lib/studentPortal';

interface LinkRequest {
  id: string;
  parentName: string;
  parentEmail: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdAt: string;
}

interface LinkedParent {
  id: string;
  parentId: string;
  parentName: string;
  parentEmail: string;
  active: boolean;
  linkedAt?: string;
}

export default function StudentParentLinkRequestsPage() {
  const [requests, setRequests] = useState<LinkRequest[]>([]);
  const [linkedParents, setLinkedParents] = useState<LinkedParent[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [actionState, setActionState] = useState<{ requestId: string; action: 'APPROVE' | 'REJECT' } | null>(null);
  const [processing, setProcessing] = useState(false);

  const loadData = async () => {
    try {
      setError('');
      const [{ response: reqResponse, result: reqResult }, { response: parentResponse, result: parentResult }] = await Promise.all([
        fetchJson(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/student/link-requests`),
        fetchJson(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/student/linked-parents`)
      ]);

      if (reqResponse.ok) {
        setRequests(Array.isArray(reqResult?.data) ? reqResult.data : []);
      }

      if (parentResponse.ok) {
        setLinkedParents(Array.isArray(parentResult?.data) ? parentResult.data : []);
      }
    } catch (loadError) {
      console.error('Load parent link requests error:', loadError);
      setError('Unable to load parent link requests right now.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const applyAction = async () => {
    if (!actionState) return;

    try {
      setProcessing(true);
      setError('');
      setMessage('');

      const { response, result } = await fetchJson(
        `${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/student/link-requests/${actionState.requestId}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: actionState.action })
        }
      );

      if (!response.ok || !result?.success) {
        throw new Error(result?.error || 'Unable to process request');
      }

      setRequests((prev) => prev.map((item) => item.id === actionState.requestId ? result.data : item));
      setMessage(`Request ${actionState.action === 'APPROVE' ? 'approved' : 'rejected'} successfully.`);

      if (actionState.action === 'APPROVE') {
        await loadData();
      }
    } catch (applyError: any) {
      setError(applyError?.message || 'Unable to process request.');
    } finally {
      setProcessing(false);
      setActionState(null);
    }
  };

  const pending = requests.filter((item) => item.status === 'PENDING');

  return (
    <StudentLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Parent Link Requests</h1>
          <p className="text-gray-600 mt-1">Approve or reject parent link requests sent to your account.</p>
        </div>

        {message && <div className="bg-green-50 border border-green-200 text-green-700 rounded-lg p-3 text-sm">{message}</div>}
        {error && <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm">{error}</div>}

        <div className="bg-white rounded-xl p-6 shadow-lg">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Pending Requests</h2>
          {loading ? (
            <p className="text-gray-500">Loading...</p>
          ) : pending.length === 0 ? (
            <p className="text-gray-500">No pending requests.</p>
          ) : (
            <div className="space-y-3">
              {pending.map((request) => (
                <div key={request.id} className="border border-gray-200 rounded-lg p-4">
                  <p className="font-semibold text-gray-800">{request.parentName}</p>
                  <p className="text-sm text-gray-600">{request.parentEmail}</p>
                  <p className="text-xs text-gray-500 mt-1">Requested: {new Date(request.createdAt).toLocaleString()}</p>
                  <div className="flex gap-2 mt-3">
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
        </div>

        <div className="bg-white rounded-xl p-6 shadow-lg">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Linked Parents</h2>
          {loading ? (
            <p className="text-gray-500">Loading...</p>
          ) : linkedParents.length === 0 ? (
            <p className="text-gray-500">No linked parents yet.</p>
          ) : (
            <div className="space-y-3">
              {linkedParents.map((parent) => (
                <div key={parent.id} className="border border-gray-200 rounded-lg p-4 flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-gray-800">{parent.parentName}</p>
                    <p className="text-sm text-gray-600">{parent.parentEmail}</p>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold ${parent.active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                    {parent.active ? 'ACTIVE' : 'INACTIVE'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl p-6 shadow-lg">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Request History</h2>
          {loading ? (
            <p className="text-gray-500">Loading...</p>
          ) : requests.length === 0 ? (
            <p className="text-gray-500">No requests yet.</p>
          ) : (
            <div className="space-y-2">
              {requests.map((request) => (
                <div key={request.id} className="flex items-center justify-between border border-gray-200 rounded-lg px-3 py-2">
                  <div>
                    <p className="font-medium text-gray-800">{request.parentName}</p>
                    <p className="text-xs text-gray-500">{new Date(request.createdAt).toLocaleString()}</p>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                    request.status === 'APPROVED'
                      ? 'bg-green-100 text-green-700'
                      : request.status === 'REJECTED'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-amber-100 text-amber-700'
                  }`}>
                    {request.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {actionState && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-xl shadow-xl p-6 max-w-md w-full">
            <h3 className="text-lg font-bold text-gray-800 mb-2">Confirm Action</h3>
            <p className="text-sm text-gray-600 mb-4">
              Are you sure you want to {actionState.action === 'APPROVE' ? 'approve' : 'reject'} this request?
            </p>
            <div className="flex justify-end gap-2">
              <button onClick={() => setActionState(null)} className="px-4 py-2 border border-gray-300 rounded text-gray-700">Cancel</button>
              <button
                onClick={applyAction}
                disabled={processing}
                className={`px-4 py-2 text-white rounded ${actionState.action === 'APPROVE' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'} disabled:opacity-50`}
              >
                {processing ? 'Processing...' : actionState.action === 'APPROVE' ? 'Approve' : 'Reject'}
              </button>
            </div>
          </div>
        </div>
      )}
    </StudentLayout>
  );
}
