import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { MarketNotice } from "@/components/MarketNotice";
import { Toast } from "@/components/Toast";

export default function StoreLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-white focus:px-4 focus:py-2"
      >
        Skip to content
      </a>
      <Header />
      <MarketNotice />
      <main id="main">{children}</main>
      <Footer />
      <Toast />
    </>
  );
}
