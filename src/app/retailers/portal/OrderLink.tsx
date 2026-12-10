"use client";

import Link from "next/link";
import { useTradeOrder } from "./TradeOrder";

export function OrderLink() {
  const { lines } = useTradeOrder();
  const pcs = lines.reduce((n, l) => n + l.qty, 0);
  return (
    <Link href="/retailers/portal/order" className="hover:text-maroon">
      Order sheet{pcs ? ` (${pcs} pcs)` : ""}
    </Link>
  );
}
