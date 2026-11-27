import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  MessageSquare,
  Send,
  Reply,
  Pencil,
  Trash2,
  RefreshCw,
  Check,
  X,
  LogIn,
} from 'lucide-react';
import { commentApi } from '../api/commentApi';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { buildCommentTree, formatDate, getAvatarFallbackUrl } from '../utils/blogHelpers';
import Badge from './Badge';
import ConfirmModal from './ConfirmModal';
import Pagination from './Pagination';

function CommentItem({
  comment,
  blogAuthorId,
  depth = 0,
  onReply,
  onEdit,
  onRequestDelete,
}) {
  const { user, isAuthenticated } = useAuth();
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyContent, setReplyContent] = useState('');
  const [submittingReply, setSubmittingReply] = useState(false);

  const [editing, setEditing] = useState(false);
  const [editContent, setEditContent] = useState(comment.content);
  const [savingEdit, setSavingEdit] = useState(false);

  const authorId = comment.author?._id || comment.author?.id;
  const currentUserId = user?.id || user?._id;

  const isCommentOwner = Boolean(currentUserId && authorId && currentUserId === authorId);
  const isBlogOwner = Boolean(currentUserId && blogAuthorId && currentUserId === blogAuthorId);
  const isAdmin = user?.role === 'admin';
  const canDelete = isCommentOwner || isBlogOwner || isAdmin;

  const handleSubmitReply = async (e) => {
    e.preventDefault();
    if (!replyContent.trim()) return;
    setSubmittingReply(true);
    try {
      await onReply(comment._id, replyContent.trim());
      setReplyContent('');
      setReplyOpen(false);
    } finally {
      setSubmittingReply(false);
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editContent.trim()) return;
    setSavingEdit(true);
    try {
      await onEdit(comment._id, editContent.trim());
      setEditing(false);
    } finally {
      setSavingEdit(false);
    }
  };

  return (
    <li className={`${depth > 0 ? 'ml-6 sm:ml-10 pl-4 border-l-2 border-indigo-100' : ''}`}>
      <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200/80 hover:border-slate-300/80 transition-colors">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={comment.author?.avatar || getAvatarFallbackUrl(comment.author?.name)}
              alt={comment.author?.name || 'Reader'}
              onError={(e) => {
                e.currentTarget.src = getAvatarFallbackUrl(comment.author?.name);
                e.currentTarget.onerror = null;
              }}
              className="w-9 h-9 rounded-full object-cover ring-2 ring-indigo-100 shrink-0"
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold text-slate-900 truncate">
                  {comment.author?.name || 'User'}
                </span>
                {comment.author?.role && comment.author.role !== 'user' && (
                  <Badge variant={comment.author.role} />
                )}
                {comment.isEdited && (
                  <span className="text-[11px] text-slate-400 font-medium">(edited)</span>
                )}
              </div>
              <time className="text-xs text-slate-500 block">
                {formatDate(comment.createdAt)}
              </time>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-1 shrink-0">
            {isAuthenticated && depth < 3 && (
              <button
                type="button"
                onClick={() => setReplyOpen((prev) => !prev)}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
              >
                <Reply className="w-3.5 h-3.5" aria-hidden="true" />
                Reply
              </button>
            )}
            {isCommentOwner && !editing && (
              <button
                type="button"
                onClick={() => {
                  setEditContent(comment.content);
                  setEditing(true);
                }}
                aria-label="Edit comment"
                className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
            )}
            {canDelete && (
              <button
                type="button"
                onClick={() => onRequestDelete(comment._id)}
                aria-label="Delete comment"
                className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Body or Inline Edit Form */}
        {editing ? (
          <form onSubmit={handleSaveEdit} className="mt-3 pl-12 space-y-2.5">
            <textarea
              rows={2}
              maxLength={1000}
              required
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white border border-indigo-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-100 resize-none"
            />
            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={savingEdit || !editContent.trim()}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg disabled:opacity-50"
              >
                <Check className="w-3.5 h-3.5" />
                {savingEdit ? 'Saving...' : 'Save'}
              </button>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-slate-600 bg-slate-200 hover:bg-slate-300 rounded-lg"
              >
                <X className="w-3.5 h-3.5" />
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <p className="text-sm text-slate-700 leading-relaxed mt-2.5 pl-12 whitespace-pre-line">
            {comment.content}
          </p>
        )}

        {/* Inline Reply Form */}
        {replyOpen && (
          <form onSubmit={handleSubmitReply} className="mt-4 pl-12 space-y-2.5 animate-fadeIn">
            <textarea
              rows={2}
              maxLength={1000}
              required
              placeholder={`Reply to ${comment.author?.name || 'comment'}...`}
              value={replyContent}
              onChange={(e) => setReplyContent(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 resize-none"
            />
            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={submittingReply || !replyContent.trim()}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg disabled:opacity-50"
              >
                <Send className="w-3 h-3" />
                {submittingReply ? 'Posting...' : 'Post Reply'}
              </button>
              <button
                type="button"
                onClick={() => setReplyOpen(false)}
                className="px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-200 rounded-lg"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Nested Replies */}
      {comment.replies?.length > 0 && (
        <ul className="mt-3 space-y-3" role="list">
          {comment.replies.map((reply) => (
            <CommentItem
              key={reply._id}
              comment={reply}
              blogAuthorId={blogAuthorId}
              depth={depth + 1}
              onReply={onReply}
              onEdit={onEdit}
              onRequestDelete={onRequestDelete}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

export default function CommentThread({
  blogId,
  blogAuthorId,
  initialCount = 0,
  onCountChange,
}) {
  const { isAuthenticated } = useAuth();
  const toast = useToast();

  const [comments, setComments] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [newContent, setNewContent] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [deleteTargetId, setDeleteTargetId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchComments = useCallback(
    async (targetPage = page, signal) => {
      if (!blogId) return;
      setLoading(true);
      setError('');
      try {
        const res = await commentApi.getBlogComments(
          blogId,
          { page: targetPage, limit: 20 },
          signal
        );
        setComments(res?.data?.comments || []);
        setMeta(res?.meta || null);
      } catch (err) {
        if (err.name === 'AbortError') return;
        setError(err.message || 'Could not load comments.');
      } finally {
        setLoading(false);
      }
    },
    [blogId, page]
  );

  useEffect(() => {
    setPage(1);
  }, [blogId]);

  useEffect(() => {
    const controller = new AbortController();
    fetchComments(page, controller.signal);
    return () => controller.abort();
  }, [fetchComments, page]);

  const commentTree = useMemo(() => buildCommentTree(comments), [comments]);

  const handleCreateComment = async (e) => {
    e.preventDefault();
    const trimmed = newContent.trim();
    if (!trimmed) return;
    setSubmitting(true);
    try {
      const res = await commentApi.createComment(blogId, { content: trimmed });
      const created = res?.data?.comment;
      if (created) {
        setComments((prev) => [created, ...prev]);
        setMeta((prev) =>
          prev ? { ...prev, totalItems: prev.totalItems + 1 } : prev
        );
        if (onCountChange) onCountChange(1);
      }
      setNewContent('');
      toast.success('Comment posted!');
    } catch (err) {
      toast.error(err.message || 'Failed to post comment.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReply = async (parentCommentId, content) => {
    try {
      const res = await commentApi.createComment(blogId, {
        content,
        parentComment: parentCommentId,
      });
      const created = res?.data?.comment;
      if (created) {
        setComments((prev) => [...prev, created]);
        setMeta((prev) =>
          prev ? { ...prev, totalItems: prev.totalItems + 1 } : prev
        );
        if (onCountChange) onCountChange(1);
      }
      toast.success('Reply added!');
    } catch (err) {
      toast.error(err.message || 'Failed to add reply.');
      throw err;
    }
  };

  const handleEdit = async (commentId, content) => {
    try {
      const res = await commentApi.updateComment(commentId, content);
      const updated = res?.data?.comment;
      if (updated) {
        setComments((prev) =>
          prev.map((c) => (c._id === commentId ? updated : c))
        );
      }
      toast.success('Comment updated!');
    } catch (err) {
      toast.error(err.message || 'Failed to update comment.');
      throw err;
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTargetId) return;
    setDeleting(true);
    try {
      const res = await commentApi.deleteComment(deleteTargetId);
      const deletedCount = res?.data?.deletedCount || 1;
      setComments((prev) =>
        prev.filter((c) => c._id !== deleteTargetId && c.parentComment !== deleteTargetId)
      );
      setMeta((prev) =>
        prev
          ? { ...prev, totalItems: Math.max(0, prev.totalItems - deletedCount) }
          : prev
      );
      if (onCountChange) onCountChange(-deletedCount);
      toast.success('Comment deleted.');
      setDeleteTargetId(null);
    } catch (err) {
      toast.error(err.message || 'Failed to delete comment.');
    } finally {
      setDeleting(false);
    }
  };

  const displayedTotal = meta?.totalItems ?? initialCount;

  return (
    <section
      aria-label="Discussion and comments"
      className="bg-white rounded-2xl p-6 sm:p-10 border border-slate-200/80 shadow-xs"
    >
      <div className="flex items-center gap-3 pb-6 mb-8 border-b border-slate-200">
        <div
          className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center"
          aria-hidden="true"
        >
          <MessageSquare className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Discussion
            <span className="ml-2 text-sm font-semibold text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full">
              {displayedTotal}
            </span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Share feedback, ask questions, or reply to other readers
          </p>
        </div>
      </div>

      {/* Add Comment Form or Login Callout */}
      {isAuthenticated ? (
        <form onSubmit={handleCreateComment} className="mb-10 bg-slate-50 p-5 rounded-2xl border border-slate-200/80 space-y-3">
          <div className="flex items-center justify-between">
            <label htmlFor="new-comment-input" className="text-sm font-bold text-slate-800">
              Add a Comment
            </label>
            <span className="text-[11px] text-slate-500">{newContent.length}/1000</span>
          </div>
          <textarea
            id="new-comment-input"
            rows={3}
            maxLength={1000}
            required
            placeholder="Write a thoughtful comment..."
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 resize-none"
          />
          <button
            type="submit"
            disabled={submitting || !newContent.trim()}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold text-xs rounded-xl transition-colors shadow-xs"
          >
            <Send className="w-3.5 h-3.5" aria-hidden="true" />
            {submitting ? 'Posting...' : 'Post Comment'}
          </button>
        </form>
      ) : (
        <div className="mb-10 p-5 bg-indigo-50/60 border border-indigo-200/70 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-slate-900">Want to join the discussion?</p>
            <p className="text-xs text-slate-600 mt-0.5">
              Sign in to post comments, reply to threads, and like or bookmark articles.
            </p>
          </div>
          <Link
            to="/login"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl shadow-xs shrink-0"
          >
            <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
            Sign In to Comment
          </Link>
        </div>
      )}

      {/* Comments List */}
      {loading ? (
        <div className="space-y-4" aria-busy="true">
          {[1, 2, 3].map((i) => (
            <div key={i} className="animate-pulse flex gap-3 p-4 bg-slate-50 rounded-xl">
              <div className="w-10 h-10 rounded-full bg-slate-200 shrink-0" />
              <div className="space-y-2 flex-1">
                <div className="h-4 bg-slate-200 rounded w-1/3" />
                <div className="h-3 bg-slate-200 rounded w-full" />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="text-center py-8 space-y-3" role="alert">
          <p className="text-sm font-semibold text-rose-600">{error}</p>
          <button
            type="button"
            onClick={() => fetchComments(page)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-xl"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Retry Comments
          </button>
        </div>
      ) : commentTree.length === 0 ? (
        <p className="text-center py-8 text-sm text-slate-500">
          No comments yet — be the first to start the conversation!
        </p>
      ) : (
        <>
          <ul className="space-y-4" role="list">
            {commentTree.map((comment) => (
              <CommentItem
                key={comment._id}
                comment={comment}
                blogAuthorId={blogAuthorId}
                onReply={handleReply}
                onEdit={handleEdit}
                onRequestDelete={setDeleteTargetId}
              />
            ))}
          </ul>

          <Pagination meta={meta} onPageChange={(p) => setPage(p)} />
        </>
      )}

      <ConfirmModal
        isOpen={Boolean(deleteTargetId)}
        title="Delete Comment"
        message="Are you sure you want to delete this comment? Any replies attached to it will also be removed."
        confirmLabel="Delete Comment"
        isLoading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTargetId(null)}
      />
    </section>
  );
}
