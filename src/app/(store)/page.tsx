import { FeaturedProducts, NewArrivals } from "@/components/home/FeaturedProducts";
import { Hero } from "@/components/home/Hero";
import { BrandStrip, HowItWorks, PromoBanners, WarrantyCta, WhyUs } from "@/components/home/HomeSections";
import { ShopByCategory } from "@/components/home/ShopByCategory";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";

export default function HomePage() {
  return (
    <div className="bg-linear-to-b from-white via-brand-surface to-white">
      <Container className="space-y-14 py-6 md:space-y-20 md:py-8">
        <Hero />
        <section aria-labelledby="shop-categories">
          <SectionHeading id="shop-categories" eyebrow="Explore" title="Shop by category" href="/products" linkText="Browse everything" />
          <ShopByCategory />
        </section>
        <FeaturedProducts />
        <PromoBanners />
        <NewArrivals />
        <WhyUs />
        <BrandStrip />
        <HowItWorks />
        <WarrantyCta />
      </Container>
    </div>
  );
}
