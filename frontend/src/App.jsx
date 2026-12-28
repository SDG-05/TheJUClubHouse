import React from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import ClubDirectoryPage from './pages/ClubDirectoryPage';
import ClubProfilePage from './pages/ClubProfilePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import StudentDashboard from './pages/StudentDashboard';
import ManagerDashboard from './pages/ManagerDashboard';
import AdminDashboard from './pages/AdminDashboard';
import NotFoundPage from './pages/NotFoundPage';

export default function App() {
  return (
    <AuthProvider>
      <div className="min-h-screen flex flex-col bg-paper text-ink-2">
        <Navbar />
        <div className="flex-1">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/clubs" element={<ClubDirectoryPage />} />
            <Route path="/clubs/:slug" element={<ClubProfilePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route
              path="/dashboard/student"
              element={
                <ProtectedRoute allowedRoles={['STUDENT']}>
                  <StudentDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/manager"
              element={
                <ProtectedRoute allowedRoles={['CLUB_MANAGER', 'ADMIN']}>
                  <ManagerDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/admin"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </div>

        <footer className="mt-24 border-t border-ink bg-paper">
          <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-14">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
              <div className="md:col-span-6 space-y-3">
                <p className="text-xl font-bold tracking-tight text-ink">TheJUClubHouse</p>
                <p className="text-sm text-muted max-w-md leading-relaxed">
                  Official directory and membership registry for student clubs and societies at
                  Jahangirnagar University, Savar, Dhaka.
                </p>
              </div>

              <div className="md:col-span-3 space-y-3">
                <h4 className="text-sm font-semibold text-ink">Platform</h4>
                <ul className="space-y-2 text-sm text-ink-2">
                  <li>
                    <Link className="underline decoration-rule underline-offset-4 hover:decoration-accent whitespace-nowrap" to="/">
                      Almanac
                    </Link>
                  </li>
                  <li>
                    <Link className="underline decoration-rule underline-offset-4 hover:decoration-accent whitespace-nowrap" to="/clubs">
                      Club Directory
                    </Link>
                  </li>
                  <li>
                    <Link className="underline decoration-rule underline-offset-4 hover:decoration-accent whitespace-nowrap" to="/login">
                      Sign in
                    </Link>
                  </li>
                  <li>
                    <Link className="underline decoration-rule underline-offset-4 hover:decoration-accent whitespace-nowrap" to="/register">
                      Register
                    </Link>
                  </li>
                </ul>
              </div>

              <div className="md:col-span-3 space-y-3">
                <h4 className="text-sm font-semibold text-ink">Disciplines</h4>
                <ul className="space-y-2 text-sm text-ink-2">
                  {['TECHNOLOGY', 'ACADEMIC', 'ARTS', 'SPORTS', 'COMMUNITY'].map((cat) => (
                    <li key={cat}>
                      <Link
                        to={`/clubs?category=${cat}`}
                        className="underline decoration-rule underline-offset-4 hover:decoration-accent whitespace-nowrap"
                      >
                        {cat.charAt(0) + cat.slice(1).toLowerCase()}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-12 pt-6 border-t border-rule flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-muted">
              <p>TheJUClubHouse, Jahangirnagar University</p>
              <p>Savar, Dhaka</p>
            </div>
          </div>
        </footer>
      </div>
    </AuthProvider>
  );
}
