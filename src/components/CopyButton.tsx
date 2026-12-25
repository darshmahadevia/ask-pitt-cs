import { useEffect, useState } from "react"
import { CheckIcon, CopyIcon } from "./Icons"

const RESET_MS = 2000

export function CopyButton({ text }: { text: string }) {
  const [state, setState] = useState<"ready" | "copied" | "failed">("ready")

  useEffect(() => {
    if (state === "ready") return
    const timer = setTimeout(() => setState("ready"), RESET_MS)
    return () => clearTimeout(timer)
  }, [state])

  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setState("copied")
    } catch {
      setState("failed")
    }
  }

  return (
    <button type="button" className="copy" onClick={copy}>
      {state === "copied" ? <CheckIcon /> : <CopyIcon />}
      <span aria-live="polite">{{ ready: "Copy answer", copied: "Copied", failed: "Couldn't copy" }[state]}</span>
    </button>
  )
}
