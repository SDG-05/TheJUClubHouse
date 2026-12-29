import React, { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import apiClient from '../api/client';
import { useAuth } from '../context/AuthContext';
import ClubVisualPlate, { formatCategory } from '../components/ClubVisualPlate';
import StatusBadge from '../components/StatusBadge';
import { findFrontendClub } from '../data/frontendClubs';

export default function ClubProfilePage() {
  const { slug } = useParams();
  const { user } = useAuth();

  const [club, setClub] = useState(null);
  const [members, setMembers] = useState([]);
  const [myMembership, setMyMembership] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [notFound, setNotFound] = useState(false);

  const fetchClubData = useCallback(async () => {
    setLoading(true);
    setNotFound(false);
    try {
      const clubRes = await apiClient.get(`/clubs/${slug}/`);
      const fetchedClub = clubRes.data;
      setClub(fetchedClub);

      if (user) {
        const [membersRes, myRes] = await Promise.allSettled([
          apiClient.get(`/clubs/${slug}/members/`),
          user.role === 'STUDENT' ? apiClient.get('/memberships/my/') : Promise.resolve({ data: [] }),
        ]);

        if (membersRes.status === 'fulfilled') {
          setMembers(membersRes.value.data || []);
        }
        if (myRes.status === 'fulfilled') {
          const match = (myRes.value.data || []).find(
            (m) => m.club === fetchedClub.id || m.club_details?.slug === fetchedClub.slug
          );
          setMyMembership(match || null);
        }
      } else {
        setMembers([]);
        setMyMembership(null);
      }
    } catch (err) {
      if (err.response?.status === 404) {
        const fallbackClub = findFrontendClub(slug);
        if (fallbackClub) {
          setClub(fallbackClub);
          setMembers([]);
          setMyMembership(null);
        } else {
          setNotFound(true);
        }
      } else {
        setFeedback({
          type: 'error',
          text: err.response?.data?.detail || 'Failed to load club dossier.',
        });
      }
    } finally {
      setLoading(false);
    }
  }, [slug, user]);

  useEffect(() => {
    fetchClubData();
  }, [fetchClubData]);

  const handleJoinOrReapply = async () => {
    if (!club) return;
    setActionLoading(true);
    setFeedback({ type: '', text: '' });
    try {
      const res = await apiClient.post(`/clubs/${club.slug}/join/`, {});
      setMyMembership(res.data);
      setFeedback({
        type: 'success',
        text: 'Application submitted for manager review.',
      });
      await fetchClubData();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.detail || 'Could not submit membership application.',
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleWithdrawOrLeave = async () => {
    if (!myMembership) return;
    const wasApproved = myMembership.status === 'APPROVED';
    setActionLoading(true);
    setFeedback({ type: '', text: '' });
    try {
      await apiClient.delete(`/memberships/${myMembership.id}/`);
      setMyMembership(null);
      setFeedback({
        type: 'success',
        text: wasApproved ? 'You have left the society roster.' : 'Application withdrawn.',
      });
      await fetchClubData();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.detail || 'Could not remove membership record.',
      });
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <main className="max-w-[1360px] mx-auto px-5 sm:px-8 py-20">
        <p className="text-sm text-muted">Loading society dossier…</p>
      </main>
    );
  }

  if (notFound || !club) {
    return (
      <main className="max-w-[1360px] mx-auto px-5 sm:px-8 py-20">
        <div className="ink-well p-10 space-y-4 max-w-xl">
          <h1 className="text-4xl font-bold text-ink">Society not found</h1>
          <p className="text-sm text-ink-2">
            No chartered club exists at slug <code>{slug}</code>.
          </p>
          <Link className="ink-btn ink-btn-primary ink-btn-sm" to="/clubs">
            Back to directory
          </Link>
        </div>
      </main>
    );
  }

  const signInTo = `/login?next=${encodeURIComponent(`/clubs/${club.slug}`)}`;
  const socialEntries = Object.entries(club.social_links || {}).filter(([, url]) => Boolean(url));

  return (
    <main className="max-w-[1360px] mx-auto px-5 sm:px-8 py-12 md:py-16 space-y-16">
      <div>
        <Link
          className="text-sm font-semibold text-ink underline decoration-rule underline-offset-4 hover:decoration-accent"
          to="/clubs"
        >
          Back to directory
        </Link>
      </div>

      <section className="grid grid-cols-1 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] gap-12 items-start">
        <div className="space-y-8 min-w-0">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="ink-tag ink-tag-out">{formatCategory(club.category)}</span>
              <span className="ink-tag ink-tag-in tabular-nums">
                {club.member_count || 0} {club.member_count === 1 ? 'member' : 'members'}
              </span>
            </div>

            <h1 className="text-4xl sm:text-5xl font-bold text-ink">{club.name}</h1>

            <p className="text-base sm:text-lg text-ink-2 max-w-[62ch] leading-relaxed">
              {club.description}
            </p>
          </div>

          <div className="ink-well p-6 sm:p-7 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-2xl font-bold text-ink">Membership standing</h2>
              {user?.role === 'STUDENT' && myMembership && (
                <StatusBadge status={myMembership.status} />
              )}
            </div>

            {!user && (
              <div className="space-y-4">
                <p className="text-sm text-ink-2">
                  Sign in with your university student account to apply or view the full member
                  roster.
                </p>
                <div className="flex flex-wrap gap-3">
                  <Link className="ink-btn ink-btn-primary" to={signInTo}>
                    Sign in to apply
                  </Link>
                  <Link className="ink-btn" to="/register">
                    Create account
                  </Link>
                </div>
              </div>
            )}

            {user?.role === 'STUDENT' && club.is_frontend_only && (
              <p className="text-sm text-ink-2">
                Online membership applications open once this society is synced to the backend
                registry.
              </p>
            )}

            {user?.role === 'STUDENT' && !club.is_frontend_only && (
              <div className="space-y-4">
                {!myMembership && (
                  <>
                    <p className="text-sm text-ink-2">
                      Applications are reviewed directly by the assigned Club Manager.
                    </p>
                    <button
                      type="button"
                      disabled={actionLoading}
                      onClick={handleJoinOrReapply}
                      className="ink-btn ink-btn-primary"
                    >
                      {actionLoading ? 'Submitting…' : 'Join club'}
                    </button>
                  </>
                )}

                {myMembership?.status === 'PENDING' && (
                  <>
                    <p className="text-sm text-ink-2">
                      Pending review by {club.manager_details?.name || 'the Club Manager'}.
                    </p>
                    <button
                      type="button"
                      disabled={actionLoading}
                      onClick={handleWithdrawOrLeave}
                      className="ink-btn"
                    >
                      {actionLoading ? 'Processing…' : 'Withdraw application'}
                    </button>
                  </>
                )}

                {myMembership?.status === 'APPROVED' && (
                  <>
                    <p className="text-sm font-semibold text-accent-soft-ink">
                      You are an active member of {club.name}.
                    </p>
                    <button
                      type="button"
                      disabled={actionLoading}
                      onClick={handleWithdrawOrLeave}
                      className="ink-btn ink-btn-danger"
                    >
                      {actionLoading ? 'Processing…' : 'Leave club'}
                    </button>
                  </>
                )}

                {myMembership?.status === 'REJECTED' && (
                  <>
                    <p className="text-sm text-danger">
                      Your previous application was declined. You may reapply for reconsideration.
                    </p>
                    <button
                      type="button"
                      disabled={actionLoading}
                      onClick={handleJoinOrReapply}
                      className="ink-btn ink-btn-primary"
                    >
                      {actionLoading ? 'Reapplying…' : 'Reapply'}
                    </button>
                  </>
                )}
              </div>
            )}

            {user?.role === 'CLUB_MANAGER' && (
              <div className="space-y-3">
                <p className="text-sm text-ink-2">
                  {Number(club.manager) === user.id
                    ? 'You are the assigned manager for this society.'
                    : 'Signed in as a Club Manager.'}
                </p>
                {Number(club.manager) === user.id && (
                  <Link className="ink-btn ink-btn-primary ink-btn-sm" to="/dashboard/manager">
                    Open manager desk
                  </Link>
                )}
              </div>
            )}

            {user?.role === 'ADMIN' && (
              <div className="space-y-3">
                <p className="text-sm text-ink-2">
                  Signed in as Administrator. Manage visibility and convenor assignment from the
                  Admin Desk.
                </p>
                <Link className="ink-btn ink-btn-primary ink-btn-sm" to="/dashboard/admin">
                  Open admin desk
                </Link>
              </div>
            )}

            {feedback.text && (
              <p
                role="status"
                className={`text-sm font-semibold ${
                  feedback.type === 'error' ? 'text-danger' : 'text-accent-soft-ink'
                }`}
              >
                {feedback.text}
              </p>
            )}
          </div>
        </div>

        <div className="space-y-8 min-w-0">
          <ClubVisualPlate club={club} className="w-full h-64 sm:h-72" />

          <div className="space-y-3">
            <h2 className="text-2xl font-bold text-ink">Registry details</h2>
            <dl className="ink-ruled text-sm">
              <div className="py-3.5 grid grid-cols-[130px_minmax(0,1fr)] gap-4">
                <dt className="text-muted">Manager</dt>
                <dd className="min-w-0">
                  <div className="font-semibold text-ink">
                    {club.manager_details?.name || 'Unassigned'}
                  </div>
                  {club.manager_details?.email && (
                    <div className="text-xs text-muted truncate">{club.manager_details.email}</div>
                  )}
                </dd>
              </div>

              <div className="py-3.5 grid grid-cols-[130px_minmax(0,1fr)] gap-4">
                <dt className="text-muted">Contact</dt>
                <dd className="min-w-0 truncate">
                  {club.contact_email ? (
                    <a
                      href={`mailto:${club.contact_email}`}
                      className="font-semibold text-ink underline decoration-rule underline-offset-4 hover:decoration-accent"
                    >
                      {club.contact_email}
                    </a>
                  ) : (
                    <span className="text-muted">Not listed</span>
                  )}
                </dd>
              </div>

              {club.website && (
                <div className="py-3.5 grid grid-cols-[130px_minmax(0,1fr)] gap-4">
                  <dt className="text-muted">Website</dt>
                  <dd className="min-w-0 truncate">
                    <a
                      href={club.website}
                      target="_blank"
                      rel="noreferrer"
                      className="font-semibold text-ink underline decoration-rule underline-offset-4 hover:decoration-accent"
                    >
                      {club.website}
                    </a>
                  </dd>
                </div>
              )}

              {socialEntries.length > 0 && (
                <div className="py-3.5 grid grid-cols-[130px_minmax(0,1fr)] gap-4">
                  <dt className="text-muted">Channels</dt>
                  <dd className="flex flex-wrap gap-3">
                    {socialEntries.map(([platform, url]) => (
                      <a
                        key={platform}
                        href={url}
                        target="_blank"
                        rel="noreferrer"
                        className="font-semibold capitalize text-ink underline decoration-rule underline-offset-4 hover:decoration-accent"
                      >
                        {platform}
                      </a>
                    ))}
                  </dd>
                </div>
              )}
            </dl>
          </div>
        </div>
      </section>

      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-3xl font-bold text-ink">Approved member roster</h2>
            <p className="text-sm text-muted">
              Students holding active membership in {club.name}.
            </p>
          </div>
          <span className="font-mono text-sm text-ink tabular-nums">
            {club.member_count || 0} enrolled
          </span>
        </div>

        {!user ? (
          <div className="ink-well p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <p className="text-sm text-ink-2">
              Sign in with your university account to view member names and emails.
            </p>
            <Link className="ink-btn ink-btn-primary ink-btn-sm shrink-0" to={signInTo}>
              Sign in to view roster
            </Link>
          </div>
        ) : members.length === 0 ? (
          <p className="py-6 border-t border-ink text-sm text-muted">
            No approved student members on the roster yet.
          </p>
        ) : (
          <div className="ink-ruled">
            {members.map((m) => (
              <div
                key={m.id}
                className="py-4 grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_auto] gap-x-6 gap-y-1 items-center"
              >
                <span className="text-sm font-semibold text-ink">
                  {m.student_details?.name || `Student #${m.student}`}
                </span>
                <span className="text-sm text-muted truncate">
                  {m.student_details?.email || 'Verified student'}
                </span>
                <span className="ink-tag ink-tag-in justify-self-start sm:justify-self-end">
                  Member
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
