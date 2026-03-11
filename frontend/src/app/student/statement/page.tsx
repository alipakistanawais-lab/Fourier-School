'use client';

import { useEffect, useState } from 'react';
import StudentLayout from '@/components/student/StudentLayout';
import { fetchJson, fetchStudentRecord, getStoredStudentRecord } from '@/lib/studentPortal';

interface StatementLine {
  description: string;
  date: string;
  amount: number;
  paid: number;
  balance: number;
  status: string;
}

interface StatementData {
  totalInvoiced: number;
  totalPaid: number;
  totalBalance: number;
  paymentStatus: string;
  statement: StatementLine[];
}

export default function StudentStatementPage() {
  const [statement, setStatement] = useState<StatementData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadStatement();
  }, []);

  const loadStatement = async () => {
    try {
      setLoading(true);
      setError('');

      const student = (await fetchStudentRecord()) || getStoredStudentRecord();
      if (!student?.id) {
        setError('Unable to load your student profile. Please sign in again.');
        return;
      }

      const { response, result } = await fetchJson(
        `${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/statement/student/${student.id}`
      );

      if (!response.ok) {
        setError(result?.error || 'Failed to load statement.');
        return;
      }

      setStatement(result?.data || null);
    } catch (err) {
      console.error('Load statement error:', err);
      setError('Unable to load statement right now. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (!statement) return;

    const lines = [
      'Full Fee Statement',
      `Generated: ${new Date().toLocaleString()}`,
      '',
      `Total Invoiced: ${statement.totalInvoiced}`,
      `Total Paid: ${statement.totalPaid}`,
      `Outstanding: ${statement.totalBalance}`,
      `Status: ${statement.paymentStatus}`,
      '',
      'Entries:'
    ];

    statement.statement.forEach((entry, index) => {
      lines.push(
        `${index + 1}. ${entry.date} | ${entry.description} | Amount: ${entry.amount} | Paid: ${entry.paid} | Balance: ${entry.balance} | ${entry.status}`
      );
    });

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'full-statement.txt';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <StudentLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Full Statement</h1>
            <p className="text-gray-600 mt-1">Detailed invoice and payment statement</p>
          </div>
          <button
            onClick={handleDownload}
            disabled={!statement || loading}
            className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-medium rounded-lg transition disabled:opacity-50"
          >
            📥 Download Full Statement
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4">
            {error}
          </div>
        )}

        {loading ? (
          <div className="bg-white rounded-xl p-8 shadow-lg text-gray-600">Loading statement...</div>
        ) : !statement ? (
          <div className="bg-white rounded-xl p-8 shadow-lg text-gray-600">No statement data available.</div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white rounded-xl p-6 shadow-lg">
                <p className="text-sm text-gray-600 mb-2">Total Invoiced</p>
                <p className="text-2xl font-bold text-gray-900">₦{statement.totalInvoiced.toLocaleString()}</p>
              </div>
              <div className="bg-white rounded-xl p-6 shadow-lg">
                <p className="text-sm text-gray-600 mb-2">Total Paid</p>
                <p className="text-2xl font-bold text-green-600">₦{statement.totalPaid.toLocaleString()}</p>
              </div>
              <div className="bg-white rounded-xl p-6 shadow-lg">
                <p className="text-sm text-gray-600 mb-2">Outstanding</p>
                <p className="text-2xl font-bold text-orange-600">₦{statement.totalBalance.toLocaleString()}</p>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-xl font-semibold text-gray-800">Statement Entries</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Date</th>
                      <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Description</th>
                      <th className="px-6 py-3 text-right text-sm font-medium text-gray-700">Amount</th>
                      <th className="px-6 py-3 text-right text-sm font-medium text-gray-700">Paid</th>
                      <th className="px-6 py-3 text-right text-sm font-medium text-gray-700">Balance</th>
                      <th className="px-6 py-3 text-center text-sm font-medium text-gray-700">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {statement.statement.map((entry, index) => (
                      <tr key={`${entry.date}-${index}`} className="hover:bg-gray-50">
                        <td className="px-6 py-4 text-gray-900">{new Date(entry.date).toLocaleDateString()}</td>
                        <td className="px-6 py-4 text-gray-700">{entry.description}</td>
                        <td className="px-6 py-4 text-right text-gray-900">₦{entry.amount.toLocaleString()}</td>
                        <td className="px-6 py-4 text-right text-green-600">₦{entry.paid.toLocaleString()}</td>
                        <td className="px-6 py-4 text-right text-orange-600">₦{entry.balance.toLocaleString()}</td>
                        <td className="px-6 py-4 text-center text-gray-700">{entry.status}</td>
                      </tr>
                    ))}
                    {statement.statement.length === 0 && (
                      <tr>
                        <td colSpan={6} className="px-6 py-6 text-center text-gray-500">
                          No statement entries available.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </StudentLayout>
  );
}
