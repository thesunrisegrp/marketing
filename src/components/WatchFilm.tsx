"use client";

import { Play, X } from "lucide-react";
import { useEffect, useState } from "react";

/** A button that plays the Aurevane film full screen. */
export function WatchFilm({
  src,
  label = "Watch the film",
  className = "",
}: {
  src: string;
  label?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`inline-flex items-center gap-3 ${className}`}
      >
        <span className="flex h-12 w-12 items-center justify-center rounded-full border border-current">
          <Play className="h-4 w-4 translate-x-px" strokeWidth={1.4} />
        </span>
        <span className="text-[0.72rem] uppercase tracking-[0.24em]">
          {label}
        </span>
      </button>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="The Aurevane film"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black"
        >
          {/* biome-ignore lint/a11y/useMediaCaption: the film is silent */}
          <video
            className="max-h-full w-full"
            src={src}
            controls
            autoPlay
            playsInline
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center border border-white/40 text-white hover:bg-white/10"
            aria-label="Close the film"
          >
            <X className="h-5 w-5" strokeWidth={1.4} />
          </button>
        </div>
      )}
    </>
  );
}
