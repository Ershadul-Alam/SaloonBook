"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signOut, useSession } from "@/lib/auth-client";

const publicRoutes = [
  { label: "Home", href: "/" },
  { label: "Browse Services", href: "/browseServices" },
];

export default function Navbar() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState("");

  async function handleSignOut() {
    setSigningOut(true);
    setSignOutError("");

    try {
      const { error } = await signOut();
      if (error) {
        setSignOutError(error.message || "Unable to sign out.");
        return;
      }

      setMenuOpen(false);
      router.replace("/");
    } catch {
      setSignOutError("Unable to sign out. Please try again.");
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--blush)] bg-[var(--ivory)] text-[var(--espresso)]">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6"
      >
        <Link
          href="/"
          className="text-xl font-bold tracking-tight text-[var(--espresso)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--mauve)]"
        >
          SalonBook
        </Link>

        {/* Desktop links */}
        <div className="hidden items-center gap-6 md:flex">
          {publicRoutes.map((route) => (
            <Link
              key={route.href}
              href={route.href}
              className="text-sm font-medium text-[var(--espresso)] transition-colors hover:text-[var(--mauve)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--mauve)]"
            >
              {route.label}
            </Link>
          ))}
          {!isPending &&
            (session ? (
              <>
                <Link
                  href="/dashboard"
                  className="text-sm font-medium text-[var(--espresso)] transition-colors hover:text-[var(--mauve)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--mauve)]"
                >
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={signingOut}
                  className="rounded-md bg-[var(--mauve)] px-4 py-2 text-sm font-medium text-[var(--ivory)] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--mauve)]"
                >
                  {signingOut ? "Signing out..." : "Sign Out"}
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/signin"
                  className="text-sm font-medium text-[var(--espresso)] transition-colors hover:text-[var(--mauve)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--mauve)]"
                >
                  Sign In
                </Link>
                <Link
                  href="/signup"
                  className="rounded-md bg-[var(--mauve)] px-4 py-2 text-sm font-medium text-[var(--ivory)] transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--mauve)]"
                >
                  Sign Up
                </Link>
              </>
            ))}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          className="rounded-md border border-[var(--blush)] px-3 py-1.5 text-sm font-medium text-[var(--espresso)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mauve)] md:hidden"
        >
          {menuOpen ? "Close" : "Menu"}
        </button>
      </nav>

      {/* Mobile links */}
      {menuOpen && (
        <div
          id="mobile-menu"
          className="border-t border-[var(--blush)] bg-[var(--ivory)] px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-3">
            {publicRoutes.map((route) => (
              <Link
                key={route.href}
                href={route.href}
                onClick={() => setMenuOpen(false)}
                className="text-sm font-medium text-[var(--espresso)] hover:text-[var(--mauve)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--mauve)]"
              >
                {route.label}
              </Link>
            ))}
            {!isPending &&
            (session ? (
              <>
                <Link
                  href="/dashboard"
                  onClick={() => setMenuOpen(false)}
                  className="text-sm font-medium text-[var(--espresso)] hover:text-[var(--mauve)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--mauve)]"
                >
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={signingOut}
                  className="w-fit rounded-md bg-[var(--mauve)] px-4 py-2 text-sm font-medium text-[var(--ivory)] hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--mauve)]"
                >
                  {signingOut ? "Signing out..." : "Sign Out"}
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/signin"
                  onClick={() => setMenuOpen(false)}
                  className="text-sm font-medium text-[var(--espresso)] hover:text-[var(--mauve)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--mauve)]"
                >
                  Sign In
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setMenuOpen(false)}
                  className="w-fit rounded-md bg-[var(--mauve)] px-4 py-2 text-sm font-medium text-[var(--ivory)] hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--mauve)]"
                >
                  Sign Up
                </Link>
              </>
            ))}
          </div>
        </div>
      )}
      {signOutError && (
        <p
          role="alert"
          className="mx-auto max-w-6xl px-4 pb-3 text-sm text-[var(--espresso)] sm:px-6"
        >
          {signOutError}
        </p>
      )}
    </header>
  );
}
