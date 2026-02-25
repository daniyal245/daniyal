import Header from "../components/header/Header";
import Footer from "../components/footer/Footer";
import HeroBannerCarousel from "../components/content/HeroBannerCarousel";
import HorizontalScrollCategories from "../components/content/HorizontalScrollCategories";
import ProductCarousel from "../components/content/ProductCarousel";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="pt-2">
        {/* 1. Hero banner carousel */}
        <HeroBannerCarousel />

        {/* 2. Horizontal scroll categories */}
        <HorizontalScrollCategories />

        {/* 3. Featured products */}
        <ProductCarousel />
      </main>

      <Footer />
    </div>
  );
};

export default Index;
