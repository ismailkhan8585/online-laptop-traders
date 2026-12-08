import { FeaturedProducts } from "@/components/home/FeaturedProducts";
import { Hero } from "@/components/home/Hero";
import { ShopByCategory } from "@/components/home/ShopByCategory";
import { Container } from "@/components/ui/Container";

export default function HomePage() {
  return (
    <Container className="py-6 md:py-8">
      <Hero />
      <div className="mt-6 md:mt-8">
        <ShopByCategory />
      </div>
      <div className="mt-10 space-y-10">
        <FeaturedProducts />
      </div>
    </Container>
  );
}
