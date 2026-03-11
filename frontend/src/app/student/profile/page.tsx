'use client';

import { useEffect, useState } from 'react';
import StudentLayout from '@/components/student/StudentLayout';

export default function StudentProfile() {
  const [student, setStudent] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    address: '',
  });
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');
  const [linkedParents, setLinkedParents] = useState<Array<{ id: string; parentName: string; parentEmail: string; active: boolean }>>([]);

  const hydrateFromStorage = () => {
    try {
      const userRaw = localStorage.getItem('studentUser');
      const recordRaw = localStorage.getItem('studentRecord');
      const user = userRaw ? JSON.parse(userRaw) : null;
      const studentRecord = recordRaw ? JSON.parse(recordRaw) : null;

      if (user || studentRecord) {
        setStudent((prev) => ({
          ...prev,
          firstName: user?.firstName || prev.firstName,
          lastName: user?.lastName || prev.lastName,
          email: user?.email || prev.email,
          phone: user?.phone || prev.phone,
          dateOfBirth: studentRecord?.dateOfBirth || prev.dateOfBirth,
          address: studentRecord?.address || prev.address
        }));
      }
    } catch {
      // Ignore localStorage parse issues
    }
  };

  useEffect(() => {
    hydrateFromStorage();
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem('studentToken');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/profile`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!response.ok) {
        setStatus('Could not refresh profile from server. Showing saved data.');
        return;
      }

      const result = await response.json();
      const user = result.data?.user;
      const studentRecord = result.data?.student;

      setStudent({
        firstName: user?.firstName || studentRecord?.firstName || '',
        lastName: user?.lastName || studentRecord?.lastName || '',
        email: user?.email || '',
        phone: user?.phone || studentRecord?.guardianPhone || '',
        dateOfBirth: studentRecord?.dateOfBirth || '',
        address: studentRecord?.address || ''
      });

      if (user) {
        localStorage.setItem('studentUser', JSON.stringify(user));
      }
      if (studentRecord) {
        localStorage.setItem('studentRecord', JSON.stringify(studentRecord));
      }

      const linkedResponse = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/student/linked-parents`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (linkedResponse.ok) {
        const linkedResult = await linkedResponse.json();
        setLinkedParents(Array.isArray(linkedResult?.data) ? linkedResult.data : []);
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      setStatus('Could not refresh profile from server. Showing saved data.');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      const token = localStorage.getItem('studentToken');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/profile`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          firstName: student.firstName,
          lastName: student.lastName,
          phone: student.phone,
          address: student.address
        })
      });

      if (response.ok) {
        const result = await response.json();
        if (result.data?.user) {
          localStorage.setItem('studentUser', JSON.stringify(result.data.user));
        }
        if (result.data?.student) {
          localStorage.setItem('studentRecord', JSON.stringify(result.data.student));
        }
        setStatus('Profile updated successfully.');
      } else {
        setStatus('Failed to update profile.');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      setStatus('An error occurred. Please try again.');
    }
  };

  return (
    <StudentLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Profile</h1>
          <p className="text-gray-600 mt-1">View and update your personal information</p>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-8">
          {loading && (
            <p className="text-sm text-gray-500 mb-4">Loading profile...</p>
          )}
          {status && (
            <p className="text-sm text-purple-700 mb-4">{status}</p>
          )}
          <div className="flex items-center gap-6 mb-8">
            <div className="w-24 h-24 bg-purple-600 rounded-full flex items-center justify-center text-white text-4xl font-bold">
              {(student.firstName?.[0] || '').toUpperCase()}{(student.lastName?.[0] || '').toUpperCase()}
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">{student.firstName} {student.lastName}</h2>
              <p className="text-gray-600">{student.email}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">First Name</label>
              <input
                type="text"
                value={student.firstName}
                onChange={(e) => setStudent({ ...student, firstName: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Last Name</label>
              <input
                type="text"
                value={student.lastName}
                onChange={(e) => setStudent({ ...student, lastName: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
              <input
                type="email"
                value={student.email}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50"
                disabled
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
              <input
                type="tel"
                value={student.phone}
                onChange={(e) => setStudent({ ...student, phone: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Date of Birth</label>
              <input
                type="date"
                value={student.dateOfBirth}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50"
                disabled
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
              <input
                type="text"
                value={student.address}
                onChange={(e) => setStudent({ ...student, address: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600"
              />
            </div>
          </div>

          <div className="mt-8 flex justify-end gap-4">
            <button className="px-6 py-3 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition">
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-medium rounded-lg transition"
            >
              Save Changes
            </button>
          </div>

          <div className="mt-8 pt-6 border-t border-gray-200">
            <h3 className="text-lg font-semibold text-gray-800 mb-3">Linked Parents</h3>
            {linkedParents.length === 0 ? (
              <p className="text-sm text-gray-500">No linked parent accounts yet.</p>
            ) : (
              <div className="space-y-2">
                {linkedParents.map((parent) => (
                  <div key={parent.id} className="flex items-center justify-between border border-gray-200 rounded-lg px-3 py-2">
                    <div>
                      <p className="font-medium text-gray-800">{parent.parentName}</p>
                      <p className="text-sm text-gray-600">{parent.parentEmail}</p>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${parent.active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                      {parent.active ? 'ACTIVE' : 'INACTIVE'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </StudentLayout>
  );
}
