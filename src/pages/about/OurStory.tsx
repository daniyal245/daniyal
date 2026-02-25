import Header from "../../components/header/Header";
import Footer from "../../components/footer/Footer";
import PageHeader from "../../components/about/PageHeader";
import ContentSection from "../../components/about/ContentSection";
import ImageTextBlock from "../../components/about/ImageTextBlock";
import AboutSidebar from "../../components/about/AboutSidebar";
import AnimatedText from "../../components/animations/AnimatedText";

const OurStory = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />

      <div className="flex">
        <div className="hidden lg:block">
          <AboutSidebar />
        </div>

        <main className="w-full lg:w-[70vw] lg:ml-auto px-6">
          <PageHeader
            title="Our Story"
            subtitle="A journey of passion, craftsmanship, and timeless elegance"
          />

          <ContentSection>
            <ImageTextBlock
              image="/founders.png"
              imageAlt="Nida Chaudhary- Founder of Lavender Lily"
              title="Founded on Passion"
              content="Lavender Lily was born from a love for fashion and a desire to create pieces that make every woman feel confident, elegant, and effortlessly chic. Every design reflects our dedication to quality, comfort, and timeless style."
              imagePosition="left"
            />
          </ContentSection>

          <ContentSection title="Introduction">
            <div className="space-y-6">
              <AnimatedText animation="fadeUp" delay={0}>
                <p className="text-muted-foreground leading-relaxed text-lg font-light italic border-l-4 border-primary/20 pl-6 py-2">
                  "At Lavender Lily, we believe fashion should make you feel confident, comfortable, and effortlessly beautiful. Our collections are thoughtfully curated for women who love trendy, Pinterest-inspired styles without compromising on comfort or affordability."
                </p>
              </AnimatedText>
              <AnimatedText animation="fadeUp" delay={0.1}>
                <p className="text-muted-foreground leading-relaxed">
                  From elegant embroidered pieces to everyday printed cord sets and statement outfits, each design reflects a perfect balance of sophistication and ease. We focus on premium-quality fabrics, flattering silhouettes, and timeless designs that suit every occasion — whether it’s festive gatherings, casual outings, or special celebrations.
                </p>
              </AnimatedText>
              <AnimatedText animation="fadeUp" delay={0.2}>
                <p className="text-muted-foreground leading-relaxed">
                  Our mission is to bring you fashion that feels as good as it looks, with attention to detail and styles that stay ahead of trends. Lavender Lily is more than just clothing — it’s a community for women who embrace their individuality, express their style, and celebrate every moment with confidence.
                </p>
              </AnimatedText>
            </div>
          </ContentSection>

          <ContentSection title="Our Values">
            <div className="grid md:grid-cols-3 gap-8">
              <div className="space-y-4">
                <AnimatedText animation="fadeUp" delay={0}>
                  <h3 className="text-lg font-light text-foreground">Excellence</h3>
                </AnimatedText>
                <AnimatedText animation="fadeUp" delay={0}>
                  <p className="text-muted-foreground">
                    We pursue perfection in every detail, from the initial design concept to the final polish.
                  </p>
                </AnimatedText>
              </div>
              <div className="space-y-4">
                <AnimatedText animation="fadeUp" delay={0}>
                  <h3 className="text-lg font-light text-foreground">Authenticity</h3>
                </AnimatedText>
                <AnimatedText animation="fadeUp" delay={0}>
                  <p className="text-muted-foreground">
                    Each piece reflects genuine craftsmanship and tells an authentic story of artistry and care.
                  </p>
                </AnimatedText>
              </div>
              <div className="space-y-4">
                <AnimatedText animation="fadeUp" delay={0}>
                  <h3 className="text-lg font-light text-foreground">Innovation</h3>
                </AnimatedText>
                <AnimatedText animation="fadeUp" delay={0}>
                  <p className="text-muted-foreground">
                    We continuously evolve our designs and techniques while honoring timeless aesthetic principles.
                  </p>
                </AnimatedText>
              </div>
            </div>
          </ContentSection>
        </main>
      </div>

      <Footer />
    </div>
  );
};

export default OurStory;