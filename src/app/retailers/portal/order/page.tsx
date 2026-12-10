import type { Metadata } from "next";
import { OrderSheet } from "./OrderSheet";

export const metadata: Metadata = { title: "Order Sheet" };

export default function OrderPage() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 lg:px-10">
      <p className="eyebrow">Order sheet</p>
      <h1 className="mt-3 font-display text-4xl">Your trade order</h1>
      <OrderSheet />
    </div>
  );
}
