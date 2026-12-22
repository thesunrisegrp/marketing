"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { issue, type Retailer, withoutPassword } from "@/lib/retailers";
import { type DeskDesign, RetailerDesk } from "../manage/RetailerDesk";
import { readList, readWho, writeList, writeWho } from "./store";

/** The owner's desk of the review copy: the same screen, kept in the browser. */
export function PreviewDesk({ designs }: { designs: DeskDesign[] }) {
  const router = useRouter();
  const [list, setList] = useState<Retailer[] | null>(null);

  useEffect(() => {
    if (readWho()?.role === "owner") setList(readList().map(withoutPassword));
    else router.replace("/retailers");
  }, [router]);

  if (!list) return null;
  return (
    <RetailerDesk
      designs={designs}
      retailers={list}
      save={async (input, fresh) => {
        const now = readList();
        const old = now.find((r) => r.id === input.id);
        const { account, password } = await issue(input, old, fresh);
        const next = [...now.filter((r) => r.id !== account.id), account].sort(
          (a, b) => a.company.localeCompare(b.company),
        );
        writeList(next);
        return {
          retailers: next.map(withoutPassword),
          id: account.id,
          password,
        };
      }}
      remove={async (id) => {
        const next = readList().filter((r) => r.id !== id);
        writeList(next);
        return { retailers: next.map(withoutPassword) };
      }}
      signOut={() => {
        writeWho(null);
        router.push("/retailers");
      }}
    />
  );
}
