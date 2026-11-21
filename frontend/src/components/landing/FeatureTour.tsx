import { useEffect, useRef, useState } from 'react'

type Pin = { x: number; y: number; label: string; color?: string }
type Feature = {
  key: string
  title: string
  kicker: string
  text: string
  image: string
  url: string
  pins: Pin[]
}

/** Screenshots are real captures of the sample workspace (fictional invoices, no personal data). */
export const FEATURES: Feature[] = [
  {
    key: 'documents',
    kicker: 'Documents',
    title: 'Drop in a photo or a PDF',
    text: 'Every invoice and receipt in the workspace, with its extraction status. Anything the system is unsure about is surfaced first.',
    image: '/tour/documents.jpg',
    url: 'docsense / documents',
    pins: [
      { x: 50, y: 34, label: 'Upload: PDF, PNG, JPG, WEBP', color: '#a78bfa' },
      { x: 27, y: 48, label: 'Needs-review queue, least confident first', color: '#f59e0b' },
      { x: 84, y: 56, label: 'Status chip per document', color: '#34d399' },
    ],
  },
  {
    key: 'review',
    kicker: 'Review',
    title: 'See what it read, and why it doubts it',
    text: 'The page image shows coloured boxes for each field the layout model found. Each field has a confidence, and a rule that fails (like a total that does not add up) is called out in red.',
    image: '/tour/review.jpg',
    url: 'docsense / documents / 48',
    pins: [
      { x: 31, y: 41, label: 'Layout boxes on the page', color: '#a78bfa' },
      { x: 61, y: 33, label: 'Failed rule: total does not add up', color: '#f43f5e' },
      { x: 79, y: 53, label: 'Per-field confidence', color: '#22d3ee' },
    ],
  },
  {
    key: 'ask',
    kicker: 'Ask',
    title: 'Questions answered with their sources',
    text: 'Ask in plain language. Every answer cites the document and page it came from, or says it does not know.',
    image: '/tour/ask.jpg',
    url: 'docsense / ask',
    pins: [
      { x: 77, y: 25, label: 'Plain-language question', color: '#22d3ee' },
      { x: 12, y: 30, label: 'Answer from your documents', color: '#a78bfa' },
      { x: 21, y: 37, label: 'Source: document and page', color: '#34d399' },
    ],
  },
  {
    key: 'spending',
    kicker: 'Spending AI',
    title: 'An assistant that does the sums',
    text: 'A spending agent that runs real queries over your approved invoices, so totals come from the data and not from guesswork.',
    image: '/tour/spending.jpg',
    url: 'docsense / spending',
    pins: [
      { x: 14, y: 36, label: 'Answer computed from real queries', color: '#f472b6' },
      { x: 14, y: 49, label: 'Expandable "How I got this" steps', color: '#22d3ee' },
    ],
  },
  {
    key: 'analytics',
    kicker: 'Analytics',
    title: 'Spend by month, vendor and category',
    text: 'Charts and KPIs from approved invoices, plus flags for duplicates, price creep and unusual amounts.',
    image: '/tour/analytics.jpg',
    url: 'docsense / analytics',
    pins: [
      { x: 40, y: 28, label: 'KPI tiles', color: '#22d3ee' },
      { x: 32, y: 42, label: 'Spend by month', color: '#a78bfa' },
      { x: 70, y: 42, label: 'Spend by vendor', color: '#a78bfa' },
      { x: 36, y: 84, label: 'Flags: price creep, unusual amounts', color: '#f43f5e' },
    ],
  },
  {
    key: 'universe',
    kicker: 'Universe',
    title: 'Your documents as a map',
    text: 'Documents are placed by similarity, in 2D or an interactive 3D view, and grouped into labelled clusters.',
    image: '/tour/universe.jpg',
    url: 'docsense / universe',
    pins: [
      { x: 51, y: 40, label: 'Labelled cluster', color: '#34d399' },
      { x: 57, y: 73, label: 'Similar documents sit together', color: '#22d3ee' },
    ],
  },
  {
    key: 'evaluation',
    kicker: 'Evaluation',
    title: 'Numbers I can defend',
    text: 'Extraction and layout results on held-out data, with the weak spots left in: for example the layout model scores 70.7% mAP@50 on real receipts.',
    image: '/tour/evaluation.jpg',
    url: 'docsense / evaluation',
    pins: [
      { x: 45, y: 33, label: 'Extraction: F1, exact totals, review rate', color: '#22d3ee' },
      { x: 45, y: 78, label: 'Layout model: mAP@50 per class', color: '#f472b6' },
    ],
  },
  {
    key: 'admin',
    kicker: 'Admin',
    title: 'Corrections train the next model',
    text: 'Reviewer fixes are collected, and retraining compares the new layout model with the old one before anything is activated.',
    image: '/tour/admin.jpg',
    url: 'docsense / admin',
    pins: [
      { x: 29, y: 33, label: 'Retrain on approved documents', color: '#a78bfa' },
      { x: 50, y: 62, label: 'LLM usage and cache accounting', color: '#22d3ee' },
    ],
  },
  {
    key: 'settings',
    kicker: 'Settings',
    title: 'Keys, members and webhooks',
    text: 'Workspace members, API keys for programmatic access, and webhooks that notify other systems when a document is processed.',
    image: '/tour/settings.jpg',
    url: 'docsense / settings',
    pins: [
      { x: 32, y: 41, label: 'Workspace members and roles', color: '#22d3ee' },
      { x: 36, y: 62, label: 'API keys for programmatic access', color: '#a78bfa' },
      { x: 34, y: 78, label: 'Signed webhooks (HMAC-SHA256)', color: '#f59e0b' },
    ],
  },
]

/**
 * The framed screenshot with its pins. `compact` is the phone version: small numbered dots and a
 * legend underneath, because labels laid over a small screenshot overlap each other.
 */
function BrowserFrame({ feature, compact = false }: { feature: Feature; compact?: boolean }) {
  return (
    <>
      <div
        className="overflow-hidden rounded-2xl border border-indigo-400/30 bg-slate-900 shadow-[0_30px_80px_-30px_rgba(124,92,255,0.6)]"
        aria-hidden="true"
      >
        <div className="flex items-center gap-2 border-b border-white/10 bg-white/[0.04] px-4 py-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-300/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
          <span className="ml-3 truncate rounded-md bg-white/[0.06] px-3 py-0.5 font-mono text-[11px] text-slate-400">
            {feature.url}
          </span>
        </div>
        <div className="relative aspect-[16/10] bg-slate-950">
          {(compact ? [feature] : FEATURES).map((f) => (
            <img
              key={f.key}
              src={f.image}
              alt=""
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-500"
              style={{ opacity: f.key === feature.key ? 1 : 0 }}
            />
          ))}
          {feature.pins.map((p, i) => (
            <div
              key={`${feature.key}-${i}`}
              className="ds-fade absolute flex -translate-x-1/2 -translate-y-1/2 items-center gap-2"
              style={{ left: `${p.x}%`, top: `${p.y}%`, animationDelay: `${i * 120}ms` }}
            >
              {compact ? (
                <span
                  className="flex h-5 w-5 items-center justify-center rounded-full border-2 border-white text-[10px] font-bold text-slate-950"
                  style={{
                    background: p.color ?? '#a78bfa',
                    boxShadow: `0 0 12px ${p.color ?? '#a78bfa'}`,
                  }}
                >
                  {i + 1}
                </span>
              ) : (
                <>
                  <span className="relative flex h-3.5 w-3.5">
                    <span
                      className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-70"
                      style={{ background: p.color ?? '#a78bfa' }}
                    />
                    <span
                      className="relative inline-flex h-3.5 w-3.5 rounded-full border-2 border-white"
                      style={{
                        background: p.color ?? '#a78bfa',
                        boxShadow: `0 0 14px ${p.color ?? '#a78bfa'}`,
                      }}
                    />
                  </span>
                  <span className="rounded-md border border-white/15 bg-slate-950/90 px-2 py-1 text-[11px] font-medium whitespace-nowrap text-white shadow-lg backdrop-blur">
                    {p.label}
                  </span>
                </>
              )}
            </div>
          ))}
        </div>
      </div>
      {compact && (
        <ol className="mt-3 flex flex-col gap-1.5 text-sm text-slate-300">
          {feature.pins.map((p, i) => (
            <li key={p.label} className="flex items-center gap-2">
              <span
                className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-slate-950"
                style={{ background: p.color ?? '#a78bfa' }}
              >
                {i + 1}
              </span>
              {p.label}
            </li>
          ))}
        </ol>
      )}
    </>
  )
}

/** Feature tour: a sticky browser frame shows the screen for whichever feature is in view. */
export default function FeatureTour() {
  const [active, setActive] = useState(0)
  const itemRefs = useRef<Array<HTMLLIElement | null>>([])

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index))
        })
      },
      { rootMargin: '-45% 0px -45% 0px' },
    )
    itemRefs.current.forEach((el) => el && io.observe(el))
    return () => io.disconnect()
  }, [])

  return (
    <section aria-labelledby="tour-title" className="relative bg-slate-950 py-24">
      <div className="mx-auto max-w-6xl px-6">
        <p className="ds-eyebrow text-cyan-300">The product</p>
        <h2
          id="tour-title"
          className="mt-3 max-w-[20ch] text-3xl leading-tight font-semibold text-white sm:text-5xl"
        >
          Every screen, from upload to retrain.
        </h2>
        <p className="mt-4 max-w-[58ch] text-slate-300">
          These are real screens from the sample workspace (fictional invoices). Scroll to move
          through the app.
        </p>

        <div className="mt-14 grid gap-10 lg:grid-cols-[0.8fr_1.4fr]">
          <ol className="flex flex-col">
            {FEATURES.map((f, i) => (
              <li
                key={f.key}
                ref={(el) => {
                  itemRefs.current[i] = el
                }}
                data-index={i}
                className="flex min-h-[60vh] flex-col justify-center gap-3 py-6 transition-opacity duration-300 lg:min-h-[70vh] lg:data-[active=false]:opacity-40"
                data-active={active === i}
              >
                <p className="ds-eyebrow text-indigo-300">
                  {String(i + 1).padStart(2, '0')} · {f.kicker}
                </p>
                <h3 className="text-2xl font-semibold text-white">{f.title}</h3>
                <p className="leading-relaxed text-slate-300">{f.text}</p>
                {/* On small screens each feature carries its own screenshot. */}
                <div className="mt-3 lg:hidden">
                  <BrowserFrame feature={f} compact />
                </div>
              </li>
            ))}
          </ol>
          <div className="hidden lg:block">
            <div className="sticky top-24">
              <BrowserFrame feature={FEATURES[active]!} />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
