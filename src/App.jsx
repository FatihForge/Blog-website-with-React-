import React, { useState, useEffect, useCallback } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import BlogList from './components/BlogList';
import BlogDetails from './components/BlogDetails';
import { BlogListSkeleton } from './components/LoadingSkeleton';
import ErrorMessage from './components/ErrorMessage';
import Footer from './components/Footer';

const API_URL = 'https://jsonplaceholder.typicode.com/posts';

export default function App() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedPostId, setSelectedPostId] = useState(null);

  // Sync hash with selectedPostId
  const syncFromHash = useCallback(() => {
    const hash = window.location.hash;
    const match = hash.match(/^#post-(\d+)$/);
    if (match) {
      const id = parseInt(match[1], 10);
      setSelectedPostId(id);
    } else {
      setSelectedPostId(null);
    }
  }, []);

  // Listen to hash change (back/forward browser buttons)
  useEffect(() => {
    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, [syncFromHash]);

  // Fetch posts from API
  const fetchPosts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(API_URL);
      if (!response.ok) {
        throw new Error(`Failed to fetch blog posts (HTTP ${response.status})`);
      }
      const data = await response.json();
      setPosts(data);
    } catch (err) {
      setError(err.message || 'An error occurred while fetching posts.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  // Handle post selection
  const handleSelectPost = (postId) => {
    setSelectedPostId(postId);
    window.location.hash = `#post-${postId}`;
  };

  // Reset to home view
  const handleResetView = () => {
    setSelectedPostId(null);
    setSearchQuery('');
    setSelectedCategory('All');
    if (window.location.hash) {
      history.pushState('', document.title, window.location.pathname + window.location.search);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
      {/* Header */}
      <Header
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onResetView={handleResetView}
        selectedPostId={selectedPostId}
      />

      {/* Main Content Area */}
      <main className="flex-1">
        {selectedPostId ? (
          /* Single Post Details View */
          <BlogDetails
            postId={selectedPostId}
            onBack={handleResetView}
            onNavigatePost={handleSelectPost}
          />
        ) : (
          /* Home View: Hero + Blog List / Loading / Error */
          <>
            <Hero
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              selectedCategory={selectedCategory}
              setSelectedCategory={setSelectedCategory}
              totalPosts={posts.length}
            />

            {/* Loading State */}
            {loading && (
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <BlogListSkeleton count={6} />
              </div>
            )}

            {/* Error State */}
            {!loading && error && (
              <ErrorMessage message={error} onRetry={fetchPosts} />
            )}

            {/* Success State: Blog Cards List */}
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

      {/* Footer */}
      <Footer onResetView={handleResetView} />
    </div>
  );
}
