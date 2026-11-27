import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { blogApi } from '../api/blogApi';
import { categoryApi } from '../api/categoryApi';
import { userApi } from '../api/userApi';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { useDebounce } from '../hooks/useDebounce';
import Hero from '../components/Hero';
import BlogList from '../components/BlogList';
import { BlogListSkeleton } from '../components/LoadingSkeleton';
import ErrorMessage from '../components/ErrorMessage';

export default function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const toast = useToast();

  // Read URL params
  const urlQuery = searchParams.get('q') || '';
  const selectedCategory = searchParams.get('category') || '';
  const activeTag = searchParams.get('tag') || '';
  const featuredOnly = searchParams.get('featured') === 'true';
  const sort = searchParams.get('sort') || '-publishedAt';
  const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10) || 1);

  const [searchInput, setSearchInput] = useState(urlQuery);
  const debouncedSearch = useDebounce(searchInput, 400);

  const [categories, setCategories] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retrySeed, setRetrySeed] = useState(0);

  const [bookmarkedIds, setBookmarkedIds] = useState(new Set());

  // Track external URL ?q= changes (e.g., Header search or Reset) without fighting debounced input
  const prevUrlQueryRef = useRef(urlQuery);
  useEffect(() => {
    if (urlQuery !== prevUrlQueryRef.current) {
      prevUrlQueryRef.current = urlQuery;
      setSearchInput(urlQuery);
    }
  }, [urlQuery]);

  // Push debounced search into URL only after typing settles and matches current input
  useEffect(() => {
    const trimmed = debouncedSearch.trim();
    if (trimmed !== searchInput.trim()) return;
    if (trimmed === prevUrlQueryRef.current) return;

    prevUrlQueryRef.current = trimmed;
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (trimmed) next.set('q', trimmed);
        else next.delete('q');
        next.delete('page');
        return next;
      },
      { replace: true }
    );
  }, [debouncedSearch, searchInput, setSearchParams]);

  // Load categories once
  useEffect(() => {
    const controller = new AbortController();
    categoryApi
      .getCategories(controller.signal)
      .then((res) => setCategories(res?.data?.categories || []))
      .catch(() => {});
    return () => controller.abort();
  }, []);

  // Load user's bookmark IDs when logged in so cards display accurate bookmark state
  useEffect(() => {
    if (!isAuthenticated) {
      setBookmarkedIds(new Set());
      return;
    }
    const controller = new AbortController();
    userApi
      .getMyBookmarks(controller.signal)
      .then((res) => {
        const list = res?.data?.bookmarks || [];
        setBookmarkedIds(new Set(list.map((b) => b._id)));
      })
      .catch(() => {});
    return () => controller.abort();
  }, [isAuthenticated]);

  // Fetch paginated blogs from backend
  const fetchBlogs = useCallback(
    async (signal) => {
      setLoading(true);
      setError(null);
      try {
        const res = await blogApi.getBlogs(
          {
            page,
            limit: 9,
            q: urlQuery || undefined,
            category: selectedCategory || undefined,
            tag: activeTag || undefined,
            featured: featuredOnly ? 'true' : undefined,
            sort,
          },
          signal
        );
        setBlogs(res?.data?.blogs || []);
        setMeta(res?.meta || null);
      } catch (err) {
        if (err.name === 'AbortError') return;
        setError({ message: err.message, status: err.status });
      } finally {
        setLoading(false);
      }
    },
    [page, urlQuery, selectedCategory, activeTag, featuredOnly, sort]
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchBlogs(controller.signal);
    return () => controller.abort();
  }, [fetchBlogs, retrySeed]);

  const updateParams = (updates) => {
    const next = new URLSearchParams(searchParams);
    for (const [key, val] of Object.entries(updates)) {
      if (val === undefined || val === null || val === '' || val === false) {
        next.delete(key);
      } else {
        next.set(key, String(val));
      }
    }
    setSearchParams(next);
  };

  const handleSelectCategory = (slug) => {
    updateParams({ category: slug, page: '' });
  };

  const handleToggleFeatured = () => {
    updateParams({ featured: featuredOnly ? '' : 'true', page: '' });
  };

  const handleSortChange = (newSort) => {
    updateParams({ sort: newSort, page: '' });
  };

  const handleTagClick = (tag) => {
    updateParams({ tag, page: '' });
  };

  const handlePageChange = (newPage) => {
    updateParams({ page: newPage > 1 ? newPage : '' });
    document.getElementById('blog-grid-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleResetFilters = () => {
    setSearchInput('');
    setSearchParams({});
  };

  const handleToggleBookmark = async (blogId) => {
    if (!isAuthenticated) {
      toast.info('Please sign in to bookmark articles.');
      navigate('/login');
      return;
    }

    // Optimistic update
    setBookmarkedIds((prev) => {
      const next = new Set(prev);
      if (next.has(blogId)) next.delete(blogId);
      else next.add(blogId);
      return next;
    });

    try {
      const res = await blogApi.toggleBookmark(blogId);
      const bookmarked = res?.data?.bookmarked;
      toast.success(bookmarked ? 'Saved to bookmarks' : 'Removed from bookmarks');
    } catch (err) {
      // Revert on failure
      setBookmarkedIds((prev) => {
        const next = new Set(prev);
        if (next.has(blogId)) next.delete(blogId);
        else next.add(blogId);
        return next;
      });
      toast.error(err.message || 'Could not update bookmark.');
    }
  };

  return (
    <>
      <Hero
        searchQuery={searchInput}
        setSearchQuery={setSearchInput}
        categories={categories}
        selectedCategory={selectedCategory}
        onSelectCategory={handleSelectCategory}
        featuredOnly={featuredOnly}
        onToggleFeatured={handleToggleFeatured}
        totalItems={meta?.totalItems}
      />

      {loading && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <BlogListSkeleton count={6} />
        </div>
      )}

      {!loading && error && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <ErrorMessage
            message={error.message}
            status={error.status}
            onRetry={() => setRetrySeed((n) => n + 1)}
          />
        </div>
      )}

      {!loading && !error && (
        <BlogList
          blogs={blogs}
          meta={meta}
          sort={sort}
          onSortChange={handleSortChange}
          activeTag={activeTag}
          onTagClick={handleTagClick}
          onClearTag={() => updateParams({ tag: '', page: '' })}
          onCategoryClick={handleSelectCategory}
          onPageChange={handlePageChange}
          onResetFilters={handleResetFilters}
          bookmarkedIds={bookmarkedIds}
          onToggleBookmark={handleToggleBookmark}
        />
      )}
    </>
  );
}
