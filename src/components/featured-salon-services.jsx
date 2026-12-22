"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

export default function FeaturedSalonServices() {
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

        const response = await fetch(`${apiBaseUri}/services`, {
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
          setServices(
            data.filter(
              (service) =>
                String(service.status || "active").toLowerCase() === "active"
            )
          );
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
  }, [reloadCount]);

  return (
    <section
      aria-labelledby="featured-services-title"
      className="bg-[var(--ivory)] px-4 py-12 text-[var(--espresso)] sm:px-6 sm:py-16"
    >
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 flex flex-col gap-3 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-[0.18em] text-[var(--mauve)]">
              Find your next favorite
            </p>
            <h2
              id="featured-services-title"
              className="text-3xl font-bold tracking-tight sm:text-4xl"
            >
              Featured Salon Services
            </h2>
          </div>
          <p className="max-w-xl text-sm leading-6 text-[var(--espresso)]/75 sm:text-base">
            Explore our active services and find the right fit for your next
            self-care moment.
          </p>
        </header>

        {error ? (
          <div
            role="alert"
            className="rounded-xl border border-[var(--mauve)] bg-[var(--blush)]/20 p-6 text-center"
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
        ) : loading ? (
          <p
            role="status"
            className="py-12 text-center text-sm text-[var(--espresso)]/75"
          >
            Loading featured services...
          </p>
        ) : services.length === 0 ? (
          <p className="rounded-xl border border-[var(--blush)] px-4 py-12 text-center text-sm text-[var(--espresso)]/75">
            No active services are available right now. Please check back soon.
          </p>
        ) : (
          <Carousel
            aria-label="Featured active salon services"
            opts={{ align: "start", loop: true }}
            className="px-1"
          >
            <CarouselContent className="ml-0">
              {services.map((service) => (
                <CarouselItem
                  key={service._id}
                  className="pl-4 sm:basis-1/2 lg:basis-1/3"
                >
                  <Card className="h-full border border-[var(--blush)] bg-gradient-to-br from-[var(--ivory)] via-[var(--blush)]/20 to-[var(--ivory)] text-[var(--espresso)] shadow-sm">
                    {service.image ? (
                      <img
                        src={service.image}
                        alt={service.serviceName || "Salon service"}
                        className="h-48 w-full object-cover"
                      />
                    ) : (
                      <div
                        aria-hidden="true"
                        className="flex h-48 items-center justify-center bg-[var(--blush)]/25 text-sm font-medium text-[var(--espresso)]/70"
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
                      <CardDescription className="line-clamp-3 min-h-[4.5rem] leading-6 text-[var(--espresso)]/75">
                        {service.description || "Details coming soon."}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="mt-auto space-y-4">
                      <dl className="flex items-center justify-between border-t border-[var(--blush)] pt-4">
                        <div>
                          <dt className="text-xs text-[var(--espresso)]/65">
                            Price
                          </dt>
                          <dd className="font-semibold text-[var(--mauve)]">
                            {Number.isFinite(Number(service.price))
                              ? `$${Number(service.price).toFixed(2)}`
                              : service.price || "Price unavailable"}
                          </dd>
                        </div>
                        <div className="text-right">
                          <dt className="text-xs text-[var(--espresso)]/65">
                            Duration
                          </dt>
                          <dd className="text-sm font-medium">
                            {service.duration
                              ? `${service.duration} min`
                              : "Unavailable"}
                          </dd>
                        </div>
                      </dl>
                      <Link
                        href={`/browseServices/${encodeURIComponent(service._id)}`}
                        className="inline-flex h-8 w-full items-center justify-center rounded-lg bg-[var(--mauve)] px-2.5 text-sm font-medium text-[var(--ivory)] transition-all hover:bg-[var(--espresso)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mauve)]"
                      >
                        View Details
                      </Link>
                    </CardContent>
                  </Card>
                </CarouselItem>
              ))}
            </CarouselContent>
            <div
              role="group"
              aria-label="Featured services carousel controls"
              className="mt-5 flex justify-center gap-4"
            >
              <CarouselPrevious
                aria-label="Show previous featured service"
                size="icon-lg"
                className="static my-0 size-11 border border-[var(--mauve)] bg-[var(--espresso)] text-[var(--ivory)] shadow-md hover:bg-[var(--mauve)] hover:text-[var(--ivory)] focus-visible:ring-[var(--mauve)] disabled:opacity-80"
              />
              <CarouselNext
                aria-label="Show next featured service"
                size="icon-lg"
                className="static my-0 size-11 border border-[var(--mauve)] bg-[var(--espresso)] text-[var(--ivory)] shadow-md hover:bg-[var(--mauve)] hover:text-[var(--ivory)] focus-visible:ring-[var(--mauve)] disabled:opacity-80"
              />
            </div>
          </Carousel>
        )}
      </div>
    </section>
  );
}
