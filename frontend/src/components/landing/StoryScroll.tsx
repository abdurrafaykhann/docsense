import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

type Layer = {
  key: string
  title: string
  text: string
  tone: string // tailwind colour name used for the glow
  art: ReactNode
}

const line = (w: string, extra = '') => (
  <span className={`block h-1.5 rounded-full bg-white/25 ${extra}`} style={{ width: w }} />
)

const LAYERS: Layer[] = [
  {
    key: 'clean',
    title: 'Clean',
    text: 'A phone photo is straightened and denoised first, so the next layers read a flat, even page.',
    tone: '#a78bfa',
    art: (
      <div
        className="flex h-full flex-col justify-center gap-2 px-4"
        style={{ transform: 'rotate(-6deg)' }}
      >
        {line('80%')}
        {line('55%')}
        {line('70%')}
        {line('40%')}
      </div>
    ),
  },
  {
    key: 'ocr',
    title: 'OCR',
    text: 'Text recognition turns pixels into words, each with its position on the page and a confidence.',
    tone: '#22d3ee',
    art: (
      <div className="flex h-full flex-col justify-center gap-2 px-4">
        {[
          ['30%', '24%', '18%'],
          ['22%', '34%'],
          ['40%', '16%', '20%'],
          ['26%', '30%'],
        ].map((row, r) => (
          <div key={r} className="flex gap-1.5">
            {row.map((w, i) => (
              <span
                key={i}
                className="block h-3 rounded-[3px] border border-cyan-300/70 bg-cyan-300/10"
                style={{ width: w }}
              />
            ))}
          </div>
        ))}
      </div>
    ),
  },
  {
    key: 'layout',
    title: 'Layout',
    text: 'A layout model I trained marks the vendor block, the line-item table and the totals.',
    tone: '#f472b6',
    art: (
      <div className="flex h-full flex-col justify-center gap-2 px-4">
        <span className="block h-5 w-1/2 rounded border-2 border-indigo-300 bg-indigo-300/15" />
        <span className="block h-9 w-full rounded border-2 border-pink-400 bg-pink-400/15" />
        <span className="block h-5 w-2/5 self-end rounded border-2 border-emerald-400 bg-emerald-400/15" />
      </div>
    ),
  },
  {
    key: 'extract',
    title: 'Extract',
    text: 'The words inside each region are filled into a strict schema: vendor, tax IDs, dates, line items, totals.',
    tone: '#818cf8',
    art: (
      <div className="flex h-full flex-col justify-center gap-1 px-4 font-mono text-[10px] leading-snug text-slate-200">
        <span>
          <span className="text-indigo-300">vendor</span>: &quot;Lahore Traders&quot;
        </span>
        <span>
          <span className="text-cyan-300">ntn</span>: &quot;7654321-0&quot;
        </span>
        <span>
          <span className="text-pink-300">date</span>: &quot;2025-03-04&quot;
        </span>
        <span>
          <span className="text-emerald-300">total</span>: 12450.00
        </span>
      </div>
    ),
  },
  {
    key: 'validate',
    title: 'Validate',
    text: 'Rules written in code re-add the line totals, check 18% GST and NTN formats, and send anything doubtful to review.',
    tone: '#34d399',
    art: (
      <div className="flex h-full flex-col justify-center gap-1.5 px-4 font-mono text-[10px] text-slate-200">
        <span className="text-emerald-300">✓ line items add up</span>
        <span className="text-emerald-300">✓ GST is 18% of subtotal</span>
        <span className="text-emerald-300">✓ NTN format valid</span>
        <span className="text-amber-300">! total differs, needs review</span>
      </div>
    ),
  },
]

const GAP = 140

/** Scroll story: the engine opens into its five layers while you scroll, one step highlighted at a time. */
export default function StoryScroll() {
  const root = useRef<HTMLElement>(null)
  const stack = useRef<HTMLDivElement>(null)
  const layerEls = useRef<Array<HTMLDivElement | null>>([])
  const [active, setActive] = useState(0)

  useEffect(() => {
    if (import.meta.env.MODE === 'test') return
    gsap.registerPlugin(ScrollTrigger)
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    const mm = gsap.matchMedia()
    const els = layerEls.current.filter(Boolean) as HTMLDivElement[]

    mm.add('(min-width: 1024px)', () => {
      if (reduce) {
        gsap.set(els, { z: (i: number) => i * GAP })
        gsap.set(stack.current, { rotateX: 66, rotateZ: -32 })
        return
      }
      gsap.set(els, { z: (i: number) => i * 6 })
      gsap.set(stack.current, { rotateX: 40, rotateZ: -18, y: 40 })
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: root.current,
          start: 'top top',
          end: '+=260%',
          pin: true,
          scrub: 0.6,
          onUpdate: (self) => setActive(Math.min(4, Math.floor(self.progress * 5.0))),
        },
      })
      tl.to(stack.current, { rotateX: 66, rotateZ: -32, y: 0, duration: 1 }, 0)
      els.forEach((el, i) => tl.to(el, { z: i * GAP, duration: 1 }, 0))
    })

    mm.add('(max-width: 1023px)', () => {
      gsap.set(els, { z: (i: number) => i * 70 })
      gsap.set(stack.current, { rotateX: 66, rotateZ: -32 })
    })

    return () => mm.revert()
  }, [])

  return (
    <section
      ref={root}
      aria-labelledby="story-title"
      className="relative flex min-h-screen items-center overflow-hidden bg-slate-950"
    >
      <div className="ds-ambient" aria-hidden="true" style={{ opacity: 0.7 }} />
      <div className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-10 px-6 py-16 lg:grid-cols-[1fr_1.1fr]">
        <div className="flex flex-col gap-6">
          <p className="ds-eyebrow text-cyan-300">How it works</p>
          <h2
            id="story-title"
            className="text-3xl leading-tight font-semibold text-white sm:text-5xl"
          >
            One photo. Five layers.
          </h2>
          <ol className="flex flex-col gap-2">
            {LAYERS.map((l, i) => (
              <li
                key={l.key}
                aria-current={active === i ? 'step' : undefined}
                className="rounded-xl border px-4 py-3 transition-all duration-300"
                style={{
                  borderColor: active === i ? l.tone : 'rgba(255,255,255,0.08)',
                  background: active === i ? `${l.tone}1f` : 'rgba(255,255,255,0.02)',
                  boxShadow: active === i ? `0 0 26px -8px ${l.tone}` : 'none',
                  opacity: active === i ? 1 : 0.55,
                }}
              >
                <p className="flex items-center gap-2 text-sm font-semibold text-white">
                  <span className="ds-eyebrow" style={{ color: l.tone }}>
                    0{i + 1}
                  </span>
                  {l.title}
                </p>
                {active === i && (
                  <p className="mt-1 text-sm leading-relaxed text-slate-300">{l.text}</p>
                )}
              </li>
            ))}
          </ol>
        </div>

        <div
          aria-hidden="true"
          className="relative mx-auto mt-28 flex h-[26rem] w-full max-w-[34rem] items-center justify-center sm:h-[32rem] lg:mt-0"
          style={{ perspective: '1400px' }}
        >
          <div
            ref={stack}
            className="relative h-48 w-72 translate-x-10 scale-[0.6] sm:h-56 sm:w-80 sm:translate-x-0 sm:scale-100"
            style={{ transformStyle: 'preserve-3d', transform: 'rotateX(58deg) rotateZ(-30deg)' }}
          >
            {LAYERS.map((l, i) => (
              <div
                key={l.key}
                ref={(el) => {
                  layerEls.current[i] = el
                }}
                className="absolute inset-0 rounded-2xl border backdrop-blur-sm transition-[border-color,box-shadow,background-color] duration-300"
                style={{
                  transform: `translateZ(${i * 70}px)`,
                  borderColor: active === i ? l.tone : 'rgba(167,139,250,0.35)',
                  background:
                    active === i
                      ? `linear-gradient(135deg, ${l.tone}33, rgba(12,8,40,0.8))`
                      : 'rgba(14,10,44,0.72)',
                  boxShadow:
                    active === i
                      ? `0 0 42px -4px ${l.tone}`
                      : 'inset 0 1px 0 rgba(255,255,255,0.08)',
                }}
              >
                <span
                  className="ds-eyebrow absolute top-2 left-3"
                  style={{ color: active === i ? l.tone : '#7a73b3' }}
                >
                  {l.title}
                </span>
                <div className="absolute inset-x-0 top-6 bottom-0">{l.art}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
