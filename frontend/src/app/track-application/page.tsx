'use client';

import { useState } from 'react';
import Layout from '@/components/layout/Layout';

interface Application {
  applicationNumber: string;
  firstName: string;
  lastName: string;
  grade: string;
  status: string;
  submittedAt: string;
  reviewedAt: string | null;
}

export default function TrackApplicationPage() {
  const [applicationNumber, setApplicationNumber] = useState('');
  const [email, setEmail] = useState('');
  const [application, setApplication] = useState<Application | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setApplication(null);
    setLoading(true);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/applications/track?number=${encodeURIComponent(applicationNumber)}&email=${encodeURIComponent(email)}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch application');
      }

      setApplication(data.data);
    } catch (err: any) {
      setError(err.message || 'Application not found. Please check your application/student number and guardian email.');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 'text-yellow-700 bg-yellow-100 border-yellow-300';
      case 'APPROVED':
        return 'text-green-700 bg-green-100 border-green-300';
      case 'REJECTED':
        return 'text-red-700 bg-red-100 border-red-300';
      default:
        return 'text-gray-700 bg-gray-100 border-gray-300';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'PENDING':
        return '⏳';
      case 'APPROVED':
        return '✅';
      case 'REJECTED':
        return '❌';
      default:
        return '📝';
    }
  };

  const getStatusMessage = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 'Your application is currently under review. Our admissions team will contact you soon.';
      case 'APPROVED':
        return 'Congratulations! Your application has been approved. Check your email for next steps.';
      case 'REJECTED':
        return 'Unfortunately, your application was not approved at this time. Please contact our admissions office for more information.';
      default:
        return '';
    }
  };

  return (
    <Layout>
      <div className="bg-gradient-to-br from-purple-50 to-white pt-12 pb-16">
        <div className="container mx-auto px-4 max-w-4xl">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Track Your Application
            </h1>
            <p className="text-lg text-gray-600">
              Enter your application number or student number and guardian email to check your status
            </p>
          </div>

          {/* Search Form */}
          <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="applicationNumber" className="block text-sm font-semibold text-gray-700 mb-2">
                  Application Number or Student Number
                </label>
                <input
                  type="text"
                  id="applicationNumber"
                  required
                  placeholder="e.g., FIS20260001 or STU-2024-001"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent outline-none text-lg font-mono"
                  value={applicationNumber}
                  onChange={(e) => setApplicationNumber(e.target.value.trim())}
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-2">
                  Guardian Email Address
                </label>
                <input
                  type="email"
                  id="email"
                  required
                  placeholder="admin@fourierschool.com"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent outline-none text-lg"
                  value={email}
                  onChange={(e) => setEmail(e.target.value.trim())}
                />
              </div>

              {error && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-red-600 text-sm">{error}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-purple-800 hover:bg-purple-900 text-white py-4 rounded-lg font-bold text-lg transition disabled:bg-purple-400 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="animate-spin w-5 h-5 border-3 border-white border-t-transparent rounded-full"></span>
                    Searching...
                  </span>
                ) : (
                  '🔍 Track Application'
                )}
              </button>
            </form>
          </div>

          {/* Application Status Result */}
          {application && (
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
              {/* Status Header */}
              <div className="bg-gradient-to-r from-purple-800 to-purple-600 p-8 text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-purple-200 text-sm mb-1">Application Number</p>
                    <h2 className="text-3xl font-bold font-mono">{application.applicationNumber}</h2>
                  </div>
                  <div className="text-6xl">{getStatusIcon(application.status)}</div>
                </div>
              </div>

              {/* Status Badge */}
              <div className="p-8">
                <div className={`inline-block px-6 py-3 rounded-full border-2 font-bold text-xl mb-6 ${getStatusColor(application.status)}`}>
                  {application.status}
                </div>

                {/* Status Message */}
                <p className="text-lg text-gray-700 mb-8">
                  {getStatusMessage(application.status)}
                </p>

                {/* Application Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-gray-200">
                  <div>
                    <p className="text-sm text-gray-500 font-medium mb-1">Student Name</p>
                    <p className="text-lg font-semibold text-gray-900">
                      {application.firstName} {application.lastName}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500 font-medium mb-1">Grade</p>
                    <p className="text-lg font-semibold text-gray-900">
                      {application.grade.toUpperCase()}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500 font-medium mb-1">Submitted Date</p>
                    <p className="text-lg font-semibold text-gray-900">
                      {new Date(application.submittedAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </p>
                  </div>

                  {application.reviewedAt && (
                    <div>
                      <p className="text-sm text-gray-500 font-medium mb-1">Reviewed Date</p>
                      <p className="text-lg font-semibold text-gray-900">
                        {new Date(application.reviewedAt).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </p>
                    </div>
                  )}
                </div>

                {/* Next Steps */}
                {application.status === 'APPROVED' && (
                  <div className="mt-8 p-6 bg-green-50 border border-green-200 rounded-lg">
                    <h3 className="font-bold text-green-900 mb-3 flex items-center gap-2">
                      <span>🎉</span>
                      Next Steps
                    </h3>
                    <ul className="space-y-2 text-green-800">
                      <li className="flex items-start gap-2">
                        <span className="text-green-600 mt-1">1.</span>
                        <span>Check your email for enrollment instructions</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-green-600 mt-1">2.</span>
                        <span>Prepare required documents for enrollment</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-green-600 mt-1">3.</span>
                        <span>Wait for our admissions team to contact you</span>
                      </li>
                    </ul>
                  </div>
                )}

                {application.status === 'PENDING' && (
                  <div className="mt-8 p-6 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <h3 className="font-bold text-yellow-900 mb-3 flex items-center gap-2">
                      <span>⏳</span>
                      What's Happening
                    </h3>
                    <ul className="space-y-2 text-yellow-800">
                      <li className="flex items-start gap-2">
                        <span className="text-yellow-600">•</span>
                        <span>Our admissions team is reviewing your application</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-yellow-600">•</span>
                        <span>You will be notified via email once a decision is made</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-yellow-600">•</span>
                        <span>Typical review time is 3-5 business days</span>
                      </li>
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Help Section */}
          <div className="mt-12 bg-purple-50 rounded-xl p-8 text-center">
            <h3 className="text-xl font-bold text-purple-900 mb-3">Need Help?</h3>
            <p className="text-purple-800 mb-4">
              If you have any questions about your application, please contact our admissions office.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="mailto:admin@fourierschool.com"
                className="inline-flex items-center justify-center gap-2 bg-purple-800 hover:bg-purple-900 text-white px-6 py-3 rounded-lg font-medium transition"
              >
                📧 Email Us
              </a>
              <a
                href="tel:+2349035090858"
                className="inline-flex items-center justify-center gap-2 bg-white hover:bg-gray-50 text-purple-800 px-6 py-3 rounded-lg font-medium border-2 border-purple-800 transition"
              >
                📞 Call Us
              </a>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
