"use client";

import { useEffect, useRef, useState } from "react";

type Status = "idle" | "copied" | "failed";

/**
 * Copies the email address, with visible and announced feedback.
 * Falls back gracefully when the Clipboard API is unavailable or denied:
 * the address stays selectable and the message says how to copy it.
 */
export function CopyEmail({ email }: { email: string }) {
  const [status, setStatus] = useState<Status>("idle");
  const timer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    },
    [],
  );

  const copy = async () => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(email);
      ok = true;
    } catch {
      ok = false;
    }
    setStatus(ok ? "copied" : "failed");
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStatus("idle"), 2400);
  };

  return (
    <span className="relative inline-flex items-center gap-3">
      <button
        type="button"
        onClick={copy}
        data-cursor={status === "copied" ? "Copied" : "Copy"}
        className="press label inline-flex min-h-11 items-center gap-2 rounded-full border border-line-strong px-4 text-text transition-colors duration-300 hover:border-accent-soft hover:text-accent-soft"
      >
        <svg aria-hidden viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.6">
          {status === "copied" ? (
            <path d="m5 12.5 4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" />
          ) : (
            <>
              <rect x="8" y="8" width="12" height="12" rx="2" />
              <path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" />
            </>
          )}
        </svg>
        {status === "copied" ? "Copied" : "Copy email"}
      </button>
      <span role="status" aria-live="polite" className="label text-accent-soft">
        {status === "copied" && <span className="sr-only">Email address copied to the clipboard</span>}
        {status === "failed" && "Copy unavailable — select the address instead"}
      </span>
    </span>
  );
}
