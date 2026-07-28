"use client";

import { useEffect, useRef, useState } from "react";

function formatClock(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

/** A single countdown timer. Remounts (via `key`) whenever the active step changes, so only one runs at a time. */
export default function StepTimer({ seconds }: { seconds: number }) {
  const [remaining, setRemaining] = useState(seconds);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!running) return;
    intervalRef.current = setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          setRunning(false);
          return 0;
        }
        return r - 1;
      });
    }, 1000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [running]);

  const done = remaining === 0;

  return (
    <div
      className={`flex items-center gap-3 rounded-lg border px-4 py-3 ${
        done ? "border-amber-600 bg-amber-50" : "border-stone-200 bg-white"
      }`}
    >
      <span className="font-mono text-2xl tabular-nums text-stone-900">{formatClock(remaining)}</span>
      {done ? (
        <span className="text-sm font-medium text-amber-700">Time&rsquo;s up!</span>
      ) : (
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="rounded-full bg-amber-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-amber-700"
          >
            {running ? "Pause" : remaining === seconds ? "Start" : "Resume"}
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setRemaining(seconds);
            }}
            className="rounded-full px-3 py-1.5 text-sm font-medium text-stone-500 hover:bg-stone-100"
          >
            Reset
          </button>
        </div>
      )}
    </div>
  );
}
