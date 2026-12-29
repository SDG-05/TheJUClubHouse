import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import juLogo from '../assets/julogotransparent.png';

const navLinkClass = ({ isActive }) =>
  `whitespace-nowrap text-sm font-semibold transition-colors ${
    isActive
      ? 'text-ink underline decoration-accent decoration-2 underline-offset-8'
      : 'text-ink-2 hover:text-accent'
  }`;

function roleLabel(role) {
  if (role === 'ADMIN') return 'Admin';
  if (role === 'CLUB_MANAGER') return 'Manager';
  return 'Student';
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const dashboardRoute =
    user?.role === 'ADMIN'
      ? { path: '/dashboard/admin', label: 'Admin Desk' }
      : user?.role === 'CLUB_MANAGER'
      ? { path: '/dashboard/manager', label: 'Manager Desk' }
      : user?.role === 'STUDENT'
      ? { path: '/dashboard/student', label: 'My Memberships' }
      : null;

  const handleLogout = () => {
    setMobileOpen(false);
    logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-paper border-b border-ink">
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-6">
        <Link
          className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-ink whitespace-nowrap hover:text-accent"
          to="/"
          onClick={() => setMobileOpen(false)}
        >
          <img
            src={juLogo}
            alt="Jahangirnagar University logo"
            className="w-8 h-8 object-contain shrink-0"
          />
          <span>TheJUClubHouse</span>
        </Link>

        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-8">
          <NavLink className={navLinkClass} end to="/">
            Home
          </NavLink>
          <NavLink className={navLinkClass} to="/clubs">
            Club Directory
          </NavLink>
          {dashboardRoute && (
            <NavLink className={navLinkClass} to={dashboardRoute.path}>
              {dashboardRoute.label}
            </NavLink>
          )}
        </nav>

        <div className="hidden md:flex items-center gap-4 shrink-0">
          {user ? (
            <>
              <span className="text-sm text-muted whitespace-nowrap">
                {user.name} ({roleLabel(user.role)})
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="ink-btn ink-btn-sm"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link
                className="whitespace-nowrap text-sm font-semibold text-ink underline decoration-rule underline-offset-4 hover:decoration-accent"
                to="/login"
              >
                Sign in
              </Link>
              <Link className="ink-btn ink-btn-primary ink-btn-sm" to="/register">
                Join
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="md:hidden inline-flex items-center justify-center rounded-control border border-rule p-2 text-ink hover:border-ink"
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          onClick={() => setMobileOpen((v) => !v)}
        >
          {mobileOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-rule bg-paper px-5 py-5 space-y-4">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-3">
            <NavLink className={navLinkClass} end to="/" onClick={() => setMobileOpen(false)}>
              Home
            </NavLink>
            <NavLink className={navLinkClass} to="/clubs" onClick={() => setMobileOpen(false)}>
              Club Directory
            </NavLink>
            {dashboardRoute && (
              <NavLink
                className={navLinkClass}
                to={dashboardRoute.path}
                onClick={() => setMobileOpen(false)}
              >
                {dashboardRoute.label}
              </NavLink>
            )}
          </nav>

          <div className="pt-4 border-t border-rule flex flex-col gap-2">
            {user ? (
              <>
                <p className="text-sm text-muted">
                  Signed in as {user.name} ({roleLabel(user.role)})
                </p>
                <button type="button" onClick={handleLogout} className="ink-btn ink-btn-primary w-full">
                  Sign out
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <Link className="ink-btn w-full" to="/login" onClick={() => setMobileOpen(false)}>
                  Sign in
                </Link>
                <Link className="ink-btn ink-btn-primary w-full" to="/register" onClick={() => setMobileOpen(false)}>
                  Join
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
