'use client';

import { useEffect, useState } from 'react';
import StudentLayout from '@/components/student/StudentLayout';
import { fetchJson, fetchStudentRecord, getStoredStudentRecord, getStudentToken } from '@/lib/studentPortal';

interface ReportCardData {
  term: string;
  year: number;
  gpa: number;
  position: number | null;
  totalStudents: number;
}

export default function StudentReportCards() {
  const [reportCard, setReportCard] = useState<ReportCardData | null>(null);
  const [studentId, setStudentId] = useState('');
  const [term, setTerm] = useState('TERM1');
  const [year, setYear] = useState(new Date().getFullYear());
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState('');
  const [autoAdjustedPeriod, setAutoAdjustedPeriod] = useState(false);

  useEffect(() => {
    fetchReportCards();
  }, [term, year]);

  const fetchReportCards = async () => {
    try {
      setError('');
      setLoading(true);

      const studentRecord = (await fetchStudentRecord()) || getStoredStudentRecord();
      if (!studentRecord?.id) {
        setError('Unable to load your student profile. Please sign in again.');
        return;
      }

      setStudentId(studentRecord.id);

      const { response, result } = await fetchJson(
        `${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/reportcard/${studentRecord.id}?term=${term}&year=${year}`
      );

      if (!response.ok) {
        setReportCard(null);
        setError(result?.error || 'Failed to load report card.');
        return;
      }

      const data = result?.data;

      if (Number(data?.gpa || 0) === 0 && !autoAdjustedPeriod) {
        const fallback = await fetchJson(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/grades/student/${studentRecord.id}`);
        const allGrades = fallback.result?.data?.grades || [];

        if (fallback.response.ok && allGrades.length > 0) {
          const termOrder: Record<string, number> = { TERM1: 1, TERM2: 2, TERM3: 3 };
          const latest = [...allGrades].sort((a: any, b: any) => {
            if (Number(b.year) !== Number(a.year)) return Number(b.year) - Number(a.year);
            return (termOrder[b.term] || 0) - (termOrder[a.term] || 0);
          })[0];

          if (latest?.term && latest?.year) {
            setAutoAdjustedPeriod(true);
            setTerm(String(latest.term));
            setYear(Number(latest.year));
            return;
          }
        }
      }

      setReportCard({
        term: data?.term || term,
        year: Number(data?.year || year),
        gpa: Number(data?.gpa || 0),
        position: data?.position ?? null,
        totalStudents: Number(data?.totalStudents || 0)
      });
    } catch (error) {
      console.error('Error fetching report cards:', error);
      setReportCard(null);
      setError('Unable to load report cards right now. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPdf = async () => {
    if (!studentId) {
      setError('Student profile is missing. Please sign in again.');
      return;
    }

    try {
      setDownloading(true);
      setError('');

      const token = getStudentToken();
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/reportcard/${studentId}/pdf?term=${term}&year=${year}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (!response.ok) {
        const err = await response.json().catch(() => null);
        throw new Error(err?.error || 'Failed to download report card PDF.');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `report-card-${term}-${year}.pdf`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.URL.revokeObjectURL(url);
    } catch (error: any) {
      setError(error?.message || 'Unable to download report card PDF.');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <StudentLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Report Cards</h1>
          <p className="text-gray-600 mt-1">View and download your academic report cards</p>
        </div>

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
                onChange={(e) => setYear(parseInt(e.target.value, 10))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600"
              >
                <option value={2026}>2026</option>
                <option value={2025}>2025</option>
                <option value={2024}>2024</option>
              </select>
            </div>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4">
            {error}
          </div>
        )}

        {loading ? (
          <div className="bg-white rounded-xl p-12 text-center shadow-lg">
            <p className="text-gray-600">Loading report card...</p>
          </div>
        ) : !reportCard ? (
          <div className="bg-white rounded-xl p-12 text-center shadow-lg">
            <p className="text-gray-600">No report cards available yet</p>
          </div>
        ) : (
          <div className="bg-white rounded-xl p-8 shadow-lg">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-2xl font-bold text-gray-900">{reportCard.term} {reportCard.year}</h3>
                <p className="text-gray-600">Academic Report Card</p>
              </div>
              <button
                onClick={handleDownloadPdf}
                disabled={downloading}
                className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-medium rounded-lg transition disabled:opacity-50"
              >
                {downloading ? 'Downloading...' : '📥 Download PDF'}
              </button>
            </div>
            <div className="grid grid-cols-3 gap-6">
              <div className="bg-purple-50 rounded-lg p-4">
                <p className="text-sm text-gray-600 mb-1">GPA</p>
                <p className="text-3xl font-bold text-purple-600">{reportCard.gpa.toFixed(2)}</p>
              </div>
              <div className="bg-blue-50 rounded-lg p-4">
                <p className="text-sm text-gray-600 mb-1">Position</p>
                <p className="text-3xl font-bold text-blue-600">
                  {reportCard.position ?? '-'}
                </p>
              </div>
              <div className="bg-green-50 rounded-lg p-4">
                <p className="text-sm text-gray-600 mb-1">Total Students</p>
                <p className="text-3xl font-bold text-green-600">{reportCard.totalStudents || '-'}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </StudentLayout>
  );
}
