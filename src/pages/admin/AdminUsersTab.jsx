import React, { useState, useEffect, useCallback } from 'react';
import { Search, Trash2, Eye, X } from 'lucide-react';
import { adminApi } from '../../api/adminApi';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { useDebounce } from '../../hooks/useDebounce';
import { formatDate, getAvatarFallbackUrl } from '../../utils/blogHelpers';
import Badge from '../../components/Badge';
import Pagination from '../../components/Pagination';
import ConfirmModal from '../../components/ConfirmModal';
import { TableSkeleton } from '../../components/LoadingSkeleton';
import ErrorMessage from '../../components/ErrorMessage';

export default function AdminUsersTab() {
  const { user: currentUser } = useAuth();
  const toast = useToast();

  const [users, setUsers] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const debouncedQ = useDebounce(searchInput, 400);
  const [roleFilter, setRoleFilter] = useState('');
  const [activeFilter, setActiveFilter] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [inspectedUser, setInspectedUser] = useState(null);

  const currentUserId = currentUser?.id || currentUser?._id;

  const loadUsers = useCallback(
    async (signal) => {
      setLoading(true);
      setError(null);
      try {
        const res = await adminApi.getAllUsers(
          {
            page,
            limit: 10,
            q: debouncedQ || undefined,
            role: roleFilter || undefined,
            isActive: activeFilter || undefined,
          },
          signal
        );
        setUsers(res?.data?.users || []);
        setMeta(res?.meta || null);
      } catch (err) {
        if (err.name === 'AbortError') return;
        setError({ message: err.message, status: err.status });
      } finally {
        setLoading(false);
      }
    },
    [page, debouncedQ, roleFilter, activeFilter]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadUsers(controller.signal);
    return () => controller.abort();
  }, [loadUsers]);

  const handleRoleChange = async (id, role) => {
    try {
      await adminApi.updateUserRole(id, role);
      toast.success(`Role updated to ${role}`);
      setUsers((prev) => prev.map((u) => (u._id === id ? { ...u, role } : u)));
    } catch (err) {
      toast.error(err.message || 'Could not update role.');
    }
  };

  const handleStatusToggle = async (id, nextActive) => {
    try {
      await adminApi.updateUserStatus(id, nextActive);
      toast.success(`Account ${nextActive ? 'activated' : 'deactivated'}`);
      setUsers((prev) =>
        prev.map((u) => (u._id === id ? { ...u, isActive: nextActive } : u))
      );
    } catch (err) {
      toast.error(err.message || 'Could not update account status.');
    }
  };

  const handleInspectUser = async (id) => {
    try {
      const res = await adminApi.getUserById(id);
      setInspectedUser(res?.data?.user || null);
    } catch (err) {
      toast.error(err.message || 'Failed to fetch user details.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await adminApi.deleteUser(deleteId);
      toast.success('User deleted successfully.');
      setDeleteId(null);
      loadUsers();
    } catch (err) {
      toast.error(err.message || 'Failed to delete user.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="search"
            placeholder="Search users by name or email..."
            value={searchInput}
            onChange={(e) => {
              setSearchInput(e.target.value);
              setPage(1);
            }}
            className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-indigo-500"
          />
        </div>

        <select
          value={roleFilter}
          onChange={(e) => {
            setRoleFilter(e.target.value);
            setPage(1);
          }}
          className="px-3 py-2 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl"
        >
          <option value="">All Roles</option>
          <option value="user">User</option>
          <option value="writer">Writer</option>
          <option value="admin">Admin</option>
        </select>

        <select
          value={activeFilter}
          onChange={(e) => {
            setActiveFilter(e.target.value);
            setPage(1);
          }}
          className="px-3 py-2 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl"
        >
          <option value="">All Status</option>
          <option value="true">Active</option>
          <option value="false">Deactivated</option>
        </select>
      </div>

      {loading && <TableSkeleton rows={5} cols={5} />}

      {!loading && error && (
        <ErrorMessage message={error.message} status={error.status} onRetry={() => loadUsers()} />
      )}

      {!loading && !error && (
        <>
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider">
                    <th className="py-3.5 px-5">User</th>
                    <th className="py-3.5 px-4">Role</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4">Joined</th>
                    <th className="py-3.5 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {users.map((u) => {
                    const isSelf = currentUserId === u._id;
                    return (
                      <tr key={u._id} className="hover:bg-slate-50/70">
                        <td className="py-3.5 px-5">
                          <div className="flex items-center gap-3">
                            <img
                              src={u.avatar || getAvatarFallbackUrl(u.name)}
                              alt={u.name}
                              onError={(e) => {
                                e.currentTarget.src = getAvatarFallbackUrl(u.name);
                                e.currentTarget.onerror = null;
                              }}
                              className="w-8 h-8 rounded-full object-cover shrink-0"
                            />
                            <div>
                              <p className="font-bold text-slate-900">
                                {u.name}
                                {isSelf && (
                                  <span className="ml-1.5 text-[10px] font-bold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded-full">
                                    You
                                  </span>
                                )}
                              </p>
                              <p className="text-xs text-slate-500">{u.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <select
                            value={u.role}
                            disabled={isSelf}
                            onChange={(e) => handleRoleChange(u._id, e.target.value)}
                            aria-label={`Change role for ${u.name}`}
                            className="px-2.5 py-1 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-lg disabled:opacity-50"
                          >
                            <option value="user">user</option>
                            <option value="writer">writer</option>
                            <option value="admin">admin</option>
                          </select>
                        </td>
                        <td className="py-3.5 px-4">
                          <button
                            type="button"
                            disabled={isSelf}
                            onClick={() => handleStatusToggle(u._id, !u.isActive)}
                            title={isSelf ? 'Cannot deactivate yourself' : 'Toggle active status'}
                            className="disabled:opacity-50"
                          >
                            <Badge variant={u.isActive ? 'active' : 'inactive'}>
                              {u.isActive ? 'Active' : 'Inactive'}
                            </Badge>
                          </button>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-slate-500 whitespace-nowrap">
                          {formatDate(u.createdAt)}
                        </td>
                        <td className="py-3.5 px-5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleInspectUser(u._id)}
                              title="View details"
                              className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              disabled={isSelf}
                              onClick={() => setDeleteId(u._id)}
                              title={isSelf ? 'Cannot delete yourself' : 'Delete user'}
                              className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg disabled:opacity-30"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
          <Pagination meta={meta} onPageChange={(p) => setPage(p)} />
        </>
      )}

      {/* User Inspection Modal */}
      {inspectedUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <img
                  src={inspectedUser.avatar || getAvatarFallbackUrl(inspectedUser.name)}
                  alt={inspectedUser.name}
                  className="w-12 h-12 rounded-full object-cover"
                />
                <div>
                  <h3 className="font-bold text-slate-900">{inspectedUser.name}</h3>
                  <p className="text-xs text-slate-500">{inspectedUser.email}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setInspectedUser(null)}
                className="p-1 text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="text-xs space-y-2 bg-slate-50 p-4 rounded-xl border border-slate-100">
              <p><strong>ID:</strong> {inspectedUser._id}</p>
              <p><strong>Role:</strong> {inspectedUser.role}</p>
              <p><strong>Active:</strong> {inspectedUser.isActive ? 'Yes' : 'No'}</p>
              <p><strong>Bio:</strong> {inspectedUser.bio || '—'}</p>
              <p><strong>Writer Request:</strong> {inspectedUser.writerRequest?.status || 'none'}</p>
              <p><strong>Joined:</strong> {formatDate(inspectedUser.createdAt)}</p>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(deleteId)}
        title="Delete User"
        message="Are you sure you want to permanently delete this user account?"
        confirmLabel="Delete User"
        isLoading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
