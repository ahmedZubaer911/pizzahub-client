import CategoriesSection from "@/components/home/CategoriesSection";
import FeaturedMenu from "@/components/home/FeaturedMenu";
import HeroSection from "@/components/home/HeroSection";
import HowItWorks from "@/components/home/HowItWorks";
import PopularCombos from "@/components/home/PopularCombos";
import WhyChooseUs from "@/components/home/WhyChooseUs";

export default function Home() {
  return (
    <>
      <HeroSection />
      <FeaturedMenu />
      <CategoriesSection />
      <WhyChooseUs />
      <HowItWorks />
      <PopularCombos />
    </>
  );
}
