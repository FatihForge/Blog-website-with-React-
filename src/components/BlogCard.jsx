import React from 'react';
import { ArrowRight, Clock, Calendar, User } from 'lucide-react';
import { getPostMeta, capitalizeFirstLetter } from '../utils/blogHelpers';

export default function BlogCard({ post, onSelectPost }) {
  const meta = getPostMeta(post.id);

  return (
    <article className="group bg-white rounded-2xl border border-slate-200/90 hover:border-indigo-300 overflow-hidden shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col h-full">
      {/* Thumbnail Container */}
      <div className="relative h-52 overflow-hidden bg-slate-100">
        <img
          src={meta.image}
          alt={post.title}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-60" />
        
        {/* Category Badge */}
        <span className={`absolute top-4 left-4 px-3 py-1 rounded-full text-xs font-semibold border backdrop-blur-md shadow-xs ${meta.category.color}`}>
          {meta.category.name}
        </span>

        {/* Post ID chip */}
        <span className="absolute top-4 right-4 px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-black/60 text-white backdrop-blur-md">
          #{post.id}
        </span>
      </div>

      {/* Card Content */}
      <div className="p-6 flex flex-col flex-1">
        {/* Meta Header */}
        <div className="flex items-center gap-3 text-xs text-slate-500 mb-3">
          <span className="inline-flex items-center gap-1 font-medium">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            {meta.date}
          </span>
          <span className="w-1 h-1 rounded-full bg-slate-300" />
          <span className="inline-flex items-center gap-1 font-medium">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            {meta.readTime}
          </span>
        </div>

        {/* Title */}
        <h2 
          onClick={() => onSelectPost(post.id)}
          className="text-lg font-bold text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-2 cursor-pointer leading-snug mb-3 capitalize"
        >
          {post.title}
        </h2>

        {/* Description */}
        <p className="text-sm text-slate-600 line-clamp-3 leading-relaxed mb-6 flex-1">
          {capitalizeFirstLetter(post.body)}
        </p>

        {/* Footer info: Author & Details Button */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3 mt-auto">
          {/* Author */}
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={meta.author.avatar}
              alt={meta.author.name}
              className="w-8 h-8 rounded-full object-cover ring-2 ring-indigo-100 shrink-0"
            />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-800 truncate">
                {meta.author.name}
              </p>
              <p className="text-[11px] text-slate-600 truncate">
                Author
              </p>
            </div>
          </div>

          {/* Details Button */}
          <button
            onClick={() => onSelectPost(post.id)}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-50 hover:bg-indigo-600 text-indigo-700 hover:text-white font-semibold text-xs rounded-xl border border-indigo-200 hover:border-indigo-600 shadow-xs hover:shadow-md transition-all duration-200 shrink-0 group/btn"
          >
            <span>Details</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 transition-transform" />
          </button>
        </div>
      </div>
    </article>
  );
}
