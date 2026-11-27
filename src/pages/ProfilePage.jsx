import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  User,
  Shield,
  Feather,
  Save,
  KeyRound,
  LogOut,
  Trash2,
  CheckCircle2,
  Clock,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { userApi } from '../api/userApi';
import { authApi } from '../api/authApi';
import { ApiClientError } from '../api/client';
import { formatDate, getAvatarFallbackUrl } from '../utils/blogHelpers';
import { isPasswordStrong, isValidHttpUrl } from '../utils/validators';
import Badge from '../components/Badge';
import PasswordStrength from '../components/PasswordStrength';
import ConfirmModal from '../components/ConfirmModal';

export default function ProfilePage() {
  const { user, refreshUser, updateLocalUser, logoutAll, clearSession } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialTab = searchParams.get('tab') || 'profile';
  const [activeTab, setActiveTab] = useState(initialTab);

  useEffect(() => {
    const t = searchParams.get('tab');
    if (t && ['profile', 'security', 'writer'].includes(t)) {
      setActiveTab(t);
    }
  }, [searchParams]);

  const switchTab = (tab) => {
    setActiveTab(tab);
    setSearchParams(tab === 'profile' ? {} : { tab });
  };

  // Profile form state
  const [name, setName] = useState(user?.name || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileErrors, setProfileErrors] = useState({});

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setBio(user.bio || '');
      setAvatar(user.avatar || '');
    }
  }, [user]);

  // Password change state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [changingPass, setChangingPass] = useState(false);
  const [passError, setPassError] = useState('');

  // Writer request state
  const [writerReason, setWriterReason] = useState('');
  const [requestingWriter, setRequestingWriter] = useState(false);

  // Account modals
  const [logoutAllOpen, setLogoutAllOpen] = useState(false);
  const [deactivateOpen, setDeactivateOpen] = useState(false);
  const [processingDanger, setProcessingDanger] = useState(false);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileErrors({});

    const errs = {};
    if (name.trim().length < 2 || name.trim().length > 80) {
      errs.name = 'Name must be between 2 and 80 characters.';
    }
    if (bio.trim().length > 500) {
      errs.bio = 'Bio cannot exceed 500 characters.';
    }
    if (avatar.trim() && !isValidHttpUrl(avatar.trim())) {
      errs.avatar = 'Avatar must be a valid URL (http:// or https://).';
    }
    if (Object.keys(errs).length > 0) {
      setProfileErrors(errs);
      return;
    }

    setSavingProfile(true);
    try {
      const res = await userApi.updateMe({
        name: name.trim(),
        bio: bio.trim(),
        avatar: avatar.trim(),
      });
      if (res?.data?.user) {
        updateLocalUser(res.data.user);
      }
      toast.success('Profile updated successfully!');
    } catch (err) {
      if (err instanceof ApiClientError) {
        setProfileErrors(err.getFieldErrors());
      }
      toast.error(err.message || 'Failed to update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPassError('');

    if (!currentPassword) {
      setPassError('Please enter your current password.');
      return;
    }
    if (currentPassword === newPassword) {
      setPassError('New password must differ from current password.');
      return;
    }
    if (!isPasswordStrong(newPassword)) {
      setPassError('New password does not meet strength requirements.');
      return;
    }

    setChangingPass(true);
    try {
      await authApi.changePassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      toast.success('Password updated and other sessions revoked!');
    } catch (err) {
      setPassError(err.message || 'Failed to update password.');
    } finally {
      setChangingPass(false);
    }
  };

  const handleWriterRequest = async (e) => {
    e.preventDefault();
    if (writerReason.trim().length < 10) {
      toast.error('Please write at least 10 characters explaining your writing goals.');
      return;
    }

    setRequestingWriter(true);
    try {
      await userApi.requestWriterRole(writerReason);
      await refreshUser();
      setWriterReason('');
      toast.success('Writer request submitted for admin review!');
    } catch (err) {
      toast.error(err.message || 'Could not submit writer request.');
    } finally {
      setRequestingWriter(false);
    }
  };

  const handleLogoutAllDevices = async () => {
    setProcessingDanger(true);
    try {
      await logoutAll();
      toast.info('All sessions have been signed out.');
      navigate('/login');
    } finally {
      setProcessingDanger(false);
      setLogoutAllOpen(false);
    }
  };

  const handleDeactivateAccount = async () => {
    setProcessingDanger(true);
    try {
      await userApi.deleteMe();
      clearSession();
      toast.info('Your account has been deactivated.');
      navigate('/');
    } catch (err) {
      toast.error(err.message || 'Failed to deactivate account.');
    } finally {
      setProcessingDanger(false);
      setDeactivateOpen(false);
    }
  };

  const reqStatus = user?.writerRequest?.status || 'none';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-fadeIn">
      {/* Header Banner */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 mb-8 flex flex-col sm:flex-row items-center gap-6 shadow-xs">
        <img
          src={avatar || user?.avatar || getAvatarFallbackUrl(user?.name)}
          alt={user?.name}
          onError={(e) => {
            e.currentTarget.src = getAvatarFallbackUrl(user?.name);
            e.currentTarget.onerror = null;
          }}
          className="w-20 h-20 rounded-full object-cover ring-4 ring-indigo-100 shrink-0"
        />
        <div className="text-center sm:text-left flex-1">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
            <h1 className="text-2xl font-extrabold text-slate-900">{user?.name}</h1>
            <Badge variant={user?.role} />
          </div>
          <p className="text-sm text-slate-500 mt-1">{user?.email}</p>
          <p className="text-xs text-slate-400 mt-1">
            Member since {formatDate(user?.createdAt)}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-6 border-b border-slate-200 pb-3" role="tablist">
        {[
          { id: 'profile', label: 'Profile Info', icon: User },
          { id: 'security', label: 'Security & Sessions', icon: Shield },
          { id: 'writer', label: 'Writer Access', icon: Feather },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            role="tab"
            aria-selected={activeTab === id}
            onClick={() => switchTab(id)}
            className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-xl transition-colors ${
              activeTab === id
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <Icon className="w-4 h-4" aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>

      {/* Tab 1: Profile Info */}
      {activeTab === 'profile' && (
        <form
          onSubmit={handleSaveProfile}
          className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-5 shadow-xs"
        >
          <h2 className="text-lg font-bold text-slate-900">Edit Public Profile</h2>

          <div>
            <label htmlFor="prof-name" className="block text-xs font-bold text-slate-700 mb-1.5">
              Display Name *
            </label>
            <input
              id="prof-name"
              type="text"
              required
              minLength={2}
              maxLength={80}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
            {profileErrors.name && (
              <p className="text-xs text-rose-600 mt-1">{profileErrors.name}</p>
            )}
          </div>

          <div>
            <label htmlFor="prof-avatar" className="block text-xs font-bold text-slate-700 mb-1.5">
              Avatar Image URL
            </label>
            <input
              id="prof-avatar"
              type="url"
              placeholder="https://example.com/avatar.jpg"
              value={avatar}
              onChange={(e) => setAvatar(e.target.value)}
              className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
            {profileErrors.avatar && (
              <p className="text-xs text-rose-600 mt-1">{profileErrors.avatar}</p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="prof-bio" className="block text-xs font-bold text-slate-700">
                Bio
              </label>
              <span className="text-[11px] text-slate-400">{bio.length}/500</span>
            </div>
            <textarea
              id="prof-bio"
              rows={3}
              maxLength={500}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Write a short bio for your public profile..."
              className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 resize-none"
            />
            {profileErrors.bio && (
              <p className="text-xs text-rose-600 mt-1">{profileErrors.bio}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={savingProfile}
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold text-sm rounded-xl shadow-sm transition-colors"
          >
            <Save className="w-4 h-4" />
            {savingProfile ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      )}

      {/* Tab 2: Security & Danger Zone */}
      {activeTab === 'security' && (
        <div className="space-y-6">
          <form
            onSubmit={handleChangePassword}
            className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-4 shadow-xs"
          >
            <div className="flex items-center gap-2.5">
              <KeyRound className="w-5 h-5 text-indigo-600" aria-hidden="true" />
              <h2 className="text-lg font-bold text-slate-900">Change Password</h2>
            </div>

            {passError && (
              <p role="alert" className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium rounded-xl">
                {passError}
              </p>
            )}

            <div>
              <label htmlFor="sec-curr" className="block text-xs font-bold text-slate-700 mb-1.5">
                Current Password
              </label>
              <input
                id="sec-curr"
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label htmlFor="sec-new" className="block text-xs font-bold text-slate-700 mb-1.5">
                New Password
              </label>
              <input
                id="sec-new"
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-indigo-500"
              />
              <PasswordStrength password={newPassword} />
            </div>

            <button
              type="submit"
              disabled={changingPass}
              className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold text-sm rounded-xl shadow-sm"
            >
              {changingPass ? 'Updating...' : 'Update Password'}
            </button>
          </form>

          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
            <div>
              <h3 className="text-base font-bold text-slate-900">Sign Out All Devices</h3>
              <p className="text-xs text-slate-500 mt-1">
                Revokes all active refresh tokens across every browser and device.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setLogoutAllOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl shrink-0"
            >
              <LogOut className="w-4 h-4" />
              Logout Everywhere
            </button>
          </div>

          <div className="bg-rose-50/70 rounded-3xl border border-rose-200 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-rose-900">Deactivate Account</h3>
              <p className="text-xs text-rose-700 mt-1">
                Disables your account and revokes all active sessions. An admin can reactivate it later.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setDeactivateOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded-xl shrink-0"
            >
              <Trash2 className="w-4 h-4" />
              Deactivate Account
            </button>
          </div>
        </div>
      )}

      {/* Tab 3: Writer Access */}
      {activeTab === 'writer' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-5">
          <h2 className="text-lg font-bold text-slate-900">Writer Access Status</h2>

          {user?.role === 'writer' || user?.role === 'admin' ? (
            <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-start gap-3">
              <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-bold text-emerald-900">
                  You already have {user.role} privileges!
                </p>
                <p className="text-xs text-emerald-700 mt-1">
                  Head over to your Writer Studio to create, edit, and publish articles.
                </p>
                <button
                  type="button"
                  onClick={() => navigate('/dashboard')}
                  className="mt-3 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl"
                >
                  Open Writer Studio
                </button>
              </div>
            </div>
          ) : reqStatus === 'pending' ? (
            <div className="p-5 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-3">
              <Clock className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-bold text-amber-900">Writer Request Pending Review</p>
                <p className="text-xs text-amber-800 mt-1">
                  Submitted on {formatDate(user?.writerRequest?.requestedAt)}. An administrator will review your application shortly.
                </p>
                <div className="mt-3 p-3 bg-white/80 rounded-xl border border-amber-200/70 text-xs text-slate-700">
                  <span className="font-semibold">Your reason:</span> {user?.writerRequest?.reason}
                </div>
              </div>
            </div>
          ) : (
            <>
              {reqStatus === 'rejected' && (
                <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 flex items-start gap-3">
                  <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                  <div className="text-xs text-rose-800">
                    <p className="font-bold">Previous request was not approved.</p>
                    <p className="mt-0.5">You can submit a new application with updated details below.</p>
                  </div>
                </div>
              )}

              <form onSubmit={handleWriterRequest} className="space-y-4">
                <p className="text-sm text-slate-600">
                  Want to publish technical blogs and tutorials on ViteBlog? Tell our admins what topics you plan to write about.
                </p>
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="writer-reason" className="block text-xs font-bold text-slate-700">
                      Why do you want to become a writer? *
                    </label>
                    <span className="text-[11px] text-slate-400">{writerReason.length}/500</span>
                  </div>
                  <textarea
                    id="writer-reason"
                    rows={4}
                    required
                    minLength={10}
                    maxLength={500}
                    value={writerReason}
                    onChange={(e) => setWriterReason(e.target.value)}
                    placeholder="e.g., I write practical tutorials on Node.js, MongoDB, and React security..."
                    className="w-full px-4 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 resize-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={requestingWriter}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-semibold rounded-xl shadow-xs"
                >
                  <Feather className="w-4 h-4" />
                  {requestingWriter ? 'Submitting...' : 'Submit Writer Application'}
                </button>
              </form>
            </>
          )}
        </div>
      )}

      <ConfirmModal
        isOpen={logoutAllOpen}
        title="Sign Out All Devices"
        message="This will end your current session and revoke access on all other devices."
        confirmLabel="Logout Everywhere"
        variant="primary"
        isLoading={processingDanger}
        onConfirm={handleLogoutAllDevices}
        onCancel={() => setLogoutAllOpen(false)}
      />

      <ConfirmModal
        isOpen={deactivateOpen}
        title="Deactivate Account"
        message="Are you sure you want to deactivate your account? You will be signed out immediately."
        confirmLabel="Deactivate Account"
        variant="danger"
        isLoading={processingDanger}
        onConfirm={handleDeactivateAccount}
        onCancel={() => setDeactivateOpen(false)}
      />
    </div>
  );
}
