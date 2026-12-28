import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register, login } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    setSubmitting(true);
    try {
      await register(name.trim(), email.trim(), password);
      await login(email.trim(), password);
      navigate('/dashboard/student', { replace: true });
    } catch (err) {
      const data = err.response?.data;
      if (data) {
        if (typeof data.detail === 'string') {
          setError(data.detail);
        } else if (Array.isArray(data.email)) {
          setError(data.email[0]);
        } else if (Array.isArray(data.password)) {
          setError(data.password[0]);
        } else {
          setError('Could not complete registration. Check your details and try again.');
        }
      } else {
        setError('Network error while registering account.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="max-w-[1160px] mx-auto px-5 sm:px-8 py-14 md:py-20">
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] gap-12 lg:gap-16 items-start">
        <section className="space-y-8">
          <div className="space-y-2">
            <h1 className="text-4xl sm:text-5xl font-bold text-ink">Student registration</h1>
            <p className="text-base text-ink-2">
              Create your account to apply for chartered campus societies.
            </p>
          </div>

          {error && (
            <div role="alert" className="rounded-control border border-danger/30 bg-danger-soft px-4 py-3 text-sm font-medium text-danger">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5 max-w-md">
            <div>
              <label htmlFor="register-name" className="ink-label">
                Full name
              </label>
              <input
                id="register-name"
                type="text"
                required
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Farhan Rahman"
                className="ink-input"
              />
            </div>

            <div>
              <label htmlFor="register-email" className="ink-label">
                University email
              </label>
              <input
                id="register-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@university.edu"
                className="ink-input"
              />
            </div>

            <div>
              <div className="flex items-baseline justify-between gap-4 mb-1.5">
                <label htmlFor="register-password" className="text-sm font-semibold text-ink">
                  Password
                </label>
                <span id="password-constraint" className="text-xs text-muted">
                  Minimum 8 characters
                </span>
              </div>
              <div className="relative">
                <input
                  id="register-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  aria-describedby="password-constraint"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a strong password"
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
                {submitting ? 'Creating account…' : 'Create account'}
              </button>
              <Link className="text-sm font-semibold text-ink underline decoration-rule underline-offset-4 hover:decoration-accent" to="/login">
                Sign in instead
              </Link>
            </div>
          </form>
        </section>

        <aside className="space-y-4">
          <h2 className="text-2xl font-bold text-ink">Role policy</h2>
          <div className="ink-ruled text-sm">
            <div className="py-4 space-y-1">
              <p className="font-semibold text-ink">Default student standing</p>
              <p className="text-muted">
                All self-registered accounts receive the Student role. Manager and Administrator
                access is assigned by the Admin Desk.
              </p>
            </div>
            <div className="py-4 space-y-1">
              <p className="font-semibold text-ink">Direct applications</p>
              <p className="text-muted">
                Apply to any published society, withdraw pending requests, or leave an active club
                from your dashboard.
              </p>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
