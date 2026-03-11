'use client';

import { useEffect, useState } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';

interface StudentStatement {
  studentId: string;
  totalInvoiced: number;
  totalPaid: number;
  totalBalance: number;
  paymentStatus?: 'NOT_BILLED' | 'UNPAID' | 'PARTIALLY_PAID' | 'FULLY_PAID';
  invoiceCount: number;
  paymentCount: number;
  invoices: any[];
  payments: any[];
  statement: any[];
}

interface Student {
  id: string;
  firstName: string;
  lastName: string;
  studentNumber: string;
  currentGrade: string;
  guardianName: string;
  guardianEmail: string;
}

export default function StudentStatementPage() {
  const [student, setStudent] = useState<Student | null>(null);
  const [statement, setStatement] = useState<StudentStatement | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [students, setStudents] = useState<Student[]>([]);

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

  const handleSelectStudent = async (studentId: string) => {
    setSelectedStudentId(studentId);
    setLoading(true);

    const selectedStudent = students.find(s => s.id === studentId);
    if (selectedStudent) {
      setStudent(selectedStudent);
    }

    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/statement/student/${studentId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        const result = await response.json();
        setStatement(result.data);
      }
    } catch (error) {
      console.error('Error fetching statement:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PAID':
        return 'bg-green-100 text-green-800';
      case 'PARTIAL':
        return 'bg-yellow-100 text-yellow-800';
      case 'PENDING':
        return 'bg-orange-100 text-orange-800';
      case 'OVERDUE':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Student Fee Statements</h1>
          <p className="text-gray-600 mt-1">View student fee payments and outstanding balances</p>
        </div>

        {/* Student Selection */}
        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Student
          </label>
          <select
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600"
            value={selectedStudentId}
            onChange={(e) => handleSelectStudent(e.target.value)}
          >
            <option value="">Choose a student...</option>
            {students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.firstName} {s.lastName} ({s.studentNumber}) - {s.currentGrade}
              </option>
            ))}
          </select>
        </div>

        {/* Student Statement */}
        {statement && student && (
          <div className="space-y-6">
            {/* Student Header */}
            <div className="bg-gradient-to-r from-purple-700 to-purple-900 rounded-xl shadow-lg p-8 text-white">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h2 className="text-3xl font-bold mb-2">
                    {student.firstName} {student.lastName}
                  </h2>
                  <div className="space-y-1 text-purple-100">
                    <p><strong>Student Number:</strong> {student.studentNumber}</p>
                    <p><strong>Class:</strong> {student.currentGrade}</p>
                    <p><strong>Guardian:</strong> {student.guardianName}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white bg-opacity-20 rounded-lg p-4 backdrop-blur">
                    <p className="text-purple-100 text-sm">Total Invoiced</p>
                    <p className="text-3xl font-bold">₦{statement.totalInvoiced.toLocaleString()}</p>
                  </div>
                  <div className="bg-white bg-opacity-20 rounded-lg p-4 backdrop-blur">
                    <p className="text-purple-100 text-sm">Outstanding Balance</p>
                    <p className="text-3xl font-bold text-orange-300">₦{statement.totalBalance.toLocaleString()}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Summary Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
                <p className="text-gray-600 text-sm mb-2">Total Invoiced</p>
                <p className="text-2xl font-bold text-purple-800">
                  ₦{statement.totalInvoiced.toLocaleString()}
                </p>
              </div>

              <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
                <p className="text-gray-600 text-sm mb-2">Total Paid</p>
                <p className="text-2xl font-bold text-green-700">
                  ₦{statement.totalPaid.toLocaleString()}
                </p>
              </div>

              <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
                <p className="text-gray-600 text-sm mb-2">Outstanding</p>
                <p className="text-2xl font-bold text-orange-700">
                  ₦{statement.totalBalance.toLocaleString()}
                </p>
              </div>

              <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
                <p className="text-gray-600 text-sm mb-2">Payment Status</p>
                <p className="text-2xl font-bold">
                  {statement.paymentStatus === 'NOT_BILLED' ? (
                    <span className="text-gray-700">Not Billed</span>
                  ) : statement.paymentStatus === 'FULLY_PAID' ? (
                    <span className="text-green-700">✓ Fully Paid</span>
                  ) : statement.paymentStatus === 'PARTIALLY_PAID' ? (
                    <span className="text-orange-700">
                      {statement.totalInvoiced > 0
                        ? `${Math.round((statement.totalPaid / statement.totalInvoiced) * 100)}%`
                        : '0%'}
                    </span>
                  ) : (
                    <span className="text-red-700">Unpaid</span>
                  )}
                </p>
              </div>
            </div>

            {/* Invoices Table */}
            <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
                <h3 className="text-xl font-bold text-gray-900">Invoice History</h3>
              </div>

              {statement.statement && statement.statement.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Description
                        </th>
                        <th className="px-6 py-4 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Amount
                        </th>
                        <th className="px-6 py-4 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Paid
                        </th>
                        <th className="px-6 py-4 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Balance
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {statement.statement.map((item, idx) => (
                        <tr key={idx} className="hover:bg-gray-50">
                          <td className="px-6 py-4 text-sm">
                            <div className="font-medium text-gray-900">{item.description}</div>
                            <div className="text-xs text-gray-500">
                              {new Date(item.date).toLocaleDateString()}
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm font-bold text-right text-purple-800">
                            ₦{item.amount.toLocaleString()}
                          </td>
                          <td className="px-6 py-4 text-sm font-bold text-right text-green-700">
                            ₦{item.paid.toLocaleString()}
                          </td>
                          <td className="px-6 py-4 text-sm font-bold text-right text-orange-700">
                            ₦{item.balance.toLocaleString()}
                          </td>
                          <td className="px-6 py-4 text-sm">
                            <span className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusColor(item.status)}`}>
                              {item.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-8 text-center text-gray-500">
                  <p>No invoices found for this student</p>
                </div>
              )}
            </div>

            {/* Payments Table */}
            {statement.payments && statement.payments.length > 0 && (
              <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
                  <h3 className="text-xl font-bold text-gray-900">Payment History</h3>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Receipt
                        </th>
                        <th className="px-6 py-4 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Amount
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Date
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Method
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {statement.payments.map((payment, idx) => (
                        <tr key={idx} className="hover:bg-gray-50">
                          <td className="px-6 py-4 text-sm font-mono text-purple-800">
                            {payment.receiptNumber}
                          </td>
                          <td className="px-6 py-4 text-sm font-bold text-right text-green-700">
                            ₦{payment.amount.toLocaleString()}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600">
                            {new Date(payment.paymentDate).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 text-sm">
                            <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800">
                              {payment.paymentMethod}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Print Button */}
            <div className="flex justify-end">
              <button
                onClick={() => window.print()}
                className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-2 rounded-lg font-medium transition"
              >
                🖨️ Print Statement
              </button>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!selectedStudentId && (
          <div className="bg-white rounded-xl shadow-md p-12 text-center border border-gray-100">
            <div className="text-6xl mb-4">📋</div>
            <p className="text-lg text-gray-600">Select a student to view their fee statement</p>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
