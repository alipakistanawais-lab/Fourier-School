'use client';

import { useState } from 'react';

type RoleKey = 'admin' | 'teacher' | 'student' | 'parent';

const tokenStorageKey: Record<RoleKey, string> = {
  admin: 'adminToken',
  teacher: 'teacherToken',
  student: 'studentToken',
  parent: 'parentToken'
};

export default function RoleSecurityPanel({ role }: { role: RoleKey }) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const getToken = () => {
    if (typeof window === 'undefined') return '';
    return localStorage.getItem(tokenStorageKey[role]) || localStorage.getItem('authToken') || '';
  };

  const clearCurrentRoleSession = () => {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(tokenStorageKey[role]);
    localStorage.removeItem(`${role}User`);
    localStorage.removeItem('authToken');
    localStorage.removeItem('authRefreshToken');
    localStorage.removeItem('teacherRefreshToken');
    localStorage.removeItem('studentRecord');
    localStorage.removeItem('studentPendingParentRequestCount');
  };

  const handleChangePassword = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setSuccess('');

    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('New password and confirm password do not match.');
      return;
    }

    const token = getToken();
    if (!token) {
      setError('Session not found. Please log in again.');
      return;
    }

    setSaving(true);
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/auth/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmPassword,
          revokeOtherSessions: true
        })
      });

      const result = await response.json().catch(() => null);
      if (!response.ok || !result?.success) {
        throw new Error(result?.error || 'Failed to change password');
      }

      setSuccess('Password changed successfully.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (submitError: any) {
      setError(submitError?.message || 'Failed to change password');
    } finally {
      setSaving(false);
    }
  };

  const handleLogoutAllDevices = async () => {
    setError('');
    setSuccess('');

    const token = getToken();
    if (!token) {
      clearCurrentRoleSession();
      window.location.href = `/${role}/login`;
      return;
    }

    setLoggingOut(true);
    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/auth/logout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ allDevices: true })
      });
    } finally {
      clearCurrentRoleSession();
      window.location.href = `/${role}/login`;
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl p-6 shadow-md border border-gray-100">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Change Password</h2>
        {success && <div className="mb-4 bg-green-50 text-green-700 border border-green-200 rounded-lg px-4 py-3 text-sm">{success}</div>}
        {error && <div className="mb-4 bg-red-50 text-red-700 border border-red-200 rounded-lg px-4 py-3 text-sm">{error}</div>}

        <form onSubmit={handleChangePassword} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Current Password</label>
            <input
              type="password"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">New Password</label>
            <input
              type="password"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              minLength={8}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Confirm New Password</label>
            <input
              type="password"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              minLength={8}
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="bg-purple-800 hover:bg-purple-900 text-white px-5 py-2 rounded-lg text-sm font-medium disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Update Password'}
          </button>
        </form>
      </div>

      <div className="bg-white rounded-xl p-6 shadow-md border border-gray-100">
        <h2 className="text-xl font-bold text-gray-900 mb-2">Active Sessions</h2>
        <p className="text-sm text-gray-600 mb-4">Force sign-out on all other devices if your account was used elsewhere.</p>
        <button
          onClick={handleLogoutAllDevices}
          disabled={loggingOut}
          className="bg-red-600 hover:bg-red-700 text-white px-5 py-2 rounded-lg text-sm font-medium disabled:opacity-60"
        >
          {loggingOut ? 'Signing out...' : 'Logout All Devices'}
        </button>
      </div>
    </div>
  );
}
