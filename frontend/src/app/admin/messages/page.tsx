'use client';

import { useEffect, useMemo, useState } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';

interface Message {
  id: string;
  title: string;
  body: string;
  date: string;
  status: 'READ' | 'UNREAD';
  targetRole: string | null;
  recipientEmail: string | null;
  createdBy?: string | null;
}

export default function MessagesPage() {
  const [sentMessages, setSentMessages] = useState<Message[]>([]);
  const [receivedMessages, setReceivedMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'SENT' | 'RECEIVED'>('SENT');
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
  const [form, setForm] = useState({
    title: '',
    body: '',
    targetRole: 'PARENT',
    recipientEmail: ''
  });
  const [status, setStatus] = useState('');

  useEffect(() => {
    fetchMessages();
  }, []);

  const fetchMessages = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const [sentResponse, inboxResponse] = await Promise.all([
        fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/admin/messages`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/messages/inbox`, {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      if (sentResponse.ok) {
        const sentResult = await sentResponse.json();
        setSentMessages(sentResult.data || []);
      }

      if (inboxResponse.ok) {
        const inboxResult = await inboxResponse.json();
        setReceivedMessages(inboxResult.data || []);
      }
    } catch (error) {
      console.error('Error fetching messages:', error);
    } finally {
      setLoading(false);
    }
  };

  const stats = useMemo(() => {
    const allMessages = [...sentMessages, ...receivedMessages];
    const total = allMessages.length;
    const today = new Date().toISOString().split('T')[0];
    const sentToday = sentMessages.filter((message) => message.date === today).length;
    const unread = receivedMessages.filter((message) => message.status === 'UNREAD').length;
    return { total, sentToday, unread };
  }, [sentMessages, receivedMessages]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setStatus('');

    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/admin/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          title: form.title,
          body: form.body,
          targetRole: form.targetRole,
          recipientEmail: form.recipientEmail || null
        })
      });

      if (response.ok) {
        const result = await response.json();
        setSentMessages((prev) => [result.data, ...prev]);
        setForm({ title: '', body: '', targetRole: 'PARENT', recipientEmail: '' });
        setStatus('Message sent successfully.');
      } else {
        const result = await response.json();
        setStatus(result.error || 'Failed to send message.');
      }
    } catch (error) {
      console.error('Error creating message:', error);
      setStatus('An error occurred. Please try again.');
    }
  };

  const markAsRead = async (messageId: string) => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/messages/${messageId}/read`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.ok) {
        setReceivedMessages((prev) => prev.map((message) => (
          message.id === messageId ? { ...message, status: 'READ' } : message
        )));
      }
    } catch (error) {
      console.error('Error marking message as read:', error);
    }
  };

  const activeMessages = activeTab === 'SENT' ? sentMessages : receivedMessages;

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Messages & Communication</h1>
            <p className="text-gray-600 mt-1">Send announcements and manage communications</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
          <div className="bg-white rounded-xl p-4 sm:p-6 shadow-lg">
            <h3 className="font-semibold text-gray-700 mb-2">Total Messages</h3>
            <p className="text-3xl sm:text-4xl font-bold text-purple-600">{stats.total}</p>
          </div>
          <div className="bg-white rounded-xl p-4 sm:p-6 shadow-lg">
            <h3 className="font-semibold text-gray-700 mb-2">Sent Today</h3>
            <p className="text-3xl sm:text-4xl font-bold text-green-600">{stats.sentToday}</p>
          </div>
          <div className="bg-white rounded-xl p-4 sm:p-6 shadow-lg sm:col-span-2 xl:col-span-1">
            <h3 className="font-semibold text-gray-700 mb-2">Unread</h3>
            <p className="text-3xl sm:text-4xl font-bold text-orange-600">{stats.unread}</p>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 sm:p-6 shadow-lg">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Compose Message</h2>
          {status && <p className="text-sm text-purple-600 mb-4">{status}</p>}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Target Role</label>
                <select
                  value={form.targetRole}
                  onChange={(event) => setForm((prev) => ({ ...prev, targetRole: event.target.value }))}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="PARENT">Parents</option>
                  <option value="STUDENT">Students</option>
                  <option value="TEACHER">Teachers</option>
                  <option value="ADMIN">Admins</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Recipient Email (optional)</label>
                <input
                  type="email"
                  value={form.recipientEmail}
                  onChange={(event) => setForm((prev) => ({ ...prev, recipientEmail: event.target.value }))}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  placeholder="Leave blank to send to all"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
              <input
                type="text"
                value={form.title}
                onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Message</label>
              <textarea
                value={form.body}
                onChange={(event) => setForm((prev) => ({ ...prev, body: event.target.value }))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                rows={4}
                required
              />
            </div>
            <div className="flex justify-end">
              <button type="submit" className="px-6 py-2.5 sm:py-3 bg-purple-600 hover:bg-purple-700 text-white font-medium rounded-lg transition w-full sm:w-auto">
                Send Message
              </button>
            </div>
          </form>
        </div>

        <div className="bg-white rounded-xl p-4 sm:p-6 shadow-lg">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
            <h2 className="text-xl font-bold text-gray-900">Message Center</h2>
            <div className="flex gap-2 w-full sm:w-auto">
              <button
                className={`px-4 py-2 rounded-lg text-sm font-medium flex-1 sm:flex-none ${activeTab === 'SENT' ? 'bg-purple-600 text-white' : 'bg-gray-100 text-gray-700'}`}
                onClick={() => setActiveTab('SENT')}
              >
                Sent
              </button>
              <button
                className={`px-4 py-2 rounded-lg text-sm font-medium flex-1 sm:flex-none ${activeTab === 'RECEIVED' ? 'bg-purple-600 text-white' : 'bg-gray-100 text-gray-700'}`}
                onClick={() => setActiveTab('RECEIVED')}
              >
                Received
              </button>
            </div>
          </div>

          {loading ? (
            <p className="text-sm text-gray-500">Loading messages...</p>
          ) : activeMessages.length === 0 ? (
            <p className="text-sm text-gray-500">No messages found.</p>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="space-y-3">
                {activeMessages.map((message) => (
                  <button
                    key={message.id}
                    onClick={() => {
                      setSelectedMessage(message);
                      if (activeTab === 'RECEIVED' && message.status === 'UNREAD') {
                        markAsRead(message.id);
                      }
                    }}
                    className={`w-full text-left border rounded-lg p-4 hover:border-purple-300 ${message.id === selectedMessage?.id ? 'border-purple-500 bg-purple-50' : 'border-gray-200'}`}
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-gray-900">{message.title}</h3>
                      {activeTab === 'RECEIVED' && (
                        <span className={`text-xs px-2 py-1 rounded-full ${message.status === 'UNREAD' ? 'bg-orange-100 text-orange-700' : 'bg-green-100 text-green-700'}`}>
                          {message.status}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-600 mt-1 line-clamp-2">{message.body}</p>
                    <p className="text-xs text-gray-500 mt-2">{new Date(message.date).toLocaleDateString()} • Target: {message.targetRole || 'N/A'}</p>
                  </button>
                ))}
              </div>

              <div className="border border-gray-200 rounded-lg p-4 min-h-[240px]">
                {!selectedMessage ? (
                  <p className="text-sm text-gray-500">Select a message to view details.</p>
                ) : (
                  <div className="space-y-3">
                    <h3 className="text-lg font-bold text-gray-900">{selectedMessage.title}</h3>
                    <p className="text-xs text-gray-500">
                      {new Date(selectedMessage.date).toLocaleString()} • Target: {selectedMessage.targetRole || 'N/A'}
                    </p>
                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-sm text-gray-700 whitespace-pre-wrap">
                      {selectedMessage.body}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
