'use client';

import { useState } from 'react';
import Link from 'next/link';

interface RoleForgotPasswordFormProps {
  role: 'ADMIN' | 'TEACHER' | 'STUDENT' | 'PARENT';
  loginHref: string;
  title: string;
  description: string;
  placeholder: string;
  focusRingClass: string;
  buttonClass: string;
  buttonHoverClass: string;
  linkClass: string;
}

export default function RoleForgotPasswordForm({
  role,
  loginHref,
  title,
  description,
  placeholder,
  focusRingClass,
  buttonClass,
  buttonHoverClass,
  linkClass,
}: RoleForgotPasswordFormProps) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [devResetLink, setDevResetLink] = useState('');

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    setDevResetLink('');

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, role }),
      });

      const result = await response.json();
      if (!response.ok || !result?.success) {
        throw new Error(result?.error || 'Unable to request password reset.');
      }

      setSuccess(result?.message || 'If your account exists, a reset link has been sent to your email.');
      const resetUrl = String(result?.data?.resetUrl || '').trim();
      if (resetUrl) {
        setDevResetLink(resetUrl);
      }
    } catch (requestError: any) {
      setError(requestError?.message || 'Unable to request password reset.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">{title}</h1>
      <p className="text-sm text-gray-600 mb-6">{description}</p>

      {error && (
        <div className="mb-4 p-3 rounded-lg border border-red-200 bg-red-50 text-red-700 text-sm">{error}</div>
      )}

      {success && (
        <div className="mb-4 p-3 rounded-lg border border-green-200 bg-green-50 text-green-700 text-sm">{success}</div>
      )}

      {devResetLink && (
        <div className="mb-4 p-3 rounded-lg border border-amber-200 bg-amber-50 text-amber-800 text-sm">
          Development reset link:{' '}
          <a href={devResetLink} className="underline break-all">
            {devResetLink}
          </a>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder={placeholder}
            className={`w-full px-4 py-3 border border-gray-300 rounded-lg ${focusRingClass} focus:border-transparent outline-none`}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className={`w-full py-3 text-white rounded-lg font-semibold transition disabled:opacity-60 ${buttonClass} ${buttonHoverClass}`}
        >
          {loading ? 'Submitting...' : 'Send Reset Link'}
        </button>
      </form>

      <div className="mt-6 text-center text-sm text-gray-600">
        <Link href={loginHref} className={`font-medium ${linkClass}`}>
          Back to Login
        </Link>
      </div>
    </div>
  );
}
