'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function AdminLogin() {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [loginData, setLoginData] = useState({
    email: '',
    password: ''
  });
  const [signupData, setSignupData] = useState({
    firstName: 'Official',
    lastName: 'Admin',
    email: ''
  });
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(loginData),
      });

      const data = await response.json();

      if (!response.ok) {
        if (data?.code === 'PASSWORD_SETUP_REQUIRED' && data?.data?.passwordSetupToken && data?.data?.email) {
          const firstLoginUrl = `/admin/first-login?token=${encodeURIComponent(data.data.passwordSetupToken)}&email=${encodeURIComponent(data.data.email)}`;
          router.push(firstLoginUrl);
          return;
        }
        throw new Error(data.error || 'Login failed');
      }

      const role = data?.data?.user?.role;
      if (!role || (role !== 'ADMIN' && role !== 'SUPER_ADMIN')) {
        throw new Error('Access denied. Admin account required.');
      }

      // Store token in localStorage
      localStorage.setItem('adminToken', data.data.accessToken);
      localStorage.setItem('adminUser', JSON.stringify(data.data.user));

      // Redirect to admin dashboard
      router.push('/admin/dashboard');
    } catch (err: any) {
      setError(err.message || 'An error occurred during login');
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/auth/admin/create-account`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(signupData),
      });

      const data = await response.json();

      if (!response.ok || !data?.success) {
        throw new Error(data?.error || 'Failed to request admin verification');
      }

      setSuccess(data?.message || 'Verification email sent. Check admin@fourierschool.com for the secure password setup link.');
    } catch (err: any) {
      setError(err.message || 'Failed to request admin verification');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-purple-600 flex items-center justify-center px-4 py-8">
      <div className="max-w-md w-full">
        {/* Logo/Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-white rounded-full mb-4 overflow-hidden">
            <img src="/images/logo1.jpg" alt="Fourier School Logo" className="w-16 h-16 object-contain" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Fourier International School</h1>
          <p className="text-purple-200">Admin Portal</p>
        </div>

        {/* Auth Form */}
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <div className="inline-flex w-full rounded-lg border border-gray-200 p-1 mb-6">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
                setSuccess('');
              }}
              className={`w-1/2 py-2 rounded-md text-sm font-semibold transition ${mode === 'login' ? 'bg-purple-700 text-white' : 'text-gray-700 hover:bg-gray-100'}`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setError('');
                setSuccess('');
              }}
              className={`w-1/2 py-2 rounded-md text-sm font-semibold transition ${mode === 'signup' ? 'bg-purple-700 text-white' : 'text-gray-700 hover:bg-gray-100'}`}
            >
              Sign Up
            </button>
          </div>

          <h2 className="text-2xl font-bold text-gray-800 mb-3">{mode === 'login' ? 'Admin Sign In' : 'Official Admin Sign Up'}</h2>
          <p className="text-sm text-gray-600 mb-6">
            {mode === 'login'
              ? 'Log in with your official admin email and password.'
              : 'Use the official email admin@fourierschool.com to receive a secure password setup link.'}
          </p>

          {success && (
            <div className="mb-4 p-4 bg-emerald-50 border border-emerald-200 rounded-lg">
              <p className="text-emerald-700 text-sm">{success}</p>
            </div>
          )}

          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}

          {mode === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-6">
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
                  value={loginData.email}
                  onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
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
                  value={loginData.password}
                  onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                />
              </div>

              <div className="flex items-center justify-end">
                <Link href="/admin/forgot-password" className="text-sm text-purple-700 hover:text-purple-800">
                  Forgot password?
                </Link>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-purple-800 text-white py-3 rounded-lg font-semibold hover:bg-purple-900 transition disabled:bg-purple-400 disabled:cursor-not-allowed"
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleSignUp} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 mb-2">
                    First Name
                  </label>
                  <input
                    type="text"
                    id="firstName"
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent outline-none transition"
                    value={signupData.firstName}
                    onChange={(e) => setSignupData({ ...signupData, firstName: e.target.value })}
                  />
                </div>
                <div>
                  <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 mb-2">
                    Last Name
                  </label>
                  <input
                    type="text"
                    id="lastName"
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent outline-none transition"
                    value={signupData.lastName}
                    onChange={(e) => setSignupData({ ...signupData, lastName: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="signupEmail" className="block text-sm font-medium text-gray-700 mb-2">
                  Official Admin Email
                </label>
                <input
                  type="email"
                  id="signupEmail"
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent outline-none transition"
                  placeholder="admin@fourierschool.com"
                  value={signupData.email}
                  onChange={(e) => setSignupData({ ...signupData, email: e.target.value })}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-purple-800 text-white py-3 rounded-lg font-semibold hover:bg-purple-900 transition disabled:bg-purple-400 disabled:cursor-not-allowed"
              >
                {loading ? 'Sending verification...' : 'Send Verification Link'}
              </button>
            </form>
          )}

          <div className="mt-6 text-center text-sm text-gray-600 space-y-2">
            {mode === 'login' ? (
              <p>
                New official admin setup?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup');
                    setError('');
                    setSuccess('');
                  }}
                  className="text-purple-700 hover:text-purple-800 font-medium"
                >
                  Sign Up here
                </button>
              </p>
            ) : (
              <p>After setting your password from the email link, return to Login and sign in normally.</p>
            )}
          </div>
        </div>

        <div className="mt-6 text-center">
          <Link href="/" className="text-white hover:text-purple-100 text-sm">
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
