import React, { useCallback } from 'react';
import { useState, useEffect } from 'react';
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

  /* ── Fetch all posts ── */
  const fetchPosts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(API.posts);
      if (!res.ok) throw new Error(`Failed to fetch posts (HTTP ${res.status})`);
      setPosts(await res.json());
    } catch (err) {
      setError(err.message || 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchPosts(); }, [fetchPosts]);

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
            <Hero
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              selectedCategory={selectedCategory}
              setSelectedCategory={setSelectedCategory}
              totalPosts={posts.length}
            />

            {loading && (
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <BlogListSkeleton count={6} />
              </div>
            )}

            {!loading && error && (
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <ErrorMessage message={error} onRetry={fetchPosts} />
              </div>
            )}

            {!loading && !error && (
              <BlogList
                posts={posts}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                selectedCategory={selectedCategory}
                setSelectedCategory={setSelectedCategory}
                onSelectPost={handleSelectPost}
              />
            )}
          </>
        )}
      </main>

      <Footer onResetView={handleResetView} />
    </div>
  );
}
