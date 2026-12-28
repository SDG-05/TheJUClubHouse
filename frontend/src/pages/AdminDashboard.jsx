import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import apiClient from '../api/client';
import { formatCategory } from '../components/ClubVisualPlate';
import StatusBadge from '../components/StatusBadge';

const CATEGORIES = ['TECHNOLOGY', 'ACADEMIC', 'ARTS', 'SPORTS', 'COMMUNITY'];
const ROLES = ['STUDENT', 'CLUB_MANAGER', 'ADMIN'];

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('CLUBS');
  const [clubs, setClubs] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [creating, setCreating] = useState(false);
  const [busyKey, setBusyKey] = useState('');
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const [newClub, setNewClub] = useState({
    name: '',
    category: 'TECHNOLOGY',
    description: '',
    contact_email: '',
    website: '',
    manager: '',
    is_published: true,
  });

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const [clubsRes, usersRes] = await Promise.all([
        apiClient.get('/clubs/'),
        apiClient.get('/users/'),
      ]);
      setClubs(clubsRes.data || []);
      setUsers(usersRes.data || []);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.detail || 'Failed to load administration registry.',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const managerCandidates = users.filter(
    (u) => u.role === 'CLUB_MANAGER' || u.role === 'ADMIN'
  );

  const handleCreateClub = async (e) => {
    e.preventDefault();
    setCreating(true);
    setFeedback({ type: '', text: '' });
    try {
      const payload = {
        name: newClub.name.trim(),
        category: newClub.category,
        description: newClub.description.trim(),
        contact_email: newClub.contact_email.trim(),
        website: newClub.website.trim(),
        manager: newClub.manager ? Number(newClub.manager) : null,
        is_published: Boolean(newClub.is_published),
      };
      const res = await apiClient.post('/clubs/', payload);
      setNewClub({
        name: '',
        category: 'TECHNOLOGY',
        description: '',
        contact_email: '',
        website: '',
        manager: '',
        is_published: true,
      });
      setShowCreateForm(false);
      setFeedback({
        type: 'success',
        text: `Chartered new society: ${res.data.name} (/clubs/${res.data.slug}).`,
      });
      await loadAdminData();
    } catch (err) {
      const data = err.response?.data;
      const msg =
        data?.detail ||
        (Array.isArray(data?.name) ? data.name[0] : 'Could not charter club.');
      setFeedback({ type: 'error', text: msg });
    } finally {
      setCreating(false);
    }
  };

  const handleAssignManager = async (club, managerId) => {
    setBusyKey(`mgr-${club.slug}`);
    setFeedback({ type: '', text: '' });
    try {
      await apiClient.patch(`/clubs/${club.slug}/`, {
        manager: managerId ? Number(managerId) : null,
      });
      setFeedback({
        type: 'success',
        text: `Updated manager assignment for ${club.name}.`,
      });
      await loadAdminData();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.detail || 'Failed to reassign manager.',
      });
    } finally {
      setBusyKey('');
    }
  };

  const handleTogglePublish = async (club) => {
    setBusyKey(`pub-${club.slug}`);
    setFeedback({ type: '', text: '' });
    try {
      const nextPub = !club.is_published;
      await apiClient.patch(`/clubs/${club.slug}/`, {
        is_published: nextPub,
      });
      setFeedback({
        type: 'success',
        text: `${club.name} is now ${nextPub ? 'published' : 'hidden'}.`,
      });
      await loadAdminData();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.detail || 'Could not toggle publication state.',
      });
    } finally {
      setBusyKey('');
    }
  };

  const handleDeleteClub = async (club) => {
    setBusyKey(`del-${club.slug}`);
    setFeedback({ type: '', text: '' });
    try {
      await apiClient.delete(`/clubs/${club.slug}/`);
      setFeedback({
        type: 'success',
        text: `Deleted society ${club.name}.`,
      });
      await loadAdminData();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.detail || 'Could not delete club.',
      });
    } finally {
      setBusyKey('');
    }
  };

  const handleRoleChange = async (targetUser, newRole) => {
    setBusyKey(`role-${targetUser.id}`);
    setFeedback({ type: '', text: '' });
    try {
      await apiClient.patch(`/users/${targetUser.id}/`, { role: newRole });
      setFeedback({
        type: 'success',
        text: `Updated ${targetUser.name} (${targetUser.email}) to ${newRole}.`,
      });
      await loadAdminData();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.detail || 'Could not update user role.',
      });
    } finally {
      setBusyKey('');
    }
  };

  const publishedCount = clubs.filter((c) => c.is_published).length;

  return (
    <main className="max-w-[1360px] mx-auto px-5 sm:px-8 py-14 md:py-16 space-y-12">
      <section className="space-y-2">
        <h1 className="text-4xl sm:text-5xl font-bold text-ink">Admin desk</h1>
        <p className="text-base text-ink-2">
          Charter societies, assign managers, control visibility, and govern account roles.
        </p>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 tabular-nums">
        <div className="ink-well p-5">
          <p className="text-3xl font-bold text-ink">{clubs.length}</p>
          <p className="text-xs text-muted mt-1">Total clubs</p>
        </div>
        <div className="ink-well p-5">
          <p className="text-3xl font-bold text-accent">{publishedCount}</p>
          <p className="text-xs text-muted mt-1">Published</p>
        </div>
        <div className="ink-well p-5">
          <p className="text-3xl font-bold text-ink">{users.length}</p>
          <p className="text-xs text-muted mt-1">Registered users</p>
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

      <section className="flex flex-wrap items-center justify-between gap-4 border-t border-ink pt-5">
        <div role="tablist" aria-label="Admin sections" className="flex flex-wrap gap-2">
          <button
            role="tab"
            aria-selected={activeTab === 'CLUBS'}
            type="button"
            onClick={() => setActiveTab('CLUBS')}
            className={
              activeTab === 'CLUBS'
                ? 'ink-tag ink-tag-on py-2 px-4 text-sm cursor-pointer'
                : 'ink-tag ink-tag-out py-2 px-4 text-sm cursor-pointer hover:text-ink'
            }
          >
            Clubs ({clubs.length})
          </button>
          <button
            role="tab"
            aria-selected={activeTab === 'USERS'}
            type="button"
            onClick={() => setActiveTab('USERS')}
            className={
              activeTab === 'USERS'
                ? 'ink-tag ink-tag-on py-2 px-4 text-sm cursor-pointer'
                : 'ink-tag ink-tag-out py-2 px-4 text-sm cursor-pointer hover:text-ink'
            }
          >
            Users ({users.length})
          </button>
        </div>

        {activeTab === 'CLUBS' && (
          <button
            type="button"
            onClick={() => setShowCreateForm((v) => !v)}
            className={showCreateForm ? 'ink-btn ink-btn-sm' : 'ink-btn ink-btn-primary ink-btn-sm'}
          >
            {showCreateForm ? 'Close form' : 'Charter club'}
          </button>
        )}
      </section>

      {activeTab === 'CLUBS' && (
        <section className="space-y-10">
          {showCreateForm && (
            <form onSubmit={handleCreateClub} className="ink-well p-6 sm:p-8 space-y-5">
              <h2 className="text-2xl font-bold text-ink">Charter new society</h2>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="admin-new-name" className="ink-label">
                    Society name
                  </label>
                  <input
                    id="admin-new-name"
                    type="text"
                    required
                    value={newClub.name}
                    onChange={(e) => setNewClub({ ...newClub, name: e.target.value })}
                    placeholder="Cultural Union"
                    className="ink-input"
                  />
                </div>

                <div>
                  <label htmlFor="admin-new-cat" className="ink-label">
                    Discipline
                  </label>
                  <select
                    id="admin-new-cat"
                    value={newClub.category}
                    onChange={(e) => setNewClub({ ...newClub, category: e.target.value })}
                    className="ink-input"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {formatCategory(c)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="admin-new-mgr" className="ink-label">
                    Assigned manager
                  </label>
                  <select
                    id="admin-new-mgr"
                    value={newClub.manager}
                    onChange={(e) => setNewClub({ ...newClub, manager: e.target.value })}
                    className="ink-input"
                  >
                    <option value="">Unassigned</option>
                    {managerCandidates.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} ({u.email})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="admin-new-desc" className="ink-label">
                  Description
                </label>
                <textarea
                  id="admin-new-desc"
                  rows={3}
                  required
                  value={newClub.description}
                  onChange={(e) => setNewClub({ ...newClub, description: e.target.value })}
                  placeholder="Describe the society mandate, schedule, and venue"
                  className="ink-input"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                <div>
                  <label htmlFor="admin-new-email" className="ink-label">
                    Contact email
                  </label>
                  <input
                    id="admin-new-email"
                    type="email"
                    value={newClub.contact_email}
                    onChange={(e) => setNewClub({ ...newClub, contact_email: e.target.value })}
                    placeholder="society@university.edu"
                    className="ink-input"
                  />
                </div>

                <div>
                  <label htmlFor="admin-new-web" className="ink-label">
                    Website URL
                  </label>
                  <input
                    id="admin-new-web"
                    type="url"
                    value={newClub.website}
                    onChange={(e) => setNewClub({ ...newClub, website: e.target.value })}
                    placeholder="https://"
                    className="ink-input"
                  />
                </div>

                <label className="flex items-center gap-2.5 py-2.5 text-sm font-medium text-ink cursor-pointer">
                  <input
                    id="admin-new-pub"
                    type="checkbox"
                    checked={newClub.is_published}
                    onChange={(e) => setNewClub({ ...newClub, is_published: e.target.checked })}
                    className="w-4 h-4 accent-ink"
                  />
                  <span>Publish immediately</span>
                </label>
              </div>

              <div className="pt-2 flex flex-wrap gap-3">
                <button type="submit" disabled={creating} className="ink-btn ink-btn-primary">
                  {creating ? 'Creating…' : 'Create society'}
                </button>
                <button type="button" onClick={() => setShowCreateForm(false)} className="ink-btn">
                  Cancel
                </button>
              </div>
            </form>
          )}

          <div className="space-y-4">
            <h2 className="text-3xl font-bold text-ink">Societies ledger</h2>

            {loading ? (
              <p className="py-6 border-t border-ink text-sm text-muted">Loading clubs…</p>
            ) : (
              <div className="overflow-x-auto border-t border-ink">
                <table className="w-full min-w-[820px] text-left border-collapse">
                  <thead>
                    <tr className="border-b border-rule text-xs font-semibold text-muted">
                      <th className="py-3 pr-4">Society</th>
                      <th className="py-3 px-4">Discipline</th>
                      <th className="py-3 px-4">Manager</th>
                      <th className="py-3 px-4">Members</th>
                      <th className="py-3 px-4">Visibility</th>
                      <th className="py-3 pl-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-rule text-sm">
                    {clubs.map((club) => (
                      <tr key={club.id}>
                        <td className="py-4 pr-4">
                          <Link className="font-semibold text-ink hover:text-accent" to={`/clubs/${club.slug}`}>
                            {club.name}
                          </Link>
                          <div className="text-xs font-mono text-muted">/{club.slug}</div>
                        </td>
                        <td className="py-4 px-4 text-xs text-muted">
                          {formatCategory(club.category)}
                        </td>
                        <td className="py-4 px-4">
                          <select
                            aria-label={`Assign manager for ${club.name}`}
                            disabled={busyKey === `mgr-${club.slug}`}
                            value={club.manager || ''}
                            onChange={(e) => handleAssignManager(club, e.target.value)}
                            className="rounded-control border border-rule bg-paper px-2.5 py-1.5 text-xs font-medium text-ink"
                          >
                            <option value="">Unassigned</option>
                            {users.map((u) => (
                              <option key={u.id} value={u.id}>
                                {u.name} ({u.role})
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-4 px-4 font-mono text-sm text-ink tabular-nums">
                          {club.member_count || 0}
                        </td>
                        <td className="py-4 px-4">
                          <button
                            type="button"
                            disabled={busyKey === `pub-${club.slug}`}
                            onClick={() => handleTogglePublish(club)}
                            className="hover:opacity-80 disabled:opacity-45"
                            title="Toggle publication status"
                          >
                            <StatusBadge status={club.is_published ? 'PUBLISHED' : 'UNPUBLISHED'} />
                          </button>
                        </td>
                        <td className="py-4 pl-4 text-right">
                          <button
                            type="button"
                            disabled={busyKey === `del-${club.slug}`}
                            onClick={() => handleDeleteClub(club)}
                            className="ink-btn ink-btn-danger ink-btn-sm"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      )}

      {activeTab === 'USERS' && (
        <section className="space-y-4">
          <div className="space-y-1">
            <h2 className="text-3xl font-bold text-ink">Account roles</h2>
            <p className="text-sm text-muted">
              Update roles between Student, Club Manager, and Administrator.
            </p>
          </div>

          {loading ? (
            <p className="py-6 border-t border-ink text-sm text-muted">Loading users…</p>
          ) : (
            <div className="overflow-x-auto border-t border-ink">
              <table className="w-full min-w-[700px] text-left border-collapse">
                <thead>
                  <tr className="border-b border-rule text-xs font-semibold text-muted">
                    <th className="py-3 pr-4">ID</th>
                    <th className="py-3 px-4">Name</th>
                    <th className="py-3 px-4">Email</th>
                    <th className="py-3 px-4">Role</th>
                    <th className="py-3 pl-4 text-right">Change role</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-rule text-sm">
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td className="py-4 pr-4 font-mono text-xs text-muted tabular-nums">
                        #{u.id}
                      </td>
                      <td className="py-4 px-4 font-semibold text-ink">{u.name}</td>
                      <td className="py-4 px-4 font-mono text-xs text-muted">{u.email}</td>
                      <td className="py-4 px-4">
                        <span className="ink-tag ink-tag-out">{u.role}</span>
                      </td>
                      <td className="py-4 pl-4 text-right">
                        <select
                          aria-label={`Change role for ${u.name}`}
                          disabled={busyKey === `role-${u.id}`}
                          value={u.role}
                          onChange={(e) => handleRoleChange(u, e.target.value)}
                          className="rounded-control border border-rule bg-paper px-2.5 py-1.5 text-xs font-medium text-ink"
                        >
                          {ROLES.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </main>
  );
}
