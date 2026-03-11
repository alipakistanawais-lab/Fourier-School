'use client';

import { useEffect, useState } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';

interface StudentData {
  id: string;
  firstName: string;
  lastName: string;
  studentNumber: string;
  dateOfBirth: string;
  currentGrade: string;
}

interface ReportCard {
  studentId: string;
  gpa: number;
  totalGPA: number;
  grades: any[];
  attendancePercentage: number;
  term: string;
}

export default function ReportCardsPage() {
  const [students, setStudents] = useState<StudentData[]>([]);
  const [selectedStudent, setSelectedStudent] = useState('');
  const [reportCard, setReportCard] = useState<ReportCard | null>(null);
  const [loading, setLoading] = useState(false);
  const [term, setTerm] = useState('TERM1');

  useEffect(() => {
    fetchStudents();
  }, []);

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
      }
    } catch (error) {
      console.error('Error fetching students:', error);
    }
  };

  const handleGenerateReportCard = async () => {
    if (!selectedStudent) {
      alert('Please select a student');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/reportcard/${selectedStudent}?term=${term}&year=${new Date().getFullYear()}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const result = await response.json();
        setReportCard(result.data);
      } else {
        alert('Failed to generate report card');
      }
    } catch (error) {
      console.error('Error generating report card:', error);
      alert('Error generating report card');
    } finally {
      setLoading(false);
    }
  };

  const getGradeColor = (grade: string) => {
    switch (grade) {
      case 'A': return 'text-green-700 bg-green-50';
      case 'B': return 'text-blue-700 bg-blue-50';
      case 'C': return 'text-yellow-700 bg-yellow-50';
      case 'D': return 'text-orange-700 bg-orange-50';
      case 'F': return 'text-red-700 bg-red-50';
      default: return 'text-gray-700 bg-gray-50';
    }
  };

  const getGPAColor = (gpa: number) => {
    if (gpa >= 3.5) return 'text-green-700';
    if (gpa >= 3.0) return 'text-blue-700';
    if (gpa >= 2.0) return 'text-yellow-700';
    if (gpa >= 1.0) return 'text-orange-700';
    return 'text-red-700';
  };

  const student = students.find(s => s.id === selectedStudent);
  const terms = ['TERM1', 'TERM2', 'TERM3'];

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Report Cards</h1>
          <p className="text-gray-600 mt-1">View student academic performance reports</p>
        </div>

        {/* Selection Form */}
        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Student *
              </label>
              <select
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600"
                value={selectedStudent}
                onChange={(e) => {
                  setSelectedStudent(e.target.value);
                  setReportCard(null);
                }}
              >
                <option value="">Choose a student...</option>
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.firstName} {s.lastName} ({s.studentNumber})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Term
              </label>
              <select
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600"
                value={term}
                onChange={(e) => setTerm(e.target.value)}
              >
                {terms.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>

            <div className="flex items-end">
              <button
                onClick={handleGenerateReportCard}
                disabled={!selectedStudent || loading}
                className="w-full bg-purple-800 hover:bg-purple-900 disabled:bg-gray-400 text-white px-6 py-2 rounded-lg font-medium transition"
              >
                {loading ? '⏳ Generating...' : '📄 Generate Report'}
              </button>
            </div>
          </div>
        </div>

        {/* Report Card Display */}
        {reportCard && student && (
          <div className="space-y-6">
            {/* Student Header */}
            <div className="bg-gradient-to-r from-purple-700 to-purple-900 rounded-xl shadow-lg p-8 text-white">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h2 className="text-3xl font-bold mb-2">
                    {student.firstName} {student.lastName}
                  </h2>
                  <div className="space-y-1 text-purple-100">
                    <p><strong>Student Number:</strong> {student.studentNumber}</p>
                    <p><strong>Class:</strong> {student.currentGrade || 'N/A'}</p>
                    <p><strong>Date of Birth:</strong> {new Date(student.dateOfBirth).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="flex items-center justify-center">
                  <div className="bg-white bg-opacity-20 rounded-lg p-6 text-center backdrop-blur">
                    <p className="text-purple-100 text-sm mb-2">Overall GPA</p>
                    <p className={`text-5xl font-bold ${getGPAColor(reportCard.totalGPA)}`}>
                      {reportCard.totalGPA.toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Grade Summary */}
            <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
                <h3 className="text-xl font-bold text-gray-900">Academic Performance</h3>
              </div>

              {reportCard.grades && reportCard.grades.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Subject</th>
                        <th className="px-6 py-4 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">CA1</th>
                        <th className="px-6 py-4 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">CA2</th>
                        <th className="px-6 py-4 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Exam</th>
                        <th className="px-6 py-4 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                        <th className="px-6 py-4 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Grade</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {reportCard.grades.map((grade, idx) => (
                        <tr key={idx} className="hover:bg-gray-50">
                          <td className="px-6 py-4 text-sm font-medium text-gray-900">{grade.subject}</td>
                          <td className="px-6 py-4 text-sm text-center text-gray-600">{grade.firstAssessment || 0}/10</td>
                          <td className="px-6 py-4 text-sm text-center text-gray-600">{grade.secondAssessment || 0}/10</td>
                          <td className="px-6 py-4 text-sm text-center text-gray-600">{grade.exam || 0}/100</td>
                          <td className="px-6 py-4 text-sm text-center font-semibold">{grade.totalScore || 0}</td>
                          <td className="px-6 py-4 text-sm text-center">
                            <span className={`px-3 py-1 rounded-full text-xs font-bold inline-block ${getGradeColor(grade.grade)}`}>
                              {grade.grade}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-8 text-center text-gray-500">
                  <p className="text-lg">No grades recorded for this student yet</p>
                </div>
              )}
            </div>

            {/* Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
                <div className="text-center">
                  <p className="text-gray-600 text-sm mb-2">Average Score</p>
                  <p className="text-4xl font-bold text-purple-800">
                    {reportCard.grades && reportCard.grades.length > 0
                      ? (reportCard.grades.reduce((sum, g) => sum + (g.totalScore || 0), 0) / reportCard.grades.length).toFixed(1)
                      : 'N/A'}
                  </p>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
                <div className="text-center">
                  <p className="text-gray-600 text-sm mb-2">Subjects Taken</p>
                  <p className="text-4xl font-bold text-purple-800">
                    {reportCard.grades ? reportCard.grades.length : 0}
                  </p>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
                <div className="text-center">
                  <p className="text-gray-600 text-sm mb-2">Attendance</p>
                  <p className="text-4xl font-bold text-purple-800">
                    {reportCard.attendancePercentage ? `${reportCard.attendancePercentage}%` : 'N/A'}
                  </p>
                </div>
              </div>
            </div>

            {/* Print Button */}
            <div className="flex justify-end gap-3">
              <button
                onClick={() => window.print()}
                className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-2 rounded-lg font-medium transition"
              >
                🖨️ Print Report
              </button>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!reportCard && selectedStudent && !loading && (
          <div className="bg-white rounded-xl shadow-md p-12 text-center border border-gray-100">
            <div className="text-6xl mb-4">📋</div>
            <p className="text-lg text-gray-600">Click "Generate Report" to view the report card</p>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
