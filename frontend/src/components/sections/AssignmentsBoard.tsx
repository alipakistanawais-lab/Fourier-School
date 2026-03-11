'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';

type PortalRole = 'admin' | 'teacher' | 'student' | 'parent';

interface AssignmentItem {
  id: string;
  title: string;
  description?: string | null;
  subject?: string | null;
  className?: string | null;
  dueDate?: string | null;
  attachmentUrl?: string | null;
  attachmentName?: string | null;
  createdAt: string;
  createdByName?: string | null;
  submissions?: AssignmentSubmission[];
}

interface AssignmentSubmission {
  id: string;
  studentId?: string | null;
  studentName?: string | null;
  studentNumber?: string | null;
  submissionText?: string | null;
  attachmentUrl?: string | null;
  attachmentName?: string | null;
  status?: string | null;
  score?: number | null;
  feedback?: string | null;
  createdAt?: string;
  reviewedAt?: string | null;
}

interface ClassItem {
  id: string;
  name?: string;
  grade?: string;
  section?: string;
  classCode?: string;
}

interface AssignmentsBoardProps {
  role: PortalRole;
  canCreate?: boolean;
}

const API_BASE = `${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}`;

function getToken(role: PortalRole): string {
  if (typeof window === 'undefined') return '';

  const map: Record<PortalRole, string> = {
    admin: 'adminToken',
    teacher: 'teacherToken',
    student: 'studentToken',
    parent: 'parentToken'
  };

  return localStorage.getItem(map[role]) || localStorage.getItem('authToken') || '';
}

export default function AssignmentsBoard({ role, canCreate = false }: AssignmentsBoardProps) {
  const [items, setItems] = useState<AssignmentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState('');
  const [editingId, setEditingId] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [classes, setClasses] = useState<ClassItem[]>([]);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [subject, setSubject] = useState('');
  const [className, setClassName] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [file, setFile] = useState<File | null>(null);

  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editSubject, setEditSubject] = useState('');
  const [editClassName, setEditClassName] = useState('');
  const [editDueDate, setEditDueDate] = useState('');

  const [submittingAssignmentId, setSubmittingAssignmentId] = useState('');
  const [submissionTargetId, setSubmissionTargetId] = useState('');
  const [submissionText, setSubmissionText] = useState('');
  const [submissionFile, setSubmissionFile] = useState<File | null>(null);

  const [reviewingKey, setReviewingKey] = useState('');
  const [reviewStatus, setReviewStatus] = useState('REVIEWED');
  const [reviewScore, setReviewScore] = useState('');
  const [reviewFeedback, setReviewFeedback] = useState('');

  const token = useMemo(() => getToken(role), [role]);

  const loadAssignments = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${API_BASE}/api/assignments`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const result = await response.json();

      if (!response.ok || !result?.success) {
        throw new Error(result?.error || 'Failed to load assignments');
      }

      setItems(Array.isArray(result.data) ? result.data : []);
    } catch (requestError: any) {
      setError(requestError?.message || 'Failed to load assignments');
    } finally {
      setLoading(false);
    }
  };

  const loadClasses = async () => {
    if (!canCreate) {
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/api/classes`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const result = await response.json();

      if (!response.ok || !result?.success) {
        return;
      }

      setClasses(Array.isArray(result.data) ? result.data : []);
    } catch {
      setClasses([]);
    }
  };

  useEffect(() => {
    if (!token) {
      setError('Missing session token. Please login again.');
      setLoading(false);
      return;
    }

    loadAssignments();
    loadClasses();
  }, [token]);

  const submitAssignment = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!title.trim()) {
      setError('Assignment title is required');
      return;
    }

    setSaving(true);
    setError('');
    setMessage('');

    try {
      const formData = new FormData();
      formData.append('title', title.trim());
      formData.append('description', description.trim());
      formData.append('subject', subject.trim());
      formData.append('className', className.trim());
      if (dueDate) {
        formData.append('dueDate', dueDate);
      }
      if (file) {
        formData.append('file', file);
      }

      const response = await fetch(`${API_BASE}/api/assignments`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData
      });

      const result = await response.json();
      if (!response.ok || !result?.success) {
        throw new Error(result?.error || 'Failed to create assignment');
      }

      setTitle('');
      setDescription('');
      setSubject('');
      setClassName('');
      setDueDate('');
      setFile(null);
      setMessage('Assignment posted successfully.');
      await loadAssignments();
    } catch (requestError: any) {
      setError(requestError?.message || 'Failed to create assignment');
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (item: AssignmentItem) => {
    setEditingId(item.id);
    setEditTitle(item.title || '');
    setEditDescription(item.description || '');
    setEditSubject(item.subject || '');
    setEditClassName(item.className || '');
    setEditDueDate(item.dueDate ? new Date(item.dueDate).toISOString().slice(0, 10) : '');
    setError('');
    setMessage('');
  };

  const cancelEdit = () => {
    setEditingId('');
    setEditTitle('');
    setEditDescription('');
    setEditSubject('');
    setEditClassName('');
    setEditDueDate('');
  };

  const submitEdit = async (event: FormEvent<HTMLFormElement>, assignmentId: string) => {
    event.preventDefault();

    if (!editTitle.trim()) {
      setError('Assignment title is required');
      return;
    }

    setSaving(true);
    setError('');
    setMessage('');

    try {
      const response = await fetch(`${API_BASE}/api/assignments/${assignmentId}`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          title: editTitle.trim(),
          description: editDescription.trim(),
          subject: editSubject.trim(),
          className: editClassName.trim(),
          dueDate: editDueDate || null
        })
      });

      const result = await response.json();
      if (!response.ok || !result?.success) {
        throw new Error(result?.error || 'Failed to update assignment');
      }

      setMessage('Assignment updated successfully.');
      cancelEdit();
      await loadAssignments();
    } catch (requestError: any) {
      setError(requestError?.message || 'Failed to update assignment');
    } finally {
      setSaving(false);
    }
  };

  const deleteAssignment = async (assignmentId: string) => {
    const confirmDelete = window.confirm('Delete this assignment?');
    if (!confirmDelete) {
      return;
    }

    setDeletingId(assignmentId);
    setError('');
    setMessage('');

    try {
      const response = await fetch(`${API_BASE}/api/assignments/${assignmentId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      const result = await response.json();

      if (!response.ok || !result?.success) {
        throw new Error(result?.error || 'Failed to delete assignment');
      }

      setMessage('Assignment deleted successfully.');
      if (editingId === assignmentId) {
        cancelEdit();
      }
      await loadAssignments();
    } catch (requestError: any) {
      setError(requestError?.message || 'Failed to delete assignment');
    } finally {
      setDeletingId('');
    }
  };

  const openSubmission = (assignmentId: string, existing?: AssignmentSubmission | null) => {
    setSubmissionTargetId(assignmentId);
    setSubmissionText(existing?.submissionText || '');
    setSubmissionFile(null);
    setError('');
    setMessage('');
  };

  const cancelSubmission = () => {
    setSubmissionTargetId('');
    setSubmissionText('');
    setSubmissionFile(null);
  };

  const submitStudentSubmission = async (event: FormEvent<HTMLFormElement>, assignmentId: string) => {
    event.preventDefault();

    if (!submissionText.trim() && !submissionFile) {
      setError('Add submission note or upload a file.');
      return;
    }

    setSubmittingAssignmentId(assignmentId);
    setError('');
    setMessage('');

    try {
      const formData = new FormData();
      formData.append('submissionText', submissionText.trim());
      if (submissionFile) {
        formData.append('file', submissionFile);
      }

      const response = await fetch(`${API_BASE}/api/assignments/${assignmentId}/submissions`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData
      });

      const result = await response.json();
      if (!response.ok || !result?.success) {
        throw new Error(result?.error || 'Failed to submit assignment');
      }

      setMessage('Assignment submission saved successfully.');
      cancelSubmission();
      await loadAssignments();
    } catch (requestError: any) {
      setError(requestError?.message || 'Failed to submit assignment');
    } finally {
      setSubmittingAssignmentId('');
    }
  };

  const startReview = (assignmentId: string, submission: AssignmentSubmission) => {
    setReviewingKey(`${assignmentId}:${submission.id}`);
    setReviewStatus(String(submission.status || 'REVIEWED').toUpperCase());
    setReviewScore(submission.score === null || submission.score === undefined ? '' : String(submission.score));
    setReviewFeedback(submission.feedback || '');
    setError('');
    setMessage('');
  };

  const cancelReview = () => {
    setReviewingKey('');
    setReviewStatus('REVIEWED');
    setReviewScore('');
    setReviewFeedback('');
  };

  const submitReview = async (event: FormEvent<HTMLFormElement>, assignmentId: string, submissionId: string) => {
    event.preventDefault();

    setSaving(true);
    setError('');
    setMessage('');

    try {
      const response = await fetch(`${API_BASE}/api/assignments/${assignmentId}/submissions/${submissionId}`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          status: reviewStatus,
          score: reviewScore === '' ? null : Number(reviewScore),
          feedback: reviewFeedback
        })
      });

      const result = await response.json();
      if (!response.ok || !result?.success) {
        throw new Error(result?.error || 'Failed to review submission');
      }

      setMessage('Submission reviewed successfully.');
      cancelReview();
      await loadAssignments();
    } catch (requestError: any) {
      setError(requestError?.message || 'Failed to review submission');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {canCreate && (
        <div className="bg-white rounded-xl p-6 shadow-lg">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Create Assignment</h1>
          <form onSubmit={submitAssignment} className="space-y-4">
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Assignment title"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg"
              required
            />
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Description"
              rows={4}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg"
            />
            <div className="grid md:grid-cols-3 gap-3">
              <input
                value={subject}
                onChange={(event) => setSubject(event.target.value)}
                placeholder="Subject"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg"
              />
              <select
                value={className}
                onChange={(event) => setClassName(event.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg"
              >
                <option value="">Select Class</option>
                {classes.map((classItem) => {
                  const label = classItem.classCode || classItem.name || [classItem.grade, classItem.section].filter(Boolean).join('-') || 'Unnamed class';
                  return (
                    <option key={classItem.id} value={label}>
                      {label}
                    </option>
                  );
                })}
              </select>
              <input
                type="date"
                value={dueDate}
                onChange={(event) => setDueDate(event.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg"
              />
            </div>
            <input
              type="file"
              onChange={(event) => setFile(event.target.files?.[0] || null)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg"
            />
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-semibold shadow-md hover:shadow-lg transition disabled:opacity-60"
            >
              {saving ? 'Posting...' : 'Post Assignment'}
            </button>
          </form>
        </div>
      )}

      <div className="bg-white rounded-xl p-6 shadow-lg">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Assignments</h2>
        {error && <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>}
        {message && <div className="mb-4 p-3 rounded-lg bg-green-50 border border-green-200 text-green-700 text-sm">{message}</div>}

        {loading ? (
          <p className="text-gray-500">Loading assignments...</p>
        ) : items.length === 0 ? (
          <p className="text-gray-500">No assignments posted yet.</p>
        ) : (
          <div className="space-y-3">
            {items.map((item) => (
              <div key={item.id} className="border border-gray-100 rounded-lg px-4 py-3">
                {editingId === item.id && canCreate ? (
                  <form onSubmit={(event) => submitEdit(event, item.id)} className="space-y-3">
                    <input
                      value={editTitle}
                      onChange={(event) => setEditTitle(event.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                      required
                    />
                    <textarea
                      value={editDescription}
                      onChange={(event) => setEditDescription(event.target.value)}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    />
                    <div className="grid md:grid-cols-3 gap-3">
                      <input
                        value={editSubject}
                        onChange={(event) => setEditSubject(event.target.value)}
                        placeholder="Subject"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                      />
                      <select
                        value={editClassName}
                        onChange={(event) => setEditClassName(event.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                      >
                        <option value="">Select Class</option>
                        {classes.map((classItem) => {
                          const label = classItem.classCode || classItem.name || [classItem.grade, classItem.section].filter(Boolean).join('-') || 'Unnamed class';
                          return (
                            <option key={classItem.id} value={label}>
                              {label}
                            </option>
                          );
                        })}
                      </select>
                      <input
                        type="date"
                        value={editDueDate}
                        onChange={(event) => setEditDueDate(event.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="submit"
                        disabled={saving}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white text-sm font-semibold shadow-md hover:shadow-lg transition disabled:opacity-60"
                      >
                        {saving ? 'Saving...' : 'Save'}
                      </button>
                      <button
                        type="button"
                        onClick={cancelEdit}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-gray-300 text-gray-700 text-sm font-semibold hover:bg-gray-100 transition"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="font-medium text-gray-900">{item.title}</p>
                        {(item.subject || item.className) && (
                          <p className="text-sm text-gray-500">{[item.subject, item.className].filter(Boolean).join(' • ')}</p>
                        )}
                      </div>
                      {item.dueDate && <span className="text-sm text-gray-500">Due: {new Date(item.dueDate).toLocaleDateString()}</span>}
                    </div>
                    {item.description && <p className="mt-2 text-sm text-gray-700">{item.description}</p>}
                  </>
                )}
                <div className="mt-2 flex flex-wrap gap-3 text-xs text-gray-500">
                  <span>Posted: {new Date(item.createdAt).toLocaleString()}</span>
                  {item.createdByName && <span>By: {item.createdByName}</span>}
                  {item.attachmentUrl && (
                    <a
                      href={`${API_BASE}${item.attachmentUrl}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 transition font-semibold"
                    >
                      📎 Download {item.attachmentName || 'attachment'}
                    </a>
                  )}
                  {canCreate && editingId !== item.id && (
                    <>
                      <button
                        type="button"
                        onClick={() => startEdit(item)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100 transition font-semibold"
                      >
                        ✏️ Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteAssignment(item.id)}
                        disabled={deletingId === item.id}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 transition font-semibold disabled:opacity-60"
                      >
                        {deletingId === item.id ? 'Deleting...' : '🗑️ Delete'}
                      </button>
                    </>
                  )}
                </div>

                {role === 'student' && !canCreate && (
                  <div className="mt-4 border-t border-gray-100 pt-4">
                    {Array.isArray(item.submissions) && item.submissions[0] ? (
                      <div className="mb-3 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm">
                        <p className="font-semibold text-emerald-800">Your submission status: {item.submissions[0].status || 'SUBMITTED'}</p>
                        {item.submissions[0].score !== null && item.submissions[0].score !== undefined && (
                          <p className="text-emerald-700 mt-1">Score: {item.submissions[0].score}</p>
                        )}
                        {item.submissions[0].feedback && <p className="text-emerald-700 mt-1">Feedback: {item.submissions[0].feedback}</p>}
                      </div>
                    ) : null}

                    {submissionTargetId === item.id ? (
                      <form onSubmit={(event) => submitStudentSubmission(event, item.id)} className="space-y-3">
                        <textarea
                          value={submissionText}
                          onChange={(event) => setSubmissionText(event.target.value)}
                          placeholder="Write your submission note"
                          rows={3}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                        />
                        <input
                          type="file"
                          onChange={(event) => setSubmissionFile(event.target.files?.[0] || null)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                        />
                        <div className="flex items-center gap-2">
                          <button
                            type="submit"
                            disabled={submittingAssignmentId === item.id}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-sm font-semibold shadow-md hover:shadow-lg transition disabled:opacity-60"
                          >
                            {submittingAssignmentId === item.id ? 'Submitting...' : 'Submit Assignment'}
                          </button>
                          <button
                            type="button"
                            onClick={cancelSubmission}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-gray-300 text-gray-700 text-sm font-semibold hover:bg-gray-100 transition"
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openSubmission(item.id, item.submissions?.[0] || null)}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 transition font-semibold"
                      >
                        {item.submissions?.[0] ? 'Update Submission' : 'Submit Assignment'}
                      </button>
                    )}
                  </div>
                )}

                {role === 'teacher' && canCreate && (
                  <div className="mt-4 border-t border-gray-100 pt-4">
                    <h4 className="text-sm font-semibold text-gray-800 mb-2">Student Submissions</h4>
                    {!item.submissions || item.submissions.length === 0 ? (
                      <p className="text-sm text-gray-500">No submissions yet.</p>
                    ) : (
                      <div className="space-y-3">
                        {item.submissions.map((submission) => {
                          const key = `${item.id}:${submission.id}`;
                          const isReviewing = reviewingKey === key;
                          return (
                            <div key={submission.id} className="rounded-lg border border-gray-200 p-3">
                              <div className="flex flex-wrap gap-2 text-sm">
                                <span className="font-semibold text-gray-900">{submission.studentName || 'Student'}</span>
                                {submission.studentNumber && <span className="text-gray-500">({submission.studentNumber})</span>}
                                <span className="ml-auto text-xs px-2 py-0.5 rounded-full bg-gray-100 border border-gray-200">
                                  {submission.status || 'SUBMITTED'}
                                </span>
                              </div>
                              {submission.submissionText && <p className="mt-2 text-sm text-gray-700">{submission.submissionText}</p>}
                              <div className="mt-2 flex flex-wrap gap-3 text-xs text-gray-500">
                                {submission.createdAt && <span>Submitted: {new Date(submission.createdAt).toLocaleString()}</span>}
                                {submission.attachmentUrl && (
                                  <a
                                    href={`${API_BASE}${submission.attachmentUrl}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 transition font-semibold"
                                  >
                                    📎 Download {submission.attachmentName || 'file'}
                                  </a>
                                )}
                              </div>

                              {isReviewing ? (
                                <form onSubmit={(event) => submitReview(event, item.id, submission.id)} className="mt-3 space-y-3">
                                  <div className="grid md:grid-cols-3 gap-3">
                                    <select
                                      value={reviewStatus}
                                      onChange={(event) => setReviewStatus(event.target.value)}
                                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                                    >
                                      <option value="SUBMITTED">SUBMITTED</option>
                                      <option value="REVIEWED">REVIEWED</option>
                                      <option value="APPROVED">APPROVED</option>
                                      <option value="REJECTED">REJECTED</option>
                                    </select>
                                    <input
                                      type="number"
                                      min={0}
                                      max={100}
                                      value={reviewScore}
                                      onChange={(event) => setReviewScore(event.target.value)}
                                      placeholder="Score (0-100)"
                                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                                    />
                                  </div>
                                  <textarea
                                    value={reviewFeedback}
                                    onChange={(event) => setReviewFeedback(event.target.value)}
                                    rows={3}
                                    placeholder="Feedback"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                                  />
                                  <div className="flex items-center gap-2">
                                    <button
                                      type="submit"
                                      disabled={saving}
                                      className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white text-sm font-semibold shadow-md hover:shadow-lg transition disabled:opacity-60"
                                    >
                                      {saving ? 'Saving...' : 'Save Review'}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={cancelReview}
                                      className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-gray-300 text-gray-700 text-sm font-semibold hover:bg-gray-100 transition"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                </form>
                              ) : (
                                <div className="mt-3 flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => startReview(item.id, submission)}
                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100 transition font-semibold"
                                  >
                                    ✏️ Review
                                  </button>
                                  {submission.score !== null && submission.score !== undefined && (
                                    <span className="text-sm text-gray-600">Score: {submission.score}</span>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {(role === 'admin' || role === 'parent') && (
                  <div className="mt-4 border-t border-gray-100 pt-4">
                    <h4 className="text-sm font-semibold text-gray-800 mb-2">Submission Overview</h4>
                    {!item.submissions || item.submissions.length === 0 ? (
                      <p className="text-sm text-gray-500">No submissions yet.</p>
                    ) : (
                      <ul className="space-y-2">
                        {item.submissions.map((submission) => (
                          <li key={submission.id} className="text-sm text-gray-700 border border-gray-100 rounded-lg px-3 py-2 flex flex-wrap gap-2 items-center">
                            <span className="font-medium">{submission.studentName || 'Student'}</span>
                            {submission.studentNumber && <span className="text-gray-500">({submission.studentNumber})</span>}
                            <span className="ml-auto text-xs px-2 py-0.5 rounded-full bg-gray-100 border border-gray-200">{submission.status || 'SUBMITTED'}</span>
                            {submission.score !== null && submission.score !== undefined && (
                              <span className="text-xs text-gray-500">Score: {submission.score}</span>
                            )}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
