import type { Metadata } from "next";
import { NotFoundPage } from "@/components/NotFoundPage";
import StoreLayout from "./(store)/layout";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <StoreLayout>
      <NotFoundPage />
    </StoreLayout>
  );
}
