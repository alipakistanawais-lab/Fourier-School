'use client';

import { useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';

interface RoleResetPasswordFormProps {
  loginHref: string;
  title: string;
  description: string;
  focusRingClass: string;
  buttonClass: string;
  buttonHoverClass: string;
  linkClass: string;
}

export default function RoleResetPasswordForm({
  loginHref,
  title,
  description,
  focusRingClass,
  buttonClass,
  buttonHoverClass,
  linkClass,
}: RoleResetPasswordFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialToken = useMemo(() => String(searchParams.get('token') || ''), [searchParams]);

  const [token, setToken] = useState(initialToken);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, newPassword, confirmPassword }),
      });

      const result = await response.json();
      if (!response.ok || !result?.success) {
        throw new Error(result?.error || 'Unable to reset password.');
      }

      setSuccess(result?.message || 'Password reset successful. Redirecting to login...');
      setTimeout(() => {
        router.push(loginHref);
      }, 1200);
    } catch (requestError: any) {
      setError(requestError?.message || 'Unable to reset password.');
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

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="token" className="block text-sm font-medium text-gray-700 mb-2">Reset Token</label>
          <input
            id="token"
            type="text"
            required
            value={token}
            onChange={(event) => setToken(event.target.value)}
            className={`w-full px-4 py-3 border border-gray-300 rounded-lg ${focusRingClass} focus:border-transparent outline-none`}
          />
        </div>

        <div>
          <label htmlFor="new-password" className="block text-sm font-medium text-gray-700 mb-2">New Password</label>
          <input
            id="new-password"
            type="password"
            required
            minLength={8}
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            className={`w-full px-4 py-3 border border-gray-300 rounded-lg ${focusRingClass} focus:border-transparent outline-none`}
          />
        </div>

        <div>
          <label htmlFor="confirm-password" className="block text-sm font-medium text-gray-700 mb-2">Confirm Password</label>
          <input
            id="confirm-password"
            type="password"
            required
            minLength={8}
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            className={`w-full px-4 py-3 border border-gray-300 rounded-lg ${focusRingClass} focus:border-transparent outline-none`}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className={`w-full py-3 text-white rounded-lg font-semibold transition disabled:opacity-60 ${buttonClass} ${buttonHoverClass}`}
        >
          {loading ? 'Updating...' : 'Update Password'}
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
