'use client';

import { useEffect, useState } from 'react';
import ParentLayout from '@/components/parent/ParentLayout';
import { useParams } from 'next/navigation';

interface Child {
  id: string;
  studentNumber: string;
  firstName: string;
  lastName: string;
  currentGrade: string;
  section: string;
  dateOfBirth: string;
  guardianName: string;
  guardianPhone: string;
}

interface Grade {
  id: string;
  subject: string;
  firstAssessment: number;
  secondAssessment: number;
  exam: number;
  totalScore: number;
  grade: string;
  gpa: number;
}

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

export default function ChildDetailPage() {
  const params = useParams();
  const childId = params.id as string;
  
  const [child, setChild] = useState<Child | null>(null);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [gpa, setGpa] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selectedTerm, setSelectedTerm] = useState('TERM1');
  const [selectedYear, setSelectedYear] = useState(2024);

  useEffect(() => {
    fetchChildData();
  }, [childId, selectedTerm, selectedYear]);

  const fetchChildData = async () => {
    try {
      const token = localStorage.getItem('parentToken');
      const headers = { Authorization: `Bearer ${token}` };

      // Fetch child info (this will be from the children list)
      const childrenResponse = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/parent/children`, { headers });
      if (childrenResponse.ok) {
        const result = await childrenResponse.json();
        const foundChild = result.data.find((c: Child) => c.id === childId);
        setChild(foundChild);
      }

      // Fetch grades
      const gradesResponse = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/parent/children/${childId}/grades?term=${selectedTerm}&year=${selectedYear}`,
        { headers }
      );
      if (gradesResponse.ok) {
        const result = await gradesResponse.json();
        setGrades(result.data);
        
        // Calculate GPA
        if (result.data.length > 0) {
          const totalGPA = result.data.reduce((sum: number, g: Grade) => sum + g.gpa, 0);
          setGpa(parseFloat((totalGPA / result.data.length).toFixed(2)));
        }
      }

      // Fetch invoices
      const invoicesResponse = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/parent/children/${childId}/invoices`,
        { headers }
      );
      if (invoicesResponse.ok) {
        const result = await invoicesResponse.json();
        setInvoices(result.data);
      }
    } catch (error) {
      console.error('Error fetching child data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return `₦${amount.toLocaleString()}`;
  };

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

  if (!child) {
    return (
      <ParentLayout>
        <div className="text-center py-12">
          <p className="text-gray-500">Child not found</p>
        </div>
      </ParentLayout>
    );
  }

  return (
    <ParentLayout>
      <div className="space-y-6">
        {/* Child Info Header */}
        <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg shadow-lg p-6 text-white">
          <div className="flex items-center space-x-6">
            <div className="w-20 h-20 bg-white/20 backdrop-blur rounded-full flex items-center justify-center">
              <span className="text-3xl font-bold">{child.firstName[0]}{child.lastName[0]}</span>
            </div>
            <div>
              <h1 className="text-3xl font-bold">{child.firstName} {child.lastName}</h1>
              <p className="text-indigo-100 mt-1">{child.studentNumber} • {child.currentGrade}-{child.section}</p>
            </div>
          </div>
        </div>

        {/* GPA Card */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Current GPA</h3>
          <p className="text-4xl font-bold text-indigo-600">{gpa.toFixed(2)}</p>
          <p className="text-sm text-gray-600 mt-1">Based on {grades.length} subjects</p>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow p-4 flex items-center space-x-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Term</label>
            <select
              value={selectedTerm}
              onChange={(e) => setSelectedTerm(e.target.value)}
              className="border border-gray-300 rounded-md px-3 py-2"
            >
              <option value="TERM1">Term 1</option>
              <option value="TERM2">Term 2</option>
              <option value="TERM3">Term 3</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Year</label>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(parseInt(e.target.value))}
              className="border border-gray-300 rounded-md px-3 py-2"
            >
              <option value={2024}>2024</option>
              <option value={2025}>2025</option>
              <option value={2026}>2026</option>
            </select>
          </div>
        </div>

        {/* Grades */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Academic Performance</h3>
          </div>
          <div className="p-6">
            {grades.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead>
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Subject</th>
                      <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">1st CA</th>
                      <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">2nd CA</th>
                      <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Exam</th>
                      <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Total</th>
                      <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Grade</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {grades.map((grade) => (
                      <tr key={grade.id}>
                        <td className="px-4 py-3 text-sm font-medium text-gray-900">{grade.subject}</td>
                        <td className="px-4 py-3 text-sm text-gray-600 text-center">{grade.firstAssessment}</td>
                        <td className="px-4 py-3 text-sm text-gray-600 text-center">{grade.secondAssessment}</td>
                        <td className="px-4 py-3 text-sm text-gray-600 text-center">{grade.exam}</td>
                        <td className="px-4 py-3 text-sm font-medium text-gray-900 text-center">{grade.totalScore}</td>
                        <td className="px-4 py-3 text-center">
                          <span className={`px-2 py-1 rounded text-xs font-medium ${getGradeColor(grade.grade)}`}>
                            {grade.grade}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-center text-gray-500 py-8">No grades available for this term</p>
            )}
          </div>
        </div>

        {/* Invoices */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Fee Invoices</h3>
          </div>
          <div className="p-6">
            {invoices.length > 0 ? (
              <div className="space-y-4">
                {invoices.map((invoice) => (
                  <div key={invoice.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <p className="font-semibold text-gray-900">{invoice.invoiceNumber}</p>
                        <p className="text-sm text-gray-600">{invoice.term} {invoice.year}</p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(invoice.status)}`}>
                        {invoice.status}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <p className="text-gray-600">Total</p>
                        <p className="font-semibold text-gray-900">{formatCurrency(invoice.totalAmount)}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Paid</p>
                        <p className="font-semibold text-green-600">{formatCurrency(invoice.amountPaid)}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Balance</p>
                        <p className="font-semibold text-orange-600">{formatCurrency(invoice.balanceDue)}</p>
                      </div>
                    </div>
                    <p className="text-xs text-gray-500 mt-3">Due: {invoice.dueDate}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-gray-500 py-8">No invoices found</p>
            )}
          </div>
        </div>
      </div>
    </ParentLayout>
  );
}
