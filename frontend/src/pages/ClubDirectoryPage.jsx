import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import apiClient from '../api/client';
import ClubCard from '../components/ClubCard';
import { mergeFrontendClubs } from '../data/frontendClubs';

const CATEGORIES = [
  { code: 'ALL', label: 'All' },
  { code: 'TECHNOLOGY', label: 'Technology' },
  { code: 'ACADEMIC', label: 'Academic' },
  { code: 'ARTS', label: 'Arts' },
  { code: 'SPORTS', label: 'Sports' },
  { code: 'COMMUNITY', label: 'Community' },
];

export default function ClubDirectoryPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'ALL';
  const initialSearch = searchParams.get('search') || '';

  const [searchInput, setSearchInput] = useState(initialSearch);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [clubs, setClubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const catFromUrl = searchParams.get('category') || 'ALL';
    const searchFromUrl = searchParams.get('search') || '';
    setSelectedCategory(catFromUrl);
    setSearchInput((prev) => (prev.trim() === searchFromUrl ? prev : searchFromUrl));
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    const params = {};
    if (searchInput.trim()) params.search = searchInput.trim();
    if (selectedCategory && selectedCategory !== 'ALL') params.category = selectedCategory;

    apiClient
      .get('/clubs/', { params })
      .then((res) => {
        if (active) {
          setClubs(
            mergeFrontendClubs(res.data || [], {
              search: searchInput,
              category: selectedCategory,
            })
          );
        }
      })
      .catch((err) => {
        if (active) setError(err.response?.data?.detail || 'Unable to load club directory.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [searchInput, selectedCategory]);

  const handleCategoryChange = (code) => {
    setSelectedCategory(code);
    const next = {};
    if (searchInput.trim()) next.search = searchInput.trim();
    if (code !== 'ALL') next.category = code;
    setSearchParams(next, { replace: true });
  };

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearchInput(val);
    const next = {};
    if (val.trim()) next.search = val.trim();
    if (selectedCategory !== 'ALL') next.category = selectedCategory;
    setSearchParams(next, { replace: true });
  };

  const handleReset = () => {
    setSearchInput('');
    setSelectedCategory('ALL');
    setSearchParams({}, { replace: true });
  };

  return (
    <main className="max-w-[1360px] mx-auto px-5 sm:px-8 py-14 md:py-20 space-y-10">
      <section className="grid grid-cols-1 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] gap-8 items-end">
        <div className="space-y-3">
          <h1 className="text-4xl sm:text-5xl font-bold text-ink">Club directory</h1>
          <p className="text-base text-ink-2 max-w-[52ch]">
            Search chartered student societies by name, topic, or discipline.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-end">
          <div className="flex-1">
            <label htmlFor="club-search-input" className="ink-label">
              Search societies
            </label>
            <input
              id="club-search-input"
              type="search"
              value={searchInput}
              onChange={handleSearchChange}
              placeholder="Robotics, debate, photography"
              className="ink-input"
            />
          </div>
          {(searchInput || selectedCategory !== 'ALL') && (
            <button type="button" onClick={handleReset} className="ink-btn shrink-0">
              Reset
            </button>
          )}
        </div>
      </section>

      <section
        aria-label="Filter by discipline"
        className="flex flex-wrap items-center justify-between gap-4 border-t border-ink pt-5"
      >
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.code;
            return (
              <button
                key={cat.code}
                type="button"
                aria-pressed={active}
                onClick={() => handleCategoryChange(cat.code)}
                className={
                  active
                    ? 'ink-tag ink-tag-on py-2 px-4 text-sm cursor-pointer'
                    : 'ink-tag ink-tag-out py-2 px-4 text-sm cursor-pointer hover:text-ink'
                }
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        <p className="text-sm text-muted tabular-nums">
          {clubs.length} {clubs.length === 1 ? 'society' : 'societies'}
        </p>
      </section>

      <section aria-live="polite" className="space-y-6">
        {error && (
          <div role="alert" className="rounded-control border border-danger/30 bg-danger-soft px-4 py-3 text-sm font-medium text-danger">
            {error}
          </div>
        )}

        {loading ? (
          <p className="py-12 text-sm text-muted">Loading directory…</p>
        ) : clubs.length === 0 ? (
          <div className="ink-well p-10 space-y-4">
            <h2 className="text-2xl font-bold text-ink">No matching societies</h2>
            <p className="text-sm text-muted">
              No published club matched your search or discipline filter.
            </p>
            <button type="button" onClick={handleReset} className="ink-btn ink-btn-primary ink-btn-sm">
              Clear filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10">
            {clubs.map((club) => (
              <ClubCard key={club.id} club={club} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
