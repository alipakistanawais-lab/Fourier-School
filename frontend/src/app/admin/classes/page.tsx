'use client';

import { useEffect, useState } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import Link from 'next/link';

interface Class {
  id: string;
  classCode: string;
  grade: string;
  section: string;
  teacherId?: string | null;
  classTeacher: string | null;
  capacity: number;
  studentCount: number;
}

interface Teacher {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
}

export default function ClassesPage() {
  const [classes, setClasses] = useState<Class[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [assigningClassId, setAssigningClassId] = useState('');
  const [selectedTeacherByClass, setSelectedTeacherByClass] = useState<Record<string, string>>({});
  const [formData, setFormData] = useState({
    grade: '',
    section: '',
    classTeacher: '',
    teacherId: '',
    capacity: 40
  });

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    await Promise.all([fetchClasses(), fetchTeachers()]);
  };

  const fetchClasses = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/classes`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const result = await response.json();
        const classList = Array.isArray(result.data) ? result.data : [];
        setClasses(classList);
        const selected: Record<string, string> = {};
        classList.forEach((cls: Class) => {
          selected[cls.id] = cls.teacherId || '';
        });
        setSelectedTeacherByClass(selected);
      }
    } catch (error) {
      console.error('Error fetching classes:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTeachers = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/teachers`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const result = await response.json();
        setTeachers(Array.isArray(result.data) ? result.data : []);
      }
    } catch (error) {
      console.error('Error fetching teachers:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/classes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        const result = await response.json();
        setClasses([...classes, result.data]);
        setFormData({ grade: '', section: '', classTeacher: '', teacherId: '', capacity: 40 });
        setShowForm(false);
        alert('Class created successfully!');
      } else {
        alert('Failed to create class');
      }
    } catch (error) {
      console.error('Error creating class:', error);
      alert('Error creating class');
    }
  };

  const assignTeacher = async (classId: string) => {
    try {
      setAssigningClassId(classId);
      const token = localStorage.getItem('adminToken');
      const teacherId = selectedTeacherByClass[classId] || null;

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/classes/${classId}/assign-teacher`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ teacherId }),
      });

      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Failed to assign teacher');
      }

      await fetchClasses();
      alert('Teacher assignment updated successfully!');
    } catch (error: any) {
      alert(error.message || 'Failed to assign teacher');
    } finally {
      setAssigningClassId('');
    }
  };

  const grades = [
    'nursery-1', 'nursery-2', 'kg-1', 'kg-2',
    'primary-1', 'primary-2', 'primary-3', 'primary-4', 'primary-5', 'primary-6',
    'jss-1', 'jss-2', 'jss-3',
    'sss-1', 'sss-2', 'sss-3'
  ];

  const sections = ['A', 'B', 'C', 'D'];

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Classes</h1>
            <p className="text-gray-600 mt-1">
              Manage classes and class assignments ({classes.length} classes)
            </p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-purple-800 hover:bg-purple-900 text-white px-4 sm:px-6 py-2.5 sm:py-3 rounded-lg font-medium transition w-full sm:w-auto"
          >
            {showForm ? '✖️ Cancel' : '➕ Add Class'}
          </button>
        </div>

        {/* Create Form */}
        {showForm && (
          <div className="bg-white rounded-xl shadow-md p-4 sm:p-6 border border-gray-100">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Create New Class</h2>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Grade
                </label>
                <select
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600"
                  value={formData.grade}
                  onChange={(e) => setFormData({ ...formData, grade: e.target.value })}
                >
                  <option value="">Select Grade</option>
                  {grades.map((grade) => (
                    <option key={grade} value={grade}>
                      {grade.toUpperCase()}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Section
                </label>
                <select
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600"
                  value={formData.section}
                  onChange={(e) => setFormData({ ...formData, section: e.target.value })}
                >
                  <option value="">Select Section</option>
                  {sections.map((section) => (
                    <option key={section} value={section}>
                      {section}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Class Teacher (Optional)
                </label>
                <select
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600"
                  value={formData.teacherId}
                  onChange={(e) => {
                    const teacher = teachers.find((item) => item.id === e.target.value);
                    setFormData({
                      ...formData,
                      teacherId: e.target.value,
                      classTeacher: teacher ? `${teacher.firstName} ${teacher.lastName}` : ''
                    });
                  }}
                >
                  <option value="">Not assigned</option>
                  {teachers.map((teacher) => (
                    <option key={teacher.id} value={teacher.id}>
                      {teacher.firstName} {teacher.lastName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Class Capacity
                </label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600"
                  value={formData.capacity}
                  onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) })}
                />
              </div>

              <div className="lg:col-span-2">
                <button
                  type="submit"
                  className="w-full bg-purple-800 hover:bg-purple-900 text-white py-3 rounded-lg font-bold transition"
                >
                  Create Class
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Classes Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
          {loading ? (
            <div className="col-span-full text-center py-12">
              <div className="animate-spin w-8 h-8 border-4 border-purple-800 border-t-transparent rounded-full mx-auto mb-4"></div>
              <p className="text-gray-600">Loading classes...</p>
            </div>
          ) : classes.length === 0 ? (
            <div className="col-span-full text-center py-12">
              <p className="text-gray-500 text-lg">No classes created yet</p>
              <button
                onClick={() => setShowForm(true)}
                className="mt-4 text-purple-800 hover:text-purple-900 font-medium"
              >
                Create the first class →
              </button>
            </div>
          ) : (
            classes.map((cls) => (
              <div key={cls.id} className="bg-white rounded-xl shadow-md p-4 sm:p-6 border border-gray-100 hover:shadow-lg transition">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">
                      {cls.grade.toUpperCase()} - Section {cls.section}
                    </h3>
                    <p className="text-sm text-gray-600">{cls.classCode}</p>
                  </div>
                  <span className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm font-semibold">
                    📚
                  </span>
                </div>

                {cls.classTeacher && (
                  <p className="text-sm text-gray-700 mb-3">
                    <strong>Teacher:</strong> {cls.classTeacher}
                  </p>
                )}

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Students:</span>
                    <span className="font-semibold">{cls.studentCount}/{cls.capacity}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-purple-800 h-2 rounded-full"
                      style={{ width: `${(cls.studentCount / cls.capacity) * 100}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>{Math.round((cls.studentCount / cls.capacity) * 100)}% full</span>
                    <span>{cls.capacity - cls.studentCount} seats available</span>
                  </div>
                </div>

                <Link
                  href={`/admin/classes/${cls.id}`}
                  className="block text-center w-full mt-4 bg-purple-100 hover:bg-purple-200 text-purple-800 py-2 rounded-lg font-medium transition"
                >
                  View Class →
                </Link>

                <div className="mt-3 space-y-2">
                  <select
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                    value={selectedTeacherByClass[cls.id] || ''}
                    onChange={(e) => setSelectedTeacherByClass((prev) => ({ ...prev, [cls.id]: e.target.value }))}
                  >
                    <option value="">Unassign Teacher</option>
                    {teachers.map((teacher) => (
                      <option key={teacher.id} value={teacher.id}>
                        {teacher.firstName} {teacher.lastName}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() => assignTeacher(cls.id)}
                    disabled={assigningClassId === cls.id}
                    className="w-full bg-purple-800 hover:bg-purple-900 text-white py-2 rounded-lg text-sm font-medium disabled:opacity-60"
                  >
                    {assigningClassId === cls.id ? 'Saving...' : 'Assign Teacher'}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
