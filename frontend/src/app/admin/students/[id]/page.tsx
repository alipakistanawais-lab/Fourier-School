'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import AdminLayout from '@/components/admin/AdminLayout';

interface Student {
  id: string;
  studentNumber: string;
  firstName: string;
  lastName: string;
  currentGrade: string;
  section?: string | null;
  gender: string;
  dateOfBirth: string;
  address: string;
  guardianName: string;
  guardianEmail: string;
  guardianPhone: string;
  status: string;
  enrollmentDate: string;
}

export default function StudentDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [student, setStudent] = useState<Student | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStudent = async () => {
      try {
        const token = localStorage.getItem('adminToken');
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/students/${params.id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (response.ok) {
          const result = await response.json();
          setStudent(result.data);
        }
      } catch (error) {
        console.error('Error fetching student details:', error);
      } finally {
        setLoading(false);
      }
    };

    if (params.id) {
      loadStudent();
    }
  }, [params.id]);

  if (loading) {
    return (
      <AdminLayout>
        <div className="p-10 text-center text-gray-500">Loading student details...</div>
      </AdminLayout>
    );
  }

  if (!student) {
    return (
      <AdminLayout>
        <div className="p-10 text-center">
          <p className="text-red-600 mb-4">Student not found.</p>
          <button onClick={() => router.push('/admin/students')} className="px-4 py-2 bg-purple-800 text-white rounded-lg">
            Back to Students
          </button>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <button onClick={() => router.push('/admin/students')} className="text-purple-800 font-medium">
          ← Back to Students
        </button>

        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {student.firstName} {student.lastName}
          </h1>
          <p className="text-gray-600">Student Number: {student.studentNumber}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100 space-y-2">
            <h2 className="text-lg font-bold text-gray-900 mb-2">Academic</h2>
            <p><strong>Grade:</strong> {student.currentGrade}</p>
            <p><strong>Section:</strong> {student.section || 'N/A'}</p>
            <p><strong>Status:</strong> {student.status}</p>
            <p><strong>Enrollment:</strong> {new Date(student.enrollmentDate).toLocaleDateString()}</p>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100 space-y-2">
            <h2 className="text-lg font-bold text-gray-900 mb-2">Guardian</h2>
            <p><strong>Name:</strong> {student.guardianName}</p>
            <p><strong>Email:</strong> {student.guardianEmail}</p>
            <p><strong>Phone:</strong> {student.guardianPhone}</p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100 space-y-2">
          <h2 className="text-lg font-bold text-gray-900 mb-2">Personal Information</h2>
          <p><strong>Gender:</strong> {student.gender}</p>
          <p><strong>Date of Birth:</strong> {new Date(student.dateOfBirth).toLocaleDateString()}</p>
          <p><strong>Address:</strong> {student.address}</p>
        </div>
      </div>
    </AdminLayout>
  );
}
