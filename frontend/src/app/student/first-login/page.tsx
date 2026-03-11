'use client';

import { Suspense, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';

function StudentFirstLoginPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const token = useMemo(() => searchParams.get('token') || '', [searchParams]);
  const email = useMemo(() => searchParams.get('email') || '', [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!token) {
      setError('Missing setup token. Please sign in again.');
      return;
    }

    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/auth/complete-password-setup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          passwordSetupToken: token,
          newPassword,
          confirmPassword,
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to complete password setup');
      }

      if (data.data?.user?.role !== 'STUDENT') {
        throw new Error('Unexpected account role. Please contact admin.');
      }

      localStorage.setItem('studentToken', data.data.accessToken);
      localStorage.setItem('studentUser', JSON.stringify(data.data.user));

      const studentResponse = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/students/me`, {
        headers: { Authorization: `Bearer ${data.data.accessToken}` },
      });

      if (studentResponse.ok) {
        const studentResult = await studentResponse.json();
        localStorage.setItem('studentRecord', JSON.stringify(studentResult.data));
      } else {
        localStorage.removeItem('studentRecord');
      }

      router.push('/student/dashboard');
    } catch (err: any) {
      setError(err?.message || 'Failed to complete password setup');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 via-purple-500 to-purple-700 flex items-center justify-center px-4 py-8">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-white rounded-full mb-4 overflow-hidden">
            <img src="/images/logo1.jpg" alt="Fourier School Logo" className="w-16 h-16 object-contain" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Set Your New Password</h1>
          <p className="text-purple-100">Student first-time access setup</p>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl p-8">
          {email && (
            <p className="text-sm text-gray-600 mb-4">
              Account: <span className="font-medium text-gray-800">{email}</span>
            </p>
          )}

          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700 mb-2">
                New Password
              </label>
              <input
                type="password"
                id="newPassword"
                required
                minLength={8}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent outline-none transition"
                placeholder="At least 8 characters"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-2">
                Confirm New Password
              </label>
              <input
                type="password"
                id="confirmPassword"
                required
                minLength={8}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent outline-none transition"
                placeholder="Re-enter new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-lg transition disabled:opacity-50 shadow-lg"
            >
              {loading ? 'Saving...' : 'Complete Setup'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link href="/student/login" className="text-sm text-purple-700 hover:text-purple-800 font-medium">
              Back to Student Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function StudentFirstLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gradient-to-br from-blue-500 via-purple-500 to-purple-700" />}>
      <StudentFirstLoginPageContent />
    </Suspense>
  );
}
