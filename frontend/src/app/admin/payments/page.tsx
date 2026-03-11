'use client';

import { useEffect, useState } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';

interface Payment {
  id: string;
  receiptNumber: string;
  studentName: string;
  amount: number;
  paymentMethod: string;
  paymentDate: string;
  status: string;
  invoiceId: string;
}

interface Invoice {
  id: string;
  studentId: string;
  invoiceNumber: string;
  studentName: string;
  studentNumber: string;
  totalAmount: number;
  amountPaid: number;
  balanceDue: number;
  status: string;
}

export default function PaymentsPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState('');

  const [formData, setFormData] = useState({
    amount: '',
    paymentMethod: 'CASH',
    referenceNumber: '',
    paymentDate: new Date().toISOString().split('T')[0],
    notes: '',
  });

  useEffect(() => {
    fetchInvoices();
    fetchPayments();
  }, []);

  const fetchInvoices = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/invoices`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const result = await response.json();
        // Only show invoices with outstanding balance
        const outstanding = result.data.filter(
          (inv: Invoice) => inv.balanceDue > 0 || inv.status === 'PARTIAL'
        );
        setInvoices(outstanding);
      }
    } catch (error) {
      console.error('Error fetching invoices:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPayments = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/invoices`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const result = await response.json();
        // Get all payments from all invoices
        const allPayments: Payment[] = [];
        for (const invoice of result.data) {
          const paymentResponse = await fetch(
            `${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/payments/invoice/${invoice.id}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          );

          if (paymentResponse.ok) {
            const paymentResult = await paymentResponse.json();
            allPayments.push(...paymentResult.data);
          }
        }
        setPayments(allPayments.sort((a, b) => new Date(b.paymentDate).getTime() - new Date(a.paymentDate).getTime()).slice(0, 20));
      }
    } catch (error) {
      console.error('Error fetching payments:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedInvoice || !formData.amount) {
      alert('Please select invoice and enter amount');
      return;
    }

    const invoice = invoices.find(inv => inv.id === selectedInvoice);
    if (!invoice) return;

    const amount = parseFloat(formData.amount);
    if (amount > invoice.balanceDue) {
      alert(`Amount cannot exceed outstanding balance of ₦${invoice.balanceDue.toLocaleString()}`);
      return;
    }

    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/payments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          invoiceId: selectedInvoice,
          studentId: invoice.studentId,
          studentName: invoice.studentName,
          amount,
          paymentMethod: formData.paymentMethod,
          referenceNumber: formData.referenceNumber,
          paymentDate: formData.paymentDate,
          notes: formData.notes,
        }),
      });

      if (response.ok) {
        const result = await response.json();
        setPayments([result.data, ...payments]);
        
        // Refresh invoices to update balances
        await fetchInvoices();
        
        setFormData({
          amount: '',
          paymentMethod: 'CASH',
          referenceNumber: '',
          paymentDate: new Date().toISOString().split('T')[0],
          notes: '',
        });
        setSelectedInvoice('');
        setShowForm(false);
        alert('Payment recorded successfully!');
      } else {
        alert('Failed to record payment');
      }
    } catch (error) {
      console.error('Error recording payment:', error);
      alert('Error recording payment');
    }
  };

  const selectedInvData = invoices.find(inv => inv.id === selectedInvoice);

  const getMethodColor = (method: string) => {
    switch (method) {
      case 'CASH':
        return 'bg-green-100 text-green-800';
      case 'BANK_TRANSFER':
        return 'bg-blue-100 text-blue-800';
      case 'CHEQUE':
        return 'bg-purple-100 text-purple-800';
      case 'ONLINE':
        return 'bg-orange-100 text-orange-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const totalPayments = payments.reduce((sum, p) => sum + p.amount, 0);

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Payment Recording</h1>
            <p className="text-gray-600 mt-1">Record student fee payments</p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-purple-800 hover:bg-purple-900 text-white px-4 sm:px-6 py-2.5 sm:py-3 rounded-lg font-medium transition w-full sm:w-auto"
          >
            {showForm ? '✖️ Cancel' : '💳 Record Payment'}
          </button>
        </div>

        {/* Record Payment Form */}
        {showForm && (
          <div className="bg-white rounded-xl shadow-md p-4 sm:p-6 border border-gray-100">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Record Payment</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Invoice *
                  </label>
                  <select
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600"
                    value={selectedInvoice}
                    onChange={(e) => setSelectedInvoice(e.target.value)}
                  >
                    <option value="">Choose Invoice...</option>
                    {invoices.map((inv) => (
                      <option key={inv.id} value={inv.id}>
                        {inv.invoiceNumber} - {inv.studentName} (Balance: ₦{inv.balanceDue.toLocaleString()})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Payment Method *
                  </label>
                  <select
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600"
                    value={formData.paymentMethod}
                    onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                  >
                    <option value="CASH">Cash</option>
                    <option value="BANK_TRANSFER">Bank Transfer</option>
                    <option value="CHEQUE">Cheque</option>
                    <option value="ONLINE">Online Payment</option>
                  </select>
                </div>
              </div>

              {selectedInvData && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-sm text-blue-700">
                    <strong>Invoice:</strong> {selectedInvData.invoiceNumber}
                  </p>
                  <p className="text-sm text-blue-700">
                    <strong>Student:</strong> {selectedInvData.studentName}
                  </p>
                  <p className="text-sm text-blue-700">
                    <strong>Total Amount:</strong> ₦{selectedInvData.totalAmount.toLocaleString()}
                  </p>
                  <p className="text-sm text-blue-700">
                    <strong>Paid:</strong> ₦{selectedInvData.amountPaid.toLocaleString()}
                  </p>
                  <p className="text-sm font-bold text-orange-700">
                    <strong>Outstanding:</strong> ₦{selectedInvData.balanceDue.toLocaleString()}
                  </p>
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Amount (₦) *
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="100"
                    placeholder="0.00"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    max={selectedInvData?.balanceDue}
                  />
                  {selectedInvData && (
                    <p className="text-xs text-gray-600 mt-1">
                      Max: ₦{selectedInvData.balanceDue.toLocaleString()}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Payment Date
                  </label>
                  <input
                    type="date"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600"
                    value={formData.paymentDate}
                    onChange={(e) => setFormData({ ...formData, paymentDate: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Reference Number
                </label>
                <input
                  type="text"
                  placeholder="e.g., Transfer Reference, Cheque Number"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600"
                  value={formData.referenceNumber}
                  onChange={(e) => setFormData({ ...formData, referenceNumber: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Notes
                </label>
                <textarea
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                />
              </div>

              <button
                type="submit"
                className="w-full bg-purple-800 hover:bg-purple-900 text-white py-3 rounded-lg font-bold transition"
              >
                Record Payment
              </button>
            </form>
          </div>
        )}

        {/* Summary Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
          <div className="bg-white rounded-xl shadow-md p-4 sm:p-6 border border-gray-100">
            <p className="text-gray-600 text-sm mb-2">Outstanding Invoices</p>
            <p className="text-2xl sm:text-3xl font-bold text-orange-700">{invoices.length}</p>
          </div>

          <div className="bg-white rounded-xl shadow-md p-4 sm:p-6 border border-gray-100">
            <p className="text-gray-600 text-sm mb-2">Recent Payments</p>
            <p className="text-2xl sm:text-3xl font-bold text-green-700">{payments.length}</p>
          </div>

          <div className="bg-white rounded-xl shadow-md p-4 sm:p-6 border border-gray-100">
            <p className="text-gray-600 text-sm mb-2">Total Payments</p>
            <p className="text-2xl sm:text-3xl font-bold text-purple-800">
              ₦{totalPayments.toLocaleString()}
            </p>
          </div>
        </div>

        {/* Payments Table */}
        <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900">Recent Payments</h2>
          </div>

          {payments.length === 0 ? (
            <div className="p-12 text-center text-gray-500">
              <div className="text-6xl mb-4">💳</div>
              <p className="text-lg font-medium">No payments recorded yet</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px]">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Receipt
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Student
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Amount
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Method
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {payments.map((payment) => (
                    <tr key={payment.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm font-mono text-purple-800">
                        {payment.receiptNumber}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {payment.studentName}
                      </td>
                      <td className="px-6 py-4 text-sm font-bold text-green-700">
                        ₦{payment.amount.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${getMethodColor(payment.paymentMethod)}`}>
                          {payment.paymentMethod}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {new Date(payment.paymentDate).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <span className="px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-800">
                          {payment.status}
                        </span>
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
