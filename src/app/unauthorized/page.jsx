import Link from "next/link";
import { LockKeyhole } from "lucide-react";

export const metadata = {
  title: "Unauthorized | SalonBook",
  description: "You do not have permission to access this page.",
};

export default function UnauthorizedPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--ivory)] px-4 py-12 text-[var(--espresso)]">
      <section
        aria-labelledby="unauthorized-title"
        className="w-full max-w-md rounded-xl border border-[var(--blush)] bg-[var(--ivory)] p-8 text-center shadow-sm"
      >
        <div
          aria-hidden="true"
          className="mx-auto flex size-14 items-center justify-center rounded-full bg-[var(--blush)]/40 text-[var(--mauve)]"
        >
          <LockKeyhole className="size-7" />
        </div>

        <p className="mt-6 text-sm font-semibold uppercase tracking-widest text-[var(--mauve)]">
          401
        </p>
        <h1
          id="unauthorized-title"
          className="mt-2 text-3xl font-bold tracking-tight"
        >
          Unauthorized
        </h1>
        <p className="mt-3 text-sm leading-6 text-[var(--espresso)]/80">
          You need to sign in or do not have permission to access this page.
        </p>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/signin"
            className="flex-1 rounded-md bg-[var(--mauve)] px-4 py-2.5 text-sm font-medium text-[var(--ivory)] transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mauve)]"
          >
            Sign In
          </Link>
          <Link
            href="/"
            className="flex-1 rounded-md border border-[var(--blush)] px-4 py-2.5 text-sm font-medium text-[var(--espresso)] transition-colors hover:bg-[var(--blush)]/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mauve)]"
          >
            Go Home
          </Link>
        </div>
      </section>
    </main>
  );
}