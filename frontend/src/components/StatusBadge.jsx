import React from 'react';

const STATUS_CONFIG = {
  APPROVED: { label: 'Approved', className: 'ink-tag ink-tag-in' },
  PENDING: { label: 'Pending', className: 'ink-tag' },
  REJECTED: { label: 'Declined', className: 'ink-tag ink-tag-out' },
  PUBLISHED: { label: 'Published', className: 'ink-tag ink-tag-in' },
  UNPUBLISHED: { label: 'Hidden', className: 'ink-tag ink-tag-out' },
  UPCOMING: { label: 'Upcoming', className: 'ink-tag ink-tag-in' },
  RECENT: { label: 'Recent', className: 'ink-tag ink-tag-out' },
};

export default function StatusBadge({ status, label }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.PENDING;
  return <span className={cfg.className}>{label || cfg.label}</span>;
}
