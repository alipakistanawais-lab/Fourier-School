'use client';

import { useEffect, useMemo, useState } from 'react';
import AdminLayout from '../../../components/admin/AdminLayout';

interface Teacher {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string | null;
  isActive: boolean;
}

interface ClassItem {
  id: string;
  classCode: string;
  grade: string;
  section: string;
  teacherId?: string | null;
  classTeacher?: string | null;
}

export default function TeachersPage() {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [selectedClassIdsByTeacher, setSelectedClassIdsByTeacher] = useState<Record<string, string[]>>({});
  const [searchTerm, setSearchTerm] = useState('');
  const [assignmentFilter, setAssignmentFilter] = useState<'ALL' | 'ASSIGNED' | 'UNASSIGNED'>('ALL');
  const [sortBy, setSortBy] = useState<'NAME_ASC' | 'NAME_DESC' | 'ASSIGNED_DESC' | 'ASSIGNED_ASC'>('NAME_ASC');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [assigningTeacherId, setAssigningTeacherId] = useState('');
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: ''
  });

  const buildSelectionMap = (teacherList: Teacher[], classList: ClassItem[]) => {
    const selection: Record<string, string[]> = {};
    teacherList.forEach((teacher) => {
      selection[teacher.id] = classList
        .filter((classItem) => classItem.teacherId === teacher.id)
        .map((classItem) => classItem.id);
    });
    return selection;
  };

  const fetchTeachersAndClasses = async () => {
    try {
      setError('');
      const token = localStorage.getItem('adminToken');
      const [teachersResponse, classesResponse] = await Promise.all([
        fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/teachers`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/classes`, {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      if (!teachersResponse.ok || !classesResponse.ok) {
        throw new Error('Failed to fetch teachers/classes data');
      }

      const teachersResult = await teachersResponse.json();
      const classesResult = await classesResponse.json();
      const teacherList: Teacher[] = teachersResult.data || [];
      const classList: ClassItem[] = classesResult.data || [];

      setTeachers(teacherList);
      setClasses(classList);
      setSelectedClassIdsByTeacher(buildSelectionMap(teacherList, classList));
    } catch (error) {
      console.error('Error fetching teachers:', error);
      setError('Failed to load teachers and class assignments.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeachersAndClasses();
  }, []);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);

    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/teachers`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      const result = await response.json();
      if (response.ok) {
        alert('Teacher added successfully.');
        setFormData({ firstName: '', lastName: '', email: '', phone: '', password: '' });
        setShowForm(false);
        await fetchTeachersAndClasses();
      } else {
        alert(result.error || 'Failed to add teacher.');
      }
    } catch (error) {
      console.error('Error adding teacher:', error);
      alert('Failed to add teacher.');
    } finally {
      setSaving(false);
    }
  };

  const toggleClassSelection = (teacherId: string, classId: string) => {
    setSelectedClassIdsByTeacher((prev) => {
      const current = prev[teacherId] || [];
      const exists = current.includes(classId);
      const next = exists ? current.filter((id) => id !== classId) : [...current, classId];
      return { ...prev, [teacherId]: next };
    });
  };

  const saveTeacherAssignments = async (teacher: Teacher) => {
    try {
      setAssigningTeacherId(teacher.id);
      const token = localStorage.getItem('adminToken');

      const currentlyAssignedClassIds = classes
        .filter((classItem) => classItem.teacherId === teacher.id)
        .map((classItem) => classItem.id);

      const targetAssignedClassIds = selectedClassIdsByTeacher[teacher.id] || [];

      const classesToAssign = targetAssignedClassIds.filter((id) => !currentlyAssignedClassIds.includes(id));
      const classesToUnassign = currentlyAssignedClassIds.filter((id) => !targetAssignedClassIds.includes(id));

      for (const classId of classesToAssign) {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/classes/${classId}/assign-teacher`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ teacherId: teacher.id })
        });

        const result = await response.json();
        if (!response.ok || !result.success) {
          throw new Error(result.error || `Failed to assign class ${classId}`);
        }
      }

      for (const classId of classesToUnassign) {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/classes/${classId}/assign-teacher`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ teacherId: null })
        });

        const result = await response.json();
        if (!response.ok || !result.success) {
          throw new Error(result.error || `Failed to unassign class ${classId}`);
        }
      }

      await fetchTeachersAndClasses();
      alert(`Class assignments updated for ${teacher.firstName} ${teacher.lastName}.`);
    } catch (error: any) {
      alert(error.message || 'Failed to update class assignments.');
    } finally {
      setAssigningTeacherId('');
    }
  };

  const activeCount = teachers.filter((teacher) => teacher.isActive).length;
  const inactiveCount = teachers.filter((teacher) => !teacher.isActive).length;
  const assignedCountByTeacher = useMemo(() => {
    const counts: Record<string, number> = {};
    classes.forEach((classItem) => {
      if (classItem.teacherId) {
        counts[classItem.teacherId] = (counts[classItem.teacherId] || 0) + 1;
      }
    });
    return counts;
  }, [classes]);

  const filteredTeachers = teachers.filter((teacher) => {
    const query = searchTerm.trim().toLowerCase();
    const assignedCount = assignedCountByTeacher[teacher.id] || 0;
    const matchesAssignment = assignmentFilter === 'ALL'
      ? true
      : assignmentFilter === 'ASSIGNED'
        ? assignedCount > 0
        : assignedCount === 0;

    if (!matchesAssignment) {
      return false;
    }

    if (!query) return true;

    const teacherName = `${teacher.firstName} ${teacher.lastName}`.toLowerCase();
    const teacherEmail = String(teacher.email || '').toLowerCase();
    const assignedClasses = classes
      .filter((classItem) => classItem.teacherId === teacher.id)
      .map((classItem) => (classItem.classCode || `${classItem.grade}-${classItem.section}`).toLowerCase())
      .join(' ');

    return (
      teacherName.includes(query) ||
      teacherEmail.includes(query) ||
      assignedClasses.includes(query)
    );
  });

  const sortedTeachers = useMemo(() => {
    const list = [...filteredTeachers];
    list.sort((left, right) => {
      if (sortBy === 'ASSIGNED_DESC') {
        return (assignedCountByTeacher[right.id] || 0) - (assignedCountByTeacher[left.id] || 0);
      }
      if (sortBy === 'ASSIGNED_ASC') {
        return (assignedCountByTeacher[left.id] || 0) - (assignedCountByTeacher[right.id] || 0);
      }

      const leftName = `${left.firstName} ${left.lastName}`.toLowerCase();
      const rightName = `${right.firstName} ${right.lastName}`.toLowerCase();
      return sortBy === 'NAME_DESC'
        ? rightName.localeCompare(leftName)
        : leftName.localeCompare(rightName);
    });
    return list;
  }, [filteredTeachers, sortBy, assignedCountByTeacher]);

  const totalPages = Math.max(1, Math.ceil(sortedTeachers.length / pageSize));

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, assignmentFilter, sortBy, pageSize]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const paginatedTeachers = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedTeachers.slice(start, start + pageSize);
  }, [sortedTeachers, currentPage, pageSize]);

  const visiblePageNumbers = useMemo(() => {
    if (totalPages <= 1) {
      return [1];
    }

    const maxButtons = 5;
    const half = Math.floor(maxButtons / 2);
    let start = Math.max(1, currentPage - half);
    let end = Math.min(totalPages, start + maxButtons - 1);

    if (end - start + 1 < maxButtons) {
      start = Math.max(1, end - maxButtons + 1);
    }

    const pages: number[] = [];
    for (let page = start; page <= end; page += 1) {
      pages.push(page);
    }
    return pages;
  }, [currentPage, totalPages]);

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Teachers Management</h1>
            <p className="text-gray-600 mt-1">Manage teaching staff and assignments</p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="px-4 sm:px-6 py-2.5 sm:py-3 bg-purple-600 hover:bg-purple-700 text-white font-medium rounded-lg transition w-full sm:w-auto"
          >
            {showForm ? 'Cancel' : '+ Add Teacher'}
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        )}

        {showForm && (
          <form onSubmit={handleSubmit} className="bg-white rounded-xl p-4 sm:p-6 shadow-lg border border-gray-100 space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <input
                required
                value={formData.firstName}
                onChange={(event) => setFormData((prev) => ({ ...prev, firstName: event.target.value }))}
                placeholder="First Name"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              />
              <input
                required
                value={formData.lastName}
                onChange={(event) => setFormData((prev) => ({ ...prev, lastName: event.target.value }))}
                placeholder="Last Name"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              />
              <input
                type="email"
                required
                value={formData.email}
                onChange={(event) => setFormData((prev) => ({ ...prev, email: event.target.value }))}
                placeholder="Email"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              />
              <input
                value={formData.phone}
                onChange={(event) => setFormData((prev) => ({ ...prev, phone: event.target.value }))}
                placeholder="Phone (optional)"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              />
              <input
                type="password"
                required
                value={formData.password}
                onChange={(event) => setFormData((prev) => ({ ...prev, password: event.target.value }))}
                placeholder="Temporary Password"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg lg:col-span-2"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 bg-purple-800 text-white rounded-lg font-medium disabled:bg-gray-400 w-full sm:w-auto"
            >
              {saving ? 'Saving...' : 'Save Teacher'}
            </button>
          </form>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
          <div className="bg-white rounded-xl p-4 sm:p-6 shadow-lg">
            <h3 className="font-semibold text-gray-700 mb-2">Total Teachers</h3>
            <p className="text-3xl sm:text-4xl font-bold text-purple-600">{teachers.length}</p>
          </div>
          <div className="bg-white rounded-xl p-4 sm:p-6 shadow-lg">
            <h3 className="font-semibold text-gray-700 mb-2">Active Teachers</h3>
            <p className="text-3xl sm:text-4xl font-bold text-green-600">{activeCount}</p>
          </div>
          <div className="bg-white rounded-xl p-4 sm:p-6 shadow-lg sm:col-span-2 xl:col-span-1">
            <h3 className="font-semibold text-gray-700 mb-2">Inactive</h3>
            <p className="text-3xl sm:text-4xl font-bold text-orange-600">{inactiveCount}</p>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 shadow-lg border border-gray-100">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
            <p className="text-sm text-gray-600">
              Showing <span className="font-semibold text-gray-900">{filteredTeachers.length}</span> of <span className="font-semibold text-gray-900">{teachers.length}</span> teachers
            </p>
            {assignmentFilter !== 'ALL' && (
              <span className="px-2 py-1 text-xs rounded-full bg-purple-100 text-purple-700 font-medium">
                {assignmentFilter}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-3">
            <div className="lg:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Search Teachers</label>
              <input
                type="text"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Search by name, email, or class"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Assignment Status</label>
              <select
                value={assignmentFilter}
                onChange={(event) => setAssignmentFilter(event.target.value as 'ALL' | 'ASSIGNED' | 'UNASSIGNED')}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              >
                <option value="ALL">All</option>
                <option value="ASSIGNED">Assigned</option>
                <option value="UNASSIGNED">Unassigned</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Sort By</label>
              <select
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value as 'NAME_ASC' | 'NAME_DESC' | 'ASSIGNED_DESC' | 'ASSIGNED_ASC')}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              >
                <option value="NAME_ASC">Name (A-Z)</option>
                <option value="NAME_DESC">Name (Z-A)</option>
                <option value="ASSIGNED_DESC">Most Assigned</option>
                <option value="ASSIGNED_ASC">Least Assigned</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Per Page</label>
              <select
                value={pageSize}
                onChange={(event) => setPageSize(Number(event.target.value))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={20}>20</option>
              </select>
            </div>
          </div>

          <div className="mt-3 flex justify-end">
            <button
              onClick={() => {
                setSearchTerm('');
                setAssignmentFilter('ALL');
                setSortBy('NAME_ASC');
                setPageSize(5);
              }}
              className="px-4 py-2 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg"
            >
              Clear Filters
            </button>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 sm:p-6 shadow-lg border border-gray-100">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Teachers List</h2>
          {loading ? (
            <p className="text-gray-500">Loading teachers...</p>
          ) : sortedTeachers.length === 0 ? (
            <p className="text-gray-500">No teachers found.</p>
          ) : (
            <div className="space-y-3">
              {paginatedTeachers.map((teacher) => (
                <div key={teacher.id} className="p-4 border border-gray-200 rounded-lg">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
                    <div>
                      <p className="font-medium text-gray-900">{teacher.firstName} {teacher.lastName}</p>
                      <p className="text-sm text-gray-600">{teacher.email}</p>
                      <p className="text-sm text-gray-500">{teacher.phone || 'No phone'}</p>
                      <p className="text-xs text-purple-700 mt-1">Assigned classes: {assignedCountByTeacher[teacher.id] || 0}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${teacher.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-700'}`}>
                      {teacher.isActive ? 'ACTIVE' : 'INACTIVE'}
                    </span>
                  </div>

                  <div className="border-t border-gray-100 pt-3">
                    <p className="text-sm font-medium text-gray-700 mb-2">Assigned Classes</p>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-2 max-h-40 overflow-auto pr-1">
                      {classes.map((classItem) => {
                        const checked = (selectedClassIdsByTeacher[teacher.id] || []).includes(classItem.id);
                        return (
                          <label key={classItem.id} className="flex items-center gap-2 text-sm text-gray-700">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleClassSelection(teacher.id, classItem.id)}
                            />
                            <span>{classItem.classCode || `${classItem.grade}-${classItem.section}`}</span>
                          </label>
                        );
                      })}
                    </div>

                    <button
                      onClick={() => saveTeacherAssignments(teacher)}
                      disabled={assigningTeacherId === teacher.id}
                      className="mt-3 px-4 py-2 bg-purple-700 hover:bg-purple-800 text-white text-sm rounded-lg disabled:opacity-60"
                    >
                      {assigningTeacherId === teacher.id ? 'Saving...' : 'Save Class Assignments'}
                    </button>
                  </div>
                </div>
              ))}

              <div className="pt-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <p className="text-sm text-gray-600">
                  Page <span className="font-semibold text-gray-900">{currentPage}</span> of <span className="font-semibold text-gray-900">{totalPages}</span>
                </p>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCurrentPage(1)}
                    disabled={currentPage === 1}
                    className="hidden sm:inline-flex px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg disabled:opacity-50"
                    title="First page"
                  >
                    «
                  </button>
                  <button
                    onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                    disabled={currentPage === 1}
                    className="px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg disabled:opacity-50"
                  >
                    <span className="sm:hidden">‹</span>
                    <span className="hidden sm:inline">Previous</span>
                  </button>
                  {visiblePageNumbers.map((pageNumber) => (
                    <button
                      key={pageNumber}
                      onClick={() => setCurrentPage(pageNumber)}
                      className={`hidden md:inline-flex px-3 py-1.5 text-sm rounded-lg ${
                        pageNumber === currentPage
                          ? 'bg-purple-700 text-white'
                          : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                      }`}
                    >
                      {pageNumber}
                    </button>
                  ))}
                  <button
                    onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                    disabled={currentPage === totalPages}
                    className="px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg disabled:opacity-50"
                  >
                    <span className="sm:hidden">›</span>
                    <span className="hidden sm:inline">Next</span>
                  </button>
                  <button
                    onClick={() => setCurrentPage(totalPages)}
                    disabled={currentPage === totalPages}
                    className="hidden sm:inline-flex px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg disabled:opacity-50"
                    title="Last page"
                  >
                    »
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
