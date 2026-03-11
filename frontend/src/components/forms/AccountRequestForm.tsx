'use client';

import { useState } from 'react';

type RequestRole = 'ADMIN' | 'TEACHER' | 'STUDENT' | 'PARENT';

interface AccountRequestFormProps {
  role: RequestRole;
  title: string;
  description: string;
  buttonClassName: string;
  inputFocusClassName: string;
}

export default function AccountRequestForm({
  role,
  title,
  description,
  buttonClassName,
  inputFocusClassName,
}: AccountRequestFormProps) {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    message: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters long.');
      setLoading(false);
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/account-requests`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          phone: formData.phone,
          password: formData.password,
          message: formData.message,
          role,
        }),
      });

      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Unable to submit request');
      }

      setSuccess('Request submitted successfully. Admin will review your details. After approval, you can login directly with your email and password.');
      setFormData({ firstName: '', lastName: '', email: '', phone: '', password: '', confirmPassword: '', message: '' });
    } catch (submitError: any) {
      setError(submitError?.message || 'Unable to submit request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-2">{title}</h2>
      <p className="text-sm text-gray-600 mb-6">{description}</p>

      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-600 text-sm">{error}</p>
        </div>
      )}

      {success && (
        <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg">
          <p className="text-green-700 text-sm">{success}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <input
            type="text"
            required
            placeholder="First name"
            className={`w-full px-4 py-3 border border-gray-300 rounded-lg ${inputFocusClassName} focus:border-transparent outline-none transition`}
            value={formData.firstName}
            onChange={(event) => setFormData((prev) => ({ ...prev, firstName: event.target.value }))}
          />
          <input
            type="text"
            required
            placeholder="Last name"
            className={`w-full px-4 py-3 border border-gray-300 rounded-lg ${inputFocusClassName} focus:border-transparent outline-none transition`}
            value={formData.lastName}
            onChange={(event) => setFormData((prev) => ({ ...prev, lastName: event.target.value }))}
          />
        </div>

        <input
          type="email"
          required
          placeholder="admin@fourierschool.com"
          className={`w-full px-4 py-3 border border-gray-300 rounded-lg ${inputFocusClassName} focus:border-transparent outline-none transition`}
          value={formData.email}
          onChange={(event) => setFormData((prev) => ({ ...prev, email: event.target.value }))}
        />

        <input
          type="tel"
          placeholder="Phone"
          className={`w-full px-4 py-3 border border-gray-300 rounded-lg ${inputFocusClassName} focus:border-transparent outline-none transition`}
          value={formData.phone}
          onChange={(event) => setFormData((prev) => ({ ...prev, phone: event.target.value }))}
        />

        <input
          type="password"
          required
          minLength={8}
          placeholder="Create password"
          className={`w-full px-4 py-3 border border-gray-300 rounded-lg ${inputFocusClassName} focus:border-transparent outline-none transition`}
          value={formData.password}
          onChange={(event) => setFormData((prev) => ({ ...prev, password: event.target.value }))}
        />

        <input
          type="password"
          required
          minLength={8}
          placeholder="Confirm password"
          className={`w-full px-4 py-3 border border-gray-300 rounded-lg ${inputFocusClassName} focus:border-transparent outline-none transition`}
          value={formData.confirmPassword}
          onChange={(event) => setFormData((prev) => ({ ...prev, confirmPassword: event.target.value }))}
        />

        <textarea
          rows={4}
          placeholder="Tell admin why you need this account (optional)"
          className={`w-full px-4 py-3 border border-gray-300 rounded-lg ${inputFocusClassName} focus:border-transparent outline-none transition`}
          value={formData.message}
          onChange={(event) => setFormData((prev) => ({ ...prev, message: event.target.value }))}
        />

        <button
          type="submit"
          disabled={loading}
          className={`w-full py-3 text-white font-semibold rounded-lg transition disabled:opacity-50 ${buttonClassName}`}
        >
          {loading ? 'Submitting request...' : 'Submit Account Request'}
        </button>
      </form>
    </div>
  );
}
