import { Link } from "react-router-dom";
import AnimatedImage from "../animations/AnimatedImage";
import AnimatedText from "../animations/AnimatedText";

const LargeHero = () => {
  return (
    <section className="w-full mb-16 px-6">
      <Link to="/category/party-dress" className="block group">
        <div className="w-full overflow-hidden">
          <AnimatedImage
            src="/images/categories/party-wear/1.png"
            alt="Modern clothing collection"
            className="w-full h-auto transition-transform duration-700 group-hover:scale-[1.02]"
            animation="fadeIn"
            delay={0}
          />
        </div>
        <div className="mt-4">
          <AnimatedText animation="fadeUp" delay={0}>
            <h2 className="text-sm font-normal text-foreground mb-1 group-hover:underline">
              Modern Elegance
            </h2>
          </AnimatedText>
          <AnimatedText animation="fadeUp" delay={0}>
            <p className="text-sm font-light text-foreground">
              Contemporary clothing crafted with timeless elegance
            </p>
          </AnimatedText>
        </div>
      </Link>
    </section>
  );
};

export default LargeHero;