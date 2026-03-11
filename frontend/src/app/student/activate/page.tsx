'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function StudentActivatePage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleStart = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/auth/password-setup/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, role: 'STUDENT' }),
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to start password setup');
      }

      const token = data.data?.passwordSetupToken;
      const nextEmail = data.data?.email || email;
      if (token) {
        const nextUrl = `/student/first-login?token=${encodeURIComponent(token)}&email=${encodeURIComponent(nextEmail)}`;
        router.push(nextUrl);
        return;
      }

      throw new Error('Setup link was not generated. Please contact admin.');
    } catch (err: any) {
      setError(err?.message || 'Failed to start password setup');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 via-purple-500 to-purple-700 flex items-center justify-center px-4 py-8">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl p-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">Set Password</h1>
        <p className="text-sm text-gray-600 mb-6">Use this after admin approves your student account request.</p>

        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleStart} className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">Approved Student Email</label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@fourierschool.com"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-lg transition disabled:opacity-50"
          >
            {loading ? 'Preparing...' : 'Continue to Password Setup'}
          </button>
        </form>

        <div className="mt-6 text-center text-sm">
          <Link href="/student/login" className="text-purple-700 hover:text-purple-800 font-medium">
            Back to Student Login
          </Link>
        </div>
      </div>
    </div>
  );
}
