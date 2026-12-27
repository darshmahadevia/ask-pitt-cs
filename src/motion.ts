import { flushSync } from "react-dom"

const reducesMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches

/**
 * Swaps the first screen and the thread. The sky lifts away or comes back down while the question box glides to
 * its new place, as set out in styles.css. Without support, or with reduced motion, the change is immediate.
 * Resolves once everything has settled.
 */
export function glide(update: () => void): Promise<void> {
  function change() {
    flushSync(update)
    window.scrollTo({ top: 0, behavior: "instant" })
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

/** About how long browsers take over a smooth scroll. Not all of them say when it ends. */
const SCROLL_MS = 500

/** Adds a turn to the thread and scrolls it to the top of the page. Resolves once it is there. */
export async function scrollToTurn(id: number, update: () => void) {
  flushSync(update)
  const still = reducesMotion()
  document
    .getElementById(`turn-${id}`)
    ?.scrollIntoView({ block: "start", behavior: still ? "instant" : "smooth" })
  if (!still) await new Promise((resolve) => setTimeout(resolve, SCROLL_MS))
}

const FOLLOW_MS = 80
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
    const { top, bottom: end } = element.getBoundingClientRect()
    // In the margin, what opened can reach further down than the words it belongs to.
    const parts = [...element.querySelectorAll(".evidence-panel")]
    const bottom = Math.max(end, ...parts.map((part) => part.getBoundingClientRect().bottom))
    const alignTop = top < ceiling || bottom - top > floor - ceiling
    const gap = alignTop ? top - ceiling : Math.max(0, bottom - floor)
    const settled = Math.abs(gap) < 1

    if (!settled) {
      const share = gap * (1 - Math.exp(-(now - previous) / FOLLOW_MS))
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
