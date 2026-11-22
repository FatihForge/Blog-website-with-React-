import React from 'react';

export function BlogListSkeleton({ count = 6 }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs animate-pulse"
        >
          {/* Skeleton Thumbnail */}
          <div className="h-48 bg-slate-200 w-full" />
          
          <div className="p-6 space-y-4">
            {/* Meta tags */}
            <div className="flex items-center justify-between">
              <div className="h-5 w-20 bg-slate-200 rounded-full" />
              <div className="h-4 w-16 bg-slate-200 rounded-md" />
            </div>

            {/* Title */}
            <div className="space-y-2">
              <div className="h-5 bg-slate-200 rounded-md w-full" />
              <div className="h-5 bg-slate-200 rounded-md w-3/4" />
            </div>

            {/* Description lines */}
            <div className="space-y-2 pt-2">
              <div className="h-3.5 bg-slate-200 rounded-md w-full" />
              <div className="h-3.5 bg-slate-200 rounded-md w-5/6" />
              <div className="h-3.5 bg-slate-200 rounded-md w-4/6" />
            </div>

            {/* Author and button */}
            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-slate-200" />
                <div className="h-3.5 w-20 bg-slate-200 rounded-md" />
              </div>
              <div className="h-8 w-24 bg-slate-200 rounded-lg" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function BlogDetailsSkeleton() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-8 animate-pulse space-y-8">
      {/* Back button */}
      <div className="h-9 w-32 bg-slate-200 rounded-lg" />

      {/* Hero header */}
      <div className="space-y-4">
        <div className="flex gap-3">
          <div className="h-6 w-24 bg-slate-200 rounded-full" />
          <div className="h-6 w-20 bg-slate-200 rounded-full" />
        </div>
        <div className="h-10 bg-slate-200 rounded-lg w-full" />
        <div className="h-10 bg-slate-200 rounded-lg w-3/4" />

        {/* Author info */}
        <div className="flex items-center gap-3 pt-3">
          <div className="w-12 h-12 rounded-full bg-slate-200" />
          <div className="space-y-1.5">
            <div className="h-4 w-32 bg-slate-200 rounded-md" />
            <div className="h-3 w-24 bg-slate-200 rounded-md" />
          </div>
        </div>
      </div>

      {/* Featured image */}
      <div className="h-80 sm:h-96 w-full bg-slate-200 rounded-2xl" />

      {/* Body content */}
      <div className="space-y-3 pt-4">
        <div className="h-4 bg-slate-200 rounded-md w-full" />
        <div className="h-4 bg-slate-200 rounded-md w-11/12" />
        <div className="h-4 bg-slate-200 rounded-md w-full" />
        <div className="h-4 bg-slate-200 rounded-md w-4/5" />
        <div className="h-24 bg-slate-200 rounded-xl w-full my-6" />
        <div className="h-4 bg-slate-200 rounded-md w-full" />
        <div className="h-4 bg-slate-200 rounded-md w-5/6" />
      </div>
    </div>
  );
}
