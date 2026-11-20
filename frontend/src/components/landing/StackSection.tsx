import Reveal from './Reveal'

const FLOW = [
  'Upload',
  'Clean',
  'OCR',
  'Layout',
  'Extract',
  'Validate',
  'Review',
  'Analytics and Ask',
]

const GROUPS: Array<{ title: string; color: string; items: string[] }> = [
  {
    title: 'Frontend',
    color: '#a78bfa',
    items: [
      'React 19',
      'TypeScript',
      'Vite',
      'Tailwind CSS v4',
      'React Three Fiber',
      'GSAP',
      'Vitest',
    ],
  },
  {
    title: 'Backend',
    color: '#22d3ee',
    items: ['Django 5.2', 'Django REST Framework', 'JWT auth', 'Channels', 'Celery'],
  },
  {
    title: 'AI and ML',
    color: '#f472b6',
    items: [
      'OCR',
      'Trained layout model (YOLO)',
      'LLMs: Groq and Gemini',
      'Embeddings and vector search',
    ],
  },
  {
    title: 'Data and infra',
    color: '#34d399',
    items: ['PostgreSQL + pgvector', 'Docker Compose', 'GitHub Actions CI', 'Vercel (hosted demo)'],
  },
]

export default function StackSection() {
  return (
    <section aria-labelledby="stack-title" className="relative bg-slate-950 py-24">
      <div className="mx-auto max-w-6xl px-6">
        <Reveal>
          <p className="ds-eyebrow text-cyan-300">Under the hood</p>
          <h2
            id="stack-title"
            className="mt-3 max-w-[22ch] text-3xl leading-tight font-semibold text-white sm:text-5xl"
          >
            Built end to end, by one person.
          </h2>
        </Reveal>

        <Reveal delay={80} className="mt-10">
          <ol
            aria-label="Pipeline"
            className="flex flex-wrap items-center gap-x-2 gap-y-3 rounded-2xl border border-indigo-400/25 bg-slate-900 p-5"
          >
            {FLOW.map((step, i) => (
              <li key={step} className="flex items-center gap-2">
                <span className="rounded-lg border border-white/15 bg-white/[0.05] px-3 py-1.5 text-sm font-medium text-white">
                  {step}
                </span>
                {i < FLOW.length - 1 && (
                  <span aria-hidden="true" className="text-indigo-300">
                    →
                  </span>
                )}
              </li>
            ))}
          </ol>
        </Reveal>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {GROUPS.map((g, i) => (
            <Reveal key={g.title} delay={i * 90}>
              <div className="h-full rounded-2xl border border-white/10 bg-slate-900 p-5">
                <p className="ds-eyebrow" style={{ color: g.color }}>
                  {g.title}
                </p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {g.items.map((it) => (
                    <li
                      key={it}
                      className="rounded-full border px-3 py-1 text-xs text-slate-200"
                      style={{ borderColor: `${g.color}55`, background: `${g.color}12` }}
                    >
                      {it}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
