import { Suspense } from "react";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";

export default function RootLayout({ children }) {
  return (
    <>
      <Navbar />
      <Suspense
        fallback={
          <div
            role="status"
            className="flex-1 py-12 text-center text-sm text-[var(--espresso)]/75"
          >
            Loading page...
          </div>
        }
      >
        {children}
      </Suspense>
      <Footer />
    </>
  );
}
