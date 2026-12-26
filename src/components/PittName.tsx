import { useLayoutEffect, useRef } from "react"

const OPENING_MS = 1400
/** How much of the screen's width the name fills when the site opens, and the most it may, in pixels. */
const OPENING_SHARE = 0.62
const OPENING_MAX = 480

/**
 * Pitt's name in the headline. When the site opens it stands alone, large, in the middle of the screen, then
 * settles into its place while the rest arrives, as set out in styles.css. With reduced motion it is simply
 * there.
 */
export function PittName({ opening }: { opening: boolean }) {
  const ref = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    const name = ref.current
    if (!opening || !name || matchMedia("(prefers-reduced-motion: reduce)").matches) return

    const { left, top, width, height } = name.getBoundingClientRect()
    if (width <= 0 || height <= 0) return
    const x = innerWidth / 2 - (left + width / 2)
    const y = innerHeight * 0.44 - (top + height / 2)
    const scale = Math.min(OPENING_MAX, innerWidth * OPENING_SHARE) / width
    const middle = `translate(${x}px, ${y}px)`

    const travel = name.animate(
      [
        { opacity: 0, transform: `${middle} scale(${scale * 0.92})`, easing: "cubic-bezier(0.23, 1, 0.32, 1)" },
        { offset: 0.25, opacity: 1, transform: `${middle} scale(${scale})` },
        { offset: 0.48, transform: `${middle} scale(${scale})`, easing: "cubic-bezier(0.6, 0, 0.2, 1)" },
        { opacity: 1, transform: "none" },
      ],
      OPENING_MS,
    )
    // The path only fits the screen it was measured on, so a change of size ends it at once.
    const end = () => travel.cancel()
    addEventListener("resize", end)
    return () => {
      removeEventListener("resize", end)
      end()
    }
  }, [opening])

  return (
    <span className="pitt" ref={ref}>
      Pitt
    </span>
  )
}
