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
    <button type="button" className="button quiet copy" data-state={state} onClick={copy}>
      <span className="icon-swap">
        <CopyIcon />
        <CheckIcon />
      </span>
      <span className="copy-word" aria-live="polite">{{ ready: "Copy", copied: "Copied", failed: "Couldn't copy" }[state]}</span>
    </button>
  )
}
