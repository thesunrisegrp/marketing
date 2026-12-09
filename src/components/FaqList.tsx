import { Plus } from "lucide-react";

export function FaqList({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="mt-10 divide-y divide-line border-y border-line">
      {items.map((f) => (
        <details key={f.q} className="group py-2">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 text-left font-display text-xl [&::-webkit-details-marker]:hidden">
            {f.q}
            <Plus
              className="h-5 w-5 shrink-0 text-maroon transition-transform group-open:rotate-45"
              aria-hidden
            />
          </summary>
          <p className="pb-4 pr-8 leading-relaxed text-muted">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
