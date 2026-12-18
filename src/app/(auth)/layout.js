import Link from "next/link";

export default function AuthLayout({ children }) {
  return (
    <div className="relative min-h-screen bg-[var(--ivory)] text-[var(--espresso)]">
      <header className="absolute inset-x-0 top-0 px-4 py-6 sm:px-8">
        <Link
          href="/"
          className="text-lg font-bold tracking-tight text-[var(--espresso)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--mauve)]"
        >
          SalonBook
        </Link>
      </header>
      {children}
    </div>
  );
}