import React from 'react';

const VARIANT_MAP = {
  // Roles
  admin: 'bg-purple-100 text-purple-800 border-purple-200',
  writer: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  user: 'bg-slate-100 text-slate-700 border-slate-200',
  // Blog statuses
  published: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  draft: 'bg-amber-100 text-amber-800 border-amber-200',
  archived: 'bg-slate-200 text-slate-700 border-slate-300',
  // Writer request statuses
  pending: 'bg-amber-100 text-amber-800 border-amber-200',
  approved: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  rejected: 'bg-rose-100 text-rose-800 border-rose-200',
  none: 'bg-slate-100 text-slate-600 border-slate-200',
  // Active state
  active: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  inactive: 'bg-rose-100 text-rose-800 border-rose-200',
  featured: 'bg-amber-100 text-amber-800 border-amber-200',
};

export default function Badge({ variant = 'user', children, className = '' }) {
  const style = VARIANT_MAP[variant] || VARIANT_MAP.user;
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border capitalize ${style} ${className}`}
    >
      {children ?? variant}
    </span>
  );
}
