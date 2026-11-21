import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import Logo from '../components/Logo'
import StoryScroll from '../components/landing/StoryScroll'
import FeatureTour from '../components/landing/FeatureTour'
import ProofSection from '../components/landing/ProofSection'
import StackSection from '../components/landing/StackSection'
import CtaFooter from '../components/landing/CtaFooter'

const HeroScene = lazy(() => import('../components/landing/HeroScene'))

const REPO = 'https://github.com/abdurrafaykhann/docsense'

const PHRASES = [
  'Receipts in. Data out. Verified.',
  'Photos in. Fields out. Checked.',
  'Crumpled in. Structured out.',
]

const TAGLINES = [
  'OCR, a layout model and rules written in code, in one pipeline.',
  'Every answer cites the page it came from, or says it does not know.',
  'Layout model: 70.7% mAP@50 on real, held-out receipts.',
  'Duplicates, price creep and unusual amounts are flagged for you.',
]

const GLYPHS = '#%&@$*+=<>/\\|01'

/** True when a 3D hero is worth drawing: WebGL works, the screen is wide, and motion is welcome. */
function useCan3D(): boolean {
  const [can] = useState(() => {
    if (import.meta.env.MODE === 'test') return false
    try {
      const c = document.createElement('canvas')
      if (!(c.getContext('webgl2') || c.getContext('webgl'))) return false
    } catch {
      return false
    }
    return window.innerWidth >= 768 && !matchMedia('(prefers-reduced-motion: reduce)').matches
  })
  return can
}

/** Headline that cycles through phrases with a scramble-and-resolve glitch. */
function GlitchHeadline({ animate }: { animate: boolean }) {
  const [index, setIndex] = useState(0)
  const [text, setText] = useState(PHRASES[0]!)
  const [glitching, setGlitching] = useState(false)

  useEffect(() => {
    if (!animate) return
    const id = window.setInterval(() => setIndex((i) => (i + 1) % PHRASES.length), 5200)
    return () => window.clearInterval(id)
  }, [animate])

  useEffect(() => {
    const target = PHRASES[index]!
    if (!animate || index === 0) {
      setText(target)
      return
    }
    let frame = 0
    const frames = 18
    setGlitching(true)
    const id = window.setInterval(() => {
      frame += 1
      const reveal = Math.floor((frame / frames) * target.length)
      setText(
        target
          .split('')
          .map((ch, i) =>
            ch === ' ' || ch === '.' || i < reveal
              ? ch
              : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]!,
          )
          .join(''),
      )
      if (frame >= frames) {
        window.clearInterval(id)
        setText(target)
        setGlitching(false)
      }
    }, 40)
    return () => window.clearInterval(id)
  }, [index, animate])

  return (
    <h1
      aria-label={PHRASES[index]}
      className={`mx-auto max-w-[18ch] text-center text-[clamp(2.1rem,min(6vw,9.5vh),4.6rem)] leading-[1.02] font-semibold tracking-tight text-white uppercase ${
        glitching ? 'ds-glitch' : ''
      }`}
    >
      <span aria-hidden="true" data-text={text}>
        {text}
      </span>
    </h1>
  )
}

function FallbackCard() {
  const rows: Array<[string, string, string]> = [
    ['Vendor', 'Lahore Traders', 'border-indigo-400 bg-indigo-400/10'],
    ['NTN', '7654321-0', 'border-cyan-400 bg-cyan-400/10'],
    ['Date', '2025-03-04', 'border-pink-400 bg-pink-400/10'],
    ['Total', 'PKR 12,450.00 ✓', 'border-emerald-400 bg-emerald-400/10'],
  ]
  return (
    <div className="ds-glass mx-auto mt-10 w-full max-w-sm rounded-3xl p-5 text-left">
      <div className="ds-content flex flex-col gap-3">
        <p className="flex justify-between text-sm font-semibold text-white">
          Invoice <span className="ds-eyebrow text-emerald-400">Verified</span>
        </p>
        {rows.map(([label, value, cls]) => (
          <div key={label}>
            <p className="ds-eyebrow text-slate-400">{label}</p>
            <p className={`mt-1 rounded-lg border px-3 py-2 text-sm text-white ${cls}`}>{value}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function LandingPage() {
  const can3D = useCan3D()
  const [paused, setPaused] = useState(false)
  const [visible, setVisible] = useState(true)
  const [tagIndex, setTagIndex] = useState(0)
  const heroRef = useRef<HTMLElement>(null)
  const barRef = useRef<HTMLDivElement>(null)

  // Draw only while the hero is on screen and the tab is in front.
  useEffect(() => {
    const el = heroRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    let onScreen = true
    const update = () => setVisible(onScreen && !document.hidden)
    const io = new IntersectionObserver(([e]) => {
      onScreen = Boolean(e?.isIntersecting)
      update()
    })
    io.observe(el)
    document.addEventListener('visibilitychange', update)
    return () => {
      io.disconnect()
      document.removeEventListener('visibilitychange', update)
    }
  }, [])

  // Smooth scrolling, driven by GSAP's ticker so the pinned story stays in step with it.
  useEffect(() => {
    if (import.meta.env.MODE === 'test' || matchMedia('(prefers-reduced-motion: reduce)').matches)
      return
    gsap.registerPlugin(ScrollTrigger)
    const lenis = new Lenis({ lerp: 0.1 })
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (time: number) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    return () => {
      gsap.ticker.remove(tick)
      lenis.destroy()
    }
  }, [])

  useEffect(() => {
    const id = window.setInterval(() => setTagIndex((i) => (i + 1) % TAGLINES.length), 4200)
    return () => window.clearInterval(id)
  }, [])

  const onProgress = (v: number) => {
    if (barRef.current) barRef.current.style.width = `${(v * 100).toFixed(1)}%`
  }

  return (
    <div className="relative min-h-screen overflow-x-clip bg-slate-950">
      <section ref={heroRef} className="relative flex min-h-screen flex-col overflow-hidden">
        <div className="ds-ambient" aria-hidden="true" />
        {can3D && (
          <div className="absolute inset-0 z-[1]">
            <Suspense fallback={null}>
              <HeroScene active={visible} paused={paused} onProgress={onProgress} />
            </Suspense>
          </div>
        )}

        <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-6 pt-6">
          <a href="#/" className="flex items-center gap-2.5">
            <Logo size={30} />
            <span className="ds-wordmark text-lg">DocSense</span>
          </a>
          <div className="flex items-center gap-2">
            <a
              href={REPO}
              target="_blank"
              rel="noreferrer"
              className="hidden rounded-lg px-3 py-1.5 text-sm sm:inline-block text-slate-300 hover:text-white"
            >
              GitHub
            </a>
            <a
              href="#/login"
              className="rounded-xl bg-indigo-500 px-4 py-2 text-sm font-medium whitespace-nowrap text-white"
            >
              Open the demo
            </a>
          </div>
        </header>

        <div className="pointer-events-none relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col items-center px-6 pt-6 text-center sm:pt-10">
          <p className="ds-eyebrow mb-5 text-cyan-300">AI document intelligence</p>
          <GlitchHeadline animate={can3D} />
          <p className="mt-4 max-w-[44ch] text-base leading-relaxed text-slate-300">
            Phone photos and PDFs in. Strict, rule-checked fields out.
          </p>
          {!can3D && <FallbackCard />}
        </div>

        <footer className="relative z-10 mx-auto grid w-full max-w-6xl grid-cols-1 items-end gap-4 px-6 pb-7 sm:grid-cols-[1fr_auto_1fr]">
          <p
            key={tagIndex}
            aria-live="off"
            className="ds-fade max-w-[34ch] text-sm leading-snug text-slate-300"
          >
            {TAGLINES[tagIndex]}
          </p>
          {can3D ? (
            <div className="flex items-center gap-3 justify-self-center">
              <div className="h-1 w-40 overflow-hidden rounded-full bg-white/10" aria-hidden="true">
                <div
                  ref={barRef}
                  className="h-full w-0 rounded-full bg-gradient-to-r from-indigo-400 to-cyan-300 shadow-[0_0_10px_rgba(34,211,238,0.7)]"
                />
              </div>
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                aria-label={paused ? 'Play animation' : 'Pause animation'}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 text-white hover:border-cyan-300/60"
              >
                {paused ? (
                  <svg
                    width="11"
                    height="11"
                    viewBox="0 0 10 10"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M2 1l7 4-7 4z" />
                  </svg>
                ) : (
                  <svg
                    width="11"
                    height="11"
                    viewBox="0 0 10 10"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M2 1h2v8H2zM6 1h2v8H6z" />
                  </svg>
                )}
              </button>
            </div>
          ) : (
            <span />
          )}
          <div className="flex items-center gap-2 justify-self-start sm:justify-self-end">
            <a
              href={REPO}
              target="_blank"
              rel="noreferrer"
              className="rounded-full border border-white/20 px-4 py-2 text-sm text-white hover:border-cyan-300/60"
            >
              View the code
            </a>
          </div>
        </footer>
      </section>
      <StoryScroll />
      <FeatureTour />
      <ProofSection />
      <StackSection />
      <CtaFooter />
    </div>
  )
}
