import Hero from "@/components/hero";
import FeaturedSalonServices from "@/components/featured-salon-services";
import SalonServiceCategories from "@/components/salon-service-categories";

export default function Home() {
  return (
    <main>
      <Hero />
      <FeaturedSalonServices />
      <SalonServiceCategories />
    </main>
  );
}
