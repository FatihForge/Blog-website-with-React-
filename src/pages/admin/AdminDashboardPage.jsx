import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ShieldCheck,
  BarChart3,
  UserCheck,
  Users,
  FileText,
  FolderOpen,
} from 'lucide-react';
import AdminStatsTab from './AdminStatsTab';
import AdminWriterRequestsTab from './AdminWriterRequestsTab';
import AdminUsersTab from './AdminUsersTab';
import AdminBlogsTab from './AdminBlogsTab';
import AdminCategoriesTab from './AdminCategoriesTab';

const TABS = [
  { id: 'overview', label: 'Overview', icon: BarChart3 },
  { id: 'requests', label: 'Writer Requests', icon: UserCheck },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'blogs', label: 'Blogs', icon: FileText },
  { id: 'categories', label: 'Categories', icon: FolderOpen },
];

export default function AdminDashboardPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlTab = searchParams.get('tab') || 'overview';
  const [activeTab, setActiveTab] = useState(
    TABS.some((t) => t.id === urlTab) ? urlTab : 'overview'
  );

  useEffect(() => {
    const t = searchParams.get('tab');
    if (t && TABS.some((item) => item.id === t)) {
      setActiveTab(t);
    }
  }, [searchParams]);

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    setSearchParams(tabId === 'overview' ? {} : { tab: tabId });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-fadeIn">
      <div className="flex items-center gap-3 pb-6 mb-8 border-b border-slate-200">
        <div className="w-11 h-11 rounded-2xl bg-purple-50 text-purple-700 flex items-center justify-center">
          <ShieldCheck className="w-6 h-6" aria-hidden="true" />
        </div>
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Admin Control Panel
          </h1>
          <p className="text-sm text-slate-500">
            Platform metrics, user moderation, writer approvals, blogs, and categories
          </p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 mb-8" role="tablist">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            role="tab"
            aria-selected={activeTab === id}
            onClick={() => handleTabChange(id)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-xl transition-colors ${
              activeTab === id
                ? 'bg-purple-700 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <Icon className="w-4 h-4" aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <AdminStatsTab onJumpToRequests={() => handleTabChange('requests')} />
      )}
      {activeTab === 'requests' && <AdminWriterRequestsTab />}
      {activeTab === 'users' && <AdminUsersTab />}
      {activeTab === 'blogs' && <AdminBlogsTab />}
      {activeTab === 'categories' && <AdminCategoriesTab />}
    </div>
  );
}
