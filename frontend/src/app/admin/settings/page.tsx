'use client';

import { useEffect, useState } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';

export default function SettingsPage() {
  const [settings, setSettings] = useState({
    schoolName: 'Fourier International School',
    email: 'admin@fourierschool.com',
    phone: '+2349035090858',
    address: 'Lagos, Nigeria',
    currentTerm: 'TERM1',
    currentYear: 2026,
  });
  const [smtpSettings, setSmtpSettings] = useState({
    smtpHost: '',
    smtpPort: 587,
    smtpUser: '',
    smtpPass: '',
    fromEmail: ''
  });
  const [smtpLoading, setSmtpLoading] = useState(true);
  const [smtpSaving, setSmtpSaving] = useState(false);
  const [smtpMessage, setSmtpMessage] = useState('');
  const [smtpError, setSmtpError] = useState('');
  const [hasStoredPassword, setHasStoredPassword] = useState(false);
  const [configuredForDelivery, setConfiguredForDelivery] = useState(false);
  const [inviteData, setInviteData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: ''
  });
  const [inviteLoading, setInviteLoading] = useState(false);
  const [inviteError, setInviteError] = useState('');
  const [inviteSuccess, setInviteSuccess] = useState('');

  const handleSave = () => {
    alert('Settings saved successfully!');
  };

  useEffect(() => {
    const loadEmailSettings = async () => {
      const token = localStorage.getItem('adminToken');
      if (!token) {
        setSmtpLoading(false);
        setSmtpError('Please login as admin to configure email delivery.');
        return;
      }

      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/admin/email-settings`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        const result = await response.json();
        if (!response.ok || !result.success) {
          throw new Error(result.error || 'Failed to load email settings');
        }

        const data = result.data || {};
        setSmtpSettings({
          smtpHost: data.smtpHost || 'smtp.resend.com',
          smtpPort: Number(data.smtpPort || 587),
          smtpUser: data.smtpUser || '',
          smtpPass: '',
          fromEmail: data.fromEmail || ''
        });
        setHasStoredPassword(Boolean(data.hasPassword));
        setConfiguredForDelivery(Boolean(data.configuredForDelivery));
      } catch (error: any) {
        setSmtpError(error?.message || 'Unable to load email settings');
      } finally {
        setSmtpLoading(false);
      }
    };

    loadEmailSettings();
  }, []);

  const handleSaveEmailSettings = async () => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      setSmtpError('Please login as admin to save email settings.');
      return;
    }

    setSmtpSaving(true);
    setSmtpError('');
    setSmtpMessage('');

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/admin/email-settings`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(smtpSettings)
      });

      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Failed to save email settings');
      }

      const data = result.data || {};
      setSmtpSettings((prev) => ({
        ...prev,
        smtpPass: ''
      }));
      setHasStoredPassword(Boolean(data.hasPassword));
      setConfiguredForDelivery(Boolean(data.configuredForDelivery));
      setSmtpMessage(result.message || 'Email delivery settings saved successfully.');
    } catch (error: any) {
      setSmtpError(error?.message || 'Failed to save email settings');
    } finally {
      setSmtpSaving(false);
    }
  };

  const handleInviteAdmin = async (event: React.FormEvent) => {
    event.preventDefault();
    const token = localStorage.getItem('adminToken');
    if (!token) {
      setInviteError('Please login as admin to invite another admin.');
      return;
    }

    setInviteLoading(true);
    setInviteError('');
    setInviteSuccess('');

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/admin/invite-admin`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(inviteData)
      });

      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Failed to send admin invite');
      }

      setInviteSuccess(result.message || 'Admin invite sent successfully.');
      setInviteData({ firstName: '', lastName: '', email: '', phone: '' });
    } catch (error: any) {
      setInviteError(error?.message || 'Failed to send admin invite');
    } finally {
      setInviteLoading(false);
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
          <p className="text-gray-600 mt-1">Configure school and system settings</p>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-6">School Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">School Name</label>
              <input
                type="text"
                value={settings.schoolName}
                onChange={(e) => setSettings({ ...settings, schoolName: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
              <input
                type="email"
                value={settings.email}
                onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
              <input
                type="tel"
                value={settings.phone}
                onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
              <input
                type="text"
                value={settings.address}
                onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600"
              />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-6">Academic Settings</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Current Term</label>
              <select
                value={settings.currentTerm}
                onChange={(e) => setSettings({ ...settings, currentTerm: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600"
              >
                <option value="TERM1">First Term</option>
                <option value="TERM2">Second Term</option>
                <option value="TERM3">Third Term</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Academic Year</label>
              <input
                type="number"
                value={settings.currentYear}
                onChange={(e) => setSettings({ ...settings, currentYear: parseInt(e.target.value) })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600"
              />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <div id="invite-admin" className="flex flex-col gap-1 mb-6">
            <h2 className="text-xl font-semibold text-gray-800">Invite Admin</h2>
            <p className="text-sm text-gray-600">Only logged-in admins can invite new admins. The invitee receives a secure activation email.</p>
          </div>

          {inviteError && (
            <div className="mb-4 p-3 rounded-lg border border-red-200 bg-red-50 text-red-700 text-sm">{inviteError}</div>
          )}

          {inviteSuccess && (
            <div className="mb-4 p-3 rounded-lg border border-green-200 bg-green-50 text-green-700 text-sm">{inviteSuccess}</div>
          )}

          <form onSubmit={handleInviteAdmin} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">First Name</label>
              <input
                type="text"
                required
                value={inviteData.firstName}
                onChange={(event) => setInviteData((prev) => ({ ...prev, firstName: event.target.value }))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600"
                placeholder="First name"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Last Name</label>
              <input
                type="text"
                required
                value={inviteData.lastName}
                onChange={(event) => setInviteData((prev) => ({ ...prev, lastName: event.target.value }))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600"
                placeholder="Last name"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
              <input
                type="email"
                required
                value={inviteData.email}
                onChange={(event) => setInviteData((prev) => ({ ...prev, email: event.target.value }))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600"
                placeholder="admin@fourierschool.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Phone (Optional)</label>
              <input
                type="tel"
                value={inviteData.phone}
                onChange={(event) => setInviteData((prev) => ({ ...prev, phone: event.target.value }))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600"
                placeholder="Phone"
              />
            </div>

            <div className="md:col-span-2 flex justify-end">
              <button
                type="submit"
                disabled={inviteLoading}
                className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg transition disabled:opacity-60"
              >
                {inviteLoading ? 'Sending Invite...' : 'Send Admin Invite'}
              </button>
            </div>
          </form>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex flex-col gap-1 mb-6">
            <h2 className="text-xl font-semibold text-gray-800">Email Delivery Settings</h2>
            <p className="text-sm text-gray-600">Set this once so activation and notification emails send automatically for all users.</p>
            <p className={`text-sm font-medium ${configuredForDelivery ? 'text-green-600' : 'text-amber-600'}`}>
              Status: {configuredForDelivery ? 'Configured for real delivery' : 'Not configured for real delivery'}
            </p>
          </div>

          {smtpError && (
            <div className="mb-4 p-3 rounded-lg border border-red-200 bg-red-50 text-red-700 text-sm">{smtpError}</div>
          )}

          {smtpMessage && (
            <div className="mb-4 p-3 rounded-lg border border-green-200 bg-green-50 text-green-700 text-sm">{smtpMessage}</div>
          )}

          {smtpLoading ? (
            <p className="text-sm text-gray-500">Loading email settings...</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">SMTP Host</label>
                <input
                  type="text"
                  value={smtpSettings.smtpHost}
                  onChange={(e) => setSmtpSettings({ ...smtpSettings, smtpHost: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600"
                  placeholder="smtp.resend.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">SMTP Port</label>
                <input
                  type="number"
                  value={smtpSettings.smtpPort}
                  onChange={(e) => setSmtpSettings({ ...smtpSettings, smtpPort: parseInt(e.target.value || '587', 10) || 587 })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600"
                  placeholder="587"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">SMTP Username</label>
                <input
                  type="text"
                  value={smtpSettings.smtpUser}
                  onChange={(e) => setSmtpSettings({ ...smtpSettings, smtpUser: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600"
                  placeholder="resend"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">SMTP Password / Key</label>
                <input
                  type="password"
                  value={smtpSettings.smtpPass}
                  onChange={(e) => setSmtpSettings({ ...smtpSettings, smtpPass: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600"
                  placeholder={hasStoredPassword ? 'Saved (enter new value only to change)' : 'Enter SMTP password/key'}
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Sender Email (From)</label>
                <input
                  type="text"
                  value={smtpSettings.fromEmail}
                  onChange={(e) => setSmtpSettings({ ...smtpSettings, fromEmail: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600"
                  placeholder='Fourier School <admin@fourierschool.com>'
                />
              </div>

              <div className="md:col-span-2 flex justify-end">
                <button
                  onClick={handleSaveEmailSettings}
                  disabled={smtpSaving}
                  className="px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white font-medium rounded-lg transition disabled:opacity-60"
                >
                  {smtpSaving ? 'Saving...' : 'Save Email Settings'}
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-end">
          <button
            onClick={handleSave}
            className="px-8 py-3 bg-purple-600 hover:bg-purple-700 text-white font-medium rounded-lg transition"
          >
            Save Settings
          </button>
        </div>
      </div>
    </AdminLayout>
  );
}
