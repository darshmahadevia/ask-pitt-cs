import { flushSync } from "react-dom"

const reducesMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches

/**
 * Applies a state change as one continuous move: whatever is on both screens travels to its new place
 * and the rest fades. The pieces are named in styles.css. Without support, or with reduced motion, the
 * change is immediate. Resolves once everything has settled.
 */
export function morph(update: () => void): Promise<void> {
  if (!document.startViewTransition || reducesMotion()) {
    update()
    return Promise.resolve()
  }
  const transition = document.startViewTransition(() => flushSync(update))
  // Rejects whenever a newer change cuts this one short, which is fine.
  transition.ready.catch(() => {})
  return transition.finished
}

const EDGE = 16
const GLIDE_MS = 80
const OPENING_MS = 400
const LIMIT_MS = 1500

/**
 * Keeps an element in view while it opens, so scrolling and opening read as one movement. The reader
 * takes over by scrolling, touching or typing.
 */
export function followIntoView(element: Element) {
  if (reducesMotion()) {
    requestAnimationFrame(() => element.scrollIntoView({ block: "nearest", behavior: "instant" }))
    return
  }

  const takeover = new AbortController()
  const { signal } = takeover
  for (const type of ["wheel", "touchstart", "pointerdown", "keydown"]) {
    addEventListener(type, () => takeover.abort(), { signal, passive: true })
  }

  const start = performance.now()
  let previous = start

  function step(now: number) {
    if (signal.aborted) return
    const { top, bottom } = element.getBoundingClientRect()
    const alignTop = top < EDGE || bottom - top > innerHeight - 2 * EDGE
    const gap = alignTop ? top - EDGE : Math.max(0, bottom - (innerHeight - EDGE))
    const settled = Math.abs(gap) < 1

    if (!settled) {
      const share = gap * (1 - Math.exp(-(now - previous) / GLIDE_MS))
      // Browsers can round away anything under a pixel, which would stall the last stretch.
      scrollBy({ top: Math.sign(gap) * Math.max(1, Math.abs(share)), behavior: "instant" })
    }
    previous = now

    const elapsed = now - start
    if (elapsed > LIMIT_MS || (settled && elapsed > OPENING_MS)) takeover.abort()
    else requestAnimationFrame(step)
  }
  requestAnimationFrame(step)
}
