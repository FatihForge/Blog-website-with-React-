import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, Calendar, Clock, User, MessageSquare, Share2, 
  Check, Heart, Send, Sparkles, ChevronLeft, ChevronRight, Bookmark
} from 'lucide-react';
import { getPostMeta, capitalizeFirstLetter } from '../utils/blogHelpers';
import { BlogDetailsSkeleton } from './LoadingSkeleton';
import ErrorMessage from './ErrorMessage';

export default function BlogDetails({ postId, onBack, onNavigatePost }) {
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [commentsLoading, setCommentsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(24);
  const [newCommentName, setNewCommentName] = useState('');
  const [newCommentBody, setNewCommentBody] = useState('');

  // Fetch post details and comments
  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setCommentsLoading(true);
    setError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Fetch single post
    fetch(`https://jsonplaceholder.typicode.com/posts/${postId}`)
      .then((res) => {
        if (!res.ok) {
          throw new Error(`Failed to load post #${postId} (HTTP ${res.status})`);
        }
        return res.json();
      })
      .then((data) => {
        if (isMounted) {
          setPost(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (isMounted) {
          setError(err.message || 'Error fetching blog details');
          setLoading(false);
        }
      });

    // Fetch comments for post
    fetch(`https://jsonplaceholder.typicode.com/posts/${postId}/comments`)
      .then((res) => {
        if (!res.ok) throw new Error('Could not load comments');
        return res.json();
      })
      .then((data) => {
        if (isMounted) {
          setComments(data);
          setCommentsLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) setCommentsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [postId]);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleLike = () => {
    if (liked) {
      setLikeCount((prev) => prev - 1);
      setLiked(false);
    } else {
      setLikeCount((prev) => prev + 1);
      setLiked(true);
    }
  };

  const handleAddComment = (e) => {
    e.preventDefault();
    if (!newCommentName.trim() || !newCommentBody.trim()) return;

    const newComment = {
      id: Date.now(),
      name: newCommentName,
      email: `${newCommentName.toLowerCase().replace(/\s+/g, '')}@example.com`,
      body: newCommentBody,
    };

    setComments([newComment, ...comments]);
    setNewCommentName('');
    setNewCommentBody('');
  };

  if (loading) {
    return <BlogDetailsSkeleton />;
  }

  if (error || !post) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-100 transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to all posts</span>
        </button>
        <ErrorMessage message={error} onRetry={() => window.location.reload()} />
      </div>
    );
  }

  const meta = getPostMeta(post.id);

  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fadeIn">
      {/* Top Bar: Back & Next/Prev navigation */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-200 hover:border-slate-300 rounded-xl hover:bg-slate-50 transition-all shadow-2xs hover:shadow-xs group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span>Back to All Articles</span>
        </button>

        <div className="flex items-center gap-2">
          {postId > 1 && (
            <button
              onClick={() => onNavigatePost(postId - 1)}
              className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-slate-600 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors"
            >
              <ChevronLeft className="w-4 h-4" /> Previous
            </button>
          )}
          {postId < 100 && (
            <button
              onClick={() => onNavigatePost(postId + 1)}
              className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-slate-600 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors"
            >
              Next <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-slate-600 mb-6 font-medium">
        <button onClick={onBack} className="hover:text-indigo-600 transition-colors">
          Home
        </button>
        <span>/</span>
        <button onClick={onBack} className="hover:text-indigo-600 transition-colors">
          Articles
        </button>
        <span>/</span>
        <span className="text-slate-800 font-semibold truncate max-w-[200px] sm:max-w-xs">
          Post #{post.id}
        </span>
      </nav>

      {/* Header Info */}
      <header className="space-y-5 mb-8">
        <div className="flex flex-wrap items-center gap-3">
          <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${meta.category.color}`}>
            {meta.category.name}
          </span>
          <span className="text-xs font-medium text-slate-600 flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" />
            {meta.date}
          </span>
          <span className="text-xs font-medium text-slate-600 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            {meta.readTime}
          </span>
        </div>

        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.2] capitalize">
          {post.title}
        </h1>

        {/* Author Bio Banner */}
        <div className="flex items-center justify-between flex-wrap gap-4 pt-4 border-t border-slate-200">
          <div className="flex items-center gap-3.5">
            <img
              src={meta.author.avatar}
              alt={meta.author.name}
              className="w-12 h-12 rounded-full object-cover ring-2 ring-indigo-200"
            />
            <div>
              <p className="font-bold text-slate-900 text-sm">{meta.author.name}</p>
              <p className="text-xs text-slate-600">{meta.author.role}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleLike}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl border transition-all ${
                liked
                  ? 'bg-rose-50 text-rose-600 border-rose-200 shadow-2xs'
                  : 'bg-white text-slate-600 hover:text-slate-900 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Heart className={`w-4 h-4 ${liked ? 'fill-rose-500 text-rose-500' : ''}`} />
              <span>{likeCount}</span>
            </button>

            <button
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-white text-slate-600 hover:text-slate-900 border border-slate-200 hover:bg-slate-50 rounded-xl transition-colors"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Share2 className="w-4 h-4" />}
              <span>{copied ? 'Link Copied!' : 'Share'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Featured Cover Image */}
      <div className="relative rounded-3xl overflow-hidden mb-10 shadow-lg border border-slate-200/80">
        <img
          src={meta.image}
          alt={post.title}
          className="w-full h-72 sm:h-96 md:h-[420px] object-cover"
        />
        <div className="absolute bottom-4 right-4 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-lg text-xs font-medium text-white">
          Image via Unsplash / Curated
        </div>
      </div>

      {/* Article Body Content */}
      <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/80 shadow-xs mb-12 space-y-6">
        <div className="inline-block px-3 py-1 bg-indigo-50 text-indigo-700 font-semibold text-xs rounded-lg uppercase tracking-wider mb-2">
          Full Article Overview
        </div>

        <p className="text-lg sm:text-xl font-medium text-slate-800 leading-relaxed capitalize">
          {post.title}
        </p>

        <p className="text-base sm:text-lg text-slate-700 leading-relaxed">
          {capitalizeFirstLetter(post.body)}. Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
        </p>

        {/* Highlight Quote */}
        <blockquote className="border-l-4 border-indigo-600 bg-indigo-50/60 p-4 sm:p-6 rounded-r-2xl my-6 text-slate-800 italic text-base sm:text-lg">
          "{capitalizeFirstLetter(post.body.split('\n')[0] || post.body)}"
          <footer className="text-xs font-semibold text-indigo-600 not-italic mt-2">
            — {meta.author.name}, {meta.author.role}
          </footer>
        </blockquote>

        <p className="text-base text-slate-700 leading-relaxed">
          Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum. Building modern web applications with React, Vite, and component-driven styling empowers teams to deliver lightning-fast interactive experiences.
        </p>

        {/* Post Metadata Card */}
        <div className="mt-8 pt-6 border-t border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
          <div className="p-3 bg-slate-50 rounded-xl">
            <span className="block text-xs text-slate-600 font-medium">Post ID</span>
            <span className="text-sm font-bold text-slate-900">#{post.id}</span>
          </div>
          <div className="p-3 bg-slate-50 rounded-xl">
            <span className="block text-xs text-slate-600 font-medium">User ID</span>
            <span className="text-sm font-bold text-slate-900">{post.userId}</span>
          </div>
          <div className="p-3 bg-slate-50 rounded-xl">
            <span className="block text-xs text-slate-600 font-medium">Category</span>
            <span className="text-sm font-bold text-slate-900 truncate block">{meta.category.name}</span>
          </div>
          <div className="p-3 bg-slate-50 rounded-xl">
            <span className="block text-xs text-slate-600 font-medium">Comments</span>
            <span className="text-sm font-bold text-indigo-600">{comments.length}</span>
          </div>
        </div>
      </div>

      {/* Comments Section */}
      <section className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/80 shadow-xs">
        <div className="flex items-center justify-between pb-6 mb-8 border-b border-slate-200">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-900">Community Discussion</h3>
              <p className="text-xs text-slate-600">
                {comments.length} {comments.length === 1 ? 'response' : 'responses'} from readers
              </p>
            </div>
          </div>
        </div>

        {/* Leave a comment form */}
        <form onSubmit={handleAddComment} className="mb-10 bg-slate-50 p-5 rounded-2xl border border-slate-200/80 space-y-3">
          <h4 className="text-sm font-bold text-slate-800">Add a Comment</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              placeholder="Your Name (e.g. John Doe)"
              value={newCommentName}
              onChange={(e) => setNewCommentName(e.target.value)}
              className="px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-hidden focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </div>
          <textarea
            required
            rows={3}
            placeholder="Share your thoughts or questions about this article..."
            value={newCommentBody}
            onChange={(e) => setNewCommentBody(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-hidden focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 resize-none"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl transition-colors shadow-sm"
          >
            <Send className="w-3.5 h-3.5" /> Post Comment
          </button>
        </form>

        {/* Comment list */}
        {commentsLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse flex gap-3 p-4 bg-slate-50 rounded-xl">
                <div className="w-10 h-10 rounded-full bg-slate-200 shrink-0" />
                <div className="space-y-2 flex-1">
                  <div className="h-4 bg-slate-200 rounded w-1/4" />
                  <div className="h-3 bg-slate-200 rounded w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : comments.length === 0 ? (
          <p className="text-center py-6 text-sm text-slate-600">No comments yet. Be the first to share your opinion!</p>
        ) : (
          <div className="space-y-4">
            {comments.map((comment) => (
              <div
                key={comment.id}
                className="p-5 rounded-2xl bg-slate-50 hover:bg-slate-100/70 border border-slate-200/70 transition-colors"
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 text-white font-bold text-xs flex items-center justify-center shrink-0 uppercase">
                      {comment.name.slice(0, 2)}
                    </div>
                    <div>
                      <h5 className="text-sm font-bold text-slate-900 capitalize">
                        {comment.name}
                      </h5>
                      <span className="text-xs text-slate-600 lowercase">
                        {comment.email}
                      </span>
                    </div>
                  </div>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed mt-2 pl-12">
                  {capitalizeFirstLetter(comment.body)}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </article>
  );
}
