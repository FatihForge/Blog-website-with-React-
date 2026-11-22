import React, { useState, useEffect } from 'react';
import {
  ArrowLeft, Calendar, Clock, MessageSquare, Share2,
  Check, Heart, Send, ChevronLeft, ChevronRight,
} from 'lucide-react';
import { getPostMeta, capitalizeFirstLetter, formatBodyParagraphs } from '../utils/blogHelpers';
import { BlogDetailsSkeleton } from './LoadingSkeleton';
import ErrorMessage from './ErrorMessage';
import { API } from '../api/posts';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=800&q=80';

export default function BlogDetails({ postId, onBack, onNavigatePost }) {
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [commentsLoading, setCommentsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(() => Math.floor(Math.random() * 80) + 20);
  const [newCommentName, setNewCommentName] = useState('');
  const [newCommentBody, setNewCommentBody] = useState('');
  const [commentError, setCommentError] = useState('');

  /* ── Fetch post + comments ── */
  useEffect(() => {
    let isMounted = true;

    setLoading(true);
    setCommentsLoading(true);
    setError(null);
    setPost(null);
    setComments([]);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Fetch post
    fetch(API.post(postId))
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to load post #${postId} (HTTP ${res.status})`);
        return res.json();
      })
      .then((data) => {
        if (isMounted) { setPost(data); setLoading(false); }
      })
      .catch((err) => {
        if (isMounted) { setError(err.message || 'Error fetching blog details'); setLoading(false); }
      });

    // Fetch comments
    fetch(API.comments(postId))
      .then((res) => {
        if (!res.ok) throw new Error('Could not load comments');
        return res.json();
      })
      .then((data) => { if (isMounted) { setComments(data); setCommentsLoading(false); } })
      .catch(() => { if (isMounted) setCommentsLoading(false); });

    return () => { isMounted = false; };
  }, [postId]);

  /* ── Handlers ── */
  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleLike = () => {
    setLiked((prev) => !prev);
    setLikeCount((prev) => liked ? prev - 1 : prev + 1);
  };

  const handleAddComment = (e) => {
    e.preventDefault();
    setCommentError('');
    if (!newCommentName.trim()) return setCommentError('Please enter your name.');
    if (!newCommentBody.trim()) return setCommentError('Please write a comment.');

    const newComment = {
      id: `local-${Date.now()}`,
      name: newCommentName.trim(),
      email: `${newCommentName.trim().toLowerCase().replace(/\s+/g, '.')}@reader.dev`,
      body: newCommentBody.trim(),
      isNew: true,
    };

    setComments((prev) => [newComment, ...prev]);
    setNewCommentName('');
    setNewCommentBody('');
  };

  /* ── Render states ── */
  if (loading) return <BlogDetailsSkeleton />;

  if (error || !post) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" /> Back to articles
        </button>
        <ErrorMessage message={error} onRetry={() => window.location.reload()} />
      </div>
    );
  }

  const meta = getPostMeta(post.id);
  const paragraphs = formatBodyParagraphs(post.body);

  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fadeIn">

      {/* ── Top navigation bar ── */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <button
          onClick={onBack}
          aria-label="Back to all articles"
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-200 hover:border-slate-300 rounded-xl hover:bg-slate-50 transition-all group focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" aria-hidden="true" />
          Back to All Articles
        </button>

        <div className="flex items-center gap-2">
          {postId > 1 && (
            <button
              onClick={() => onNavigatePost(postId - 1)}
              aria-label="Previous article"
              className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-slate-600 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" /> Prev
            </button>
          )}
          {postId < 100 && (
            <button
              onClick={() => onNavigatePost(postId + 1)}
              aria-label="Next article"
              className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-slate-600 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              Next <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* ── Breadcrumb ── */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-slate-500 mb-6 font-medium">
        <button onClick={onBack} className="hover:text-indigo-600 transition-colors focus:outline-none focus-visible:underline">
          Home
        </button>
        <span aria-hidden="true">/</span>
        <button onClick={onBack} className="hover:text-indigo-600 transition-colors focus:outline-none focus-visible:underline">
          Articles
        </button>
        <span aria-hidden="true">/</span>
        <span className="text-slate-800 font-semibold truncate max-w-xs" aria-current="page">
          {post.title}
        </span>
      </nav>

      {/* ── Article Header ── */}
      <header className="space-y-5 mb-10">
        {/* Category + Date + Read time */}
        <div className="flex flex-wrap items-center gap-3">
          <span
            className={`px-3 py-1 rounded-full text-xs font-semibold border ${meta.category.color}`}
            aria-label={`Category: ${meta.category.name}`}
          >
            {meta.category.name}
          </span>
          <span className="text-xs text-slate-500 flex items-center gap-1 font-medium">
            <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
            <time>{meta.date}</time>
          </span>
          <span className="text-xs text-slate-500 flex items-center gap-1 font-medium">
            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
            {meta.readTime}
          </span>
        </div>

        {/* Title */}
        <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold text-slate-900 tracking-tight leading-[1.2] capitalize">
          {post.title}
        </h1>

        {/* Author row + actions */}
        <div className="flex items-center justify-between flex-wrap gap-4 pt-4 border-t border-slate-200">
          <div className="flex items-center gap-3.5">
            <img
              src={meta.author.avatar}
              alt={`${meta.author.name}'s profile photo`}
              onError={(e) => {
                e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(meta.author.name)}&background=4f46e5&color=fff`;
                e.currentTarget.onerror = null;
              }}
              className="w-12 h-12 rounded-full object-cover ring-2 ring-indigo-100"
            />
            <div>
              <p className="font-bold text-slate-900 text-sm">{meta.author.name}</p>
              <p className="text-xs text-slate-500">{meta.author.role}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Like */}
            <button
              onClick={handleLike}
              aria-pressed={liked}
              aria-label={liked ? 'Unlike this article' : 'Like this article'}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl border transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 ${
                liked
                  ? 'bg-rose-50 text-rose-600 border-rose-200'
                  : 'bg-white text-slate-600 hover:text-slate-900 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Heart
                className={`w-4 h-4 ${liked ? 'fill-rose-500 text-rose-500' : ''}`}
                aria-hidden="true"
              />
              <span>{likeCount}</span>
            </button>

            {/* Share */}
            <button
              onClick={handleCopyLink}
              aria-label={copied ? 'Link copied!' : 'Copy link to share'}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-white text-slate-600 hover:text-slate-900 border border-slate-200 hover:bg-slate-50 rounded-xl transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
            >
              {copied ? (
                <Check className="w-4 h-4 text-emerald-600" aria-hidden="true" />
              ) : (
                <Share2 className="w-4 h-4" aria-hidden="true" />
              )}
              <span>{copied ? 'Copied!' : 'Share'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* ── Hero Cover Image ── */}
      <figure className="relative rounded-2xl overflow-hidden mb-10 shadow-lg border border-slate-200/80">
        <img
          src={meta.image}
          alt={`Cover image for the article: ${post.title}`}
          onError={(e) => { e.currentTarget.src = FALLBACK_IMAGE; e.currentTarget.onerror = null; }}
          className="w-full h-72 sm:h-96 md:h-[420px] object-cover"
        />
        <figcaption className="absolute bottom-4 right-4 bg-black/55 backdrop-blur-sm px-3 py-1.5 rounded-lg text-xs text-white font-medium">
          Photo via Unsplash
        </figcaption>
      </figure>

      {/* ── Article Body ── */}
      <div className="bg-white rounded-2xl p-6 sm:p-10 border border-slate-200/80 shadow-sm mb-10">
        {/* Category label */}
        <span className="inline-block px-3 py-1 bg-indigo-50 text-indigo-700 font-semibold text-xs rounded-lg uppercase tracking-wider mb-6">
          {meta.category.name}
        </span>

        {/* Rendered body paragraphs — no lorem ipsum */}
        <div className="prose prose-slate max-w-none space-y-5">
          {paragraphs.map((para, idx) => {
            // First paragraph is lead / intro style
            if (idx === 0) {
              return (
                <p key={idx} className="text-lg sm:text-xl font-medium text-slate-800 leading-relaxed">
                  {capitalizeFirstLetter(para)}
                </p>
              );
            }
            // Pull quote every ~3 paragraphs
            if (idx === 2 && paragraphs.length > 3) {
              return (
                <blockquote
                  key={idx}
                  className="border-l-4 border-indigo-500 bg-indigo-50/60 pl-5 pr-4 py-4 rounded-r-xl my-6 italic text-slate-700 text-base sm:text-lg"
                >
                  <p>"{capitalizeFirstLetter(para)}"</p>
                  <footer className="text-xs font-semibold text-indigo-600 not-italic mt-2">
                    — {meta.author.name}
                  </footer>
                </blockquote>
              );
            }
            return (
              <p key={idx} className="text-base text-slate-700 leading-relaxed">
                {capitalizeFirstLetter(para)}
              </p>
            );
          })}
        </div>

        {/* Post metadata summary */}
        <div className="mt-10 pt-6 border-t border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
          {[
            { label: 'Post ID', value: `#${post.id}` },
            { label: 'User ID', value: post.userId },
            { label: 'Category', value: meta.category.name },
            { label: 'Comments', value: comments.length, highlight: true },
          ].map(({ label, value, highlight }) => (
            <div key={label} className="p-3 bg-slate-50 rounded-xl">
              <span className="block text-xs text-slate-500 font-medium mb-1">{label}</span>
              <span className={`text-sm font-bold ${highlight ? 'text-indigo-600' : 'text-slate-900'}`}>
                {value}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Comments Section ── */}
      <section
        aria-label="Comments section"
        className="bg-white rounded-2xl p-6 sm:p-10 border border-slate-200/80 shadow-sm"
      >
        {/* Section header */}
        <div className="flex items-center gap-3 pb-6 mb-8 border-b border-slate-200">
          <div
            className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center"
            aria-hidden="true"
          >
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Discussion
              <span className="ml-2 text-sm font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
                {comments.length}
              </span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">Join the conversation</p>
          </div>
        </div>

        {/* Add comment form */}
        <form
          onSubmit={handleAddComment}
          aria-label="Leave a comment"
          className="mb-10 bg-slate-50 p-5 rounded-2xl border border-slate-200/80 space-y-3"
        >
          <h3 className="text-sm font-bold text-slate-800">Leave a comment</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="comment-name" className="sr-only">Your name</label>
              <input
                id="comment-name"
                type="text"
                required
                placeholder="Your name *"
                value={newCommentName}
                onChange={(e) => setNewCommentName(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all"
              />
            </div>
          </div>

          <div>
            <label htmlFor="comment-body" className="sr-only">Your comment</label>
            <textarea
              id="comment-body"
              required
              rows={3}
              placeholder="Share your thoughts on this article..."
              value={newCommentBody}
              onChange={(e) => setNewCommentBody(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all resize-none"
            />
          </div>

          {commentError && (
            <p className="text-xs text-red-600 font-medium" role="alert">{commentError}</p>
          )}

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl transition-colors shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <Send className="w-3.5 h-3.5" aria-hidden="true" /> Post Comment
          </button>
        </form>

        {/* Comment list */}
        {commentsLoading ? (
          <div className="space-y-4" aria-busy="true" aria-label="Loading comments">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse flex gap-3 p-4 bg-slate-50 rounded-xl">
                <div className="w-10 h-10 rounded-full bg-slate-200 shrink-0" />
                <div className="space-y-2 flex-1">
                  <div className="h-4 bg-slate-200 rounded w-1/3" />
                  <div className="h-3 bg-slate-200 rounded w-full" />
                  <div className="h-3 bg-slate-200 rounded w-4/5" />
                </div>
              </div>
            ))}
          </div>
        ) : comments.length === 0 ? (
          <p className="text-center py-8 text-sm text-slate-500">
            No comments yet — be the first to start the conversation!
          </p>
        ) : (
          <ul className="space-y-4" role="list" aria-label="Comments list">
            {comments.map((comment) => (
              <li
                key={comment.id}
                className={`p-5 rounded-2xl border transition-colors ${
                  comment.isNew
                    ? 'bg-indigo-50/60 border-indigo-200/70 animate-fadeIn'
                    : 'bg-slate-50 border-slate-200/70 hover:bg-slate-100/60'
                }`}
              >
                <div className="flex items-center gap-3 mb-2">
                  <div
                    className="w-9 h-9 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 text-white font-bold text-xs flex items-center justify-center shrink-0 uppercase"
                    aria-hidden="true"
                  >
                    {comment.name.slice(0, 2)}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 capitalize">
                      {comment.name}
                      {comment.isNew && (
                        <span className="ml-2 text-[10px] font-semibold text-indigo-600 bg-indigo-100 px-1.5 py-0.5 rounded-full">
                          You
                        </span>
                      )}
                    </h4>
                    <span className="text-xs text-slate-400">{comment.email}</span>
                  </div>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed pl-12">
                  {capitalizeFirstLetter(comment.body.replace(/\n/g, ' '))}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </article>
  );
}
