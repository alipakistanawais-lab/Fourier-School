'use client';

import { useEffect, useState } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';

interface AuditLogEntry {
  id: string;
  action: string;
  actorRole: string;
  actorEmail: string | null;
  actorId: string | null;
  ipAddress: string | null;
  details?: Record<string, any>;
  createdAt: string;
}

export default function AdminAuditLogPage() {
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchLogs = async () => {
    try {
      setError('');
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/admin/audit-log?limit=300`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const result = await response.json().catch(() => null);
      if (!response.ok || !result?.success) {
        throw new Error(result?.error || 'Failed to load audit logs');
      }

      setLogs(Array.isArray(result.data) ? result.data : []);
    } catch (loadError: any) {
      setError(loadError?.message || 'Failed to load audit logs');
      setLogs([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="bg-white rounded-xl p-6 shadow-md border border-gray-100 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Audit Log</h1>
            <p className="text-sm text-gray-600 mt-2">Track administrative and security-sensitive actions.</p>
          </div>
          <button
            onClick={fetchLogs}
            className="px-4 py-2 bg-purple-800 hover:bg-purple-900 text-white rounded-lg text-sm font-medium"
          >
            Refresh
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700 text-sm">{error}</div>
        )}

        <div className="bg-white rounded-xl p-6 shadow-md border border-gray-100">
          {loading ? (
            <p className="text-sm text-gray-500">Loading audit logs...</p>
          ) : logs.length === 0 ? (
            <p className="text-sm text-gray-500">No audit events recorded yet.</p>
          ) : (
            <div className="space-y-3">
              {logs.map((event) => (
                <div key={event.id} className="border border-gray-100 rounded-lg p-4">
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-2">
                    <div>
                      <p className="font-semibold text-gray-900">{event.action.split('_').join(' ')}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        By {event.actorEmail || event.actorId || 'system'} ({event.actorRole})
                      </p>
                    </div>
                    <p className="text-xs text-gray-500">{new Date(event.createdAt).toLocaleString()}</p>
                  </div>
                  {event.details && Object.keys(event.details).length > 0 && (
                    <pre className="mt-3 text-xs bg-gray-50 border border-gray-100 rounded p-3 overflow-x-auto text-gray-700">{JSON.stringify(event.details, null, 2)}</pre>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
