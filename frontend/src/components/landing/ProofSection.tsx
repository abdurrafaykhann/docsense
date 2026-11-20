import Reveal from './Reveal'

/** Numbers are copied from the Evaluation page (docs/eval-results), including the weak spots. */
const STATS = [
  {
    value: '70.7%',
    label: 'Layout model, mAP@50',
    note: 'On 65 real, held-out receipts (CORD). 88.1% on 60 harder synthetic ones.',
    color: '#a78bfa',
  },
  {
    value: '67.2%',
    label: 'Field extraction, micro F1',
    note: 'Same 65 receipts. An LLM alone scores 63.8%; adding my layout model lifts it.',
    color: '#22d3ee',
  },
  {
    value: '5',
    label: 'Pipeline layers',
    note: 'Clean, OCR, layout, extract, validate. Every step is visible on the review page.',
    color: '#f472b6',
  },
  {
    value: '9',
    label: 'Screens in the app',
    note: 'Upload, review, ask, spending agent, analytics, universe, evaluation, admin, settings.',
    color: '#34d399',
  },
]

const LIMITS = [
  'Total is exactly right on 56.9% of real receipts with the LLM path, so reviewers still matter.',
  'The hosted demo is a reduced build: no OCR or layout model, hash-based search, read-only. The full pipeline runs locally with Docker.',
  'The first AI question after the demo has been idle can take around 40 seconds to wake up.',
]

export default function ProofSection() {
  return (
    <section aria-labelledby="proof-title" className="relative bg-slate-950 py-24">
      <div className="mx-auto max-w-6xl px-6">
        <Reveal>
          <p className="ds-eyebrow text-cyan-300">Proof</p>
          <h2
            id="proof-title"
            className="mt-3 max-w-[22ch] text-3xl leading-tight font-semibold text-white sm:text-5xl"
          >
            Measured, and honest about it.
          </h2>
          <p className="mt-4 max-w-[60ch] text-slate-300">
            Results on held-out data, taken straight from the Evaluation page. I left the weak spots
            in on purpose.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STATS.map((s, i) => (
            <Reveal key={s.label} delay={i * 90}>
              <div
                className="h-full rounded-2xl border bg-slate-900 p-5"
                style={{
                  borderColor: `${s.color}55`,
                  boxShadow: `0 0 40px -18px ${s.color}`,
                }}
              >
                <p
                  className="text-4xl font-semibold tracking-tight"
                  style={{ color: s.color, textShadow: `0 0 24px ${s.color}88` }}
                >
                  {s.value}
                </p>
                <p className="mt-2 text-sm font-medium text-white">{s.label}</p>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{s.note}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal delay={120} className="mt-8">
          <div className="rounded-2xl border border-amber-400/30 bg-amber-400/[0.05] p-5">
            <p className="ds-eyebrow text-amber-300">Known limits</p>
            <ul className="mt-3 grid gap-2 text-sm leading-relaxed text-slate-300 md:grid-cols-3">
              {LIMITS.map((l) => (
                <li key={l} className="flex gap-2">
                  <span
                    aria-hidden="true"
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-300"
                  />
                  {l}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
