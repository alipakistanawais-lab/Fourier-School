'use client';

import { useEffect, useState } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';

interface Fee {
  id: string;
  name: string;
  amount: number;
  category: string;
  term: string;
  year: number;
}

export default function FeesPage() {
  const [fees, setFees] = useState<Fee[]>([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [term, setTerm] = useState('TERM1');
  const [year, setYear] = useState(new Date().getFullYear().toString());

  const [formData, setFormData] = useState({
    name: '',
    amount: '',
    category: 'tuition',
  });

  useEffect(() => {
    fetchFees();
  }, [term, year]);

  const fetchFees = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/fees?term=${term}&year=${year}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        const result = await response.json();
        setFees(result.data);
      }
    } catch (error) {
      console.error('Error fetching fees:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.amount) {
      alert('Please fill all fields');
      return;
    }

    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/fees`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...formData,
          amount: parseFloat(formData.amount),
          term,
          year: parseInt(year),
        }),
      });

      if (response.ok) {
        const result = await response.json();
        setFees([...fees, result.data]);
        setFormData({
          name: '',
          amount: '',
          category: 'tuition',
        });
        setShowForm(false);
        alert('Fee created successfully!');
      } else {
        alert('Failed to create fee');
      }
    } catch (error) {
      console.error('Error creating fee:', error);
      alert('Error creating fee');
    }
  };

  const categories = [
    'tuition',
    'transport',
    'activities',
    'exam',
    'services',
    'other',
  ];

  const terms = ['TERM1', 'TERM2', 'TERM3'];

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      tuition: 'bg-blue-100 text-blue-800',
      transport: 'bg-green-100 text-green-800',
      activities: 'bg-purple-100 text-purple-800',
      exam: 'bg-yellow-100 text-yellow-800',
      services: 'bg-orange-100 text-orange-800',
      other: 'bg-gray-100 text-gray-800',
    };
    return colors[category] || colors.other;
  };

  const totalAmount = fees.reduce((sum, fee) => sum + fee.amount, 0);

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Fees Management</h1>
            <p className="text-gray-600 mt-1">Create and manage school fees</p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-purple-800 hover:bg-purple-900 text-white px-4 sm:px-6 py-2.5 sm:py-3 rounded-lg font-medium transition w-full sm:w-auto"
          >
            {showForm ? '✖️ Cancel' : '➕ Add Fee'}
          </button>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-md p-4 sm:p-6 border border-gray-100">
          <div className="flex flex-col sm:flex-row gap-4 sm:items-end">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Term
              </label>
              <select
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600"
                value={term}
                onChange={(e) => setTerm(e.target.value)}
              >
                {terms.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Year
              </label>
              <input
                type="number"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600"
                value={year}
                onChange={(e) => setYear(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Create Form */}
        {showForm && (
          <div className="bg-white rounded-xl shadow-md p-4 sm:p-6 border border-gray-100">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Add New Fee</h2>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Fee Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Tuition Fee"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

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
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category
                </label>
                <select
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat.charAt(0).toUpperCase() + cat.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="md:col-span-2 w-full bg-purple-800 hover:bg-purple-900 text-white py-3 rounded-lg font-bold transition"
              >
                Create Fee
              </button>
            </form>
          </div>
        )}

        {/* Summary Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
          <div className="bg-white rounded-xl shadow-md p-4 sm:p-6 border border-gray-100">
            <p className="text-gray-600 text-sm mb-2">Total Fees</p>
            <p className="text-2xl sm:text-3xl font-bold text-purple-800">{fees.length}</p>
          </div>

          <div className="bg-white rounded-xl shadow-md p-4 sm:p-6 border border-gray-100">
            <p className="text-gray-600 text-sm mb-2">Total Amount</p>
            <p className="text-2xl sm:text-3xl font-bold text-green-700">
              ₦{totalAmount.toLocaleString()}
            </p>
          </div>

          <div className="bg-white rounded-xl shadow-md p-4 sm:p-6 border border-gray-100">
            <p className="text-gray-600 text-sm mb-2">Period</p>
            <p className="text-2xl sm:text-3xl font-bold text-blue-800">
              {term} {year}
            </p>
          </div>
        </div>

        {/* Fees Table */}
        <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900">Fees List</h2>
          </div>

          {fees.length === 0 ? (
            <div className="p-12 text-center text-gray-500">
              <div className="text-6xl mb-4">💰</div>
              <p className="text-lg font-medium">No fees found for this period</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px]">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Fee Name
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Amount
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Category
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Term
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {fees.map((fee) => (
                    <tr key={fee.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">
                        {fee.name}
                      </td>
                      <td className="px-6 py-4 text-sm font-bold text-purple-800">
                        ₦{fee.amount.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-bold ${getCategoryColor(
                            fee.category
                          )}`}
                        >
                          {fee.category}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {fee.term}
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
