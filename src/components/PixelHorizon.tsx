import { useEffect, useRef } from "react"
import { type Area, buildScene, paintScene, type Scene } from "../pixels"

/** The side of a drawn pixel, in CSS pixels. Large screens get larger ones, for the same work in each frame. */
const pixelFor = (width: number) => (width < 1000 ? 3 : width < 1800 ? 4 : Math.ceil(width / 420))
const FRAME_MS = 1000 / 24
/** A slow device draws less often, so that drawing never takes more than a quarter of its time. */
const REST = 3
/** About how long a pixel takes to change shade, and the light to catch up with the pointer. */
const CHANGE_MS = 180
const FOLLOW_MS = 260
const ARRIVAL_MS = 1900

type Point = { x: number; y: number }

/**
 * The first screen's picture, drawn by pixels.ts. The light follows the pointer, or drifts across the tower by
 * itself. It holds still with reduced motion or when out of sight. On the first visit it rises from the ground.
 */
export function PixelHorizon({ arriving }: { arriving: boolean }) {
  const frameRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const arrivingRef = useRef(arriving)

  useEffect(() => {
    const frame = frameRef.current
    const canvas = canvasRef.current
    const stage = frame?.parentElement
    const context = canvas?.getContext("2d")
    if (!frame || !canvas || !stage || !context) return

    const stillness = matchMedia("(prefers-reduced-motion: reduce)")
    let scene: Scene | null = null
    let image: ImageData | null = null
    let known = ""
    let pixel = 4
    let visible = true
    let request = 0
    let previous = 0
    let spent = 0
    let began = arrivingRef.current && !stillness.matches ? performance.now() : -Infinity
    let pointer: Point | null = null
    let light: Point | null = null

    /** Where the light goes: to the pointer, or slowly from one side of the tower to the other. */
    function goal({ columns, rows, middle }: Scene, now: number): Point {
      if (pointer) return pointer
      const phase = now / 9000
      return {
        x: middle - Math.cos(phase) * columns * 0.2,
        y: rows * (0.34 - 0.1 * Math.sin(phase * 0.7)),
      }
    }

    function paint(now: number, ease: number) {
      if (!context || !scene || !image) return
      const target = goal(scene, stillness.matches ? 0 : now)
      const follow = ease === 1 || !light ? 1 : 1 - Math.exp(-(now - previous) / FOLLOW_MS)
      light = light
        ? { x: light.x + (target.x - light.x) * follow, y: light.y + (target.y - light.y) * follow }
        : target
      const start = performance.now()
      const arrived = Math.min(1, (now - began) / ARRIVAL_MS)
      paintScene(image.data, scene, { seconds: now / 1000, lightX: light.x, lightY: light.y, arrived }, ease)
      context.putImageData(image, 0, 0)
      spent = performance.now() - start
      previous = now
    }

    function step(now: number) {
      request = requestAnimationFrame(step)
      const elapsed = now - previous
      // A little early is fine. Otherwise a 60 Hz screen would skip every other chance.
      if (elapsed >= Math.max(FRAME_MS, spent * REST) - 4) paint(now, 1 - Math.exp(-elapsed / CHANGE_MS))
    }

    function start() {
      cancelAnimationFrame(request)
      if (stillness.matches) began = -Infinity
      if (visible && !stillness.matches) request = requestAnimationFrame(step)
    }

    /** Fits the picture to the screen, around the words on it, which move as the question box grows. */
    function fit() {
      if (!frame || !canvas || !stage || !context || frame.clientWidth === 0) return
      pixel = pixelFor(frame.clientWidth)
      const columns = Math.ceil(frame.clientWidth / pixel)
      const rows = Math.ceil(frame.clientHeight / pixel)
      const words = findWords(frame, pixel)
      const found = JSON.stringify([columns, rows, words])
      if (found === known) return
      known = found
      const resized = scene?.columns !== columns || scene.rows !== rows
      scene = buildScene(columns, rows, words, scene)
      if (resized) {
        canvas.width = columns
        canvas.height = rows
        canvas.style.width = `${columns * pixel}px`
        canvas.style.height = `${rows * pixel}px`
        image = context.createImageData(columns, rows)
        light = null
      }
      // Held still, it keeps the moment it shows, so late fonts or a longer question don't make it jump.
      if (resized || stillness.matches) paint(stillness.matches && previous > 0 ? previous : performance.now(), 1)
    }

    function track(event: PointerEvent) {
      if (!frame) return
      const { left, top } = frame.getBoundingClientRect()
      pointer = { x: (event.clientX - left) / pixel, y: (event.clientY - top) / pixel }
    }
    const release = () => {
      pointer = null
    }

    const resizing = new ResizeObserver(fit)
    for (const part of stage.children) resizing.observe(part)
    const showing = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? true
      start()
    })
    showing.observe(frame)
    stillness.addEventListener("change", start)
    stage.addEventListener("pointermove", track, { passive: true })
    stage.addEventListener("pointerdown", track, { passive: true })
    stage.addEventListener("pointerleave", release)
    stage.addEventListener("pointercancel", release)
    // Both observers deliver an initial notification before painting.

    return () => {
      cancelAnimationFrame(request)
      resizing.disconnect()
      showing.disconnect()
      stillness.removeEventListener("change", start)
      stage.removeEventListener("pointermove", track)
      stage.removeEventListener("pointerdown", track)
      stage.removeEventListener("pointerleave", release)
      stage.removeEventListener("pointercancel", release)
    }
  }, [])

  return (
    <div ref={frameRef} className="horizon" aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  )
}

/** Everything on the first screen that has to stay readable, in drawn pixels. */
function findWords(frame: HTMLElement, pixel: number): Area[] {
  const origin = frame.getBoundingClientRect()
  const found = document.querySelectorAll(
    ".masthead h1, .tagline, .help-button, .pitch > *, .ask-box, .ask-status:not(:empty), .examples-button",
  )
  return [...found].map((element) => {
    const { left, top, right, bottom } = element.getBoundingClientRect()
    return {
      left: Math.floor((left - origin.left) / pixel),
      top: Math.floor((top - origin.top) / pixel),
      right: Math.ceil((right - origin.left) / pixel),
      bottom: Math.ceil((bottom - origin.top) / pixel),
    }
  })
}
