'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  fetchPostNotifications,
  markPostNotificationsSeen,
  NotificationRole,
  PostNotificationSummary
} from '@/lib/postNotifications';

interface PostNotificationsPanelProps {
  role: NotificationRole;
}

const ROLE_LABEL: Record<NotificationRole, string> = {
  admin: 'Admin',
  teacher: 'Teacher',
  student: 'Student',
  parent: 'Parent'
};

const EMPTY_SUMMARY: PostNotificationSummary = {
  assignments: [],
  announcements: [],
  unreadAssignments: 0,
  unreadAnnouncements: 0,
  unreadTotal: 0
};

export default function PostNotificationsPanel({ role }: PostNotificationsPanelProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [summary, setSummary] = useState<PostNotificationSummary>(EMPTY_SUMMARY);

  const sortedAssignments = useMemo(() => {
    return [...summary.assignments].sort((a, b) => Number(new Date(b.createdAt)) - Number(new Date(a.createdAt)));
  }, [summary.assignments]);

  const sortedAnnouncements = useMemo(() => {
    return [...summary.announcements].sort((a, b) => Number(new Date(b.createdAt)) - Number(new Date(a.createdAt)));
  }, [summary.announcements]);

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      setLoading(true);
      setError('');

      try {
        const result = await fetchPostNotifications(role);
        if (!mounted) {
          return;
        }

        setSummary(result);
        markPostNotificationsSeen(role);
      } catch (requestError: any) {
        if (!mounted) {
          return;
        }

        setError(requestError?.message || 'Failed to load notifications');
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    load();
    return () => {
      mounted = false;
    };
  }, [role]);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl p-6 shadow-lg">
        <h1 className="text-2xl font-bold text-gray-900">Notifications</h1>
        <p className="text-sm text-gray-600 mt-2">
          {ROLE_LABEL[role]} updates for new assignments and announcements.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900 mb-3">Assignment Notifications</h2>
          {loading ? (
            <p className="text-sm text-gray-500">Loading...</p>
          ) : sortedAssignments.length === 0 ? (
            <p className="text-sm text-gray-500">No assignments yet.</p>
          ) : (
            <ul className="space-y-3">
              {sortedAssignments.slice(0, 10).map((item) => (
                <li key={item.id} className="border border-gray-100 rounded-lg px-4 py-3">
                  <p className="text-sm font-medium text-gray-900">{item.title}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    Posted: {new Date(item.createdAt).toLocaleString()}
                    {item.dueDate ? ` • Due: ${new Date(item.dueDate).toLocaleDateString()}` : ''}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900 mb-3">Announcement Notifications</h2>
          {loading ? (
            <p className="text-sm text-gray-500">Loading...</p>
          ) : sortedAnnouncements.length === 0 ? (
            <p className="text-sm text-gray-500">No announcements yet.</p>
          ) : (
            <ul className="space-y-3">
              {sortedAnnouncements.slice(0, 10).map((item) => (
                <li key={item.id} className="border border-gray-100 rounded-lg px-4 py-3">
                  <p className="text-sm font-medium text-gray-900">{item.title}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    Posted: {new Date(item.createdAt).toLocaleString()}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Unread Summary</h3>
        {error ? (
          <p className="text-sm text-red-700">{error}</p>
        ) : (
          <div className="grid sm:grid-cols-3 gap-3 text-sm">
            <div className="rounded-lg bg-gray-50 p-3 border border-gray-200">
              <p className="text-gray-500">Unread Assignments</p>
              <p className="text-xl font-bold text-gray-900">{summary.unreadAssignments}</p>
            </div>
            <div className="rounded-lg bg-gray-50 p-3 border border-gray-200">
              <p className="text-gray-500">Unread Announcements</p>
              <p className="text-xl font-bold text-gray-900">{summary.unreadAnnouncements}</p>
            </div>
            <div className="rounded-lg bg-gray-50 p-3 border border-gray-200">
              <p className="text-gray-500">Total Unread</p>
              <p className="text-xl font-bold text-gray-900">{summary.unreadTotal}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
