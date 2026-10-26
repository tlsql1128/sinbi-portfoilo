import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import kv1 from '../../assets/images/wallpaper/kv-1.png'
import kv2 from '../../assets/images/wallpaper/kv-2.png'
import {
  ART_H,
  ART_W,
  loadImage,
  prefetchKvRibbonAssets,
  PROGRESS_SRCS,
  RIBBON_SRCS,
} from './kvRibbonAssets'
import './KvBackgroundNew.css'

/**
 * Phase 1: geodesic progress appear (unchanged).
 * Phase 2: diagonal specular wash (per-ribbon alpha) + contact/diffuse shadows.
 * Diffuse shadow offset follows the pointer (±2–3px); ribbons never move.
 */
const TOTAL_DURATION = 5

const STAGGER = [
  { start: 0.4, duration: TOTAL_DURATION - 0.4 }, // 0 top (4)
  { start: 0, duration: TOTAL_DURATION }, // 1 pink (1)
  { start: 0.8, duration: TOTAL_DURATION - 0.8 }, // 2 right mid (2)
  { start: 1.2, duration: TOTAL_DURATION - 1.2 }, // 3 right top (3)
] as const

/** Paint order: pink → right mid → right top → top horizontal. */
const LAYER_ORDER = [1, 2, 3, 0] as const

/** Diagonal wash: ~5s travel + rest ≈ 13s cycle, staggered per ribbon. */
const LIGHT_TRAVEL = 5
const LIGHT_REST = 8
const LIGHT_FADE = 0.75
const LIGHT_PEAK = 0.07
const LIGHT_BAND = 640
const LIGHT_STAGGER = [0, 0.75, 1.5, 2.2] as const

/** Contact shadow — fixed, tight, soft mauve (not pure black). */
const CONTACT_BLUR = 4
const CONTACT_ALPHA = 0.1
const CONTACT_OX = 1
const CONTACT_OY = 2
const CONTACT_RGB = 'rgb(120, 100, 128)'

/** Diffuse shadow — soft mauve, mouse-reactive ±2.5px. */
const DIFFUSE_BLUR = 22
const DIFFUSE_ALPHA = 0.08
const DIFFUSE_BASE_OX = 2
const DIFFUSE_BASE_OY = 5
const DIFFUSE_RGB = 'rgb(135, 117, 143)' // #87758F
const DIFFUSE_MAX_PX = 2.5

type LayerBitmaps = {
  rgba: Uint8ClampedArray
  entries: Uint32Array
  entryCount: number
  bitmap: ImageBitmap
}

type LightState = { t: number; opacity: number }

async function loadLayer(index: number): Promise<LayerBitmaps> {
  const [ribbonImg, progressImg] = await Promise.all([
    loadImage(RIBBON_SRCS[index]),
    loadImage(PROGRESS_SRCS[index]),
  ])

  const probe = document.createElement('canvas')
  probe.width = ART_W
  probe.height = ART_H
  const ctx = probe.getContext('2d', { willReadFrequently: true })
  if (!ctx) throw new Error('2d context unavailable')

  ctx.clearRect(0, 0, ART_W, ART_H)
  ctx.drawImage(ribbonImg, 0, 0, ART_W, ART_H)
  const rgba = new Uint8ClampedArray(ctx.getImageData(0, 0, ART_W, ART_H).data)

  ctx.clearRect(0, 0, ART_W, ART_H)
  ctx.drawImage(progressImg, 0, 0, ART_W, ART_H)
  const prog = ctx.getImageData(0, 0, ART_W, ART_H).data

  const tmp: number[] = []
  for (let i = 0; i < prog.length; i += 4) {
    const p = prog[i]
    if (p === 0) continue
    tmp.push(i, p)
  }

  const bitmap = await createImageBitmap(ribbonImg)
  return {
    rgba,
    entries: Uint32Array.from(tmp),
    entryCount: tmp.length / 2,
    bitmap,
  }
}

function paintLayerPartial(
  dest: CanvasRenderingContext2D,
  scratch: CanvasRenderingContext2D,
  frame: ImageData,
  layer: LayerBitmaps,
  amount: number,
) {
  const t = Math.min(1, Math.max(0, amount))
  if (t <= 0.001) return

  if (t >= 0.999) {
    dest.drawImage(layer.bitmap, 0, 0, ART_W, ART_H)
    return
  }

  frame.data.set(layer.rgba)
  const pixels = frame.data
  const source = layer.rgba
  const { entries, entryCount } = layer
  const threshold = t * 255

  for (let i = 3; i < pixels.length; i += 4) pixels[i] = 0
  for (let e = 0; e < entryCount; e += 1) {
    if (entries[e * 2 + 1] <= threshold) {
      const i = entries[e * 2]
      pixels[i + 3] = source[i + 3]
    }
  }

  scratch.putImageData(frame, 0, 0)
  dest.drawImage(scratch.canvas, 0, 0)
}

function bakeMauveSilhouette(
  dest: CanvasRenderingContext2D,
  ribbon: ImageBitmap,
  fill: string,
) {
  dest.clearRect(0, 0, ART_W, ART_H)
  dest.globalCompositeOperation = 'source-over'
  dest.fillStyle = fill
  dest.fillRect(0, 0, ART_W, ART_H)
  dest.globalCompositeOperation = 'destination-in'
  dest.drawImage(ribbon, 0, 0, ART_W, ART_H)
  dest.globalCompositeOperation = 'source-over'
}

function paintDiagonalWash(
  dest: CanvasRenderingContext2D,
  scratch: CanvasRenderingContext2D,
  ribbon: ImageBitmap,
  light: LightState,
) {
  if (light.opacity <= 0.01) return

  const peak = LIGHT_PEAK * light.opacity
  // Diagonal travel: top-left → bottom-right
  const span = ART_W + LIGHT_BAND * 2
  const x = -LIGHT_BAND + light.t * span
  const y = -LIGHT_BAND * 0.55 + light.t * (ART_H + LIGHT_BAND * 1.1)

  scratch.clearRect(0, 0, ART_W, ART_H)
  const grad = scratch.createLinearGradient(
    x - LIGHT_BAND * 0.55,
    y - LIGHT_BAND * 0.35,
    x + LIGHT_BAND * 0.55,
    y + LIGHT_BAND * 0.35,
  )
  grad.addColorStop(0, 'rgba(255,252,248,0)')
  grad.addColorStop(0.35, `rgba(255,252,248,${peak * 0.35})`)
  grad.addColorStop(0.5, `rgba(255,252,248,${peak})`)
  grad.addColorStop(0.65, `rgba(255,252,248,${peak * 0.35})`)
  grad.addColorStop(1, 'rgba(255,252,248,0)')

  scratch.globalCompositeOperation = 'source-over'
  scratch.fillStyle = grad
  scratch.fillRect(0, 0, ART_W, ART_H)
  scratch.globalCompositeOperation = 'destination-in'
  scratch.drawImage(ribbon, 0, 0, ART_W, ART_H)
  scratch.globalCompositeOperation = 'source-over'

  dest.save()
  dest.globalCompositeOperation = 'screen'
  dest.drawImage(scratch.canvas, 0, 0)
  dest.restore()
}

interface KvBackgroundNewProps {
  /** When false, pause appear/idle GSAP and pointer redraws (other wallpapers active). */
  active?: boolean
}

type RibbonControls = {
  pause: () => void
  resume: () => void
  ensureStarted: () => void
}

export default function KvBackgroundNew({ active = true }: KvBackgroundNewProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const layersRef = useRef<LayerBitmaps[] | null>(null)
  const amountsRef = useRef([0, 0, 0, 0])
  const appearTlRef = useRef<gsap.core.Timeline | null>(null)
  const idleAnimsRef = useRef<Array<gsap.core.Timeline | gsap.core.Tween>>([])
  const lightScratchRef = useRef<HTMLCanvasElement | null>(null)
  const contactSilhouettesRef = useRef<(HTMLCanvasElement | null)[]>([null, null, null, null])
  const diffuseSilhouettesRef = useRef<(HTMLCanvasElement | null)[]>([null, null, null, null])
  const controlsRef = useRef<RibbonControls | null>(null)
  const activeRef = useRef(active)
  activeRef.current = active
  const [reduced, setReduced] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  const aspect = useMemo(() => `${ART_W} / ${ART_H}`, [])

  useLayoutEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onMotion = () => setReduced(media.matches)
    onMotion()
    media.addEventListener('change', onMotion)
    return () => media.removeEventListener('change', onMotion)
  }, [])

  useLayoutEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    let cancelled = false
    let idleActive = false
    let pointerListening = false
    let startPromise: Promise<void> | null = null
    const startedAt = performance.now()
    canvas.width = ART_W
    canvas.height = ART_H

    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) return

    const frame = ctx.createImageData(ART_W, ART_H)
    const scratch = document.createElement('canvas')
    scratch.width = ART_W
    scratch.height = ART_H
    const scratchCtx = scratch.getContext('2d')
    if (!scratchCtx) return

    const lightScratch = document.createElement('canvas')
    lightScratch.width = ART_W
    lightScratch.height = ART_H
    const lightScratchCtx = lightScratch.getContext('2d')
    if (!lightScratchCtx) return
    lightScratchRef.current = lightScratch

    const drawAppear = () => {
      if (cancelled || !layersRef.current || !activeRef.current) return
      ctx.clearRect(0, 0, ART_W, ART_H)
      for (const index of LAYER_ORDER) {
        paintLayerPartial(ctx, scratchCtx, frame, layersRef.current[index], amountsRef.current[index])
      }
    }

    const lights: LightState[] = [
      { t: 0, opacity: 0 },
      { t: 0, opacity: 0 },
      { t: 0, opacity: 0 },
      { t: 0, opacity: 0 },
    ]
    const pointer = { x: 0, y: 0 }
    const pointerTarget = { x: 0, y: 0 }

    const bakeSilhouettes = (layers: LayerBitmaps[]) => {
      for (let i = 0; i < 4; i += 1) {
        const contact = document.createElement('canvas')
        contact.width = ART_W
        contact.height = ART_H
        const contactCtx = contact.getContext('2d')
        if (!contactCtx) continue
        bakeMauveSilhouette(contactCtx, layers[i].bitmap, CONTACT_RGB)
        contactSilhouettesRef.current[i] = contact

        const diffuse = document.createElement('canvas')
        diffuse.width = ART_W
        diffuse.height = ART_H
        const diffuseCtx = diffuse.getContext('2d')
        if (!diffuseCtx) continue
        bakeMauveSilhouette(diffuseCtx, layers[i].bitmap, DIFFUSE_RGB)
        diffuseSilhouettesRef.current[i] = diffuse
      }
    }

    const drawIdle = () => {
      if (cancelled || !layersRef.current || !lightScratchRef.current || !activeRef.current) return
      const layers = layersRef.current

      ctx.clearRect(0, 0, ART_W, ART_H)

      // Per-ribbon group: diffuse → contact → body (keeps existing overlap order).
      for (const index of LAYER_ORDER) {
        const diffuse = diffuseSilhouettesRef.current[index]
        const contact = contactSilhouettesRef.current[index]
        if (diffuse) {
          ctx.save()
          ctx.globalAlpha = DIFFUSE_ALPHA
          ctx.translate(DIFFUSE_BASE_OX + pointer.x, DIFFUSE_BASE_OY + pointer.y)
          ctx.filter = `blur(${DIFFUSE_BLUR}px)`
          ctx.drawImage(diffuse, 0, 0)
          ctx.restore()
        }
        if (contact) {
          ctx.save()
          ctx.globalAlpha = CONTACT_ALPHA
          ctx.translate(CONTACT_OX, CONTACT_OY)
          ctx.filter = `blur(${CONTACT_BLUR}px)`
          ctx.drawImage(contact, 0, 0)
          ctx.restore()
        }
        ctx.drawImage(layers[index].bitmap, 0, 0, ART_W, ART_H)
      }

      // Diagonal washes — each clipped to its own ribbon alpha only.
      for (const index of LAYER_ORDER) {
        paintDiagonalWash(ctx, lightScratchCtx, layers[index].bitmap, lights[index])
      }
    }

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)')

    const onPointerMove = (event: PointerEvent) => {
      if (!idleActive || cancelled || reduced || !finePointer.matches || !activeRef.current) return
      const nx = (event.clientX / window.innerWidth) * 2 - 1
      const ny = (event.clientY / window.innerHeight) * 2 - 1
      // Opposite to pointer — light from cursor side casts shadow the other way.
      pointerTarget.x = gsap.utils.clamp(-DIFFUSE_MAX_PX, DIFFUSE_MAX_PX, -nx * DIFFUSE_MAX_PX)
      pointerTarget.y = gsap.utils.clamp(-DIFFUSE_MAX_PX, DIFFUSE_MAX_PX, -ny * DIFFUSE_MAX_PX)
      gsap.to(pointer, {
        x: pointerTarget.x,
        y: pointerTarget.y,
        duration: 0.55,
        ease: 'power2.out',
        overwrite: 'auto',
        onUpdate: drawIdle,
      })
    }

    const onPointerLeave = () => {
      if (!idleActive || cancelled || !activeRef.current) return
      gsap.to(pointer, {
        x: 0,
        y: 0,
        duration: 0.8,
        ease: 'power2.out',
        overwrite: 'auto',
        onUpdate: drawIdle,
      })
    }

    const bindPointer = () => {
      if (pointerListening || reduced || !finePointer.matches) return
      window.addEventListener('pointermove', onPointerMove, { passive: true })
      document.documentElement.addEventListener('pointerleave', onPointerLeave)
      pointerListening = true
    }

    const unbindPointer = () => {
      if (!pointerListening) return
      window.removeEventListener('pointermove', onPointerMove)
      document.documentElement.removeEventListener('pointerleave', onPointerLeave)
      pointerListening = false
    }

    const startIdle = () => {
      if (cancelled || !layersRef.current) return

      bakeSilhouettes(layersRef.current)
      amountsRef.current = [1, 1, 1, 1]
      lights.forEach((light) => {
        light.t = 0
        light.opacity = 0
      })
      pointer.x = 0
      pointer.y = 0
      idleActive = true
      drawIdle()

      idleAnimsRef.current.forEach((anim) => anim.kill())
      const anims: Array<gsap.core.Timeline | gsap.core.Tween> = []

      if (!reduced) {
        ;([0, 1, 2, 3] as const).forEach((index) => {
          const light = lights[index]
          const cycle = gsap.timeline({
            repeat: -1,
            paused: !activeRef.current,
            onUpdate: drawIdle,
          })
          const at = LIGHT_STAGGER[index]

          cycle.set(light, { t: 0, opacity: 0 }, 0)
          cycle.to(light, { opacity: 1, duration: LIGHT_FADE, ease: 'sine.out' }, at)
          cycle.to(light, { t: 1, duration: LIGHT_TRAVEL, ease: 'none' }, at)
          cycle.to(
            light,
            { opacity: 0, duration: LIGHT_FADE, ease: 'sine.in' },
            at + LIGHT_TRAVEL - LIGHT_FADE,
          )
          cycle.to({}, { duration: LIGHT_REST }, at + LIGHT_TRAVEL)
          cycle.set(light, { t: 0, opacity: 0 })
          anims.push(cycle)
        })

        if (activeRef.current) bindPointer()
      }

      idleAnimsRef.current = anims

      if (import.meta.env.DEV) {
        console.info('[kv-new] appear complete — diagonal wash + mouse shadows')
      }
    }

    const pause = () => {
      appearTlRef.current?.pause()
      idleAnimsRef.current.forEach((anim) => anim.pause())
      gsap.killTweensOf(pointer)
      unbindPointer()
    }

    const resume = () => {
      if (!activeRef.current || cancelled) return
      const appear = appearTlRef.current
      if (appear && appear.progress() < 1) {
        appear.resume()
        return
      }
      if (idleAnimsRef.current.length > 0) {
        idleAnimsRef.current.forEach((anim) => anim.resume())
        if (idleActive) bindPointer()
        drawIdle()
        return
      }
      if (layersRef.current && !reduced && appear?.progress() === 1) {
        startIdle()
      }
    }

    const start = async () => {
      try {
        await prefetchKvRibbonAssets()
        if (cancelled) return

        const layers = await Promise.all([0, 1, 2, 3].map((i) => loadLayer(i)))
        if (cancelled) {
          layers.forEach((layer) => layer.bitmap.close())
          return
        }
        layersRef.current = layers

        if (import.meta.env.DEV) {
          console.info(
            `[kv-new] assets ready in ${(performance.now() - startedAt).toFixed(0)}ms — appear starts now`,
          )
        }

        if (reduced) {
          bakeSilhouettes(layers)
          amountsRef.current = [1, 1, 1, 1]
          idleActive = true
          if (activeRef.current) drawIdle()
          return
        }

        amountsRef.current = [0, 0, 0, 0]
        drawAppear()

        const proxy = { a0: 0, a1: 0, a2: 0, a3: 0 }
        const timeline = gsap.timeline({
          defaults: { ease: 'sine.inOut' },
          paused: !activeRef.current,
          onUpdate: () => {
            amountsRef.current = [proxy.a0, proxy.a1, proxy.a2, proxy.a3]
            drawAppear()
          },
          onComplete: startIdle,
        })
        appearTlRef.current = timeline

        ;([0, 1, 2, 3] as const).forEach((index) => {
          const { start: at, duration } = STAGGER[index]
          const key = `a${index}` as 'a0' | 'a1' | 'a2' | 'a3'
          timeline.to(proxy, { [key]: 1, duration }, at)
        })

        if (activeRef.current) timeline.play()
      } catch (error) {
        if (import.meta.env.DEV) console.warn('[kv-new] failed to start', error)
      }
    }

    const ensureStarted = () => {
      if (cancelled || startPromise) return
      startPromise = start()
    }

    controlsRef.current = { pause, resume, ensureStarted }
    if (activeRef.current) ensureStarted()

    return () => {
      cancelled = true
      idleActive = false
      controlsRef.current = null
      appearTlRef.current?.kill()
      appearTlRef.current = null
      idleAnimsRef.current.forEach((anim) => anim.kill())
      idleAnimsRef.current = []
      gsap.killTweensOf(pointer)
      unbindPointer()
      layersRef.current?.forEach((layer) => layer.bitmap.close())
      layersRef.current = null
      lightScratchRef.current = null
      contactSilhouettesRef.current = [null, null, null, null]
      diffuseSilhouettesRef.current = [null, null, null, null]
    }
  }, [reduced])

  useEffect(() => {
    const controls = controlsRef.current
    if (!controls) return
    if (active) {
      controls.ensureStarted()
      controls.resume()
    } else {
      controls.pause()
    }
  }, [active, reduced])

  return (
    <div className="hero-kv__bg kv-new" data-kv-background="new" aria-hidden="true">
      <div className="kv-new__frame">
        <div className="kv-new__stage" style={{ aspectRatio: aspect }}>
          <img src={kv1} alt="" className="kv-new__layer" draggable={false} />

          {reduced ? (
            <img src={kv2} alt="" className="kv-new__layer" draggable={false} />
          ) : (
            <canvas ref={canvasRef} className="kv-new__layer kv-new__canvas" />
          )}
        </div>
      </div>
    </div>
  )
}
