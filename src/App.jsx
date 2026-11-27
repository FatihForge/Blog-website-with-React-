import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import Header from './components/Header';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import GuestRoute from './components/GuestRoute';

import HomePage from './pages/HomePage';

// Route-level code splitting for secondary and role-specific views
const BlogDetailsPage = lazy(() => import('./pages/BlogDetailsPage'));
const AuthorProfilePage = lazy(() => import('./pages/AuthorProfilePage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const BookmarksPage = lazy(() => import('./pages/BookmarksPage'));
const WriterDashboardPage = lazy(() => import('./pages/WriterDashboardPage'));
const BlogEditorPage = lazy(() => import('./pages/BlogEditorPage'));
const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage'));
const ForbiddenPage = lazy(() => import('./pages/ForbiddenPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

function PageFallback() {
  return (
    <div className="min-h-[55vh] flex items-center justify-center">
      <div className="w-9 h-9 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
            <Header />

            <main id="main-content" className="flex-1" role="main">
              <Suspense fallback={<PageFallback />}>
                <Routes>
                  {/* Public Routes */}
                  <Route path="/" element={<HomePage />} />
                  <Route path="/blogs/:idOrSlug" element={<BlogDetailsPage />} />
                  <Route path="/authors/:id" element={<AuthorProfilePage />} />

                  {/* Guest-Only Auth Routes */}
                  <Route
                    path="/login"
                    element={
                      <GuestRoute>
                        <LoginPage />
                      </GuestRoute>
                    }
                  />
                  <Route
                    path="/register"
                    element={
                      <GuestRoute>
                        <RegisterPage />
                      </GuestRoute>
                    }
                  />

                  {/* Authenticated User Routes */}
                  <Route
                    path="/profile"
                    element={
                      <ProtectedRoute>
                        <ProfilePage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/bookmarks"
                    element={
                      <ProtectedRoute>
                        <BookmarksPage />
                      </ProtectedRoute>
                    }
                  />

                  {/* Writer & Admin Studio Routes */}
                  <Route
                    path="/dashboard"
                    element={
                      <ProtectedRoute allowedRoles={['writer', 'admin']}>
                        <WriterDashboardPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/blogs/new"
                    element={
                      <ProtectedRoute allowedRoles={['writer', 'admin']}>
                        <BlogEditorPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/blogs/:id/edit"
                    element={
                      <ProtectedRoute allowedRoles={['writer', 'admin']}>
                        <BlogEditorPage />
                      </ProtectedRoute>
                    }
                  />

                  {/* Admin-Only Routes */}
                  <Route
                    path="/admin"
                    element={
                      <ProtectedRoute allowedRoles={['admin']}>
                        <AdminDashboardPage />
                      </ProtectedRoute>
                    }
                  />

                  {/* Error & Fallback Routes */}
                  <Route path="/unauthorized" element={<ForbiddenPage />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </Suspense>
            </main>

            <Footer />
          </div>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
