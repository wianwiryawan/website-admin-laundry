"use client"

import { useEffect } from "react"

type Props = { message: string; setMessage: (value: string) => void }

export function Snackbar({ message, setMessage }: Props) {
  const isError = message !== "Saved"

  useEffect(() => {
    if (!message) return
    const timer = setTimeout(() => setMessage(""), isError ? 6000 : 2500)
    return () => clearTimeout(timer)
  }, [message, isError, setMessage])

  return (
    <div role="status" className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex justify-center">
      {message && (
        <div className={`pointer-events-auto flex w-full max-w-sm items-center justify-between rounded-lg py-1 pl-4 pr-1 text-white shadow-lg ${isError ? "bg-red-700" : "bg-neutral-900"}`}>
          <span className="min-w-0 break-words">{message}</span>
          <button type="button" aria-label="Close" className="size-11 shrink-0" onClick={() => setMessage("")}>✕</button>
        </div>
      )}
    </div>
  )
}