'use client';

import Link from 'next/link';

// If the planning view crashes, show a way back instead of a blank "Application error".
// The teacher's saved plan is never touched here: loading checks every field (planStore
// normalize), so trying again usually works.
export default function PlanError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main style={{ maxWidth: 560, margin: '0 auto', padding: 24, color: 'var(--color-ink)', display: 'grid', gap: 12 }}>
      <h1 style={{ fontFamily: "var(--font-dm-serif), 'DM Serif Display', Georgia, serif", fontWeight: 400, fontSize: 24, margin: 0 }}>This lesson didn’t open</h1>
      <p style={{ margin: 0, color: 'var(--color-ink-muted)', fontSize: 15, lineHeight: 1.45 }}>
        Something went wrong showing your plan. Your saved work is still in this browser.
      </p>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <button
          type="button"
          onClick={reset}
          style={{ background: 'var(--color-accent)', color: '#fff', border: 0, borderRadius: 14, padding: '12px 18px', fontSize: 15, fontWeight: 600 }}
        >
          Try again
        </button>
        <Link href="/plan" style={{ color: 'var(--color-brand-deep)', fontSize: 15, fontWeight: 600 }}>
          Back to lessons
        </Link>
      </div>
    </main>
  );
}
