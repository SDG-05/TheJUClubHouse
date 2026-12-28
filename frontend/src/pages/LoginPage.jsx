import React, { useState } from 'react';
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const DEMO_ACCOUNTS = [
  {
    label: 'Student One',
    role: 'Student',
    detail: 'Approved in Robotics, pending in Debate',
    email: 'student1@university.edu',
  },
  {
    label: 'Student Two',
    role: 'Student',
    detail: 'Pending in Robotics Club',
    email: 'student2@university.edu',
  },
  {
    label: 'Robotics Manager',
    role: 'Manager',
    detail: 'Robotics and Photography',
    email: 'manager.robotics@university.edu',
  },
  {
    label: 'Debate Manager',
    role: 'Manager',
    detail: 'Debate Society',
    email: 'manager.debate@university.edu',
  },
  {
    label: 'System Admin',
    role: 'Admin',
    detail: 'Full registry control',
    email: 'admin@university.edu',
  },
];

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const getDestination = (loggedInUser) => {
    const nextParam = searchParams.get('next');
    if (nextParam && nextParam.startsWith('/')) return nextParam;
    const fromPath = location.state?.from?.pathname;
    if (fromPath && fromPath !== '/login' && fromPath !== '/register') return fromPath;
    if (loggedInUser.role === 'ADMIN') return '/dashboard/admin';
    if (loggedInUser.role === 'CLUB_MANAGER') return '/dashboard/manager';
    return '/dashboard/student';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await login(email.trim(), password);
      navigate(getDestination(user), { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          'Sign in failed. Verify your university email and password.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickDemo = async (demoEmail) => {
    setEmail(demoEmail);
    setPassword('Pass1234!');
    setError('');
    setSubmitting(true);
    try {
      const user = await login(demoEmail, 'Pass1234!');
      navigate(getDestination(user), { replace: true });
    } catch (err) {
      setError(err.response?.data?.detail || 'Demo login failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="max-w-[1160px] mx-auto px-5 sm:px-8 py-14 md:py-20">
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] gap-12 lg:gap-16 items-start">
        <section className="space-y-8">
          <div className="space-y-2">
            <h1 className="text-4xl sm:text-5xl font-bold text-ink">Sign in</h1>
            <p className="text-base text-ink-2">
              Use your university email to manage clubs and applications.
            </p>
          </div>

          {error && (
            <div role="alert" className="rounded-control border border-danger/30 bg-danger-soft px-4 py-3 text-sm font-medium text-danger">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5 max-w-md">
            <div>
              <label htmlFor="login-email" className="ink-label">
                University email
              </label>
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@university.edu"
                className="ink-input"
              />
            </div>

            <div>
              <label htmlFor="login-password" className="ink-label">
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="ink-input pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-muted hover:text-ink"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" aria-hidden="true" /> : <Eye className="w-4 h-4" aria-hidden="true" />}
                </button>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-4">
              <button type="submit" disabled={submitting} className="ink-btn ink-btn-primary">
                {submitting ? 'Signing in…' : 'Sign in'}
              </button>
              <Link className="text-sm font-semibold text-ink underline decoration-rule underline-offset-4 hover:decoration-accent" to="/register">
                Create student account
              </Link>
            </div>
          </form>
        </section>

        <aside className="space-y-4">
          <div className="space-y-1">
            <h2 className="text-2xl font-bold text-ink">Demo accounts</h2>
            <p className="text-sm text-muted">
              Select an account to sign in immediately. Shared password: <code>Pass1234!</code>
            </p>
          </div>

          <div className="ink-ruled">
            {DEMO_ACCOUNTS.map((acct) => (
              <button
                key={acct.email}
                type="button"
                disabled={submitting}
                onClick={() => handleQuickDemo(acct.email)}
                className="w-full text-left py-3.5 px-2 -mx-2 rounded-control hover:bg-paper-2 transition-colors flex items-center justify-between gap-4 disabled:opacity-45"
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-ink">{acct.label}</div>
                  <div className="text-xs text-muted truncate">{acct.detail}</div>
                </div>
                <span className="ink-tag ink-tag-out shrink-0">{acct.role}</span>
              </button>
            ))}
          </div>
        </aside>
      </div>
    </main>
  );
}
