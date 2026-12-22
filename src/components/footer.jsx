import Link from "next/link";

const navigationLinks = [
  { label: "Home", href: "/" },
  { label: "Browse Services", href: "/browseServices" },
  { label: "Sign In", href: "/signin" },
  { label: "Create Account", href: "/signup" },
];

const socialLinks = [
  { label: "Instagram", href: "https://www.instagram.com/" },
  { label: "Facebook", href: "https://www.facebook.com/" },
  { label: "TikTok", href: "https://www.tiktok.com/" },
];

export default function Footer() {
  return (
    <footer className="mt-auto bg-[var(--espresso)] text-[var(--ivory)]">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link
            href="/"
            className="text-xl font-bold tracking-tight text-[var(--ivory)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--blush)]"
          >
            SalonBook
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-6 text-[var(--ivory)]/75">
            Your place for a little self-care. Discover salon services and find
            time for your next feel-good moment.
          </p>
        </div>

        <nav aria-label="Footer navigation">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--blush)]">
            Explore
          </h2>
          <ul className="mt-4 space-y-3">
            {navigationLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-sm text-[var(--ivory)]/80 transition-colors hover:text-[var(--blush)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--blush)]"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--blush)]">
            Contact
          </h2>
          <address className="mt-4 space-y-3 text-sm not-italic leading-6 text-[var(--ivory)]/80">
            <p>
              <a
                href="tel:+8801700000000"
                className="hover:text-[var(--blush)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--blush)]"
              >
                +880 1700-000000
              </a>
            </p>
            <p>
              <a
                href="mailto:hello@salonbook.com"
                className="hover:text-[var(--blush)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--blush)]"
              >
                hello@salonbook.com
              </a>
            </p>
            <p>123 Beauty Lane, Dhaka, Bangladesh</p>
          </address>
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--blush)]">
            Opening Hours
          </h2>
          <p className="mt-4 text-sm leading-6 text-[var(--ivory)]/80">
            Saturday–Thursday
            <br />
            10:00 AM–8:00 PM
            <br />
            Friday: 2:00 PM–8:00 PM
          </p>

          <h2 className="mt-6 text-sm font-semibold uppercase tracking-wider text-[var(--blush)]">
            Follow Us
          </h2>
          <ul aria-label="Social media" className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
            {socialLinks.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm text-[var(--ivory)]/80 transition-colors hover:text-[var(--blush)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--blush)]"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-[var(--ivory)]/20">
        <p className="mx-auto max-w-6xl px-4 py-5 text-center text-xs text-[var(--ivory)]/70 sm:px-6 sm:text-left">
          © {new Date().getFullYear()} SalonBook. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
