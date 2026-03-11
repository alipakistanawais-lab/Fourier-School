'use client';

import { useEffect, useState } from 'react';
import StudentLayout from '@/components/student/StudentLayout';
import { fetchJson, fetchStudentRecord, getStoredStudentRecord } from '@/lib/studentPortal';

interface Grade {
  id: string;
  subject: string;
  firstAssessment: number;
  secondAssessment: number;
  exam: number;
  total: number;
  grade: string;
  gradePoint: number;
}

export default function StudentGrades() {
  const [grades, setGrades] = useState<Grade[]>([]);
  const [term, setTerm] = useState('TERM1');
  const [year, setYear] = useState(new Date().getFullYear());
  const [gpa, setGpa] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [autoAdjustedPeriod, setAutoAdjustedPeriod] = useState(false);

  useEffect(() => {
    fetchGrades();
  }, [term, year]);

  const fetchGrades = async () => {
    try {
      setError('');
      setLoading(true);
      const studentRecord = (await fetchStudentRecord()) || getStoredStudentRecord();
      
      if (!studentRecord?.id) {
        console.error('No student record found');
        setError('Unable to load your student profile. Please sign in again.');
        setLoading(false);
        return;
      }
      
      const { response, result } = await fetchJson(
        `${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/grades/student/${studentRecord.id}?term=${term}&year=${year}`,
        { method: 'GET' }
      );

      if (response.ok) {
        const gradeRows = result?.data?.grades || [];
        const apiGpa = Number(result?.data?.gpa || 0);

        if (gradeRows.length === 0 && !autoAdjustedPeriod) {
          const fallback = await fetchJson(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/grades/student/${studentRecord.id}`);
          const allGrades = fallback.result?.data?.grades || [];

          if (fallback.response.ok && allGrades.length > 0) {
            const termOrder: Record<string, number> = { TERM1: 1, TERM2: 2, TERM3: 3 };
            const latest = [...allGrades].sort((a: any, b: any) => {
              if (Number(b.year) !== Number(a.year)) return Number(b.year) - Number(a.year);
              return (termOrder[b.term] || 0) - (termOrder[a.term] || 0);
            })[0];

            setAutoAdjustedPeriod(true);
            if (latest?.term && latest?.year) {
              setTerm(String(latest.term));
              setYear(Number(latest.year));
              return;
            }
          }
        }

        let computedGpa = apiGpa;
        if (!computedGpa && gradeRows.length > 0) {
          const totalPoints = gradeRows.reduce((sum: number, grade: Grade) => sum + Number(grade.gradePoint || 0), 0);
          computedGpa = Number((totalPoints / gradeRows.length).toFixed(2));
        }

        setGrades(gradeRows);
        setGpa(computedGpa);
      } else {
        setError(result?.error || 'Failed to load grades for this term.');
      }
    } catch (error) {
      console.error('Error fetching grades:', error);
      setError('Unable to load grades right now. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <StudentLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">My Grades</h1>
            <p className="text-gray-600 mt-1">View your academic performance</p>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl p-6 shadow-lg">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Term</label>
              <select
                value={term}
                onChange={(e) => setTerm(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600"
              >
                <option value="TERM1">First Term</option>
                <option value="TERM2">Second Term</option>
                <option value="TERM3">Third Term</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Year</label>
              <select
                value={year}
                onChange={(e) => setYear(parseInt(e.target.value))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600"
              >
                <option value={2026}>2026</option>
                <option value={2025}>2025</option>
                <option value={2024}>2024</option>
              </select>
            </div>
            <div className="flex items-end">
              <div className="w-full bg-purple-50 rounded-lg p-4">
                <p className="text-sm text-gray-600">Current GPA</p>
                <p className="text-3xl font-bold text-purple-600">{gpa.toFixed(2)}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Grades Table */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4">
            {error}
          </div>
        )}

        {loading ? (
          <div className="bg-white rounded-xl p-12 text-center shadow-lg">
            <p className="text-gray-600">Loading grades...</p>
          </div>
        ) : grades.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center shadow-lg">
            <p className="text-gray-600">No grades available for this term</p>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-purple-600 text-white">
                  <tr>
                    <th className="px-6 py-4 text-left">Subject</th>
                    <th className="px-6 py-4 text-center">1st Assessment</th>
                    <th className="px-6 py-4 text-center">2nd Assessment</th>
                    <th className="px-6 py-4 text-center">Exam</th>
                    <th className="px-6 py-4 text-center">Total</th>
                    <th className="px-6 py-4 text-center">Grade</th>
                    <th className="px-6 py-4 text-center">Points</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {grades.map((grade) => (
                    <tr key={grade.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 font-medium text-gray-900">{grade.subject}</td>
                      <td className="px-6 py-4 text-center text-gray-700">{grade.firstAssessment}</td>
                      <td className="px-6 py-4 text-center text-gray-700">{grade.secondAssessment}</td>
                      <td className="px-6 py-4 text-center text-gray-700">{grade.exam}</td>
                      <td className="px-6 py-4 text-center font-semibold text-gray-900">{grade.total}</td>
                      <td className="px-6 py-4 text-center">
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                          grade.grade === 'A' ? 'bg-green-100 text-green-800' :
                          grade.grade === 'B' ? 'bg-blue-100 text-blue-800' :
                          grade.grade === 'C' ? 'bg-yellow-100 text-yellow-800' :
                          grade.grade === 'D' ? 'bg-orange-100 text-orange-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {grade.grade}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center font-medium text-purple-600">
                        {grade.gradePoint.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Grade Scale Legend */}
        <div className="bg-white rounded-xl p-6 shadow-lg">
          <h3 className="font-semibold text-gray-800 mb-4">Grading Scale</h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="text-center">
              <div className="bg-green-100 text-green-800 rounded-lg p-2 mb-2">
                <p className="text-2xl font-bold">A</p>
              </div>
              <p className="text-sm text-gray-600">70-100 (4.0)</p>
              <p className="text-xs text-gray-500">Excellent</p>
            </div>
            <div className="text-center">
              <div className="bg-blue-100 text-blue-800 rounded-lg p-2 mb-2">
                <p className="text-2xl font-bold">B</p>
              </div>
              <p className="text-sm text-gray-600">60-69 (3.0)</p>
              <p className="text-xs text-gray-500">Good</p>
            </div>
            <div className="text-center">
              <div className="bg-yellow-100 text-yellow-800 rounded-lg p-2 mb-2">
                <p className="text-2xl font-bold">C</p>
              </div>
              <p className="text-sm text-gray-600">50-59 (2.0)</p>
              <p className="text-xs text-gray-500">Average</p>
            </div>
            <div className="text-center">
              <div className="bg-orange-100 text-orange-800 rounded-lg p-2 mb-2">
                <p className="text-2xl font-bold">D</p>
              </div>
              <p className="text-sm text-gray-600">40-49 (1.0)</p>
              <p className="text-xs text-gray-500">Below Average</p>
            </div>
            <div className="text-center">
              <div className="bg-red-100 text-red-800 rounded-lg p-2 mb-2">
                <p className="text-2xl font-bold">F</p>
              </div>
              <p className="text-sm text-gray-600">0-39 (0.0)</p>
              <p className="text-xs text-gray-500">Fail</p>
            </div>
          </div>
        </div>
      </div>
    </StudentLayout>
  );
}
