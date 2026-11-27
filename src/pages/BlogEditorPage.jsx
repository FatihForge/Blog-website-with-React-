import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  ArrowLeft,
  Save,
  Eye,
  Edit3,
  Plus,
  X,
  Image as ImageIcon,
} from 'lucide-react';
import { blogApi } from '../api/blogApi';
import { categoryApi } from '../api/categoryApi';
import { useToast } from '../hooks/useToast';
import { ApiClientError } from '../api/client';
import { validateBlogForm } from '../utils/validators';
import { FALLBACK_COVER_IMAGE } from '../utils/blogHelpers';
import ErrorMessage from '../components/ErrorMessage';

export default function BlogEditorPage() {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();
  const toast = useToast();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(isEditMode);
  const [loadError, setLoadError] = useState(null);

  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [content, setContent] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [category, setCategory] = useState('');
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState('');
  const [status, setStatus] = useState('draft');

  const [previewMode, setPreviewMode] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const controller = new AbortController();
    categoryApi
      .getCategories(controller.signal)
      .then((res) => setCategories(res?.data?.categories || []))
      .catch(() => {});

    if (isEditMode) {
      setLoading(true);
      blogApi
        .getBlogByIdOrSlug(id, controller.signal)
        .then((res) => {
          const b = res?.data?.blog;
          if (!b) throw new Error('Blog not found.');
          setTitle(b.title || '');
          setSummary(b.summary || '');
          setContent(b.content || '');
          setCoverImage(b.coverImage || '');
          setCategory(b.category?._id || '');
          setTags(Array.isArray(b.tags) ? b.tags : []);
          setStatus(b.status || 'draft');
          setLoading(false);
        })
        .catch((err) => {
          if (err.name === 'AbortError') return;
          setLoadError({ message: err.message, status: err.status });
          setLoading(false);
        });
    }

    return () => controller.abort();
  }, [id, isEditMode]);

  const handleAddTag = () => {
    const cleaned = tagInput.trim().toLowerCase();
    if (!cleaned) return;
    if (cleaned.length > 30) {
      setErrors((prev) => ({ ...prev, tags: 'Each tag cannot exceed 30 characters.' }));
      return;
    }
    if (tags.length >= 10) {
      setErrors((prev) => ({ ...prev, tags: 'Maximum 10 tags allowed.' }));
      return;
    }
    if (!tags.includes(cleaned)) {
      setTags((prev) => [...prev, cleaned]);
    }
    setTagInput('');
    setErrors((prev) => ({ ...prev, tags: undefined }));
  };

  const handleTagKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      handleAddTag();
    }
  };

  const handleRemoveTag = (target) => {
    setTags((prev) => prev.filter((t) => t !== target));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateBlogForm({
      title,
      summary,
      content,
      coverImage,
      tags,
    });

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      toast.error('Please fix the highlighted form errors.');
      return;
    }

    setErrors({});
    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        summary: summary.trim(),
        content: content.trim(),
        coverImage: coverImage.trim(),
        category: category || null,
        tags,
        status,
      };

      if (isEditMode) {
        const res = await blogApi.updateBlog(id, payload);
        toast.success('Article updated successfully!');
        const slug = res?.data?.blog?.slug || id;
        navigate(status === 'published' ? `/blogs/${slug}` : '/dashboard');
      } else {
        const res = await blogApi.createBlog(payload);
        toast.success(
          status === 'published' ? 'Article published!' : 'Draft saved!'
        );
        const created = res?.data?.blog;
        navigate(
          status === 'published' && created?.slug
            ? `/blogs/${created.slug}`
            : '/dashboard'
        );
      }
    } catch (err) {
      if (err instanceof ApiClientError) {
        setErrors(err.getFieldErrors());
      }
      toast.error(err.message || 'Failed to save article.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="h-10 w-48 bg-slate-200 rounded-xl animate-pulse mb-6" />
        <div className="h-96 bg-slate-200 rounded-3xl animate-pulse" />
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Writer Studio
        </Link>
        <ErrorMessage message={loadError.message} status={loadError.status} />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fadeIn">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Writer Studio
        </Link>

        <div className="flex items-center gap-2 bg-slate-200/70 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setPreviewMode(false)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
              !previewMode ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
            }`}
          >
            <Edit3 className="w-3.5 h-3.5" />
            Write
          </button>
          <button
            type="button"
            onClick={() => setPreviewMode(true)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
              previewMode ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            Preview
          </button>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-xs space-y-6"
      >
        <h1 className="text-2xl font-extrabold text-slate-900">
          {isEditMode ? 'Edit Article' : 'Create New Article'}
        </h1>

        {previewMode ? (
          <div className="space-y-6 border-t border-slate-100 pt-6">
            {coverImage && (
              <img
                src={coverImage}
                alt="Cover preview"
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_COVER_IMAGE;
                  e.currentTarget.onerror = null;
                }}
                className="w-full h-64 object-cover rounded-2xl border border-slate-200"
              />
            )}
            <h2 className="text-3xl font-extrabold text-slate-900">
              {title || 'Untitled Article'}
            </h2>
            {summary && <p className="text-base text-slate-600">{summary}</p>}
            <div className="prose max-w-none text-slate-700 space-y-4">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {content || '*Nothing written yet...*'}
              </ReactMarkdown>
            </div>
          </div>
        ) : (
          <>
            {/* Title */}
            <div>
              <div className="flex justify-between mb-1.5">
                <label htmlFor="blog-title" className="text-xs font-bold text-slate-700">
                  Article Title *
                </label>
                <span className="text-[11px] text-slate-400">{title.length}/150</span>
              </div>
              <input
                id="blog-title"
                type="text"
                required
                minLength={5}
                maxLength={150}
                placeholder="Mastering Express 5 Security & React"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-3 text-base font-semibold bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
              {errors.title && <p className="text-xs text-rose-600 mt-1">{errors.title}</p>}
            </div>

            {/* Category + Status */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="blog-category" className="block text-xs font-bold text-slate-700 mb-1.5">
                  Category
                </label>
                <select
                  id="blog-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="">Uncategorized</option>
                  {categories.map((cat) => (
                    <option key={cat._id} value={cat._id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
                {errors.category && <p className="text-xs text-rose-600 mt-1">{errors.category}</p>}
              </div>

              <div>
                <label htmlFor="blog-status" className="block text-xs font-bold text-slate-700 mb-1.5">
                  Publish Status
                </label>
                <select
                  id="blog-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="draft">Draft (only visible to you)</option>
                  <option value="published">Published (live for everyone)</option>
                  {isEditMode && <option value="archived">Archived</option>}
                </select>
              </div>
            </div>

            {/* Summary */}
            <div>
              <div className="flex justify-between mb-1.5">
                <label htmlFor="blog-summary" className="text-xs font-bold text-slate-700">
                  Summary <span className="font-normal text-slate-400">(optional, auto-generated if blank)</span>
                </label>
                <span className="text-[11px] text-slate-400">{summary.length}/300</span>
              </div>
              <textarea
                id="blog-summary"
                rows={2}
                maxLength={300}
                placeholder="A brief one-to-two sentence overview shown on blog cards..."
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-indigo-500 resize-none"
              />
              {errors.summary && <p className="text-xs text-rose-600 mt-1">{errors.summary}</p>}
            </div>

            {/* Cover Image URL */}
            <div>
              <label htmlFor="blog-cover" className="block text-xs font-bold text-slate-700 mb-1.5">
                Cover Image URL
              </label>
              <div className="relative">
                <ImageIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  id="blog-cover"
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={coverImage}
                  onChange={(e) => setCoverImage(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-indigo-500"
                />
              </div>
              {errors.coverImage && (
                <p className="text-xs text-rose-600 mt-1">{errors.coverImage}</p>
              )}
              {coverImage && (
                <img
                  src={coverImage}
                  alt="Cover preview"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                  className="mt-3 h-40 w-full object-cover rounded-xl border border-slate-200"
                />
              )}
            </div>

            {/* Tags */}
            <div>
              <label htmlFor="blog-tags" className="block text-xs font-bold text-slate-700 mb-1.5">
                Tags <span className="font-normal text-slate-400">({tags.length}/10 — press Enter to add)</span>
              </label>
              <div className="flex gap-2">
                <input
                  id="blog-tags"
                  type="text"
                  maxLength={30}
                  placeholder="e.g. nodejs, security"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={handleTagKeyDown}
                  className="flex-1 px-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-indigo-500"
                />
                <button
                  type="button"
                  onClick={handleAddTag}
                  className="inline-flex items-center gap-1 px-4 py-2 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add
                </button>
              </div>
              {tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2.5">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 px-3 py-1 bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-semibold rounded-full"
                    >
                      #{tag}
                      <button
                        type="button"
                        onClick={() => handleRemoveTag(tag)}
                        aria-label={`Remove tag ${tag}`}
                        className="hover:text-indigo-950"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
              {errors.tags && <p className="text-xs text-rose-600 mt-1">{errors.tags}</p>}
            </div>

            {/* Content */}
            <div>
              <div className="flex justify-between mb-1.5">
                <label htmlFor="blog-content" className="text-xs font-bold text-slate-700">
                  Article Content * <span className="font-normal text-slate-400">(Markdown supported, min 20 chars)</span>
                </label>
                <span className="text-[11px] text-slate-400">{content.length} chars</span>
              </div>
              <textarea
                id="blog-content"
                rows={12}
                required
                minLength={20}
                placeholder="Write your full article here using Markdown (headings, lists, code blocks, quotes)..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full px-4 py-3 text-sm font-mono bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 leading-relaxed"
              />
              {errors.content && <p className="text-xs text-rose-600 mt-1">{errors.content}</p>}
            </div>
          </>
        )}

        {/* Submit Actions */}
        <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
          <Link
            to="/dashboard"
            className="px-5 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-semibold rounded-xl shadow-md shadow-indigo-500/20"
          >
            <Save className="w-4 h-4" />
            {saving
              ? 'Saving...'
              : isEditMode
                ? 'Save Changes'
                : status === 'published'
                  ? 'Publish Article'
                  : 'Save Draft'}
          </button>
        </div>
      </form>
    </div>
  );
}
