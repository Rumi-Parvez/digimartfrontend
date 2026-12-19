import { CategoriesSection } from "@/components/home/categories-section";
import { CategoryProductsSection } from "@/components/home/category-products-section";
import { CreatorsSection } from "@/components/home/creators-section";
import { DarwinAiSection } from "@/components/home/darwin-ai-section";
import { FeaturedProductsSection } from "@/components/home/featured-products-section";
import { FreeAssetsSection } from "@/components/home/free-assets-section";
import { HeroSection } from "@/components/home/hero-section";
import { HowItWorksSection } from "@/components/home/how-it-works-section";
import { SellerCtaSection } from "@/components/home/seller-cta-section";
import { TestimonialsSection } from "@/components/home/testimonials-section";
import { ToolsMarqueeSection } from "@/components/home/tools-marquee-section";
import { TrendingRecentSection } from "@/components/home/trending-recent-section";
import { WhyChooseSection } from "@/components/home/why-choose-section";
import { WorkflowsSection } from "@/components/home/workflows-section";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-[#0a0a0a]">
      <Navbar />
      <main className="flex flex-1 flex-col">
        <HeroSection />
        
        <CategoriesSection />
        <TrendingRecentSection />
         <FeaturedProductsSection />
        <WhyChooseSection />
        
        <DarwinAiSection />
        
        <ToolsMarqueeSection />
        
        <CategoryProductsSection />
        <FreeAssetsSection />
       
        <WorkflowsSection />
        <HowItWorksSection />
        <CreatorsSection />
        <TestimonialsSection />
        <SellerCtaSection />
      </main>
      <Footer />
    </div>
  );
}
