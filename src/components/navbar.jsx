"use client";

import { useState } from "react";
import Link from "next/link";

const publicRoutes = [
  { label: "Home", href: "/" },
  { label: "Browse Services", href: "/browseServices" },
  { label: "Sign In", href: "/signin" },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="border-b border-[var(--blush)] bg-[var(--ivory)] text-[var(--espresso)]">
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
          <Link
            href="/signup"
            className="rounded-md bg-[var(--mauve)] px-4 py-2 text-sm font-medium text-[var(--ivory)] transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--mauve)]"
          >
            Sign Up
          </Link>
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
            <Link
              href="/signup"
              onClick={() => setMenuOpen(false)}
              className="w-fit rounded-md bg-[var(--mauve)] px-4 py-2 text-sm font-medium text-[var(--ivory)] hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--mauve)]"
            >
              Sign Up
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
