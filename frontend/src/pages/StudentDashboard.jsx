import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import apiClient from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatCategory } from '../components/ClubVisualPlate';
import StatusBadge from '../components/StatusBadge';

function clubPath(membership) {
  const slug = membership.club_details?.slug;
  return slug ? `/clubs/${slug}` : '/clubs';
}

export default function StudentDashboard() {
  const { user } = useAuth();
  const [memberships, setMemberships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const loadMemberships = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiClient.get('/memberships/my/');
      setMemberships(res.data || []);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.detail || 'Could not load your memberships.',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMemberships();
  }, [loadMemberships]);

  const handleWithdrawOrLeave = async (membership, isApproved) => {
    setBusyId(membership.id);
    setFeedback({ type: '', text: '' });
    try {
      await apiClient.delete(`/memberships/${membership.id}/`);
      setFeedback({
        type: 'success',
        text: isApproved
          ? `You have left ${membership.club_details?.name || 'the club'}.`
          : `Withdrew application for ${membership.club_details?.name || 'the club'}.`,
      });
      await loadMemberships();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.detail || 'Could not remove membership record.',
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleReapply = async (membership) => {
    const slug = membership.club_details?.slug;
    if (!slug) return;
    setBusyId(membership.id);
    setFeedback({ type: '', text: '' });
    try {
      await apiClient.post(`/clubs/${slug}/join/`, {});
      setFeedback({
        type: 'success',
        text: `Re-application submitted to ${membership.club_details?.name}.`,
      });
      await loadMemberships();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.detail || 'Could not submit re-application.',
      });
    } finally {
      setBusyId(null);
    }
  };

  const approvedClubs = memberships.filter((m) => m.status === 'APPROVED');
  const pendingOrRejected = memberships.filter(
    (m) => m.status === 'PENDING' || m.status === 'REJECTED'
  );
  const pendingCount = memberships.filter((m) => m.status === 'PENDING').length;
  const rejectedCount = memberships.filter((m) => m.status === 'REJECTED').length;

  return (
    <main className="max-w-[1360px] mx-auto px-5 sm:px-8 py-14 md:py-16 space-y-14">
      <section className="space-y-2">
        <h1 className="text-4xl sm:text-5xl font-bold text-ink">My memberships</h1>
        <p className="text-base text-ink-2">
          {user?.name} ({user?.email}). Active enrollments and applications.
        </p>
      </section>

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
        <div className="ink-well p-5">
          <p className="text-3xl font-bold text-accent">{approvedClubs.length}</p>
          <p className="text-xs text-muted mt-1">Active clubs</p>
        </div>
        <div className="ink-well p-5">
          <p className="text-3xl font-bold text-ink">{pendingCount}</p>
          <p className="text-xs text-muted mt-1">Pending review</p>
        </div>
        <div className="ink-well p-5">
          <p className="text-3xl font-bold text-ink">{rejectedCount}</p>
          <p className="text-xs text-muted mt-1">Declined</p>
        </div>
        <div className="ink-well p-5">
          <p className="text-3xl font-bold text-ink">{memberships.length}</p>
          <p className="text-xs text-muted mt-1">Total records</p>
        </div>
      </section>

      {feedback.text && (
        <div
          role="status"
          className={`flex items-center justify-between gap-4 rounded-control border px-4 py-3 text-sm font-medium ${
            feedback.type === 'error'
              ? 'border-danger/30 bg-danger-soft text-danger'
              : 'border-accent/30 bg-accent-soft text-accent-soft-ink'
          }`}
        >
          <span>{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback({ type: '', text: '' })}
            className="text-xs font-semibold underline whitespace-nowrap"
          >
            Dismiss
          </button>
        </div>
      )}

      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-3xl font-bold text-ink">Active clubs</h2>
            <p className="text-sm text-muted">Societies where you hold approved membership.</p>
          </div>
          <Link className="ink-btn ink-btn-primary ink-btn-sm shrink-0" to="/clubs">
            Explore societies
          </Link>
        </div>

        {loading ? (
          <p className="py-6 border-t border-ink text-sm text-muted">Loading memberships…</p>
        ) : approvedClubs.length === 0 ? (
          <div className="ink-well p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-sm text-ink-2">You are not in any approved societies yet.</p>
            <Link className="ink-btn ink-btn-sm shrink-0" to="/clubs">
              Browse directory
            </Link>
          </div>
        ) : (
          <div className="ink-ruled">
            {approvedClubs.map((m) => (
              <div
                key={m.id}
                className="py-5 grid grid-cols-1 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_auto_auto] gap-x-6 gap-y-3 items-center"
              >
                <Link className="text-lg font-bold text-ink hover:text-accent" to={clubPath(m)}>
                  {m.club_details?.name || `Club #${m.club}`}
                </Link>
                <span className="text-sm text-muted">{formatCategory(m.club_details?.category)}</span>
                <StatusBadge status="APPROVED" />
                <div className="flex items-center gap-3 md:justify-self-end">
                  <Link className="text-sm font-semibold text-ink underline decoration-rule underline-offset-4 hover:decoration-accent whitespace-nowrap" to={clubPath(m)}>
                    Dossier
                  </Link>
                  <button
                    type="button"
                    disabled={busyId === m.id}
                    onClick={() => handleWithdrawOrLeave(m, true)}
                    className="ink-btn ink-btn-danger ink-btn-sm"
                  >
                    {busyId === m.id ? 'Leaving…' : 'Leave'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-5">
        <div className="space-y-1">
          <h2 className="text-3xl font-bold text-ink">Applications</h2>
          <p className="text-sm text-muted">
            Pending requests and declined applications eligible for reapplication.
          </p>
        </div>

        {loading ? (
          <p className="py-6 border-t border-ink text-sm text-muted">Loading applications…</p>
        ) : pendingOrRejected.length === 0 ? (
          <p className="py-6 border-t border-ink text-sm text-muted">
            No pending or declined applications.
          </p>
        ) : (
          <div className="ink-ruled">
            {pendingOrRejected.map((m) => {
              const isPending = m.status === 'PENDING';
              return (
                <div
                  key={m.id}
                  className="py-5 grid grid-cols-1 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_auto_auto] gap-x-6 gap-y-3 items-center"
                >
                  <Link className="text-lg font-bold text-ink hover:text-accent" to={clubPath(m)}>
                    {m.club_details?.name || `Club #${m.club}`}
                  </Link>
                  <span className="text-sm text-muted">{formatCategory(m.club_details?.category)}</span>
                  <StatusBadge status={m.status} />
                  <div className="md:justify-self-end">
                    {isPending ? (
                      <button
                        type="button"
                        disabled={busyId === m.id}
                        onClick={() => handleWithdrawOrLeave(m, false)}
                        className="ink-btn ink-btn-sm"
                      >
                        {busyId === m.id ? 'Withdrawing…' : 'Withdraw'}
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={busyId === m.id}
                        onClick={() => handleReapply(m)}
                        className="ink-btn ink-btn-primary ink-btn-sm"
                      >
                        {busyId === m.id ? 'Submitting…' : 'Reapply'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
