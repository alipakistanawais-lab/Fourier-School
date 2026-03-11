'use client';

import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';

const API_BASE = `${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}`;

type ContentSection = 'news' | 'events' | 'careers' | 'alumni-success';

interface ContentItem {
  id: string;
  title: string;
  description: string;
  date?: string | null;
  tag?: string | null;
  imageUrl?: string | null;
  linkUrl?: string | null;
  updatedAt?: string;
}

interface FormState {
  title: string;
  description: string;
  date: string;
  tag: string;
  linkUrl: string;
}

const sectionLabels: Record<ContentSection, string> = {
  news: 'News',
  events: 'Events',
  careers: 'Careers',
  'alumni-success': 'Alumni Success'
};

const initialForm: FormState = {
  title: '',
  description: '',
  date: '',
  tag: '',
  linkUrl: ''
};

const normalizeDateValue = (value?: string | null): string => {
  if (!value) return '';
  const trimmed = String(value).trim();
  return trimmed.length >= 10 ? trimmed.slice(0, 10) : trimmed;
};

const resolveImageUrl = (value?: string | null): string => {
  const imagePath = String(value || '').trim();
  if (!imagePath) return '';
  if (imagePath.startsWith('/uploads/content/')) {
    return imagePath;
  }
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath;
  }
  return `${API_BASE}${imagePath}`;
};

export default function AdminContentPage() {
  const [section, setSection] = useState<ContentSection>('news');
  const [items, setItems] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [form, setForm] = useState<FormState>(initialForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState('');

  const submitLabel = useMemo(() => (editingId ? 'Update Item' : 'Create Item'), [editingId]);

  useEffect(() => {
    void loadItems();
  }, [section]);

  const loadItems = async () => {
    try {
      setLoading(true);
      setError('');
      setSuccess('');
      const token = localStorage.getItem('adminToken');
      if (!token) {
        setError('Admin session not found. Please login again.');
        setItems([]);
        return;
      }

      const response = await fetch(`${API_BASE}/api/admin/public-content/${section}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const result = await response.json().catch(() => null);
      if (!response.ok || !result?.success) {
        setError(result?.error || 'Failed to load content items');
        setItems([]);
        return;
      }

      setItems(Array.isArray(result.data) ? result.data : []);
    } catch (loadError: any) {
      setError(loadError?.message || 'Failed to load content items');
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
    setImageFile(null);
    setImagePreview('');
  };

  const onEdit = (item: ContentItem) => {
    setEditingId(item.id);
    setForm({
      title: item.title || '',
      description: item.description || '',
      date: normalizeDateValue(item.date),
      tag: item.tag || '',
      linkUrl: item.linkUrl || ''
    });
    setImageFile(null);
    setImagePreview(resolveImageUrl(item.imageUrl));
  };

  const onImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] || null;
    setImageFile(file);

    if (file) {
      const localPreview = URL.createObjectURL(file);
      setImagePreview(localPreview);
      return;
    }

    setImagePreview('');
  };

  const onDelete = async (id: string) => {
    const confirmed = window.confirm('Delete this content item?');
    if (!confirmed) return;

    try {
      setError('');
      setSuccess('');
      const token = localStorage.getItem('adminToken');
      if (!token) {
        setError('Admin session not found. Please login again.');
        return;
      }

      const response = await fetch(`${API_BASE}/api/admin/public-content/${section}/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const result = await response.json().catch(() => null);
      if (!response.ok || !result?.success) {
        setError(result?.error || 'Failed to delete item');
        return;
      }

      if (editingId === id) {
        resetForm();
      }
      await loadItems();
      setSuccess('Item deleted successfully.');
    } catch (deleteError: any) {
      setError(deleteError?.message || 'Failed to delete item');
    }
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError('');
      setSuccess('');

      const token = localStorage.getItem('adminToken');
      if (!token) {
        setError('Admin session not found. Please login again.');
        return;
      }

      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        date: form.date.trim() || null,
        tag: form.tag.trim() || null,
        linkUrl: form.linkUrl.trim() || null
      };

      if (!payload.title || !payload.description) {
        setError('Title and description are required');
        return;
      }

      const endpoint = editingId
        ? `${API_BASE}/api/admin/public-content/${section}/${editingId}`
        : `${API_BASE}/api/admin/public-content/${section}`;

      const formData = new FormData();
      formData.append('title', payload.title);
      formData.append('description', payload.description);
      if (payload.date) {
        formData.append('date', payload.date);
      }
      if (payload.tag) {
        formData.append('tag', payload.tag);
      }
      if (payload.linkUrl) {
        formData.append('linkUrl', payload.linkUrl);
      }
      if (imageFile) {
        formData.append('image', imageFile);
      }

      const response = await fetch(endpoint, {
        method: editingId ? 'PUT' : 'POST',
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: formData
      });

      const result = await response.json().catch(() => null);
      if (!response.ok || !result?.success) {
        setError(result?.error || 'Failed to save item');
        return;
      }

      resetForm();
      await loadItems();
      setSuccess(editingId ? 'Item updated successfully.' : 'Item created successfully.');
    } catch (submitError: any) {
      setError(submitError?.message || 'Failed to save item');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Website Content</h1>
          <p className="text-gray-600 mt-1">Create, edit, and delete content for News, Events, Careers, and Alumni Success.</p>
        </div>

        <div className="bg-white rounded-xl shadow-md border border-gray-100 p-4 flex flex-wrap gap-2">
          {(Object.keys(sectionLabels) as ContentSection[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setSection(key);
                resetForm();
              }}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
                section === key
                  ? 'bg-purple-800 text-white'
                  : 'bg-purple-50 text-purple-800 hover:bg-purple-100'
              }`}
            >
              {sectionLabels[key]}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow-md border border-gray-100 p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              {editingId ? `Edit ${sectionLabels[section]} Item` : `New ${sectionLabels[section]} Item`}
            </h2>

            <form onSubmit={onSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Title</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-300"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Description</label>
                <textarea
                  value={form.description}
                  onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))}
                  rows={5}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-300"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Date (optional)</label>
                  <input
                    type="date"
                    value={form.date}
                    onChange={(event) => setForm((prev) => ({ ...prev, date: event.target.value }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-300"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Tag / Type (optional)</label>
                  <input
                    type="text"
                    value={form.tag}
                    onChange={(event) => setForm((prev) => ({ ...prev, tag: event.target.value }))}
                    placeholder="Full-time"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-300"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Image (optional)</label>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={onImageChange}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-300"
                />
                {imagePreview && (
                  <img
                    src={imagePreview}
                    alt="Selected content image"
                    className="mt-3 h-28 w-40 rounded-lg border border-gray-200 object-cover"
                  />
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Link URL (optional)</label>
                <input
                  type="text"
                  value={form.linkUrl}
                  onChange={(event) => setForm((prev) => ({ ...prev, linkUrl: event.target.value }))}
                  placeholder="https://example.com/details"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-300"
                />
              </div>

              {error && <p className="text-sm text-red-600">{error}</p>}
              {success && <p className="text-sm text-green-700">{success}</p>}

              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="bg-purple-800 hover:bg-purple-900 disabled:bg-purple-400 text-white px-5 py-2 rounded-lg font-semibold transition"
                >
                  {saving ? 'Saving...' : submitLabel}
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 transition"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>
          </div>

          <div className="bg-white rounded-xl shadow-md border border-gray-100 p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">{sectionLabels[section]} Items</h2>
            {loading ? (
              <p className="text-gray-500">Loading...</p>
            ) : items.length === 0 ? (
              <p className="text-gray-500">No items yet.</p>
            ) : (
              <div className="space-y-3 max-h-[620px] overflow-auto pr-1">
                {items.map((item) => (
                  <div key={item.id} className="border border-gray-200 rounded-lg p-4">
                    <h3 className="font-semibold text-gray-900">{item.title}</h3>
                    <p className="text-sm text-gray-600 mt-1">{item.description}</p>
                    <div className="mt-2 text-xs text-gray-500 flex flex-wrap gap-3">
                      {item.date && <span>Date: {item.date}</span>}
                      {item.tag && <span>Tag: {item.tag}</span>}
                      {item.updatedAt && <span>Updated: {new Date(item.updatedAt).toLocaleDateString()}</span>}
                    </div>
                    {item.imageUrl && (
                      <img
                        src={resolveImageUrl(item.imageUrl)}
                        alt={item.title}
                        className="mt-3 h-20 w-28 rounded-md border border-gray-200 object-cover"
                      />
                    )}
                    <div className="mt-3 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onEdit(item)}
                        className="px-3 py-1.5 text-sm rounded-md bg-blue-50 text-blue-700 hover:bg-blue-100 transition"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(item.id)}
                        className="px-3 py-1.5 text-sm rounded-md bg-red-50 text-red-700 hover:bg-red-100 transition"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
