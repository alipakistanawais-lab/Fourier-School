'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import AccountRequestForm from '@/components/forms/AccountRequestForm';

export default function StudentLogin() {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'create'>('login');
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [setupRedirectUrl, setSetupRedirectUrl] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok && data?.code === 'PASSWORD_SETUP_REQUIRED') {
        const setupToken = encodeURIComponent(data?.data?.passwordSetupToken || '');
        const email = encodeURIComponent(data?.data?.email || formData.email || '');
        const nextUrl = `/student/first-login?token=${setupToken}&email=${email}`;
        setSetupRedirectUrl(nextUrl);
        router.push(nextUrl);
        return;
      }

      if (!response.ok) {
        throw new Error(data.error || 'Login failed');
      }

      // Check if user is a student
      if (data.data.user.role !== 'STUDENT') {
        throw new Error('Access denied. Student account required.');
      }

      // Store token in localStorage
      localStorage.setItem('studentToken', data.data.accessToken);
      localStorage.setItem('studentUser', JSON.stringify(data.data.user));

      // Fetch parent link request counts for immediate post-login visibility
      try {
        const linkRequestsResponse = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/student/link-requests`, {
          headers: {
            Authorization: `Bearer ${data.data.accessToken}`,
          },
        });

        if (linkRequestsResponse.ok) {
          const linkRequestsResult = await linkRequestsResponse.json();
          const requests = Array.isArray(linkRequestsResult?.data) ? linkRequestsResult.data : [];
          const pendingCount = requests.filter((request: any) => request.status === 'PENDING').length;
          localStorage.setItem('studentPendingParentRequestCount', String(pendingCount));
        } else {
          localStorage.removeItem('studentPendingParentRequestCount');
        }
      } catch {
        localStorage.removeItem('studentPendingParentRequestCount');
      }

      // Fetch student record
      const studentResponse = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/students/me`, {
        headers: {
          Authorization: `Bearer ${data.data.accessToken}`,
        },
      });

      if (studentResponse.ok) {
        const studentResult = await studentResponse.json();
        localStorage.setItem('studentRecord', JSON.stringify(studentResult.data));
      } else {
        localStorage.removeItem('studentRecord');
      }

      // Redirect to student dashboard
      router.push('/student/dashboard');
    } catch (err: any) {
      setError(err.message || 'An error occurred during login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 via-purple-500 to-purple-700 flex items-center justify-center px-4 py-8">
      <div className="max-w-md w-full">
        {/* Logo/Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-white rounded-full mb-4 overflow-hidden">
            <img src="/images/logo1.jpg" alt="Fourier School Logo" className="w-16 h-16 object-contain" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Fourier International School</h1>
          <p className="text-purple-100">Student Portal</p>
        </div>

        {/* Login Form */}
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <div className="grid grid-cols-2 bg-purple-50 rounded-xl p-1 mb-6">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`py-2 text-sm font-semibold rounded-lg transition ${
                mode === 'login' ? 'bg-purple-700 text-white' : 'text-purple-700 hover:bg-purple-100'
              }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => setMode('create')}
              className={`py-2 text-sm font-semibold rounded-lg transition ${
                mode === 'create' ? 'bg-purple-700 text-white' : 'text-purple-700 hover:bg-purple-100'
              }`}
            >
              Create Account
            </button>
          </div>

          {mode === 'login' ? (
            <>
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Student Sign In</h2>

              {error && (
                <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-red-600 text-sm">{error}</p>
                </div>
              )}

              {setupRedirectUrl && (
                <div className="mb-4 p-4 bg-amber-50 border border-amber-200 rounded-lg">
                  <p className="text-amber-800 text-sm mb-2">
                    Password setup is required for first login.
                  </p>
                  <button
                    type="button"
                    onClick={() => router.push(setupRedirectUrl)}
                    className="px-3 py-2 bg-amber-600 text-white rounded hover:bg-amber-700 text-sm"
                  >
                    Continue to Password Setup
                  </button>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    id="email"
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent outline-none transition"
                    placeholder="admin@fourierschool.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>

                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                    Password
                  </label>
                  <input
                    type="password"
                    id="password"
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent outline-none transition"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Link href="/student/forgot-password" className="text-sm text-purple-600 hover:text-purple-800">
                    Forgot password?
                  </Link>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
                >
                  {loading ? 'Signing in...' : 'Sign In'}
                </button>
              </form>

              <div className="mt-6 text-center text-sm text-gray-600">
                First-time approved student?{' '}
                <Link href="/student/activate" className="text-purple-700 hover:text-purple-800 font-medium">
                  Set Password
                </Link>
              </div>
            </>
          ) : (
            <>
              <AccountRequestForm
                role="STUDENT"
                title="Request Student Account"
                description="Fill your details and submit for admin approval."
                inputFocusClassName="focus:ring-2 focus:ring-purple-600"
                buttonClassName="bg-purple-600 hover:bg-purple-700"
              />

              <div className="mt-6 text-center text-sm text-gray-600">
                Approved already?{' '}
                <Link href="/student/activate" className="text-purple-700 hover:text-purple-800 font-medium">
                  Set Password
                </Link>
              </div>
            </>
          )}
        </div>

        {/* Back to Home */}
        <div className="mt-6 text-center">
          <Link href="/" className="text-white hover:text-purple-100 text-sm">
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
