import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { HeroSection } from "@/components/home/hero-section";
import { WhyChooseSection } from "@/components/home/why-choose-section";
import { CategoriesSection } from "@/components/home/categories-section";
import { FeaturedProductsSection } from "@/components/home/featured-products-section";
import { TrendingRecentSection } from "@/components/home/trending-recent-section";
import { CreatorsSection } from "@/components/home/creators-section";
import { TestimonialsSection } from "@/components/home/testimonials-section";
import { SellerCtaSection } from "@/components/home/seller-cta-section";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-[#0a0a0a]">
      <Navbar />
      <main className="flex flex-1 flex-col">
        <HeroSection />
        <WhyChooseSection />
        <CategoriesSection />
        <FeaturedProductsSection />
        <TrendingRecentSection />
        <CreatorsSection />
        <TestimonialsSection />
        <SellerCtaSection />
      </main>
      <Footer />
    </div>
  );
}
