'use client';

import { useEffect, useState } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';

interface Invoice {
  id: string;
  invoiceNumber: string;
  studentName: string;
  studentNumber: string;
  class: string;
  totalAmount: number;
  amountPaid: number;
  balanceDue: number;
  status: string;
  dueDate: string;
  term: string;
  createdAt: string;
}

interface Student {
  id: string;
  firstName: string;
  lastName: string;
  studentNumber: string;
  class: string;
}

interface Fee {
  id: string;
  name: string;
  amount: number;
}

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [fees, setFees] = useState<Fee[]>([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [selectedFees, setSelectedFees] = useState<string[]>([]);

  const [formData, setFormData] = useState({
    studentId: '',
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    notes: '',
  });

  const [term, setTerm] = useState('TERM1');
  const [year, setYear] = useState(new Date().getFullYear().toString());
  const [filterStatus, setFilterStatus] = useState('');

  useEffect(() => {
    fetchInvoices();
    fetchStudents();
    fetchFees();
  }, [term, year]);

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
        let filtered = result.data;
        if (term && year) {
          filtered = filtered.filter(
            (inv: Invoice) => inv.term === term && inv.createdAt.includes(year)
          );
        }
        if (filterStatus) {
          filtered = filtered.filter((inv: Invoice) => inv.status === filterStatus);
        }
        setInvoices(filtered);
      }
    } catch (error) {
      console.error('Error fetching invoices:', error);
    } finally {
      setLoading(false);
    }
  };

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

  const fetchFees = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/fees?term=${term}&year=${year}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const result = await response.json();
        setFees(result.data || []);
      }
    } catch (error) {
      console.error('Error fetching fees:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.studentId || selectedFees.length === 0) {
      alert('Please select student and at least one fee');
      return;
    }

    const student = students.find(s => s.id === formData.studentId);
    if (!student) return;

    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/invoices`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          studentId: formData.studentId,
          studentName: `${student.firstName} ${student.lastName}`,
          studentNumber: student.studentNumber,
          class: student.class,
          feeIds: selectedFees,
          term,
          year: parseInt(year),
          dueDate: formData.dueDate,
          notes: formData.notes,
        }),
      });

      if (response.ok) {
        const result = await response.json();
        setInvoices([...invoices, result.data]);
        setFormData({
          studentId: '',
          dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          notes: '',
        });
        setSelectedFees([]);
        setShowForm(false);
        alert('Invoice created successfully!');
      } else {
        alert('Failed to create invoice');
      }
    } catch (error) {
      console.error('Error creating invoice:', error);
      alert('Error creating invoice');
    }
  };

  const toggleFee = (feeId: string) => {
    if (selectedFees.includes(feeId)) {
      setSelectedFees(selectedFees.filter(id => id !== feeId));
    } else {
      setSelectedFees([...selectedFees, feeId]);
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

  const totalInvoiced = invoices.reduce((sum, inv) => sum + inv.totalAmount, 0);
  const totalCollected = invoices.reduce((sum, inv) => sum + inv.amountPaid, 0);
  const totalOutstanding = invoices.reduce((sum, inv) => sum + inv.balanceDue, 0);

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Invoices Management</h1>
            <p className="text-gray-600 mt-1">Create and manage student invoices</p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-purple-800 hover:bg-purple-900 text-white px-4 sm:px-6 py-2.5 sm:py-3 rounded-lg font-medium transition w-full sm:w-auto"
          >
            {showForm ? '✖️ Cancel' : '➕ Create Invoice'}
          </button>
        </div>

        {/* Create Form */}
        {showForm && (
          <div className="bg-white rounded-xl shadow-md p-4 sm:p-6 border border-gray-100">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Create Invoice</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Student *
                  </label>
                  <select
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600"
                    value={formData.studentId}
                    onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
                  >
                    <option value="">Select Student</option>
                    {students.map((student) => (
                      <option key={student.id} value={student.id}>
                        {student.firstName} {student.lastName} ({student.studentNumber})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Due Date
                  </label>
                  <input
                    type="date"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600"
                    value={formData.dueDate}
                    onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Select Fees *
                </label>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 p-4 border border-gray-200 rounded-lg bg-gray-50">
                  {fees.length === 0 ? (
                    <p className="text-gray-500">No fees available for this period</p>
                  ) : (
                    fees.map((fee) => (
                      <label key={fee.id} className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={selectedFees.includes(fee.id)}
                          onChange={() => toggleFee(fee.id)}
                          className="w-4 h-4 text-purple-600 rounded focus:ring-2 focus:ring-purple-600"
                        />
                        <span className="text-sm">
                          {fee.name} - ₦{fee.amount.toLocaleString()}
                        </span>
                      </label>
                    ))
                  )}
                </div>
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
                Create Invoice
              </button>
            </form>
          </div>
        )}

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-md p-4 sm:p-6 border border-gray-100">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Term</label>
              <select
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600"
                value={term}
                onChange={(e) => setTerm(e.target.value)}
              >
                <option value="TERM1">TERM1</option>
                <option value="TERM2">TERM2</option>
                <option value="TERM3">TERM3</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Year</label>
              <input
                type="number"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600"
                value={year}
                onChange={(e) => setYear(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
              <select
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="">All Status</option>
                <option value="PENDING">Pending</option>
                <option value="PARTIAL">Partial</option>
                <option value="PAID">Paid</option>
                <option value="OVERDUE">Overdue</option>
              </select>
            </div>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
          <div className="bg-white rounded-xl shadow-md p-4 sm:p-6 border border-gray-100">
            <p className="text-gray-600 text-sm mb-2">Total Invoiced</p>
            <p className="text-2xl sm:text-3xl font-bold text-purple-800">
              ₦{totalInvoiced.toLocaleString()}
            </p>
          </div>

          <div className="bg-white rounded-xl shadow-md p-4 sm:p-6 border border-gray-100">
            <p className="text-gray-600 text-sm mb-2">Total Collected</p>
            <p className="text-2xl sm:text-3xl font-bold text-green-700">
              ₦{totalCollected.toLocaleString()}
            </p>
          </div>

          <div className="bg-white rounded-xl shadow-md p-4 sm:p-6 border border-gray-100 sm:col-span-2 xl:col-span-1">
            <p className="text-gray-600 text-sm mb-2">Outstanding</p>
            <p className="text-2xl sm:text-3xl font-bold text-orange-700">
              ₦{totalOutstanding.toLocaleString()}
            </p>
          </div>
        </div>

        {/* Invoices Table */}
        <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900">Invoices List</h2>
          </div>

          {invoices.length === 0 ? (
            <div className="p-12 text-center text-gray-500">
              <div className="text-6xl mb-4">📄</div>
              <p className="text-lg font-medium">No invoices found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[880px]">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Invoice No.
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Student
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Amount
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Paid
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Balance
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {invoices.map((invoice) => (
                    <tr key={invoice.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm font-mono text-purple-800">
                        {invoice.invoiceNumber}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <p className="font-medium text-gray-900">{invoice.studentName}</p>
                        <p className="text-xs text-gray-500">{invoice.studentNumber}</p>
                      </td>
                      <td className="px-6 py-4 text-sm font-bold">
                        ₦{invoice.totalAmount.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-sm text-green-700 font-bold">
                        ₦{invoice.amountPaid.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-sm text-orange-700 font-bold">
                        ₦{invoice.balanceDue.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusColor(
                            invoice.status
                          )}`}
                        >
                          {invoice.status}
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
