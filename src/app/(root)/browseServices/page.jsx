"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const CATEGORIES = [
  "Haircut & Styling",
  "Facial & Skincare",
  "Hair Coloring",
  "Hair Treatment",
  "Nail Care",
  "Massage & Spa",
];

export default function BrowseServicesPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const selectedCategory = searchParams.get("category") || "";
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    let isActive = true;

    async function loadServices() {
      setLoading(true);
      setError("");

      try {
        const apiBaseUri = process.env.NEXT_PUBLIC_SERVER_BASE_URI;
        if (!apiBaseUri) {
          throw new Error(
            "Server base URI (NEXT_PUBLIC_SERVER_BASE_URI) is not configured."
          );
        }

        const servicesUrl = selectedCategory
          ? `${apiBaseUri}/services?${new URLSearchParams({ category: selectedCategory }).toString()}`
          : `${apiBaseUri}/services`;

        const response = await fetch(servicesUrl, {
          cache: "no-store",
        });
        if (!response.ok) {
          throw new Error(`Failed to load services (${response.status}).`);
        }

        const data = await response.json();
        if (
          !Array.isArray(data) ||
          data.some((service) => !service || service._id == null)
        ) {
          throw new Error("The services response has an unexpected format.");
        }

        if (isActive) {
          setServices(data);
        }
      } catch (loadError) {
        if (isActive) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Something went wrong while loading services."
          );
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    }

    loadServices();
    return () => {
      isActive = false;
    };
  }, [reloadCount, selectedCategory]);

  return (
    <main className="min-h-full bg-[var(--ivory)] px-4 py-10 text-[var(--espresso)] sm:px-6 sm:py-14">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 text-center sm:mb-10">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.18em] text-[var(--mauve)]">
            SalonBook
          </p>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Explore our services
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-[var(--espresso)]/75 sm:text-base">
            Find the right salon service for your next moment of self-care.
          </p>
        </header>

        <div className="mb-6 flex items-center justify-end gap-2">
          <label
            htmlFor="category-filter"
            className="text-sm font-medium text-[var(--espresso)]"
          >
            Filter by category
          </label>
          <select
            id="category-filter"
            value={selectedCategory}
            onChange={(e) => {
              const nextCategory = e.target.value;
              const params = new URLSearchParams(searchParams.toString());
              if (nextCategory) {
                params.set("category", nextCategory);
              } else {
                params.delete("category");
              }
              const query = params.toString();
              router.replace(query ? `${pathname}?${query}` : pathname);
            }}
            className="rounded-md border border-[var(--blush)] bg-[var(--ivory)] px-3 py-1.5 text-sm text-[var(--espresso)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mauve)]"
          >
            <option value="">All Categories</option>
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-6 rounded-lg border border-[var(--mauve)] bg-[var(--blush)]/20 p-4 text-center"
          >
            <p className="text-sm">{error}</p>
            <Button
              type="button"
              variant="outline"
              className="mt-3 border-[var(--mauve)] text-[var(--espresso)] hover:bg-[var(--blush)]/30"
              onClick={() => setReloadCount((count) => count + 1)}
            >
              Try again
            </Button>
          </div>
        )}

        {loading ? (
          <p
            role="status"
            className="py-12 text-center text-sm text-[var(--espresso)]/75"
          >
            Loading services...
          </p>
        ) : services.length === 0 && !error ? (
          <p className="rounded-xl border border-[var(--blush)] bg-[var(--ivory)] px-4 py-12 text-center text-sm text-[var(--espresso)]/75">
            No services are available right now. Please check back soon.
          </p>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <Link
                key={service._id}
                href={`/browseServices/${encodeURIComponent(service._id)}`}
                aria-label={`View ${service.serviceName || "service"} details`}
                className="block h-full rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--mauve)]"
              >
                <Card className="h-full border border-[var(--blush)] bg-[var(--ivory)] text-[var(--espresso)] shadow-sm transition-shadow hover:shadow-md">
                  {service.image ? (
                    <img
                      src={service.image}
                      alt={service.serviceName || "Salon service"}
                      className="h-52 w-full object-cover"
                    />
                  ) : (
                    <div
                      aria-hidden="true"
                      className="flex h-52 items-center justify-center bg-[var(--blush)]/25 text-sm font-medium text-[var(--espresso)]/70"
                    >
                      Salon service
                    </div>
                  )}
                  <CardHeader className="gap-2">
                    <span className="w-fit rounded-full bg-[var(--sage)]/20 px-3 py-1 text-xs font-medium text-[var(--espresso)]">
                      {service.category || "Salon service"}
                    </span>
                    <CardTitle className="text-lg font-semibold text-[var(--espresso)]">
                      {service.serviceName || "Untitled service"}
                    </CardTitle>
                    <CardDescription className="line-clamp-3 leading-6 text-[var(--espresso)]/75">
                      {service.description || "Details coming soon."}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="mt-auto flex items-center justify-between border-t border-[var(--blush)] pt-4">
                    <p className="font-semibold text-[var(--mauve)]">
                      {Number.isFinite(Number(service.price))
                        ? `$${Number(service.price).toFixed(2)}`
                        : service.price || "Price unavailable"}
                    </p>
                    <p className="text-sm text-[var(--espresso)]/75">
                      {service.duration
                        ? `${service.duration} min`
                        : "Duration unavailable"}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}