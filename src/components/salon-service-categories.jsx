import Link from "next/link";

const SERVICE_CATEGORIES = [
  "Haircut & Styling",
  "Facial & Skincare",
  "Hair Coloring",
  "Hair Treatment",
  "Nail Care",
  "Massage & Spa",
];

export default function SalonServiceCategories() {
  return (
    <section
      aria-labelledby="service-categories-title"
      className="bg-[var(--ivory)] px-4 pb-12 text-[var(--espresso)] sm:px-6 sm:pb-16"
    >
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 text-center">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.18em] text-[var(--mauve)]">
            Find the right service
          </p>
          <h2
            id="service-categories-title"
            className="text-3xl font-bold tracking-tight sm:text-4xl"
          >
            Salon Service Categories
          </h2>
        </header>

        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICE_CATEGORIES.map((category) => (
            <li key={category}>
              <Link
                href={{
                  pathname: "/browseServices",
                  query: { category },
                }}
                className="group flex min-h-24 items-center justify-between rounded-xl border border-[var(--blush)] bg-[var(--ivory)] px-5 py-4 font-semibold text-[var(--espresso)] shadow-sm transition-colors hover:border-[var(--mauve)] hover:bg-[var(--blush)]/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mauve)]"
              >
                <span>{category}</span>
                <span
                  aria-hidden="true"
                  className="text-xl text-[var(--mauve)] transition-transform group-hover:translate-x-1"
                >
                  &rarr;
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
