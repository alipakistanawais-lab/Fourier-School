'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import AdminLayout from '@/components/admin/AdminLayout';

interface Application {
  id: string;
  applicationNumber: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: string;
  grade: string;
  address: string;
  guardianName: string;
  guardianEmail: string;
  guardianPhone: string;
  fatherName: string;
  motherName: string;
  fatherOccupation: string;
  motherOccupation: string;
  phone: string;
  email: string;
  emergencyContact: string;
  previousSchool: string;
  currentGrade: string;
  academicStrengths: string;
  medicalInfo: string;
  hearAboutUs: string;
  educationalGoals: string;
  preferredStartDate: string;
  status: string;
  submittedAt: string;
  reviewedAt: string | null;
  reviewedBy: string | null;
  notes: string;
}

export default function ApplicationDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [application, setApplication] = useState<Application | null>(null);
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [enrolling, setEnrolling] = useState(false);

  useEffect(() => {
    if (params.id) {
      fetchApplication();
    }
  }, [params.id]);

  const fetchApplication = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/applications/${params.id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const result = await response.json();
        setApplication(result.data);
        setNotes(result.data.notes || '');
      }
    } catch (error) {
      console.error('Error fetching application:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (newStatus: string) => {
    if (!application) return;

    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/applications/${application.id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (response.ok) {
        fetchApplication();
      }
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const handleSaveNotes = async () => {
    if (!application) return;

    setSaving(true);
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/applications/${application.id}/notes`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ notes }),
      });

      if (response.ok) {
        alert('Notes saved successfully!');
        fetchApplication();
      }
    } catch (error) {
      console.error('Error saving notes:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleEnrollStudent = async () => {
    if (!application) return;

    if (!confirm(`Are you sure you want to enroll ${application.firstName} ${application.lastName}?`)) {
      return;
    }

    setEnrolling(true);
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/students/enroll/${application.id}`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (response.ok) {
        alert(`Student enrolled successfully! Student Number: ${result.data.studentNumber}`);
        router.push('/admin/students');
      } else {
        alert(result.error || 'Failed to enroll student');
      }
    } catch (error) {
      console.error('Error enrolling student:', error);
      alert('Error enrolling student');
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="animate-spin w-12 h-12 border-4 border-purple-800 border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-gray-600">Loading application...</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  if (!application) {
    return (
      <AdminLayout>
        <div className="text-center py-12">
          <p className="text-red-600">Application not found</p>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <button
              onClick={() => router.back()}
              className="text-purple-800 hover:text-purple-900 font-medium mb-2"
            >
              ← Back to Applications
            </button>
            <h1 className="text-3xl font-bold text-gray-900">
              Application {application.applicationNumber}
            </h1>
            <p className="text-gray-600 mt-1">
              Submitted on {new Date(application.submittedAt).toLocaleDateString()}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`px-4 py-2 rounded-full text-sm font-semibold ${
                application.status === 'PENDING'
                  ? 'bg-yellow-100 text-yellow-800'
                  : application.status === 'APPROVED'
                  ? 'bg-green-100 text-green-800'
                  : 'bg-red-100 text-red-800'
              }`}
            >
              {application.status}
            </span>
          </div>
        </div>

        {/* Status Actions */}
        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
          <h3 className="font-bold text-lg mb-4">Application Status</h3>
          <div className="flex gap-3">
            <button
              onClick={() => handleStatusChange('PENDING')}
              className={`px-6 py-3 rounded-lg font-medium transition ${
                application.status === 'PENDING'
                  ? 'bg-yellow-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-yellow-100'
              }`}
            >
              ⏳ Mark as Pending
            </button>
            <button
              onClick={() => handleStatusChange('APPROVED')}
              className={`px-6 py-3 rounded-lg font-medium transition ${
                application.status === 'APPROVED'
                  ? 'bg-green-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-green-100'
              }`}
            >
              ✅ Approve Application
            </button>
            <button
              onClick={() => handleStatusChange('REJECTED')}
              className={`px-6 py-3 rounded-lg font-medium transition ${
                application.status === 'REJECTED'
                  ? 'bg-red-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-red-100'
              }`}
            >
              ❌ Reject Application
            </button>
          </div>
          
          {/* Enroll Student Button - Only show for APPROVED applications */}
          {application.status === 'APPROVED' && (
            <div className="mt-6 pt-6 border-t border-gray-200">
              <h3 className="font-bold text-lg mb-3 text-purple-800">Enrollment</h3>
              <p className="text-gray-600 text-sm mb-4">
                This application has been approved. Enroll the student to create their official student record.
              </p>
              <button
                onClick={handleEnrollStudent}
                disabled={enrolling}
                className="bg-purple-800 hover:bg-purple-900 text-white px-8 py-3 rounded-lg font-bold transition disabled:bg-purple-400 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {enrolling ? (
                  <>
                    <span className="animate-spin w-5 h-5 border-3 border-white border-t-transparent rounded-full"></span>
                    Enrolling...
                  </>
                ) : (
                  <>
                    🎓 Enroll Student
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        {/* Student Information */}
        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
          <h3 className="font-bold text-lg mb-4 text-purple-800">Student Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-500">First Name</label>
              <p className="text-gray-900 font-medium">{application.firstName}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-500">Last Name</label>
              <p className="text-gray-900 font-medium">{application.lastName}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-500">Date of Birth</label>
              <p className="text-gray-900 font-medium">
                {new Date(application.dateOfBirth).toLocaleDateString()}
              </p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-500">Gender</label>
              <p className="text-gray-900 font-medium">{application.gender}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-500">Grade Applying For</label>
              <p className="text-gray-900 font-medium">{application.grade.toUpperCase()}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-500">Previous School</label>
              <p className="text-gray-900 font-medium">{application.previousSchool || 'N/A'}</p>
            </div>
            <div className="md:col-span-2">
              <label className="text-sm font-medium text-gray-500">Address</label>
              <p className="text-gray-900 font-medium">{application.address}</p>
            </div>
          </div>
        </div>

        {/* Guardian Information */}
        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
          <h3 className="font-bold text-lg mb-4 text-purple-800">Guardian/Parent Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-500">Guardian Name</label>
              <p className="text-gray-900 font-medium">{application.guardianName}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-500">Guardian Email</label>
              <p className="text-gray-900 font-medium">{application.guardianEmail}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-500">Guardian Phone</label>
              <p className="text-gray-900 font-medium">{application.guardianPhone}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-500">Emergency Contact</label>
              <p className="text-gray-900 font-medium">{application.emergencyContact}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-500">Father's Name</label>
              <p className="text-gray-900 font-medium">{application.fatherName || 'N/A'}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-500">Mother's Name</label>
              <p className="text-gray-900 font-medium">{application.motherName || 'N/A'}</p>
            </div>
          </div>
        </div>

        {/* Medical Information */}
        {application.medicalInfo && (
          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
            <h3 className="font-bold text-lg mb-4 text-purple-800">Medical Information</h3>
            <p className="text-gray-900">{application.medicalInfo}</p>
          </div>
        )}

        {/* Admin Notes */}
        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
          <h3 className="font-bold text-lg mb-4 text-purple-800">Admin Notes</h3>
          <textarea
            className="w-full h-32 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent outline-none resize-none"
            placeholder="Add notes about this application..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
          <button
            onClick={handleSaveNotes}
            disabled={saving}
            className="mt-3 bg-purple-800 hover:bg-purple-900 text-white px-6 py-2 rounded-lg font-medium transition disabled:bg-purple-400"
          >
            {saving ? 'Saving...' : 'Save Notes'}
          </button>
        </div>
      </div>
    </AdminLayout>
  );
}
