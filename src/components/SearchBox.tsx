"use client";

import { Search, Sparkles } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

export function SearchBox() {
  const params = useSearchParams();
  const router = useRouter();
  const [q, setQ] = useState(params.get("q") ?? "");
  useEffect(() => setQ(params.get("q") ?? ""), [params]);

  const submit = (ai: boolean) => {
    if (!q.trim()) return;
    router.push(
      `/search?q=${encodeURIComponent(q.trim())}${ai ? "&ai=1" : ""}`,
    );
  };

  return (
    <form
      className="mt-6 flex max-w-2xl flex-col gap-3 sm:flex-row"
      onSubmit={(e) => {
        e.preventDefault();
        submit(false);
      }}
    >
      <div className="relative flex-1">
        <Search
          className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-maroon"
          aria-hidden
        />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="field h-14 rounded-full pl-12"
          placeholder="Name, stone, shape, metal, or describe it"
          aria-label="Search designs"
          enterKeyHint="search"
        />
      </div>
      <button type="submit" className="btn btn-outline h-14">
        Search
      </button>
      <button
        type="button"
        onClick={() => submit(true)}
        className="btn btn-primary h-14"
      >
        <Sparkles className="h-4 w-4" aria-hidden /> AI stylist
      </button>
    </form>
  );
}
