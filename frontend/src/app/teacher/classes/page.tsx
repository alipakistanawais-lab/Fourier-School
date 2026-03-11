'use client';

import { useEffect, useState } from 'react';
import TeacherLayout from '@/components/teacher/TeacherLayout';
import Link from 'next/link';
import { getTeacherToken } from '@/lib/teacherSession';

interface Class {
  id: string;
  name: string;
  grade: string;
  section: string;
  capacity: number;
  classTeacher: string;
}

export default function TeacherClassesPage() {
  const [classes, setClasses] = useState<Class[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchClasses();
  }, []);

  const fetchClasses = async () => {
    try {
      setError('');
      const token = getTeacherToken();
      if (!token) {
        setError('Teacher session expired. Please login again.');
        return;
      }
      
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/teacher/classes`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Unable to fetch classes');
      }

      setClasses(Array.isArray(result.data) ? result.data : []);
    } catch (error: any) {
      console.error('Error fetching classes:', error);
      setError(error.message || 'Unable to fetch classes');
    } finally {
      setLoading(false);
    }
  };

  return (
    <TeacherLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Classes</h1>
          <p className="text-gray-600 mt-2">Classes assigned to you</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        )}

        {loading ? (
          <div className="text-center py-12">
            <p className="text-gray-500">Loading...</p>
          </div>
        ) : !error && classes.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <p className="text-gray-500">No classes assigned to you yet.</p>
          </div>
        ) : !error ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {classes.map((classItem) => (
              <Link key={classItem.id} href={`/teacher/classes/${classItem.id}`}>
                <div className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow p-6 cursor-pointer">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-teal-600 rounded-lg flex items-center justify-center">
                      <span className="text-2xl text-white font-bold">
                        {classItem.section}
                      </span>
                    </div>
                    <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                      Active
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-gray-900 mb-2">
                    {classItem.name}
                  </h3>
                  <p className="text-sm text-gray-600 mb-4">
                    {classItem.grade} - Section {classItem.section}
                  </p>

                  <div className="pt-4 border-t border-gray-200">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Capacity</span>
                      <span className="font-semibold text-gray-900">{classItem.capacity} students</span>
                    </div>
                  </div>

                  <div className="mt-4">
                    <button className="text-sm text-green-600 font-medium">View Details →</button>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : null}
      </div>
    </TeacherLayout>
  );
}
