import React from 'react';
import { Image as ImageIcon } from 'lucide-react';

export default function ImagePlaceholder({
  label = 'Add image here',
  hint = '',
  className = 'w-full h-56',
  compact = false,
}) {
  return (
    <div
      role="img"
      aria-label={hint ? `${label} (${hint})` : label}
      className={`rounded-well border border-dashed border-ink/25 bg-paper-2 flex flex-col items-center justify-center text-center gap-2 px-4 py-4 select-none ${className}`}
    >
      <ImageIcon
        className={`${compact ? 'w-4 h-4' : 'w-6 h-6'} text-muted shrink-0`}
        aria-hidden="true"
      />
      <div className="space-y-0.5 min-w-0">
        <p className={`${compact ? 'text-[11px]' : 'text-sm'} font-semibold text-ink-2 leading-tight`}>
          {label}
        </p>
        {hint && !compact && (
          <p className="text-xs text-muted leading-tight">{hint}</p>
        )}
      </div>
    </div>
  );
}
