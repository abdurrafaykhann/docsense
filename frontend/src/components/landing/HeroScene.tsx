import { useEffect, useMemo, useRef } from 'react'
import type { MutableRefObject } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame } from '@react-three/fiber'
import { RoundedBox, Sparkles } from '@react-three/drei'
import { Bloom, EffectComposer } from '@react-three/postprocessing'

/** Seconds for one full loop: receipts fly in, the engine reads them, a structured card comes out. */
export const CYCLE = 10.5
const STEPS = ['Clean', 'OCR', 'Layout', 'Extract', 'Validate'] as const
const STEP_START = 3.3
const STEP_LEN = 0.7
const CARD_START = 7.2

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const smooth = (v: number) => {
  const x = clamp01(v)
  return x * x * (3 - 2 * x)
}
const easeOut = (v: number) => 1 - Math.pow(1 - clamp01(v), 3)

function canvasTexture(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!
  draw(ctx)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return { tex, ctx, canvas }
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

const MONO = "'Geist Mono', ui-monospace, Consolas, monospace"

/** The engine's screen: five pipeline steps, the active one lit. step = -1 idle, 5 = all done. */
function drawScreen(ctx: CanvasRenderingContext2D, step: number, frac: number) {
  const W = 512
  const H = 320
  ctx.clearRect(0, 0, W, H)
  const g = ctx.createLinearGradient(0, 0, 0, H)
  g.addColorStop(0, '#0d0830')
  g.addColorStop(1, '#070418')
  ctx.fillStyle = g
  roundRect(ctx, 0, 0, W, H, 26)
  ctx.fill()
  ctx.fillStyle = '#a78bfa'
  ctx.font = `600 22px ${MONO}`
  ctx.fillText('DOCSENSE ENGINE', 28, 46)
  ctx.fillStyle = step >= 5 ? '#34d399' : step >= 0 ? '#22d3ee' : '#6d66a8'
  ctx.font = `500 18px ${MONO}`
  ctx.textAlign = 'right'
  ctx.fillText(step >= 5 ? 'READY' : step >= 0 ? 'READING' : 'WAITING', W - 28, 46)
  ctx.textAlign = 'left'
  STEPS.forEach((label, i) => {
    const y = 84 + i * 36
    const done = step > i
    const active = step === i
    if (active) {
      ctx.fillStyle = 'rgba(124, 92, 255, 0.3)'
      roundRect(ctx, 20, y - 6, W - 40, 32, 10)
      ctx.fill()
    }
    ctx.fillStyle = done ? '#34d399' : active ? '#22d3ee' : '#4a4390'
    ctx.beginPath()
    ctx.arc(42, y + 10, 6, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = done || active ? '#ffffff' : '#7a73b3'
    ctx.font = `500 21px ${MONO}`
    ctx.fillText(`${i + 1}. ${label}`, 62, y + 17)
    if (done) {
      ctx.fillStyle = '#34d399'
      ctx.textAlign = 'right'
      ctx.fillText('OK', W - 36, y + 17)
      ctx.textAlign = 'left'
    }
  })
  ctx.fillStyle = 'rgba(124, 92, 255, 0.25)'
  roundRect(ctx, 28, H - 26, W - 56, 8, 4)
  ctx.fill()
  const fill = step >= 5 ? 1 : step < 0 ? 0 : (step + frac) / 5
  if (fill > 0) {
    const bar = ctx.createLinearGradient(28, 0, W - 28, 0)
    bar.addColorStop(0, '#7c5cff')
    bar.addColorStop(1, '#22d3ee')
    ctx.fillStyle = bar
    roundRect(ctx, 28, H - 26, (W - 56) * fill, 8, 4)
    ctx.fill()
  }
}

/** A receipt: pale paper with grey text lines. Values are decorative, not real data. */
function drawReceipt(ctx: CanvasRenderingContext2D, seed: number) {
  const W = 256
  const H = 360
  ctx.fillStyle = '#eceaff'
  ctx.fillRect(0, 0, W, H)
  ctx.fillStyle = '#2c2660'
  ctx.fillRect(40, 24, W - 80, 14)
  ctx.fillStyle = '#9a93cf'
  ctx.fillRect(70, 48, W - 140, 7)
  let s = seed * 9301 + 49297
  const rnd = () => {
    s = (s * 9301 + 49297) % 233280
    return s / 233280
  }
  for (let i = 0; i < 11; i++) {
    const y = 84 + i * 21
    ctx.fillStyle = '#8f88c4'
    ctx.fillRect(24, y, 70 + rnd() * 70, 7)
    ctx.fillRect(W - 24 - (30 + rnd() * 26), y, 30 + rnd() * 26, 7)
  }
  ctx.fillStyle = '#2c2660'
  ctx.fillRect(24, H - 52, 90, 12)
  ctx.fillRect(W - 24 - 80, H - 52, 80, 12)
}

const CARD_ROWS: Array<[string, string, string]> = [
  ['Vendor', 'Lahore Traders', '#a78bfa'],
  ['NTN', '7654321-0', '#22d3ee'],
  ['Date', '2025-03-04', '#f472b6'],
  ['Total', 'PKR 12,450.00', '#34d399'],
]

/** The structured result: labelled fields in the same colours as the boxes on the review page. */
function drawCard(ctx: CanvasRenderingContext2D) {
  const W = 512
  const H = 640
  ctx.clearRect(0, 0, W, H)
  const g = ctx.createLinearGradient(0, 0, 0, H)
  g.addColorStop(0, '#1b1450')
  g.addColorStop(1, '#0c0832')
  ctx.fillStyle = g
  roundRect(ctx, 6, 6, W - 12, H - 12, 34)
  ctx.fill()
  ctx.strokeStyle = 'rgba(167, 139, 250, 0.7)'
  ctx.lineWidth = 3
  ctx.stroke()
  ctx.fillStyle = '#ffffff'
  ctx.font = `600 34px ${MONO}`
  ctx.fillText('Invoice', 40, 78)
  ctx.fillStyle = '#34d399'
  ctx.font = `500 22px ${MONO}`
  ctx.textAlign = 'right'
  ctx.fillText('VERIFIED', W - 40, 76)
  ctx.textAlign = 'left'
  CARD_ROWS.forEach(([label, value, color], i) => {
    const y = 120 + i * 110
    ctx.fillStyle = '#9a93cf'
    ctx.font = `500 20px ${MONO}`
    ctx.fillText(label.toUpperCase(), 44, y + 18)
    ctx.strokeStyle = color
    ctx.lineWidth = 3
    ctx.fillStyle = `${color}22`
    roundRect(ctx, 40, y + 30, W - 80, 52, 12)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = '#ffffff'
    ctx.font = `600 27px ${MONO}`
    ctx.fillText(value, 58, y + 65)
    if (label === 'Total') {
      ctx.fillStyle = color
      ctx.textAlign = 'right'
      ctx.fillText('✓', W - 58, y + 65)
      ctx.textAlign = 'left'
    }
  })
  ctx.fillStyle = '#7a73b3'
  ctx.font = `500 18px ${MONO}`
  ctx.fillText('Totals, GST and NTN checked by rules', 44, H - 36)
}

function crumpledGeometry(seed: number) {
  const geo = new THREE.PlaneGeometry(0.62, 0.9, 9, 13)
  const pos = geo.attributes.position as THREE.BufferAttribute
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const y = pos.getY(i)
    const z =
      Math.sin(x * 11 + seed) * 0.05 +
      Math.cos(y * 9 + seed * 2) * 0.05 +
      Math.sin((x + y) * 17 + seed) * 0.025
    pos.setZ(i, z)
  }
  geo.computeVertexNormals()
  return geo
}

const RECEIPT_Y = [1.5, 0.6, -0.2, 1.1, 0.2, 1.7]
const RECEIPT_Z = [1.4, 2.2, 0.6, 1.8, 1.0]
const RECEIPT_COUNT = 10

function Receipt({ i, t, tex }: { i: number; t: MutableRefObject<number>; tex: THREE.Texture }) {
  const ref = useRef<THREE.Mesh>(null)
  const geo = useMemo(() => crumpledGeometry(i * 1.7 + 0.5), [i])
  useFrame(() => {
    const m = ref.current
    if (!m) return
    const u = (t.current - i * 0.3) / 2.4
    if (u < 0 || u > 1) {
      m.visible = false
      return
    }
    m.visible = true
    const e = smooth(u)
    // Even receipts arrive from the left, odd ones from the right.
    const dir = i % 2 ? 1 : -1
    const sx = dir * 4.8
    const ex = dir * 1.5
    const endY = dir < 0 ? 0.5 : 0.95
    const y0 = RECEIPT_Y[i % RECEIPT_Y.length]!
    m.position.set(
      sx + (ex - sx) * e,
      y0 + (endY - y0) * e + Math.sin(e * Math.PI) * 0.7,
      RECEIPT_Z[i % RECEIPT_Z.length]! + (0.25 - RECEIPT_Z[i % RECEIPT_Z.length]!) * e,
    )
    const spin = (1 - e) * (i % 2 ? 1 : -1)
    m.rotation.set(spin * 2.4, spin * 1.6, spin * (3 + i))
    m.scale.setScalar(1 - 0.75 * smooth((u - 0.78) / 0.22))
  })
  return (
    <mesh ref={ref} geometry={geo} visible={false}>
      <meshStandardMaterial map={tex} side={THREE.DoubleSide} roughness={0.85} flatShading />
    </mesh>
  )
}

function Machine({
  t,
  onProgress,
  paused,
}: {
  t: MutableRefObject<number>
  onProgress: (v: number) => void
  paused: boolean
}) {
  const group = useRef<THREE.Group>(null)
  const beam = useRef<THREE.Mesh>(null)
  const card = useRef<THREE.Mesh>(null)
  const cardMat = useRef<THREE.MeshBasicMaterial>(null)
  const lastStep = useRef(-2)
  const pausedRef = useRef(paused)
  useEffect(() => {
    pausedRef.current = paused
  }, [paused])

  const screen = useMemo(() => canvasTexture(512, 320, (c) => drawScreen(c, -1, 0)), [])
  const cardTex = useMemo(() => canvasTexture(512, 640, drawCard), [])
  const receiptTex = useMemo(
    () => [0, 1, 2, 3].map((n) => canvasTexture(256, 360, (c) => drawReceipt(c, n + 1)).tex),
    [],
  )

  useEffect(
    () => () => {
      screen.tex.dispose()
      cardTex.tex.dispose()
      receiptTex.forEach((x) => x.dispose())
    },
    [screen, cardTex, receiptTex],
  )

  useFrame((state, dt) => {
    if (!pausedRef.current) t.current = (t.current + Math.min(dt, 0.05)) % CYCLE
    const time = t.current
    onProgress(time / CYCLE)

    // The cursor nudges the whole machine; it also drifts gently on its own.
    const g = group.current
    if (g) {
      const tx = state.pointer.x * 0.35 + Math.sin(state.clock.elapsedTime * 0.4) * 0.05
      const ty = -state.pointer.y * 0.16
      g.rotation.y += (tx - g.rotation.y) * 0.06
      g.rotation.x += (ty - g.rotation.x) * 0.06
      g.position.y = -1.0 + Math.sin(state.clock.elapsedTime * 0.8) * 0.05
    }

    const sRaw = (time - STEP_START) / STEP_LEN
    const step = time < STEP_START ? -1 : sRaw >= 5 ? 5 : Math.floor(sRaw)
    const frac = step >= 0 && step < 5 ? sRaw - step : 0
    const key = step * 10 + Math.round(frac * 4)
    if (key !== lastStep.current) {
      lastStep.current = key
      drawScreen(screen.ctx, step, frac)
      screen.tex.needsUpdate = true
    }

    const b = beam.current
    if (b) {
      b.visible = step >= 0 && step < 5
      b.position.y = 0.55 + Math.sin(time * 9) * 0.5
    }

    const c = card.current
    const cm = cardMat.current
    if (c && cm) {
      const cu = time - CARD_START
      c.visible = cu > 0 && cu < 3.1
      const e = easeOut(cu / 1.0)
      c.position.set(1.15 + 2.0 * e, -0.6 + 0.85 * e, 0.3 + 0.6 * e)
      c.rotation.set(0, -0.25 * e, 0.05 * e)
      c.scale.setScalar(0.55 + 0.45 * e)
      cm.opacity = 1 - smooth((cu - 2.5) / 0.6)
    }
  })

  return (
    <group ref={group} position={[0, -1.0, 0]} scale={0.8}>
      <RoundedBox args={[2.8, 2.5, 1.7]} radius={0.2} smoothness={4}>
        <meshStandardMaterial color="#120d36" metalness={0.65} roughness={0.32} />
      </RoundedBox>
      {/* glowing rails */}
      <mesh position={[0, 1.27, 0.2]}>
        <boxGeometry args={[2.5, 0.05, 0.05]} />
        <meshBasicMaterial color="#8b6bff" toneMapped={false} />
      </mesh>
      <mesh position={[0, -1.27, 0.2]}>
        <boxGeometry args={[2.5, 0.05, 0.05]} />
        <meshBasicMaterial color="#22d3ee" toneMapped={false} />
      </mesh>
      {/* intake slot on the left */}
      <mesh position={[-1.42, 0.5, 0.25]}>
        <boxGeometry args={[0.1, 1.0, 1.1]} />
        <meshBasicMaterial color="#05030f" />
      </mesh>
      <mesh position={[-1.475, 0.5, 0.25]}>
        <planeGeometry args={[0.04, 1.06]} />
        <meshBasicMaterial color="#22d3ee" toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
      {/* second intake on the right, above the output slot */}
      <mesh position={[1.42, 0.95, 0.25]}>
        <boxGeometry args={[0.1, 0.6, 1.1]} />
        <meshBasicMaterial color="#05030f" />
      </mesh>
      <mesh position={[1.475, 0.95, 0.25]}>
        <planeGeometry args={[0.04, 0.66]} />
        <meshBasicMaterial color="#f472b6" toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
      {/* output slot on the right, lower down */}
      <mesh position={[1.42, -0.55, 0.3]}>
        <boxGeometry args={[0.1, 0.8, 1.0]} />
        <meshBasicMaterial color="#05030f" />
      </mesh>
      {/* screen */}
      <mesh position={[0, 0.2, 0.86]}>
        <planeGeometry args={[2.2, 1.375]} />
        <meshBasicMaterial map={screen.tex} toneMapped={false} />
      </mesh>
      {/* scan beam sweeping over the screen while it reads */}
      <mesh ref={beam} position={[0, 0.2, 0.9]} visible={false}>
        <planeGeometry args={[2.2, 0.035]} />
        <meshBasicMaterial color="#22d3ee" toneMapped={false} transparent opacity={0.9} />
      </mesh>
      {/* status lights */}
      {[-0.55, 0, 0.55].map((x, i) => (
        <mesh key={x} position={[x, -0.9, 0.86]}>
          <circleGeometry args={[0.06, 20]} />
          <meshBasicMaterial color={['#a78bfa', '#22d3ee', '#f472b6'][i]} toneMapped={false} />
        </mesh>
      ))}
      {/* the structured card that slides out */}
      <mesh ref={card} visible={false}>
        <planeGeometry args={[1.35, 1.69]} />
        <meshBasicMaterial
          ref={cardMat}
          map={cardTex.tex}
          transparent
          toneMapped={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      {Array.from({ length: RECEIPT_COUNT }, (_, i) => (
        <Receipt key={i} i={i} t={t} tex={receiptTex[i % receiptTex.length]!} />
      ))}
    </group>
  )
}

/** The hero: crumpled receipts fly into the DocSense engine and a structured card comes out. */
export default function HeroScene({
  active,
  paused,
  onProgress,
}: {
  active: boolean
  paused: boolean
  onProgress: (v: number) => void
}) {
  const t = useRef(0)
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0.4, 9], fov: 38 }}
      frameloop={active ? 'always' : 'never'}
      gl={{ antialias: false, powerPreference: 'high-performance' }}
      aria-hidden="true"
    >
      <color attach="background" args={['#07051a']} />
      <fog attach="fog" args={['#07051a', 10, 22]} />
      <ambientLight intensity={0.55} />
      <pointLight position={[-4, 4, 4]} intensity={70} color="#8b6bff" />
      <pointLight position={[4, -1, 4]} intensity={45} color="#22d3ee" />
      <pointLight position={[0, 2, -4]} intensity={40} color="#f472b6" />
      <Machine t={t} paused={paused} onProgress={onProgress} />
      <Sparkles
        count={70}
        scale={[11, 6, 5]}
        size={2.2}
        speed={0.25}
        color="#a78bfa"
        opacity={0.7}
      />
      <EffectComposer multisampling={0}>
        <Bloom intensity={0.8} luminanceThreshold={0.7} luminanceSmoothing={0.25} mipmapBlur />
      </EffectComposer>
    </Canvas>
  )
}
