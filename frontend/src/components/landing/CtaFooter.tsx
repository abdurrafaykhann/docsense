import Reveal from './Reveal'

const REPO = 'https://github.com/abdurrafaykhann/docsense'
const LINKEDIN = 'https://www.linkedin.com/in/abdul-rafay-8438b9430'
const EMAIL = 'khann.rafay04@gmail.com'

export default function CtaFooter() {
  return (
    <section aria-labelledby="cta-title" className="relative overflow-hidden bg-slate-950 pt-24">
      <div
        className="ds-ambient"
        aria-hidden="true"
        style={{
          opacity: 0.8,
          maskImage: 'linear-gradient(180deg, transparent, #000 30%)',
          WebkitMaskImage: 'linear-gradient(180deg, transparent, #000 30%)',
        }}
      />
      <div className="relative z-10 mx-auto max-w-6xl px-6">
        <Reveal className="text-center">
          <h2
            id="cta-title"
            className="mx-auto max-w-[18ch] text-4xl leading-tight font-semibold text-white sm:text-6xl"
          >
            See it read a real receipt.
          </h2>
          <p className="mx-auto mt-5 max-w-[52ch] text-slate-300">
            Sign in to the live demo with the sample account, open a document, and check the layout
            boxes and rules for yourself.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a href="#/login" className="rounded-xl bg-indigo-500 px-6 py-3 font-medium text-white">
              Open the demo
            </a>
            <a
              href={REPO}
              target="_blank"
              rel="noreferrer"
              className="rounded-xl border border-white/20 px-6 py-3 font-medium text-white hover:border-cyan-300/60"
            >
              Read the code
            </a>
          </div>
        </Reveal>

        <footer className="mt-24 flex flex-col gap-6 border-t border-white/10 py-8 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-semibold text-white">Built by Abdul Rafay Khan</p>
            <p className="mt-1 text-sm text-slate-400">
              Design, front end, back end and the layout model, all of it.
            </p>
          </div>
          <nav aria-label="Contact" className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <a
              href={LINKEDIN}
              target="_blank"
              rel="noreferrer"
              className="text-slate-300 hover:text-white"
            >
              LinkedIn
            </a>
            <a href={`mailto:${EMAIL}`} className="text-slate-300 hover:text-white">
              {EMAIL}
            </a>
            <a
              href={REPO}
              target="_blank"
              rel="noreferrer"
              className="text-slate-300 hover:text-white"
            >
              GitHub
            </a>
          </nav>
        </footer>
      </div>
    </section>
  )
}
