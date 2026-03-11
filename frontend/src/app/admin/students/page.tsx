'use client';

import { useEffect, useState } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import Link from 'next/link';

interface Student {
  id: string;
  studentNumber: string;
  firstName: string;
  lastName: string;
  currentGrade: string;
  gender: string;
  guardianName: string;
  guardianPhone: string;
  status: string;
  enrollmentDate: string;
}

interface AcademicClass {
  id: string;
  grade: string;
  section: string;
  name?: string;
  students?: Array<string | { id: string }>;
}

export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [filteredStudents, setFilteredStudents] = useState<Student[]>([]);
  const [classes, setClasses] = useState<AcademicClass[]>([]);
  const [selectedClassByStudent, setSelectedClassByStudent] = useState<Record<string, string>>({});
  const [assigningStudentId, setAssigningStudentId] = useState('');
  const [bulkAssigning, setBulkAssigning] = useState(false);
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);
  const [bulkClassId, setBulkClassId] = useState('');
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [gradeFilter, setGradeFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  useEffect(() => {
    fetchInitialData();
  }, []);

  useEffect(() => {
    filterStudents();
  }, [searchTerm, gradeFilter, statusFilter, students]);

  useEffect(() => {
    setSelectedStudentIds((prev) => prev.filter((id) => filteredStudents.some((student) => student.id === id)));
  }, [filteredStudents]);

  const fetchInitialData = async () => {
    await Promise.all([fetchStudents(), fetchClasses()]);
  };

  const fetchStudents = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/students`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const result = await response.json();
        setStudents(result.data);
        setFilteredStudents(result.data);
      }
    } catch (error) {
      console.error('Error fetching students:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchClasses = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/classes`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        return;
      }

      const result = await response.json();
      const classList = Array.isArray(result.data) ? result.data : [];
      setClasses(classList);

      const mapping: Record<string, string> = {};
      classList.forEach((classItem: AcademicClass) => {
        const studentEntries = Array.isArray(classItem.students) ? classItem.students : [];
        studentEntries.forEach((entry) => {
          const studentId = typeof entry === 'object' ? String(entry.id || '') : String(entry || '');
          if (studentId) {
            mapping[studentId] = classItem.id;
          }
        });
      });

      setSelectedClassByStudent(mapping);
    } catch (error) {
      console.error('Error fetching classes:', error);
    }
  };

  const assignStudentClass = async (studentId: string) => {
    try {
      setAssigningStudentId(studentId);
      const token = localStorage.getItem('adminToken');
      const classId = selectedClassByStudent[studentId] || null;

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/students/${studentId}/assign-class`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ classId }),
      });

      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Failed to assign class');
      }

      await Promise.all([fetchStudents(), fetchClasses()]);
      alert(classId ? 'Student assigned to class successfully!' : 'Student unassigned from class successfully!');
    } catch (error: any) {
      alert(error.message || 'Failed to assign class');
    } finally {
      setAssigningStudentId('');
    }
  };

  const toggleStudentSelection = (studentId: string) => {
    setSelectedStudentIds((prev) => (
      prev.includes(studentId)
        ? prev.filter((id) => id !== studentId)
        : [...prev, studentId]
    ));
  };

  const toggleSelectAllFiltered = () => {
    const filteredIds = filteredStudents.map((student) => student.id);
    const allSelected = filteredIds.length > 0 && filteredIds.every((id) => selectedStudentIds.includes(id));

    if (allSelected) {
      setSelectedStudentIds((prev) => prev.filter((id) => !filteredIds.includes(id)));
      return;
    }

    setSelectedStudentIds((prev) => Array.from(new Set([...prev, ...filteredIds])));
  };

  const bulkAssignClass = async () => {
    if (selectedStudentIds.length === 0) {
      alert('Please select at least one student.');
      return;
    }

    try {
      setBulkAssigning(true);
      const token = localStorage.getItem('adminToken');

      const responses = await Promise.all(selectedStudentIds.map((studentId) => (
        fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/students/${studentId}/assign-class`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ classId: bulkClassId || null }),
        })
      )));

      for (const response of responses) {
        const result = await response.json().catch(() => null);
        if (!response.ok || !result?.success) {
          throw new Error(result?.error || 'Bulk assignment failed');
        }
      }

      await Promise.all([fetchStudents(), fetchClasses()]);
      setSelectedStudentIds([]);
      alert(bulkClassId ? 'Bulk class assignment completed successfully!' : 'Selected students unassigned successfully!');
    } catch (error: any) {
      alert(error.message || 'Bulk assignment failed');
    } finally {
      setBulkAssigning(false);
    }
  };

  const filterStudents = () => {
    let filtered = [...students];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (student) =>
          student.studentNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
          student.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          student.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          student.guardianName.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Grade filter
    if (gradeFilter !== 'ALL') {
      filtered = filtered.filter((student) => student.currentGrade === gradeFilter);
    }

    // Status filter
    if (statusFilter !== 'ALL') {
      filtered = filtered.filter((student) => student.status === statusFilter);
    }

    setFilteredStudents(filtered);
  };

  const grades = [
    'nursery-1', 'nursery-2', 'kg-1', 'kg-2',
    'primary-1', 'primary-2', 'primary-3', 'primary-4', 'primary-5', 'primary-6',
    'jss-1', 'jss-2', 'jss-3',
    'sss-1', 'sss-2', 'sss-3'
  ];

  const statuses = ['ACTIVE', 'INACTIVE', 'GRADUATED', 'WITHDRAWN'];

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Students</h1>
            <p className="text-gray-600 mt-1">
              Manage student records ({filteredStudents.length} of {students.length})
            </p>
          </div>
          <button
            onClick={fetchInitialData}
            className="bg-purple-800 hover:bg-purple-900 text-white px-4 sm:px-6 py-2.5 sm:py-3 rounded-lg font-medium transition w-full sm:w-auto"
          >
            🔄 Refresh
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl shadow-md p-4 sm:p-6 border border-gray-100">
            <p className="text-gray-600 text-sm font-medium">Total Students</p>
            <p className="text-2xl sm:text-3xl font-bold text-gray-900 mt-2">{students.length}</p>
          </div>
          <div className="bg-white rounded-xl shadow-md p-4 sm:p-6 border border-gray-100">
            <p className="text-gray-600 text-sm font-medium">Active</p>
            <p className="text-2xl sm:text-3xl font-bold text-green-600 mt-2">
              {students.filter(s => s.status === 'ACTIVE').length}
            </p>
          </div>
          <div className="bg-white rounded-xl shadow-md p-4 sm:p-6 border border-gray-100">
            <p className="text-gray-600 text-sm font-medium">Graduated</p>
            <p className="text-2xl sm:text-3xl font-bold text-blue-600 mt-2">
              {students.filter(s => s.status === 'GRADUATED').length}
            </p>
          </div>
          <div className="bg-white rounded-xl shadow-md p-4 sm:p-6 border border-gray-100">
            <p className="text-gray-600 text-sm font-medium">Withdrawn</p>
            <p className="text-2xl sm:text-3xl font-bold text-red-600 mt-2">
              {students.filter(s => s.status === 'WITHDRAWN').length}
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-md p-4 sm:p-6 border border-gray-100">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Search */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Search
              </label>
              <input
                type="text"
                placeholder="Name, student #, or guardian..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent outline-none"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {/* Grade Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Grade
              </label>
              <select
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent outline-none"
                value={gradeFilter}
                onChange={(e) => setGradeFilter(e.target.value)}
              >
                <option value="ALL">All Grades</option>
                {grades.map((grade) => (
                  <option key={grade} value={grade}>
                    {grade.toUpperCase()}
                  </option>
                ))}
              </select>
            </div>

            {/* Status Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status
              </label>
              <select
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent outline-none"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="ALL">All Statuses</option>
                {statuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-4 border border-gray-100">
          <div className="flex flex-col lg:flex-row lg:items-center gap-3">
            <button
              onClick={toggleSelectAllFiltered}
              className="px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50"
            >
              Toggle Select All Filtered
            </button>
            <span className="text-sm text-gray-600">Selected: {selectedStudentIds.length}</span>
            <select
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm w-full lg:w-auto lg:min-w-[260px]"
              value={bulkClassId}
              onChange={(e) => setBulkClassId(e.target.value)}
            >
              <option value="">Unassign class</option>
              {classes.map((classItem) => (
                <option key={classItem.id} value={classItem.id}>
                  {(classItem.name || `${classItem.grade}-${classItem.section}`).toUpperCase()}
                </option>
              ))}
            </select>
            <button
              onClick={bulkAssignClass}
              disabled={bulkAssigning}
              className="px-4 py-2 bg-purple-800 hover:bg-purple-900 text-white rounded-lg text-sm disabled:opacity-60"
            >
              {bulkAssigning ? 'Applying...' : 'Apply To Selected'}
            </button>
          </div>
        </div>

        {/* Students Table */}
        <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-gray-500">
              <div className="animate-spin w-8 h-8 border-4 border-purple-800 border-t-transparent rounded-full mx-auto mb-4"></div>
              Loading students...
            </div>
          ) : filteredStudents.length === 0 ? (
            <div className="p-12 text-center text-gray-500">
              <div className="text-6xl mb-4">👥</div>
              <p className="text-lg font-medium">No students found</p>
              <p className="text-sm mt-1">
                {students.length === 0 
                  ? 'Enroll students from approved applications' 
                  : 'Try adjusting your filters'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1020px]">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Select
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Student #
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Student Name
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Grade
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Guardian
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Enrolled
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredStudents.map((student) => (
                    <tr key={student.id} className="hover:bg-gray-50 transition">
                      <td className="px-4 py-4 whitespace-nowrap">
                        <input
                          type="checkbox"
                          checked={selectedStudentIds.includes(student.id)}
                          onChange={() => toggleStudentSelection(student.id)}
                          className="h-4 w-4"
                        />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm font-mono font-medium text-purple-800">
                          {student.studentNumber}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {student.firstName} {student.lastName}
                        </div>
                        <div className="text-sm text-gray-500">{student.gender}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {student.currentGrade.toUpperCase()}
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900">{student.guardianName}</div>
                        <div className="text-sm text-gray-500">{student.guardianPhone}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            student.status === 'ACTIVE'
                              ? 'bg-green-100 text-green-800'
                              : student.status === 'GRADUATED'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {student.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {new Date(student.enrollmentDate).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <div className="flex flex-col gap-2 min-w-[180px]">
                          <Link
                            href={`/admin/students/${student.id}`}
                            className="text-purple-800 hover:text-purple-900 font-medium"
                          >
                            View Details →
                          </Link>
                          <select
                            className="px-3 py-2 border border-gray-300 rounded-lg text-xs"
                            value={selectedClassByStudent[student.id] || ''}
                            onChange={(e) => setSelectedClassByStudent((prev) => ({ ...prev, [student.id]: e.target.value }))}
                          >
                            <option value="">Unassign class</option>
                            {classes.map((classItem) => (
                              <option key={classItem.id} value={classItem.id}>
                                {(classItem.name || `${classItem.grade}-${classItem.section}`).toUpperCase()}
                              </option>
                            ))}
                          </select>
                          <button
                            onClick={() => assignStudentClass(student.id)}
                            disabled={assigningStudentId === student.id}
                            className="px-3 py-2 bg-purple-800 hover:bg-purple-900 text-white text-xs rounded-lg disabled:opacity-60"
                          >
                            {assigningStudentId === student.id ? 'Saving...' : 'Assign Class'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
