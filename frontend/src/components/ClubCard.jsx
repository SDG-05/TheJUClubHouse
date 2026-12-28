import React from 'react';
import { Link } from 'react-router-dom';
import ClubVisualPlate, { formatCategory } from './ClubVisualPlate';

export default function ClubCard({ club, featured = false }) {
  const memberLabel =
    club.member_count === 1 ? '1 active member' : `${club.member_count || 0} active members`;

  if (featured) {
    return (
      <article className="grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-8 py-8 border-b border-rule items-center">
        <Link className="block" to={`/clubs/${club.slug}`}>
          <ClubVisualPlate club={club} className="w-full h-56 sm:h-64" />
        </Link>

        <div className="space-y-4 min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <span className="ink-tag ink-tag-out">{formatCategory(club.category)}</span>
            <span className="ink-tag ink-tag-in tabular-nums">{memberLabel}</span>
          </div>

          <h3 className="text-3xl sm:text-4xl font-bold text-ink leading-tight">
            <Link className="hover:text-accent transition-colors" to={`/clubs/${club.slug}`}>
              {club.name}
            </Link>
          </h3>

          <p className="text-base text-ink-2 max-w-[62ch] leading-relaxed">
            {club.description}
          </p>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
            <span className="text-sm text-muted">
              {club.manager_details?.name ? `Convenor: ${club.manager_details.name}` : club.contact_email}
            </span>
            <Link className="ink-btn ink-btn-primary ink-btn-sm" to={`/clubs/${club.slug}`}>
              Open dossier
            </Link>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="flex flex-col h-full pt-5 pb-6 border-t border-rule gap-4">
      <Link className="block" to={`/clubs/${club.slug}`}>
        <ClubVisualPlate club={club} className="w-full h-44" />
      </Link>

      <div className="flex-1 flex flex-col justify-between gap-4 min-w-0">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xl font-bold text-ink leading-snug">
              <Link className="hover:text-accent transition-colors" to={`/clubs/${club.slug}`}>
                {club.name}
              </Link>
            </h3>
            <span className="ink-tag ink-tag-in tabular-nums shrink-0">
              {club.member_count || 0} in
            </span>
          </div>

          <p className="text-xs text-muted">{formatCategory(club.category)}</p>

          <p className="text-sm text-ink-2 leading-relaxed line-clamp-3">
            {club.description}
          </p>
        </div>

        <div className="pt-2 flex items-center justify-between gap-3">
          <span className="text-xs text-muted truncate">
            {club.contact_email || 'tsc@juniv.edu'}
          </span>
          <Link
            className="text-sm font-semibold text-ink underline decoration-rule underline-offset-4 hover:decoration-accent whitespace-nowrap shrink-0"
            to={`/clubs/${club.slug}`}
          >
            Inspect
          </Link>
        </div>
      </div>
    </article>
  );
}
