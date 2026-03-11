'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import AdminLayout from '@/components/admin/AdminLayout';

interface Student {
  id: string;
  firstName: string;
  lastName: string;
  studentNumber: string;
  currentGrade: string;
}

interface AcademicClass {
  id: string;
  name: string;
  grade: string;
  section: string;
  teacherId?: string | null;
  classTeacher?: string | null;
  capacity: number;
  studentCount: number;
}

interface Teacher {
  id: string;
  firstName: string;
  lastName: string;
}

export default function ClassDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const [classData, setClassData] = useState<AcademicClass | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [allStudents, setAllStudents] = useState<Student[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [selectedTeacherId, setSelectedTeacherId] = useState('');
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);
  const [studentSearchTerm, setStudentSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [savingAssignment, setSavingAssignment] = useState(false);
  const [savingStudentAssignment, setSavingStudentAssignment] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const token = localStorage.getItem('adminToken');
        const [classResponse, studentsResponse, allStudentsResponse] = await Promise.all([
          fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/classes/${params.id}`, {
            headers: { Authorization: `Bearer ${token}` }
          }),
          fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/classes/${params.id}/students`, {
            headers: { Authorization: `Bearer ${token}` }
          }),
          fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/students`, {
            headers: { Authorization: `Bearer ${token}` }
          })
        ]);

        if (classResponse.ok) {
          const classResult = await classResponse.json();
          setClassData(classResult.data);
          setSelectedTeacherId(classResult.data?.teacherId || '');
        }

        if (studentsResponse.ok) {
          const studentsResult = await studentsResponse.json();
          const classStudents = Array.isArray(studentsResult.data) ? studentsResult.data : [];
          setStudents(classStudents);
          setSelectedStudentIds(classStudents.map((student: Student) => student.id));
        }

        if (allStudentsResponse.ok) {
          const allStudentsResult = await allStudentsResponse.json();
          setAllStudents(Array.isArray(allStudentsResult.data) ? allStudentsResult.data : []);
        }

        const teachersResponse = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/teachers`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (teachersResponse.ok) {
          const teachersResult = await teachersResponse.json();
          setTeachers(Array.isArray(teachersResult.data) ? teachersResult.data : []);
        }
      } catch (error) {
        console.error('Error loading class details:', error);
      } finally {
        setLoading(false);
      }
    };

    if (params.id) {
      loadData();
    }
  }, [params.id]);

  if (loading) {
    return (
      <AdminLayout>
        <div className="p-10 text-center text-gray-500">Loading class details...</div>
      </AdminLayout>
    );
  }

  if (!classData) {
    return (
      <AdminLayout>
        <div className="p-10 text-center">
          <p className="text-red-600 mb-4">Class not found.</p>
          <button className="px-4 py-2 bg-purple-800 text-white rounded-lg" onClick={() => router.push('/admin/classes')}>
            Back to Classes
          </button>
        </div>
      </AdminLayout>
    );
  }

  const handleAssignTeacher = async () => {
    try {
      setSavingAssignment(true);
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/classes/${params.id}/assign-teacher`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ teacherId: selectedTeacherId || null })
      });

      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Failed to update assignment');
      }

      setClassData(result.data);
      alert('Teacher assignment updated successfully!');
    } catch (error: any) {
      alert(error.message || 'Failed to update assignment');
    } finally {
      setSavingAssignment(false);
    }
  };

  const toggleStudentSelection = (studentId: string) => {
    setSelectedStudentIds((prev) => (
      prev.includes(studentId)
        ? prev.filter((id) => id !== studentId)
        : [...prev, studentId]
    ));
  };

  const assignSelectedStudents = async () => {
    try {
      setSavingStudentAssignment(true);
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/classes/${params.id}/assign-students`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ studentIds: selectedStudentIds })
      });

      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Failed to assign students');
      }

      const assignedStudents = Array.isArray(result.data?.students) ? result.data.students : [];
      setStudents(assignedStudents);
      setSelectedStudentIds(assignedStudents.map((student: Student) => student.id));
      setClassData(result.data);
      alert('Student assignment updated successfully!');
    } catch (error: any) {
      alert(error.message || 'Failed to assign students');
    } finally {
      setSavingStudentAssignment(false);
    }
  };

  const normalizedQuery = studentSearchTerm.trim().toLowerCase();
  const filteredAssignableStudents = allStudents.filter((student) => {
    if (!normalizedQuery) return true;

    return `${student.firstName} ${student.lastName}`.toLowerCase().includes(normalizedQuery)
      || String(student.studentNumber || '').toLowerCase().includes(normalizedQuery)
      || String(student.currentGrade || '').toLowerCase().includes(normalizedQuery);
  });

  return (
    <AdminLayout>
      <div className="space-y-6">
        <button onClick={() => router.push('/admin/classes')} className="text-purple-800 font-medium">
          ← Back to Classes
        </button>

        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
          <h1 className="text-3xl font-bold text-gray-900">{classData.name || `${classData.grade}-${classData.section}`}</h1>
          <p className="text-gray-600 mt-1">Teacher: {classData.classTeacher || 'Not assigned'}</p>
          <p className="text-gray-600">Capacity: {classData.capacity}</p>
          <p className="text-gray-600">Students: {students.length}</p>

          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Assign Teacher</label>
              <select
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                value={selectedTeacherId}
                onChange={(e) => setSelectedTeacherId(e.target.value)}
              >
                <option value="">Unassign Teacher</option>
                {teachers.map((teacher) => (
                  <option key={teacher.id} value={teacher.id}>
                    {teacher.firstName} {teacher.lastName}
                  </option>
                ))}
              </select>
            </div>
            <button
              onClick={handleAssignTeacher}
              disabled={savingAssignment}
              className="px-4 py-2 bg-purple-800 hover:bg-purple-900 text-white rounded-lg disabled:opacity-60"
            >
              {savingAssignment ? 'Saving...' : 'Save Assignment'}
            </button>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
            <h2 className="text-xl font-bold text-gray-900">Assigned Students</h2>
          </div>
          {students.length === 0 ? (
            <div className="p-8 text-center text-gray-500">No students assigned to this class yet.</div>
          ) : (
            <div className="divide-y divide-gray-200">
              {students.map((student) => (
                <div key={student.id} className="px-6 py-4">
                  <p className="font-medium text-gray-900">{student.firstName} {student.lastName}</p>
                  <p className="text-sm text-gray-600">{student.studentNumber} • {student.currentGrade}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex items-center justify-between gap-4">
            <h2 className="text-xl font-bold text-gray-900">Assign Students</h2>
            <button
              onClick={assignSelectedStudents}
              disabled={savingStudentAssignment}
              className="px-4 py-2 bg-purple-800 hover:bg-purple-900 text-white rounded-lg disabled:opacity-60"
            >
              {savingStudentAssignment ? 'Saving...' : 'Save Student Assignment'}
            </button>
          </div>

          <div className="p-4 border-b border-gray-200">
            <input
              type="text"
              placeholder="Search student by name, number or grade..."
              value={studentSearchTerm}
              onChange={(event) => setStudentSearchTerm(event.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            />
            <p className="text-xs text-gray-500 mt-2">
              Selected: {selectedStudentIds.length} students
            </p>
          </div>

          <div className="max-h-96 overflow-auto divide-y divide-gray-100">
            {filteredAssignableStudents.length === 0 ? (
              <div className="p-6 text-sm text-gray-500">No students found.</div>
            ) : (
              filteredAssignableStudents.map((student) => {
                const checked = selectedStudentIds.includes(student.id);
                return (
                  <label key={student.id} className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleStudentSelection(student.id)}
                      className="h-4 w-4"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900">
                        {student.firstName} {student.lastName}
                      </p>
                      <p className="text-xs text-gray-500">
                        {student.studentNumber} • {student.currentGrade}
                      </p>
                    </div>
                  </label>
                );
              })
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
