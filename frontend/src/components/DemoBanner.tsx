import { useEffect, useState } from 'react'

/** The public demo account (sample data only; also documented in the README). */
export const DEMO_EMAIL = 'demo@docsense.dev'
export const DEMO_PASSWORD = 'docsense-demo-2025'

/** True when the server runs as the public read-only demo (no uploads, edits or retraining). */
export function useDemoMode(): boolean {
  const [demo, setDemo] = useState(false)
  useEffect(() => {
    fetch('/api/v1/health/')
      .then((r) => (r.ok ? r.json() : null))
      .then((h) => setDemo(Boolean(h?.demo_readonly)))
      .catch(() => setDemo(false))
  }, [])
  return demo
}

export default function DemoBanner({
  withLogin = false,
  onUseDemo,
}: {
  withLogin?: boolean
  onUseDemo?: () => void
}) {
  const demo = useDemoMode()
  if (!demo) return null
  return (
    <div
      role="note"
      className="flex gap-2.5 rounded-xl border border-indigo-400/25 bg-indigo-500/10 px-3.5 py-2.5 text-xs leading-relaxed text-slate-300"
    >
      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]" />
      <div className="flex min-w-0 flex-col gap-2">
        <p>
          <strong className="font-semibold text-white">Public demo, read-only.</strong> Browse the
          sample data, ask questions and run the spending agent. Uploads, edits and retraining run
          in the full local setup (see the GitHub README).
        </p>
        {withLogin && (
          <>
            {/* Each value sits alone, with no punctuation after it, so a copy-paste is exact. */}
            <dl className="grid grid-cols-[auto_1fr] items-baseline gap-x-2 gap-y-1">
              <dt>Email</dt>
              <dd>
                <code className="font-medium text-cyan-300 select-all">{DEMO_EMAIL}</code>
              </dd>
              <dt>Password</dt>
              <dd>
                <code className="font-medium text-cyan-300 select-all">{DEMO_PASSWORD}</code>
              </dd>
            </dl>
            {onUseDemo && (
              <button
                type="button"
                onClick={onUseDemo}
                className="w-fit rounded-lg border border-white/15 bg-white/[0.06] px-3 py-1.5 font-medium text-white hover:border-cyan-300/60 hover:shadow-[0_0_14px_rgba(34,211,238,0.35)]"
              >
                Use the demo account
              </button>
            )}
          </>
        )}
      </div>
    </div>
  )
}
