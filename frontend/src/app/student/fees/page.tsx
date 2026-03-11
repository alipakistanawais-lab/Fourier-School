'use client';

import { useEffect, useState } from 'react';
import StudentLayout from '@/components/student/StudentLayout';
import Link from 'next/link';
import { fetchJson, fetchStudentRecord, getStoredStudentRecord } from '@/lib/studentPortal';

interface Invoice {
  id: string;
  invoiceNumber: string;
  totalAmount: number;
  amountPaid: number;
  balanceDue: number;
  status: string;
  dueDate: string;
  term: string;
  year: number;
}

interface Payment {
  id: string;
  amount: number;
  paymentMethod: string;
  referenceNumber: string;
  paymentDate: string;
  status: string;
}

export default function StudentFees() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchFeesData();
  }, []);

  const fetchFeesData = async () => {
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
      
      // Fetch invoices
      const { response: invoicesResponse, result: invoicesResult } = await fetchJson(
        `${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/invoices/student/${studentRecord.id}`
      );

      // Fetch payments
      const { response: paymentsResponse, result: paymentsResult } = await fetchJson(
        `${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/payments/student/${studentRecord.id}`
      );

      if (invoicesResponse.ok) {
        setInvoices(invoicesResult?.data || []);
      } else {
        setError(invoicesResult?.error || 'Failed to load invoices.');
      }

      if (paymentsResponse.ok) {
        setPayments(paymentsResult?.data || []);
      } else if (!error) {
        setError(paymentsResult?.error || 'Failed to load payment history.');
      }
    } catch (error) {
      console.error('Error fetching fees:', error);
      setError('Unable to load fees and payments right now. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const totalDue = invoices.reduce((sum, inv) => sum + Number(inv.totalAmount || 0), 0);
  const totalPaid = invoices.reduce((sum, inv) => sum + Number(inv.amountPaid || 0), 0);
  const totalBalance = invoices.reduce((sum, inv) => sum + Number(inv.balanceDue || 0), 0);

  return (
    <StudentLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Fees & Payments</h1>
          <p className="text-gray-600 mt-1">View your fee invoices and payment history</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4">
            {error}
          </div>
        )}

        {loading && (
          <div className="bg-white rounded-xl p-4 text-gray-600 shadow">Loading fee data...</div>
        )}

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl p-6 shadow-lg">
            <p className="text-sm text-gray-600 mb-2">Total Due</p>
            <p className="text-3xl font-bold text-gray-900">₦{totalDue.toLocaleString()}</p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-lg">
            <p className="text-sm text-gray-600 mb-2">Total Paid</p>
            <p className="text-3xl font-bold text-green-600">₦{totalPaid.toLocaleString()}</p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-lg">
            <p className="text-sm text-gray-600 mb-2">Outstanding Balance</p>
            <p className="text-3xl font-bold text-orange-600">₦{totalBalance.toLocaleString()}</p>
          </div>
        </div>

        {/* Invoices */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="px-6 py-4 bg-purple-600 text-white">
            <h2 className="text-xl font-semibold">My Invoices</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Invoice #</th>
                  <th className="px-6 py-3 text-center text-sm font-medium text-gray-700">Term/Year</th>
                  <th className="px-6 py-3 text-right text-sm font-medium text-gray-700">Amount</th>
                  <th className="px-6 py-3 text-right text-sm font-medium text-gray-700">Paid</th>
                  <th className="px-6 py-3 text-right text-sm font-medium text-gray-700">Balance</th>
                  <th className="px-6 py-3 text-center text-sm font-medium text-gray-700">Status</th>
                  <th className="px-6 py-3 text-center text-sm font-medium text-gray-700">Due Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {invoices.map((invoice) => (
                  <tr key={invoice.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium text-gray-900">{invoice.invoiceNumber}</td>
                    <td className="px-6 py-4 text-center text-gray-700">{invoice.term} {invoice.year}</td>
                    <td className="px-6 py-4 text-right text-gray-900">₦{invoice.totalAmount.toLocaleString()}</td>
                    <td className="px-6 py-4 text-right text-green-600">₦{invoice.amountPaid.toLocaleString()}</td>
                    <td className="px-6 py-4 text-right font-medium text-orange-600">₦{Number(invoice.balanceDue || 0).toLocaleString()}</td>
                    <td className="px-6 py-4 text-center">
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                        invoice.status === 'PAID' ? 'bg-green-100 text-green-800' :
                        invoice.status === 'PARTIAL' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {invoice.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center text-gray-700">{new Date(invoice.dueDate).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Payment History */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="px-6 py-4 bg-green-600 text-white">
            <h2 className="text-xl font-semibold">Payment History</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Date</th>
                  <th className="px-6 py-3 text-left text-sm font-medium text-gray-700">Reference</th>
                  <th className="px-6 py-3 text-center text-sm font-medium text-gray-700">Method</th>
                  <th className="px-6 py-3 text-right text-sm font-medium text-gray-700">Amount</th>
                  <th className="px-6 py-3 text-center text-sm font-medium text-gray-700">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {payments.map((payment) => (
                  <tr key={payment.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-gray-900">{new Date(payment.paymentDate).toLocaleDateString()}</td>
                    <td className="px-6 py-4 text-gray-700">{payment.referenceNumber || '-'}</td>
                    <td className="px-6 py-4 text-center text-gray-700">{payment.paymentMethod}</td>
                    <td className="px-6 py-4 text-right font-medium text-gray-900">₦{payment.amount.toLocaleString()}</td>
                    <td className="px-6 py-4 text-center">
                      <span className="px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                        {payment.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Download Statement */}
        <div className="text-center">
          <Link
            href="/student/statement"
            className="inline-block px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-medium rounded-lg transition"
          >
            📄 Download Full Statement
          </Link>
        </div>
      </div>
    </StudentLayout>
  );
}
