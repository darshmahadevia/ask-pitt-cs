import { useEffect, useRef } from "react"
import { type Horizon, paintHorizon } from "../pixels"

/** The side of a drawn pixel, in CSS pixels. */
const PIXEL = 4
const FRAME_MS = 1000 / 24
/** About how long a pixel takes to change shade. */
const CHANGE_MS = 180

/** The foot of the first screen, where blue dissolves into the page. It holds still with reduced motion or when out of sight. */
export function PixelHorizon() {
  const frameRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const frame = frameRef.current
    const canvas = canvasRef.current
    const context = canvas?.getContext("2d")
    if (!frame || !canvas || !context) return

    const stillness = matchMedia("(prefers-reduced-motion: reduce)")
    let horizon: Horizon | null = null
    let image: ImageData | null = null
    let visible = true
    let request = 0
    let previous = 0

    function paint(now: number, ease: number) {
      if (!context || !horizon || !image) return
      paintHorizon(image.data, horizon, now / 1000, ease)
      context.putImageData(image, 0, 0)
      previous = now
    }

    function step(now: number) {
      request = requestAnimationFrame(step)
      const elapsed = now - previous
      // A little early is fine. Otherwise a 60 Hz screen would skip every other chance.
      if (elapsed >= FRAME_MS - 4) paint(now, 1 - Math.exp(-elapsed / CHANGE_MS))
    }

    function start() {
      cancelAnimationFrame(request)
      if (visible && !stillness.matches) request = requestAnimationFrame(step)
    }

    /** Fits the pixels to the screen and finds where the words are, which moves as the question box grows. */
    function fit() {
      if (!frame || !canvas || !context) return
      const stage = frame.parentElement
      const box = stage?.querySelector<HTMLElement>(".ask-box")
      const last = stage?.lastElementChild
      const columns = Math.ceil(frame.clientWidth / PIXEL)
      const rows = Math.ceil(frame.clientHeight / PIXEL)
      if (!box || !(last instanceof HTMLElement) || columns === 0 || rows === 0) return

      const wordsEnd = last.offsetTop + last.offsetHeight
      const resized = horizon?.columns !== columns || horizon.rows !== rows
      const updated = {
        columns,
        rows,
        clear: Math.max(1, Math.floor((frame.clientHeight - wordsEnd) / PIXEL) - 1),
        column: Math.ceil(box.offsetWidth / PIXEL),
      }
      if (!resized && updated.column === horizon?.column && updated.clear === horizon.clear) return
      horizon = updated
      // Held still, it keeps the moment it shows, so late fonts or a longer question don't make it jump.
      const moment = stillness.matches && previous > 0 ? previous : performance.now()
      if (!resized) {
        if (stillness.matches) paint(moment, 1)
        return
      }
      canvas.width = columns
      canvas.height = rows
      canvas.style.width = `${columns * PIXEL}px`
      canvas.style.height = `${rows * PIXEL}px`
      image = context.createImageData(columns, rows)
      paint(moment, 1)
    }

    const resizing = new ResizeObserver(fit)
    for (const part of frame.parentElement?.children ?? []) resizing.observe(part)
    const showing = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? true
      start()
    })
    showing.observe(frame)
    stillness.addEventListener("change", start)
    // Both observers deliver an initial notification before painting.

    return () => {
      cancelAnimationFrame(request)
      resizing.disconnect()
      showing.disconnect()
      stillness.removeEventListener("change", start)
    }
  }, [])

  return (
    <div ref={frameRef} className="horizon" aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  )
}
