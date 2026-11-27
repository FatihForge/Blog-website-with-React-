import React from 'react';

export function BlogListSkeleton({ count = 6 }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8" aria-busy="true">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs animate-pulse"
        >
          <div className="h-52 bg-slate-200 w-full" />
          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="h-5 w-24 bg-slate-200 rounded-full" />
              <div className="h-4 w-16 bg-slate-200 rounded-md" />
            </div>
            <div className="space-y-2">
              <div className="h-5 bg-slate-200 rounded-md w-full" />
              <div className="h-5 bg-slate-200 rounded-md w-3/4" />
            </div>
            <div className="space-y-2 pt-1">
              <div className="h-3.5 bg-slate-200 rounded-md w-full" />
              <div className="h-3.5 bg-slate-200 rounded-md w-5/6" />
              <div className="h-3.5 bg-slate-200 rounded-md w-4/6" />
            </div>
            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-slate-200" />
                <div className="h-3.5 w-24 bg-slate-200 rounded-md" />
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
    <div className="max-w-4xl mx-auto px-4 py-10 animate-pulse space-y-8" aria-busy="true">
      <div className="h-9 w-36 bg-slate-200 rounded-xl" />
      <div className="space-y-4">
        <div className="flex gap-3">
          <div className="h-6 w-28 bg-slate-200 rounded-full" />
          <div className="h-6 w-24 bg-slate-200 rounded-full" />
        </div>
        <div className="h-10 bg-slate-200 rounded-lg w-full" />
        <div className="h-10 bg-slate-200 rounded-lg w-3/4" />
        <div className="flex items-center gap-3 pt-3">
          <div className="w-12 h-12 rounded-full bg-slate-200" />
          <div className="space-y-1.5">
            <div className="h-4 w-32 bg-slate-200 rounded-md" />
            <div className="h-3 w-24 bg-slate-200 rounded-md" />
          </div>
        </div>
      </div>
      <div className="h-80 sm:h-96 w-full bg-slate-200 rounded-2xl" />
      <div className="space-y-3 pt-4">
        <div className="h-4 bg-slate-200 rounded-md w-full" />
        <div className="h-4 bg-slate-200 rounded-md w-11/12" />
        <div className="h-4 bg-slate-200 rounded-md w-full" />
        <div className="h-4 bg-slate-200 rounded-md w-4/5" />
      </div>
    </div>
  );
}

export function TableSkeleton({ rows = 5, cols = 5 }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden animate-pulse" aria-busy="true">
      <div className="p-4 border-b border-slate-200 bg-slate-50 flex gap-4">
        {Array.from({ length: cols }).map((_, i) => (
          <div key={i} className="h-4 bg-slate-200 rounded flex-1" />
        ))}
      </div>
      <div className="divide-y divide-slate-100">
        {Array.from({ length: rows }).map((_, r) => (
          <div key={r} className="p-4 flex gap-4 items-center">
            {Array.from({ length: cols }).map((__, c) => (
              <div key={c} className="h-4 bg-slate-200 rounded flex-1" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
