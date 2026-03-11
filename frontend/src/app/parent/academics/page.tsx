'use client';

import { useEffect, useMemo, useState } from 'react';
import ParentLayout from '@/components/parent/ParentLayout';

interface Child {
  id: string;
  firstName: string;
  lastName: string;
  currentGrade: string;
  section: string;
}

interface GradeRecord {
  id: string;
  subject: string;
  totalScore: number;
  grade: string;
  gpa: number;
}

interface ChildSummary {
  child: Child;
  grades: GradeRecord[];
  gpa: number;
}

export default function ParentAcademicsPage() {
  const [summaries, setSummaries] = useState<ChildSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTerm, setSelectedTerm] = useState<'TERM1' | 'TERM2' | 'TERM3'>('TERM1');
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [error, setError] = useState('');
  const [autoAdjustedPeriod, setAutoAdjustedPeriod] = useState(false);

  useEffect(() => {
    fetchSummaries();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedTerm, selectedYear]);

  const fetchSummaries = async () => {
    try {
      setLoading(true);
      setError('');
      const token = localStorage.getItem('parentToken');
      if (!token) {
        setSummaries([]);
        setError('Session expired. Please login again.');
        return;
      }

      const childrenResponse = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/parent/children`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!childrenResponse.ok) {
        setSummaries([]);
        setError('Unable to load your children records.');
        return;
      }

      const childrenResult = await childrenResponse.json();
      const children: Child[] = childrenResult.data || [];

      if (children.length === 0) {
        setSummaries([]);
        return;
      }

      const summariesData = await Promise.all(
        children.map(async (child) => {
          const gradesResponse = await fetch(
            `${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/parent/children/${child.id}/grades?term=${selectedTerm}&year=${selectedYear}`,
            { headers: { Authorization: `Bearer ${token}` } }
          );

          const gradesResult = gradesResponse.ok ? await gradesResponse.json() : { data: [] };
          const grades: GradeRecord[] = gradesResult.data || [];
          const gpa = grades.length > 0
            ? Number((grades.reduce((sum, record) => sum + (record.gpa || 0), 0) / grades.length).toFixed(2))
            : 0;

          return { child, grades, gpa };
        })
      );

      const hasAnyGrade = summariesData.some((entry) => entry.grades.length > 0);
      if (!hasAnyGrade && !autoAdjustedPeriod) {
        const allGradesResponses = await Promise.all(
          children.map(async (child) => {
            const response = await fetch(
              `${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/parent/children/${child.id}/grades`,
              { headers: { Authorization: `Bearer ${token}` } }
            );

            if (!response.ok) {
              return [];
            }

            const result = await response.json();
            return result.data || [];
          })
        );

        const allGrades = allGradesResponses.flat();
        if (allGrades.length > 0) {
          const termOrder: Record<string, number> = { TERM1: 1, TERM2: 2, TERM3: 3 };
          const latest = [...allGrades].sort((a: any, b: any) => {
            if (Number(b.year) !== Number(a.year)) return Number(b.year) - Number(a.year);
            return (termOrder[b.term] || 0) - (termOrder[a.term] || 0);
          })[0];

          if (latest?.term && latest?.year) {
            setAutoAdjustedPeriod(true);
            setSelectedTerm(String(latest.term) as 'TERM1' | 'TERM2' | 'TERM3');
            setSelectedYear(Number(latest.year));
            return;
          }
        }
      }

      setSummaries(summariesData);
    } catch (error) {
      console.error('Error fetching academic summaries:', error);
      setError('Unable to load academic reports right now.');
    } finally {
      setLoading(false);
    }
  };

  const overallGpa = useMemo(() => {
    if (summaries.length === 0) return 0;
    const total = summaries.reduce((sum, item) => sum + item.gpa, 0);
    return Number((total / summaries.length).toFixed(2));
  }, [summaries]);

  const getGradeColor = (grade: string) => {
    switch (grade) {
      case 'A': return 'bg-green-100 text-green-800';
      case 'B': return 'bg-blue-100 text-blue-800';
      case 'C': return 'bg-yellow-100 text-yellow-800';
      case 'D': return 'bg-orange-100 text-orange-800';
      case 'F': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <ParentLayout>
        <div className="text-center py-12">
          <p className="text-gray-500">Loading...</p>
        </div>
      </ParentLayout>
    );
  }

  return (
    <ParentLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Academic Reports</h1>
          <p className="text-gray-600 mt-1">Overview of your children\'s academic performance</p>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Term</label>
              <select
                value={selectedTerm}
                onChange={(e) => setSelectedTerm(e.target.value as 'TERM1' | 'TERM2' | 'TERM3')}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="TERM1">Term 1</option>
                <option value="TERM2">Term 2</option>
                <option value="TERM3">Term 3</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Year</label>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(parseInt(e.target.value, 10))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
              >
                {[2024, 2025, 2026].map((year) => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
            </div>
            <div className="bg-indigo-50 rounded-lg p-4 flex items-center justify-between">
              <div>
                <p className="text-sm text-indigo-700">Overall GPA</p>
                <p className="text-2xl font-bold text-indigo-700">{overallGpa}</p>
              </div>
              <div className="text-xs text-indigo-600">
                {summaries.length} children
              </div>
            </div>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4">
            {error}
          </div>
        )}

        {summaries.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <p className="text-gray-500">No academic records available.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {summaries.map((summary) => (
              <div key={summary.child.id} className="bg-white rounded-lg shadow">
                <div className="px-6 py-4 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-xl font-bold text-gray-900">
                        {summary.child.firstName} {summary.child.lastName}
                      </h2>
                      <p className="text-sm text-gray-600">
                        {summary.child.currentGrade}-{summary.child.section}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-600">GPA</p>
                      <p className="text-2xl font-bold text-indigo-700">{summary.gpa}</p>
                    </div>
                  </div>
                </div>

                {summary.grades.length === 0 ? (
                  <div className="p-6 text-center text-gray-500">
                    No grades available for this term.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Subject
                          </th>
                          <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Total
                          </th>
                          <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Grade
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {summary.grades.map((grade) => (
                          <tr key={grade.id} className="hover:bg-gray-50">
                            <td className="px-6 py-4 text-sm text-gray-900">
                              {grade.subject}
                            </td>
                            <td className="px-6 py-4 text-center text-sm font-medium text-gray-900">
                              {grade.totalScore}
                            </td>
                            <td className="px-6 py-4 text-center">
                              <span className={`px-3 py-1 rounded-full text-sm font-medium ${getGradeColor(grade.grade)}`}>
                                {grade.grade}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </ParentLayout>
  );
}
