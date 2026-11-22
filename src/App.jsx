import React, { useCallback, useEffect, useState } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import BlogList from './components/BlogList';
import BlogDetails from './components/BlogDetails';
import { BlogListSkeleton } from './components/LoadingSkeleton';
import ErrorMessage from './components/ErrorMessage';
import Footer from './components/Footer';
import { API } from './api/posts';

export default function App() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedPostId, setSelectedPostId] = useState(null);
  const [fetchRetry, setFetchRetry] = useState(0);   // triggers re-fetch on retry

  /* ── Hash-based navigation (browser back/forward support) ── */
  const syncFromHash = useCallback(() => {
    const match = window.location.hash.match(/^#post-(\d+)$/);
    setSelectedPostId(match ? parseInt(match[1], 10) : null);
  }, []);

  useEffect(() => {
    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, [syncFromHash]);

  /* ── Fetch all posts with AbortController ── */
  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError(null);

    fetch(API.posts, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to fetch posts (HTTP ${res.status})`);
        return res.json();
      })
      .then((data) => {
        setPosts(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;   // intentional cancel — ignore
        setError(
          err.message.includes('fetch')
            ? 'Network error — please check your internet connection and try again.'
            : err.message || 'An unexpected error occurred.'
        );
        setLoading(false);
      });

    return () => controller.abort();
  }, [fetchRetry]);

  /* ── View handlers ── */
  const handleSelectPost = (postId) => {
    setSelectedPostId(postId);
    window.location.hash = `#post-${postId}`;
  };

  const handleResetView = () => {
    setSelectedPostId(null);
    setSearchQuery('');
    setSelectedCategory('All');
    history.pushState('', document.title, window.location.pathname + window.location.search);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRetryFetch = () => {
    setFetchRetry((n) => n + 1);   // triggers useEffect re-run without page reload
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
      <Header
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onResetView={handleResetView}
        selectedPostId={selectedPostId}
      />

      <main id="main-content" className="flex-1" role="main">
        {selectedPostId ? (
          <BlogDetails
            postId={selectedPostId}
            onBack={handleResetView}
            onNavigatePost={handleSelectPost}
          />
        ) : (
          <>
            {/* Hero is always shown on home */}
            <Hero
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              selectedCategory={selectedCategory}
              setSelectedCategory={setSelectedCategory}
              totalPosts={posts.length}
            />

            {/* ── Loading ── */}
            {loading && (
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <BlogListSkeleton count={6} />
              </div>
            )}

            {/* ── Error ── */}
            {!loading && error && (
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                <ErrorMessage message={error} onRetry={handleRetryFetch} />
              </div>
            )}

            {/* ── Success ── */}
            {!loading && !error && posts.length > 0 && (
              <BlogList
                posts={posts}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                selectedCategory={selectedCategory}
                setSelectedCategory={setSelectedCategory}
                onSelectPost={handleSelectPost}
              />
            )}

            {/* ── Success but empty (edge case) ── */}
            {!loading && !error && posts.length === 0 && (
              <div className="max-w-7xl mx-auto px-4 py-16 text-center text-slate-500 text-sm">
                No posts found. Please try again later.
              </div>
            )}
          </>
        )}
      </main>

      <Footer onResetView={handleResetView} />
    </div>
  );
}
