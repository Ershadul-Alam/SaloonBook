"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

const backgrounds = [
  "/hairdressing-equipment-with-copy-space.jpg",
  "/top-view-hairdressing-equipment.jpg",
];

export default function Hero() {
  const [carouselApi, setCarouselApi] = useState(null);

  useEffect(() => {
    if (!carouselApi) return;

    const intervalId = window.setInterval(() => {
      carouselApi.scrollNext();
    }, 5000);

    return () => window.clearInterval(intervalId);
  }, [carouselApi]);

  return (
    <section aria-labelledby="hero-title">
      <Carousel
        aria-label="Salon inspiration"
        opts={{ loop: true }}
        setApi={setCarouselApi}
        className="relative overflow-hidden"
      >
        <CarouselContent className="ml-0">
          {backgrounds.map((image) => (
            <CarouselItem
              key={image}
              className="relative h-[24rem] pl-0 sm:h-[28rem] lg:h-[32rem]"
            >
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: `url("${image}")` }}
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-r from-[var(--espresso)]/85 via-[var(--espresso)]/55 to-[var(--espresso)]/20"
              />
            </CarouselItem>
          ))}
        </CarouselContent>

        <div className="pointer-events-none absolute inset-0 z-10 flex items-center">
          <div className="mx-auto w-full max-w-6xl px-6 py-10 sm:px-8 sm:py-16">
            <div className="pointer-events-auto max-w-2xl text-[var(--ivory)]">
              <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-[var(--blush)]">
                Your moment, your style
              </p>
              <h1
                id="hero-title"
                className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl"
              >
                Make time for feeling your best.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-[var(--ivory)]/90 sm:text-lg sm:leading-8">
                Discover salon services that fit your style and find a little
                more time for yourself.
              </p>
              <Link
                href="/browseServices"
                className="mt-8 inline-flex h-auto items-center justify-center rounded-full bg-[var(--mauve)] px-7 py-3 text-base font-semibold text-[var(--ivory)] transition-colors hover:bg-[var(--espresso)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--blush)]"
              >
                Explore Salon Services
              </Link>
            </div>
          </div>
        </div>

        <CarouselPrevious
          aria-label="Show previous background"
          size="icon-lg"
          className="bottom-6 left-auto right-16 top-auto z-20 my-0 border-[var(--ivory)]/70 bg-[var(--espresso)]/50 text-[var(--ivory)] hover:bg-[var(--espresso)]/80 hover:text-[var(--ivory)] focus-visible:ring-[var(--blush)] sm:right-20"
        />
        <CarouselNext
          aria-label="Show next background"
          size="icon-lg"
          className="bottom-6 left-auto right-4 top-auto z-20 my-0 border-[var(--ivory)]/70 bg-[var(--espresso)]/50 text-[var(--ivory)] hover:bg-[var(--espresso)]/80 hover:text-[var(--ivory)] focus-visible:ring-[var(--blush)] sm:right-6"
        />
      </Carousel>
    </section>
  );
}