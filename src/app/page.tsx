import CategoriesSection from "@/components/home/CategoriesSection";
import FeaturedMenu from "@/components/home/FeaturedMenu";
import HeroSection from "@/components/home/HeroSection";
import WhyChooseUs from "@/components/home/WhyChooseUs";

export default function Home() {
  return (
    <>
      <HeroSection />
      <FeaturedMenu />
      <CategoriesSection />
      <WhyChooseUs />
    </>
  );
}
