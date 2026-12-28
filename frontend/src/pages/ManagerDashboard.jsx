import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import apiClient from '../api/client';
import { useAuth } from '../context/AuthContext';
import ClubVisualPlate from '../components/ClubVisualPlate';
import StatusBadge from '../components/StatusBadge';

const CATEGORIES = ['TECHNOLOGY', 'ACADEMIC', 'ARTS', 'SPORTS', 'COMMUNITY'];

const STATUS_LABELS = {
  ALL: 'All',
  PENDING: 'Pending',
  APPROVED: 'Approved',
  REJECTED: 'Declined',
};

export default function ManagerDashboard() {
  const { user } = useAuth();

  const [managedClubs, setManagedClubs] = useState([]);
  const [selectedSlug, setSelectedSlug] = useState('');
  const [requests, setRequests] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [savingClub, setSavingClub] = useState(false);
  const [busyReqId, setBusyReqId] = useState(null);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const [formState, setFormState] = useState({
    name: '',
    description: '',
    category: 'TECHNOLOGY',
    contact_email: '',
    website: '',
    facebook: '',
    github: '',
    logoFile: null,
  });

  const populateForm = useCallback((club) => {
    if (!club) return;
    setFormState({
      name: club.name || '',
      description: club.description || '',
      category: club.category || 'TECHNOLOGY',
      contact_email: club.contact_email || '',
      website: club.website || '',
      facebook: club.social_links?.facebook || '',
      github: club.social_links?.github || '',
      logoFile: null,
    });
  }, []);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const [clubsRes, reqsRes] = await Promise.all([
        apiClient.get('/clubs/'),
        apiClient.get('/manager/membership-requests/'),
      ]);

      const allClubs = clubsRes.data || [];
      const mine =
        user?.role === 'ADMIN'
          ? allClubs
          : allClubs.filter((c) => Number(c.manager) === user?.id);

      setManagedClubs(mine);
      setRequests(reqsRes.data || []);

      const activeClub = mine[0] || null;
      setSelectedSlug(activeClub ? activeClub.slug : '');
      if (activeClub) populateForm(activeClub);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.detail || 'Failed to load manager desk data.',
      });
    } finally {
      setLoading(false);
    }
  }, [user, populateForm]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const currentClub = managedClubs.find((c) => c.slug === selectedSlug) || null;

  const handleSelectClub = (club) => {
    setSelectedSlug(club.slug);
    populateForm(club);
    setFeedback({ type: '', text: '' });
  };

  const handleSaveClub = async (e) => {
    e.preventDefault();
    if (!currentClub) return;
    setSavingClub(true);
    setFeedback({ type: '', text: '' });

    const socialLinks = {};
    if (formState.facebook.trim()) socialLinks.facebook = formState.facebook.trim();
    if (formState.github.trim()) socialLinks.github = formState.github.trim();

    try {
      let res;
      if (formState.logoFile) {
        const formData = new FormData();
        formData.append('name', formState.name.trim());
        formData.append('description', formState.description.trim());
        formData.append('category', formState.category);
        formData.append('contact_email', formState.contact_email.trim());
        formData.append('website', formState.website.trim());
        formData.append('social_links', JSON.stringify(socialLinks));
        formData.append('logo', formState.logoFile);

        res = await apiClient.patch(`/clubs/${currentClub.slug}/`, formData);
      } else {
        res = await apiClient.patch(`/clubs/${currentClub.slug}/`, {
          name: formState.name.trim(),
          description: formState.description.trim(),
          category: formState.category,
          contact_email: formState.contact_email.trim(),
          website: formState.website.trim(),
          social_links: socialLinks,
        });
      }

      const updated = res.data;
      setManagedClubs((prev) =>
        prev.map((c) => (c.id === updated.id ? updated : c))
      );
      populateForm(updated);
      setFeedback({
        type: 'success',
        text: `Updated dossier for ${updated.name}.`,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.detail || 'Could not update society profile.',
      });
    } finally {
      setSavingClub(false);
    }
  };

  const refreshRequests = async () => {
    const res = await apiClient.get('/manager/membership-requests/');
    setRequests(res.data || []);
  };

  const handleDecision = async (reqId, newStatus) => {
    setBusyReqId(reqId);
    setFeedback({ type: '', text: '' });
    try {
      await apiClient.patch(`/manager/membership-requests/${reqId}/`, {
        status: newStatus,
      });
      setFeedback({
        type: 'success',
        text: `Application #${reqId} marked as ${newStatus.toLowerCase()}.`,
      });
      await refreshRequests();
    } catch (err) {
      setFeedback({
        type: 'error',
        text:
          err.response?.data?.detail ||
          'Could not update membership request status.',
      });
    } finally {
      setBusyReqId(null);
    }
  };

  const filteredRequests = requests.filter((r) => {
    if (statusFilter !== 'ALL' && r.status !== statusFilter) return false;
    return true;
  });

  const pendingTotal = requests.filter((r) => r.status === 'PENDING').length;

  return (
    <main className="max-w-[1360px] mx-auto px-5 sm:px-8 py-14 md:py-16 space-y-14">
      <section className="space-y-2">
        <h1 className="text-4xl sm:text-5xl font-bold text-ink">Manager desk</h1>
        <p className="text-base text-ink-2">
          {user?.name}. Edit assigned society dossiers and review applications.
        </p>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 tabular-nums">
        <div className="ink-well p-5">
          <p className="text-3xl font-bold text-ink">{managedClubs.length}</p>
          <p className="text-xs text-muted mt-1">Assigned clubs</p>
        </div>
        <div className="ink-well p-5">
          <p className="text-3xl font-bold text-accent">{pendingTotal}</p>
          <p className="text-xs text-muted mt-1">Pending applicants</p>
        </div>
        <div className="ink-well p-5">
          <p className="text-3xl font-bold text-ink">{requests.length}</p>
          <p className="text-xs text-muted mt-1">Total requests</p>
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

      {managedClubs.length > 1 && (
        <section
          aria-label="Select assigned society to edit"
          className="flex flex-wrap items-center gap-3 border-t border-ink pt-5"
        >
          <span className="text-sm font-semibold text-muted">Editing society:</span>
          {managedClubs.map((club) => {
            const active = club.slug === selectedSlug;
            return (
              <button
                key={club.id}
                type="button"
                aria-pressed={active}
                onClick={() => handleSelectClub(club)}
                className={
                  active
                    ? 'ink-tag ink-tag-on py-2 px-4 text-sm cursor-pointer'
                    : 'ink-tag ink-tag-out py-2 px-4 text-sm cursor-pointer hover:text-ink'
                }
              >
                {club.name}
              </button>
            );
          })}
        </section>
      )}

      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-3xl font-bold text-ink">Edit society dossier</h2>
            <p className="text-sm text-muted">
              Manager assignment and publication status remain locked to Administrators.
            </p>
          </div>
          {currentClub && (
            <Link className="ink-btn ink-btn-sm shrink-0" to={`/clubs/${currentClub.slug}`}>
              View public page
            </Link>
          )}
        </div>

        {loading ? (
          <p className="py-6 border-t border-ink text-sm text-muted">Loading society…</p>
        ) : !currentClub ? (
          <p className="py-6 border-t border-ink text-sm text-muted">
            No society is assigned to your account.
          </p>
        ) : (
          <form onSubmit={handleSaveClub} className="grid grid-cols-1 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] gap-10 pt-6 border-t border-ink">
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="mgr-club-name" className="ink-label">
                    Society name
                  </label>
                  <input
                    id="mgr-club-name"
                    type="text"
                    required
                    value={formState.name}
                    onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                    className="ink-input"
                  />
                </div>

                <div>
                  <label htmlFor="mgr-club-category" className="ink-label">
                    Discipline
                  </label>
                  <select
                    id="mgr-club-category"
                    value={formState.category}
                    onChange={(e) => setFormState({ ...formState, category: e.target.value })}
                    className="ink-input"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="mgr-club-desc" className="ink-label">
                  Description
                </label>
                <textarea
                  id="mgr-club-desc"
                  rows={4}
                  required
                  value={formState.description}
                  onChange={(e) => setFormState({ ...formState, description: e.target.value })}
                  className="ink-input"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="mgr-club-email" className="ink-label">
                    Contact email
                  </label>
                  <input
                    id="mgr-club-email"
                    type="email"
                    value={formState.contact_email}
                    onChange={(e) => setFormState({ ...formState, contact_email: e.target.value })}
                    className="ink-input"
                  />
                </div>

                <div>
                  <label htmlFor="mgr-club-web" className="ink-label">
                    Website URL
                  </label>
                  <input
                    id="mgr-club-web"
                    type="url"
                    value={formState.website}
                    onChange={(e) => setFormState({ ...formState, website: e.target.value })}
                    placeholder="https://"
                    className="ink-input"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="mgr-club-fb" className="ink-label">
                    Facebook URL
                  </label>
                  <input
                    id="mgr-club-fb"
                    type="url"
                    value={formState.facebook}
                    onChange={(e) => setFormState({ ...formState, facebook: e.target.value })}
                    placeholder="https://facebook.com/"
                    className="ink-input"
                  />
                </div>

                <div>
                  <label htmlFor="mgr-club-gh" className="ink-label">
                    GitHub URL
                  </label>
                  <input
                    id="mgr-club-gh"
                    type="url"
                    value={formState.github}
                    onChange={(e) => setFormState({ ...formState, github: e.target.value })}
                    placeholder="https://github.com/"
                    className="ink-input"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button type="submit" disabled={savingClub} className="ink-btn ink-btn-primary">
                  {savingClub ? 'Saving…' : 'Save changes'}
                </button>
              </div>
            </div>

            <div className="space-y-6">
              <div className="space-y-3">
                <p className="text-sm font-semibold text-ink">Emblem</p>
                <ClubVisualPlate className="w-full h-48" club={currentClub} />
                <div>
                  <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1.5">
                    <label htmlFor="mgr-club-logo" className="text-sm font-semibold text-ink">
                      Upload new image
                    </label>
                    <span id="logo-file-rules" className="text-xs text-muted">
                      JPG, PNG, WebP, max 2 MB
                    </span>
                  </div>
                  <input
                    id="mgr-club-logo"
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                    aria-describedby="logo-file-rules"
                    onChange={(e) =>
                      setFormState({ ...formState, logoFile: e.target.files?.[0] || null })
                    }
                    className="w-full text-xs text-muted file:mr-3 file:rounded-control file:border file:border-rule file:bg-paper-2 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-ink file:cursor-pointer hover:file:border-ink"
                  />
                </div>
              </div>

              <dl className="ink-ruled text-xs">
                <div className="py-3 flex justify-between gap-3">
                  <dt className="text-muted">Slug</dt>
                  <dd className="font-mono text-ink">{currentClub.slug}</dd>
                </div>
                <div className="py-3 flex items-center justify-between gap-3">
                  <dt className="text-muted">Visibility</dt>
                  <dd>
                    <StatusBadge status={currentClub.is_published ? 'PUBLISHED' : 'UNPUBLISHED'} />
                  </dd>
                </div>
                <div className="py-3 flex justify-between gap-3">
                  <dt className="text-muted">Convenor</dt>
                  <dd className="font-semibold text-ink">
                    {currentClub.manager_details?.name || user?.name}
                  </dd>
                </div>
              </dl>
            </div>
          </form>
        )}
      </section>

      <section className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-3xl font-bold text-ink">Membership applications</h2>
            <p className="text-sm text-muted">Approve or decline incoming requests.</p>
          </div>

          <div role="group" aria-label="Filter applications by status" className="flex flex-wrap gap-2">
            {['ALL', 'PENDING', 'APPROVED', 'REJECTED'].map((st) => (
              <button
                key={st}
                type="button"
                aria-pressed={statusFilter === st}
                onClick={() => setStatusFilter(st)}
                className={
                  statusFilter === st
                    ? 'ink-tag ink-tag-on py-1.5 px-3.5 text-xs cursor-pointer'
                    : 'ink-tag ink-tag-out py-1.5 px-3.5 text-xs cursor-pointer hover:text-ink'
                }
              >
                {STATUS_LABELS[st]}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <p className="py-6 border-t border-ink text-sm text-muted">Loading requests…</p>
        ) : filteredRequests.length === 0 ? (
          <p className="py-6 border-t border-ink text-sm text-muted">
            No membership requests match this filter.
          </p>
        ) : (
          <div className="overflow-x-auto border-t border-ink">
            <table className="w-full min-w-[720px] text-left border-collapse">
              <thead>
                <tr className="border-b border-rule text-xs font-semibold text-muted">
                  <th className="py-3 pr-4">Applicant</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Society</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 pl-4 text-right">Decision</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule text-sm">
                {filteredRequests.map((req) => (
                  <tr key={req.id}>
                    <td className="py-4 pr-4 font-semibold text-ink">
                      {req.student_details?.name || `Student #${req.student}`}
                    </td>
                    <td className="py-4 px-4 text-xs font-mono text-muted">
                      {req.student_details?.email || 'Not listed'}
                    </td>
                    <td className="py-4 px-4 text-ink-2">
                      {req.club_details?.name || `Club #${req.club}`}
                    </td>
                    <td className="py-4 px-4">
                      <StatusBadge status={req.status} />
                    </td>
                    <td className="py-4 pl-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          disabled={busyReqId === req.id || req.status === 'APPROVED'}
                          onClick={() => handleDecision(req.id, 'APPROVED')}
                          className="ink-btn ink-btn-primary ink-btn-sm"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          disabled={busyReqId === req.id || req.status === 'REJECTED'}
                          onClick={() => handleDecision(req.id, 'REJECTED')}
                          className="ink-btn ink-btn-danger ink-btn-sm"
                        >
                          Decline
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
