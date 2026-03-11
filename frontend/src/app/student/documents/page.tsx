'use client';

import { ChangeEvent, useEffect, useState } from 'react';
import StudentLayout from '@/components/student/StudentLayout';
import { fetchJson, fetchStudentRecord, getStoredStudentRecord, getStudentToken } from '@/lib/studentPortal';

interface StudentDocument {
  id: string;
  title: string;
  type: string;
  originalName: string;
  mimeType: string;
  size: number;
  createdAt: string;
}

export default function StudentDocuments() {
  const [documents, setDocuments] = useState<StudentDocument[]>([]);
  const [studentId, setStudentId] = useState('');
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadDocuments();
  }, []);

  const loadDocuments = async () => {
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
        `${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/documents/student/${studentRecord.id}`
      );

      if (!response.ok) {
        setError(result?.error || 'Failed to load documents.');
        return;
      }

      setDocuments(result?.data || []);
    } catch (err) {
      console.error('Load documents error:', err);
      setError('Unable to load documents right now. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const formatSize = (bytes: number) => {
    if (!bytes) return '0 B';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const handleUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !studentId) {
      return;
    }

    try {
      setUploading(true);
      setError('');
      setSuccess('');

      const formData = new FormData();
      formData.append('file', file);
      formData.append('studentId', studentId);
      formData.append('title', file.name);

      const token = getStudentToken();
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/documents/upload`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: formData
      });

      const result = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(result?.error || 'Upload failed.');
      }

      setSuccess('Document uploaded successfully.');
      await loadDocuments();
    } catch (err: any) {
      setError(err?.message || 'Unable to upload document.');
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  };

  const handleDownload = async (documentId: string, filename: string) => {
    try {
      setError('');
      const token = getStudentToken();
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/documents/${documentId}/download`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (!response.ok) {
        const result = await response.json().catch(() => null);
        throw new Error(result?.error || 'Download failed.');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.URL.revokeObjectURL(url);
    } catch (err: any) {
      setError(err?.message || 'Unable to download document.');
    }
  };

  return (
    <StudentLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">My Documents</h1>
            <p className="text-gray-600 mt-1">Access your important documents</p>
          </div>
          <label className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-medium rounded-lg transition cursor-pointer">
            {uploading ? 'Uploading...' : '📤 Upload Document'}
            <input
              type="file"
              className="hidden"
              onChange={handleUpload}
              disabled={uploading}
              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
            />
          </label>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-50 border border-green-200 text-green-700 rounded-lg p-4">
            {success}
          </div>
        )}

        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <table className="w-full">
            <thead className="bg-purple-600 text-white">
              <tr>
                <th className="px-6 py-4 text-left">Document Name</th>
                <th className="px-6 py-4 text-center">Type</th>
                <th className="px-6 py-4 text-center">Upload Date</th>
                <th className="px-6 py-4 text-center">Size</th>
                <th className="px-6 py-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {documents.map((doc) => (
                <tr key={doc.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium text-gray-900">📄 {doc.title || doc.originalName}</td>
                  <td className="px-6 py-4 text-center text-gray-700">{doc.mimeType || doc.type}</td>
                  <td className="px-6 py-4 text-center text-gray-700">{new Date(doc.createdAt).toLocaleDateString()}</td>
                  <td className="px-6 py-4 text-center text-gray-700">{formatSize(doc.size)}</td>
                  <td className="px-6 py-4 text-center">
                    <button
                      onClick={() => handleDownload(doc.id, doc.originalName || 'document')}
                      className="text-purple-600 hover:text-purple-800 font-medium"
                    >
                      📥 Download
                    </button>
                  </td>
                </tr>
              ))}
              {!loading && documents.length === 0 && (
                <tr>
                  <td className="px-6 py-6 text-center text-gray-500" colSpan={5}>
                    No documents uploaded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </StudentLayout>
  );
}
