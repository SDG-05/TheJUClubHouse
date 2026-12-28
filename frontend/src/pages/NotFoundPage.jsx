import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <main className="max-w-[1360px] mx-auto px-5 sm:px-8 py-24 md:py-32">
      <section className="space-y-6 max-w-2xl">
        <h1 className="text-5xl sm:text-6xl font-bold text-ink">Page not in registry.</h1>
        <p className="text-lg text-ink-2">
          That address does not match any active page or chartered society.
        </p>
        <div className="pt-2 flex flex-wrap gap-3">
          <Link className="ink-btn ink-btn-primary" to="/">
            Return to almanac
          </Link>
          <Link className="ink-btn" to="/clubs">
            Browse directory
          </Link>
        </div>
      </section>
    </main>
  );
}
