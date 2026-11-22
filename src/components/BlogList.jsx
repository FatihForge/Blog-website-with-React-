import React, { useState, useMemo } from 'react';
import BlogCard from './BlogCard';
import Pagination from './Pagination';
import { SearchX, SlidersHorizontal, ArrowUpDown } from 'lucide-react';
import { getPostMeta } from '../utils/blogHelpers';

const POSTS_PER_PAGE = 9;

export default function BlogList({ 
  posts, 
  searchQuery, 
  setSearchQuery,
  selectedCategory, 
  setSelectedCategory,
  onSelectPost 
}) {
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState('newest'); // newest | oldest | title

  // Filter posts based on search query and selected category
  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      const meta = getPostMeta(post.id);
      
      // Category match
      const matchCategory = 
        selectedCategory === 'All' || 
        meta.category.name.toLowerCase() === selectedCategory.toLowerCase();

      // Search match
      const query = searchQuery.trim().toLowerCase();
      const matchSearch = 
        !query ||
        post.title.toLowerCase().includes(query) ||
        post.body.toLowerCase().includes(query) ||
        meta.category.name.toLowerCase().includes(query) ||
        meta.author.name.toLowerCase().includes(query);

      return matchCategory && matchSearch;
    });
  }, [posts, searchQuery, selectedCategory]);

  // Sort posts
  const sortedPosts = useMemo(() => {
    const sorted = [...filteredPosts];
    if (sortBy === 'newest') {
      return sorted.sort((a, b) => b.id - a.id);
    } else if (sortBy === 'oldest') {
      return sorted.sort((a, b) => a.id - b.id);
    } else if (sortBy === 'title') {
      return sorted.sort((a, b) => a.title.localeCompare(b.title));
    }
    return sorted;
  }, [filteredPosts, sortBy]);

  // Pagination calculation
  const totalItems = sortedPosts.length;
  const totalPages = Math.ceil(totalItems / POSTS_PER_PAGE);
  const startIndex = (currentPage - 1) * POSTS_PER_PAGE;
  const endIndex = startIndex + POSTS_PER_PAGE;
  const currentPosts = sortedPosts.slice(startIndex, endIndex);

  // Reset to page 1 on filter or search change
  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedCategory, sortBy]);

  const handlePageChange = (page) => {
    setCurrentPage(page);
    const gridElement = document.getElementById('blog-grid-section');
    if (gridElement) {
      gridElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section id="blog-grid-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Controls & Counts Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-8 mb-8 border-b border-slate-200">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
            Latest Publications
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            {selectedCategory !== 'All' ? `Filtered by ${selectedCategory}` : 'Showing all topics'}{' '}
            • {totalItems} {totalItems === 1 ? 'article' : 'articles'} found
          </p>
        </div>

        {/* Sort dropdown */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1">
            <ArrowUpDown className="w-3.5 h-3.5" />
            Sort:
          </span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="text-xs font-semibold bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-700 focus:outline-hidden focus:border-indigo-500 shadow-2xs cursor-pointer"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="title">Title (A-Z)</option>
          </select>
        </div>
      </div>

      {/* Empty State */}
      {currentPosts.length === 0 ? (
        <div className="text-center py-20 px-4 bg-white rounded-3xl border border-dashed border-slate-300 max-w-xl mx-auto">
          <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 mx-auto mb-4">
            <SearchX className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-slate-800 mb-1">
            No articles match your criteria
          </h3>
          <p className="text-sm text-slate-500 mb-6">
            Try adjusting your search terms, clearing keywords, or selecting another category filter.
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('All');
            }}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl shadow-xs transition-colors"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <>
          {/* Post Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {currentPosts.map((post) => (
              <BlogCard
                key={post.id}
                post={post}
                onSelectPost={onSelectPost}
              />
            ))}
          </div>

          {/* Pagination */}
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
            totalItems={totalItems}
            startIndex={startIndex}
            endIndex={endIndex}
          />
        </>
      )}
    </section>
  );
}
