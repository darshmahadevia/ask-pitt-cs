import { flushSync } from "react-dom"

const reducesMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches

/**
 * Applies a state change as one continuous move: whatever is on both screens travels to its new place
 * and the rest fades. The pieces are named in styles.css. Without support, or with reduced motion, the
 * change is immediate. `place` runs once the new page exists, to scroll it before it is shown.
 * Resolves once everything has settled.
 */
export function morph(update: () => void, place?: () => void): Promise<void> {
  function change() {
    flushSync(update)
    place?.()
  }
  if (!document.startViewTransition || reducesMotion()) {
    change()
    return Promise.resolve()
  }
  const transition = document.startViewTransition(change)
  // Rejects whenever a newer change cuts this one short, which is fine.
  transition.ready.catch(() => {})
  return transition.finished
}

const GLIDE_MS = 80
const OPENING_MS = 400
const LIMIT_MS = 1500

/**
 * Keeps an element in view while it opens, so scrolling and opening read as one movement. The reader
 * takes over by scrolling, touching or typing. The bar and the question box cover the edges of the
 * window, and the page's scroll padding says by how much.
 */
export function followIntoView(element: Element) {
  if (reducesMotion()) {
    requestAnimationFrame(() => element.scrollIntoView({ block: "nearest", behavior: "instant" }))
    return
  }

  const { scrollPaddingTop, scrollPaddingBottom } = getComputedStyle(document.documentElement)
  const ceiling = Number.parseFloat(scrollPaddingTop) || 0
  const floor = innerHeight - (Number.parseFloat(scrollPaddingBottom) || 0)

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
    const alignTop = top < ceiling || bottom - top > floor - ceiling
    const gap = alignTop ? top - ceiling : Math.max(0, bottom - floor)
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
