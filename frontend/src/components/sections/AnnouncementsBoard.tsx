'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';

type PortalRole = 'admin' | 'teacher' | 'student' | 'parent';

interface AnnouncementItem {
  id: string;
  title: string;
  message: string;
  createdAt: string;
  createdByName?: string | null;
}

interface AnnouncementsBoardProps {
  role: PortalRole;
  canCreate?: boolean;
}

const API_BASE = `${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}`;

function getToken(role: PortalRole): string {
  if (typeof window === 'undefined') return '';

  const map: Record<PortalRole, string> = {
    admin: 'adminToken',
    teacher: 'teacherToken',
    student: 'studentToken',
    parent: 'parentToken'
  };

  return localStorage.getItem(map[role]) || localStorage.getItem('authToken') || '';
}

export default function AnnouncementsBoard({ role, canCreate = false }: AnnouncementsBoardProps) {
  const [items, setItems] = useState<AnnouncementItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState('');
  const [deletingId, setDeletingId] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [editTitle, setEditTitle] = useState('');
  const [editBody, setEditBody] = useState('');

  const token = useMemo(() => getToken(role), [role]);

  const loadAnnouncements = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${API_BASE}/api/announcements`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const result = await response.json();

      if (!response.ok || !result?.success) {
        throw new Error(result?.error || 'Failed to load announcements');
      }

      setItems(Array.isArray(result.data) ? result.data : []);
    } catch (requestError: any) {
      setError(requestError?.message || 'Failed to load announcements');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) {
      setError('Missing session token. Please login again.');
      setLoading(false);
      return;
    }

    loadAnnouncements();
  }, [token]);

  const submitAnnouncement = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!title.trim() || !body.trim()) {
      setError('Title and message are required');
      return;
    }

    setSaving(true);
    setError('');
    setMessage('');

    try {
      const response = await fetch(`${API_BASE}/api/announcements`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          title: title.trim(),
          message: body.trim()
        })
      });

      const result = await response.json();
      if (!response.ok || !result?.success) {
        throw new Error(result?.error || 'Failed to post announcement');
      }

      setTitle('');
      setBody('');
      setMessage('Announcement posted successfully.');
      await loadAnnouncements();
    } catch (requestError: any) {
      setError(requestError?.message || 'Failed to post announcement');
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (item: AnnouncementItem) => {
    setEditingId(item.id);
    setEditTitle(item.title || '');
    setEditBody(item.message || '');
    setError('');
    setMessage('');
  };

  const cancelEdit = () => {
    setEditingId('');
    setEditTitle('');
    setEditBody('');
  };

  const submitEdit = async (event: FormEvent<HTMLFormElement>, announcementId: string) => {
    event.preventDefault();

    if (!editTitle.trim() || !editBody.trim()) {
      setError('Title and message are required');
      return;
    }

    setSaving(true);
    setError('');
    setMessage('');

    try {
      const response = await fetch(`${API_BASE}/api/announcements/${announcementId}`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          title: editTitle.trim(),
          message: editBody.trim()
        })
      });

      const result = await response.json();
      if (!response.ok || !result?.success) {
        throw new Error(result?.error || 'Failed to update announcement');
      }

      setMessage('Announcement updated successfully.');
      cancelEdit();
      await loadAnnouncements();
    } catch (requestError: any) {
      setError(requestError?.message || 'Failed to update announcement');
    } finally {
      setSaving(false);
    }
  };

  const deleteAnnouncement = async (announcementId: string) => {
    const confirmDelete = window.confirm('Delete this announcement?');
    if (!confirmDelete) {
      return;
    }

    setDeletingId(announcementId);
    setError('');
    setMessage('');

    try {
      const response = await fetch(`${API_BASE}/api/announcements/${announcementId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });

      const result = await response.json();
      if (!response.ok || !result?.success) {
        throw new Error(result?.error || 'Failed to delete announcement');
      }

      if (editingId === announcementId) {
        cancelEdit();
      }
      setMessage('Announcement deleted successfully.');
      await loadAnnouncements();
    } catch (requestError: any) {
      setError(requestError?.message || 'Failed to delete announcement');
    } finally {
      setDeletingId('');
    }
  };

  return (
    <div className="space-y-6">
      {canCreate && (
        <div className="bg-white rounded-xl p-6 shadow-lg">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Create Announcement</h1>
          <form onSubmit={submitAnnouncement} className="space-y-4">
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Announcement title"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg"
              required
            />
            <textarea
              value={body}
              onChange={(event) => setBody(event.target.value)}
              placeholder="Message"
              rows={5}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg"
              required
            />
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-semibold shadow-md hover:shadow-lg transition disabled:opacity-60"
            >
              {saving ? 'Posting...' : 'Post Announcement'}
            </button>
          </form>
        </div>
      )}

      <div className="bg-white rounded-xl p-6 shadow-lg">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Announcements</h2>
        {error && <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>}
        {message && <div className="mb-4 p-3 rounded-lg bg-green-50 border border-green-200 text-green-700 text-sm">{message}</div>}

        {loading ? (
          <p className="text-gray-500">Loading announcements...</p>
        ) : items.length === 0 ? (
          <p className="text-gray-500">No announcements yet.</p>
        ) : (
          <ul className="space-y-3">
            {items.map((item) => (
              <li key={item.id} className="border border-gray-100 rounded-lg px-4 py-3">
                {editingId === item.id && canCreate ? (
                  <form onSubmit={(event) => submitEdit(event, item.id)} className="space-y-3">
                    <input
                      value={editTitle}
                      onChange={(event) => setEditTitle(event.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                      required
                    />
                    <textarea
                      value={editBody}
                      onChange={(event) => setEditBody(event.target.value)}
                      rows={4}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                      required
                    />
                    <div className="flex items-center gap-2">
                      <button
                        type="submit"
                        disabled={saving}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white text-sm font-semibold shadow-md hover:shadow-lg transition disabled:opacity-60"
                      >
                        {saving ? 'Saving...' : 'Save'}
                      </button>
                      <button
                        type="button"
                        onClick={cancelEdit}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-gray-300 text-gray-700 text-sm font-semibold hover:bg-gray-100 transition"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <p className="font-medium text-gray-900">{item.title}</p>
                    <p className="mt-2 text-sm text-gray-700">{item.message}</p>
                  </>
                )}
                <div className="mt-2 flex flex-wrap gap-3 text-xs text-gray-500">
                  <span>{new Date(item.createdAt).toLocaleString()} {item.createdByName ? `• ${item.createdByName}` : ''}</span>
                  {canCreate && editingId !== item.id && (
                    <>
                      <button
                        type="button"
                        onClick={() => startEdit(item)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100 transition font-semibold"
                      >
                        ✏️ Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteAnnouncement(item.id)}
                        disabled={deletingId === item.id}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 transition font-semibold disabled:opacity-60"
                      >
                        {deletingId === item.id ? 'Deleting...' : '🗑️ Delete'}
                      </button>
                    </>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
