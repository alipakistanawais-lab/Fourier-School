'use client';

import { useEffect, useState } from 'react';
import TeacherLayout from '../../../components/teacher/TeacherLayout';
import { getTeacherToken } from '../../../lib/teacherSession';

interface Class {
  id: string;
  name: string;
  grade: string;
  section: string;
}

interface ReportSummary {
  studentCount: number;
  averageScore: number;
  averageGpa: number;
  attendanceRate: number;
  topSubject: { subject: string; average: number } | null;
  gradeDistribution: Record<string, number>;
}

interface StudentPerformance {
  studentId: string;
  studentNumber: string;
  studentName: string;
  averageScore: number;
  attendanceRate: number;
  gradeCount: number;
}

interface ReportData {
  class: {
    id: string;
    name: string;
    grade: string;
    section: string;
  };
  summary: ReportSummary;
  studentPerformance: StudentPerformance[];
  attendanceRecords: number;
  gradeRecords: number;
}

export default function ReportsPage() {
  const [classes, setClasses] = useState<Class[]>([]);
  const [selectedClassId, setSelectedClassId] = useState('');
  const [term, setTerm] = useState<'TERM1' | 'TERM2' | 'TERM3'>('TERM1');
  const [year, setYear] = useState(new Date().getFullYear());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [report, setReport] = useState<ReportData | null>(null);

  useEffect(() => {
    fetchClasses();
  }, []);

  useEffect(() => {
    if (selectedClassId) {
      fetchReport(selectedClassId);
    }
  }, [selectedClassId, term, year]);

  const fetchClasses = async () => {
    try {
      setError('');
      const token = getTeacherToken();
      if (!token) {
        setError('Teacher session expired. Please login again.');
        return;
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/teacher/classes`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Unable to fetch classes');
      }

      const classList = Array.isArray(result.data) ? result.data : [];
      setClasses(classList);
      if (classList.length > 0) {
        setSelectedClassId(classList[0].id);
      }
    } catch (err: any) {
      setError(err.message || 'Unable to fetch classes');
    } finally {
      setLoading(false);
    }
  };

  const fetchReport = async (classId: string) => {
    try {
      const token = getTeacherToken();
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/teacher/reports?classId=${classId}&term=${term}&year=${year}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Unable to fetch report data');
      }

      setReport(result.data);
    } catch (err: any) {
      setError(err.message || 'Unable to fetch report data');
      setReport(null);
    }
  };

  const getDistributionRows = () => {
    if (!report) return [];
    const total = Object.values(report.summary.gradeDistribution || {}).reduce((sum, value) => sum + value, 0);

    return ['A', 'B', 'C', 'D', 'F'].map((grade) => {
      const count = report.summary.gradeDistribution[grade] || 0;
      const percent = total > 0 ? Math.round((count / total) * 100) : 0;
      return { grade, count, percent };
    });
  };

  if (loading) {
    return (
      <TeacherLayout>
        <div className="text-center py-12 text-gray-500">Loading...</div>
      </TeacherLayout>
    );
  }

  return (
    <TeacherLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Reports</h1>
          <p className="text-gray-600 mt-2">Class performance, attendance, and grade distribution</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        )}

        <div className="bg-white rounded-lg shadow p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Class</label>
              <select
                value={selectedClassId}
                onChange={(e) => setSelectedClassId(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
              >
                {classes.map((cls) => (
                  <option key={cls.id} value={cls.id}>
                    {cls.name} ({cls.grade}-{cls.section})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Term</label>
              <select
                value={term}
                onChange={(e) => setTerm(e.target.value as 'TERM1' | 'TERM2' | 'TERM3')}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
              >
                <option value="TERM1">Term 1</option>
                <option value="TERM2">Term 2</option>
                <option value="TERM3">Term 3</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Year</label>
              <select
                value={year}
                onChange={(e) => setYear(parseInt(e.target.value, 10))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
              >
                {[2024, 2025, 2026].map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {report ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-white rounded-lg shadow p-6 border-l-4 border-green-500">
                <h3 className="text-sm text-gray-600">Average Score</h3>
                <p className="text-3xl font-bold text-green-600">{report.summary.averageScore}</p>
              </div>
              <div className="bg-white rounded-lg shadow p-6 border-l-4 border-blue-500">
                <h3 className="text-sm text-gray-600">Average GPA</h3>
                <p className="text-3xl font-bold text-blue-600">{report.summary.averageGpa}</p>
              </div>
              <div className="bg-white rounded-lg shadow p-6 border-l-4 border-purple-500">
                <h3 className="text-sm text-gray-600">Attendance Rate</h3>
                <p className="text-3xl font-bold text-purple-600">{report.summary.attendanceRate}%</p>
              </div>
              <div className="bg-white rounded-lg shadow p-6 border-l-4 border-orange-500">
                <h3 className="text-sm text-gray-600">Top Subject</h3>
                <p className="text-xl font-bold text-orange-600">{report.summary.topSubject?.subject || 'N/A'}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Grade Distribution</h3>
                <div className="space-y-3">
                  {getDistributionRows().map((row) => (
                    <div key={row.grade} className="flex items-center justify-between text-sm">
                      <span className="text-gray-700">Grade {row.grade}</span>
                      <span className="font-medium text-gray-900">{row.count} ({row.percent}%)</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Report Totals</h3>
                <div className="space-y-2 text-sm text-gray-700">
                  <p>Students: <span className="font-semibold text-gray-900">{report.summary.studentCount}</span></p>
                  <p>Grade records: <span className="font-semibold text-gray-900">{report.gradeRecords}</span></p>
                  <p>Attendance records: <span className="font-semibold text-gray-900">{report.attendanceRecords}</span></p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-bold text-gray-900">Student Performance</h3>
              </div>

              {report.studentPerformance.length === 0 ? (
                <div className="p-6 text-sm text-gray-500">No student performance data available.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Average Score</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Attendance</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Grade Entries</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {report.studentPerformance.map((student) => (
                        <tr key={student.studentId}>
                          <td className="px-6 py-4 text-sm text-gray-900">{student.studentName}</td>
                          <td className="px-6 py-4 text-sm text-gray-700">{student.averageScore}</td>
                          <td className="px-6 py-4 text-sm text-gray-700">{student.attendanceRate}%</td>
                          <td className="px-6 py-4 text-sm text-gray-700">{student.gradeCount}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        ) : (
          !error && <div className="bg-white rounded-lg shadow p-6 text-sm text-gray-500">No report data available.</div>
        )}
      </div>
    </TeacherLayout>
  );
}
