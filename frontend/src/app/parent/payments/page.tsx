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

interface Invoice {
  id: string;
  invoiceNumber: string;
  term: string;
  year: number;
  totalAmount: number;
  amountPaid: number;
  balanceDue: number;
  status: string;
  dueDate?: string;
}

interface ChildInvoiceSummary {
  child: Child;
  invoices: Invoice[];
}

export default function ParentPaymentsPage() {
  const [summaries, setSummaries] = useState<ChildInvoiceSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInvoices();
  }, []);

  const fetchInvoices = async () => {
    try {
      const token = localStorage.getItem('parentToken');
      const childrenResponse = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/parent/children`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!childrenResponse.ok) {
        setSummaries([]);
        return;
      }

      const childrenResult = await childrenResponse.json();
      const children: Child[] = childrenResult.data || [];

      const invoiceData = await Promise.all(
        children.map(async (child) => {
          const invoicesResponse = await fetch(
            `${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/parent/children/${child.id}/invoices`,
            { headers: { Authorization: `Bearer ${token}` } }
          );
          const invoicesResult = invoicesResponse.ok ? await invoicesResponse.json() : { data: [] };
          return { child, invoices: invoicesResult.data || [] };
        })
      );

      setSummaries(invoiceData);
    } catch (error) {
      console.error('Error fetching invoices:', error);
    } finally {
      setLoading(false);
    }
  };

  const totals = useMemo(() => {
    const allInvoices = summaries.flatMap((summary) => summary.invoices);
    const total = allInvoices.reduce((sum, invoice) => sum + (invoice.totalAmount || 0), 0);
    const paid = allInvoices.reduce((sum, invoice) => sum + (invoice.amountPaid || 0), 0);
    const balance = allInvoices.reduce((sum, invoice) => sum + (invoice.balanceDue || 0), 0);

    return { total, paid, balance };
  }, [summaries]);

  const formatCurrency = (amount: number) => {
    return `NGN ${amount.toLocaleString()}`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PAID': return 'bg-green-100 text-green-800';
      case 'PARTIAL': return 'bg-yellow-100 text-yellow-800';
      case 'PENDING': return 'bg-orange-100 text-orange-800';
      case 'OVERDUE': return 'bg-red-100 text-red-800';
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
          <h1 className="text-3xl font-bold text-gray-900">Fees & Payments</h1>
          <p className="text-gray-600 mt-1">View invoices and payment status</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-indigo-500">
            <p className="text-sm text-gray-600">Total Invoiced</p>
            <p className="text-2xl font-bold text-gray-900">{formatCurrency(totals.total)}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-green-500">
            <p className="text-sm text-gray-600">Total Paid</p>
            <p className="text-2xl font-bold text-gray-900">{formatCurrency(totals.paid)}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-red-500">
            <p className="text-sm text-gray-600">Outstanding Balance</p>
            <p className="text-2xl font-bold text-gray-900">{formatCurrency(totals.balance)}</p>
          </div>
        </div>

        {summaries.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <p className="text-gray-500">No invoices found.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {summaries.map((summary) => (
              <div key={summary.child.id} className="bg-white rounded-lg shadow">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h2 className="text-xl font-bold text-gray-900">
                    {summary.child.firstName} {summary.child.lastName}
                  </h2>
                  <p className="text-sm text-gray-600">
                    {summary.child.currentGrade}-{summary.child.section}
                  </p>
                </div>

                {summary.invoices.length === 0 ? (
                  <div className="p-6 text-center text-gray-500">
                    No invoices available for this student.
                  </div>
                ) : (
                  <div className="divide-y divide-gray-200">
                    {summary.invoices.map((invoice) => (
                      <div key={invoice.id} className="p-6">
                        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                          <div>
                            <h3 className="text-lg font-bold text-gray-900">{invoice.invoiceNumber}</h3>
                            <p className="text-sm text-gray-600">{invoice.term} {invoice.year}</p>
                            {invoice.dueDate && (
                              <p className="text-xs text-gray-500 mt-1">
                                Due: {new Date(invoice.dueDate).toLocaleDateString()}
                              </p>
                            )}
                          </div>
                          <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(invoice.status)}`}>
                            {invoice.status}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                          <div className="bg-gray-50 rounded-lg p-4">
                            <p className="text-xs text-gray-500">Total</p>
                            <p className="text-lg font-semibold text-gray-900">
                              {formatCurrency(invoice.totalAmount || 0)}
                            </p>
                          </div>
                          <div className="bg-gray-50 rounded-lg p-4">
                            <p className="text-xs text-gray-500">Paid</p>
                            <p className="text-lg font-semibold text-green-700">
                              {formatCurrency(invoice.amountPaid || 0)}
                            </p>
                          </div>
                          <div className="bg-gray-50 rounded-lg p-4">
                            <p className="text-xs text-gray-500">Balance</p>
                            <p className="text-lg font-semibold text-red-700">
                              {formatCurrency(invoice.balanceDue || 0)}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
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
