"use client";

import { Check } from "lucide-react";
import { useStore } from "./StoreProvider";

export function Toast() {
  const { toast } = useStore();
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-6 z-[80] flex justify-center px-4"
    >
      {toast && (
        <div className="animate-fade-up flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm text-white shadow-xl">
          <Check className="h-4 w-4 text-gold-light" aria-hidden />
          {toast}
        </div>
      )}
    </div>
  );
}
