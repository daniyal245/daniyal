import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";

const slides = [
    {
        id: 1,
        image: "/images/hero/banner1.png",
        fallbackBg: "#d4a8e8",
        headline: "NEW ARRIVAL",
        subheadline: "Discount 10% Off",
        tagline: "Use code FIRST10",
        cta: "Shop Now",
        ctaLink: "/category/dresses",
    },
    {
        id: 2,
        image: "/images/hero/banner2.png",
        fallbackBg: "#c9a0e0",
        headline: "SUMMER EDIT",
        subheadline: "Shop The New Season",
        tagline: "Fresh styles just dropped",
        cta: "Explore",
        ctaLink: "/category/skirts",
    },
    {
        id: 3,
        image: "/images/hero/banner3.png",
        fallbackBg: "#bfa3d4",
        headline: "BESTSELLERS",
        subheadline: "Most Loved Styles",
        tagline: "Discover what everyone is wearing",
        cta: "Shop Now",
        ctaLink: "/category/party-dress",
    },
];

const HeroBannerCarousel = () => {
    // Start on slide index 1 (banner2) which has a real image
    const [current, setCurrent] = useState(1);
    const [isTransitioning, setIsTransitioning] = useState(false);
    const [imageErrors, setImageErrors] = useState<Record<number, boolean>>({});

    const goTo = useCallback(
        (index: number) => {
            if (isTransitioning) return;
            setIsTransitioning(true);
            setTimeout(() => {
                setCurrent(index);
                setIsTransitioning(false);
            }, 300);
        },
        [isTransitioning]
    );

    const prev = () => goTo((current - 1 + slides.length) % slides.length);
    const next = useCallback(
        () => goTo((current + 1) % slides.length),
        [current, goTo]
    );

    useEffect(() => {
        const timer = setInterval(next, 5000);
        return () => clearInterval(timer);
    }, [next]);

    const handleImageError = (id: number) => {
        setImageErrors((prev) => ({ ...prev, [id]: true }));
    };

    return (
        <section className="w-full mb-10 relative overflow-hidden" style={{ aspectRatio: "21/7", minHeight: "180px" }}>
            {/* Slides */}
            {slides.map((slide, i) => (
                <div
                    key={slide.id}
                    className="absolute inset-0 transition-opacity duration-700 ease-in-out"
                    style={{ opacity: i === current ? 1 : 0, zIndex: i === current ? 1 : 0 }}
                >
                    {!imageErrors[slide.id] ? (
                        <img
                            src={slide.image}
                            alt={slide.headline}
                            className="w-full h-full object-cover"
                            onError={() => handleImageError(slide.id)}
                        />
                    ) : (
                        /* Fallback gradient slide when image not found */
                        <div
                            className="w-full h-full flex items-center"
                            style={{
                                background: `linear-gradient(135deg, ${slide.fallbackBg} 0%, #e8d5f5 60%, #f3eafc 100%)`,
                            }}
                        >
                            <div className="flex-1 flex justify-center">
                                {/* Decorative polaroid stack placeholder */}
                                <div className="relative w-52 h-44">
                                    <div className="absolute -rotate-6 top-4 left-0 w-32 h-36 bg-white shadow-md rounded-sm" />
                                    <div className="absolute rotate-3 top-2 left-10 w-32 h-36 bg-white shadow-md rounded-sm" />
                                    <div className="absolute -rotate-1 top-0 left-6 w-32 h-36 bg-gray-100 shadow-lg rounded-sm" />
                                </div>
                            </div>
                            <div className="flex-1 flex flex-col items-start justify-center pr-10 gap-2">
                                <h2
                                    className="text-4xl md:text-5xl font-light tracking-widest text-white"
                                    style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                                >
                                    {slide.headline}
                                </h2>
                                <p className="text-lg font-light text-white/90 tracking-wide">{slide.subheadline}</p>
                                <p className="text-sm font-light text-white/75 tracking-wider">{slide.tagline}</p>
                                <Link
                                    to={slide.ctaLink}
                                    className="mt-3 px-6 py-2 border border-white text-white text-xs tracking-widest hover:bg-white hover:text-purple-700 transition-all duration-300"
                                >
                                    {slide.cta}
                                </Link>
                            </div>
                        </div>
                    )}
                </div>
            ))}

            {/* Prev / Next arrows */}
            <button
                onClick={prev}
                aria-label="Previous slide"
                className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white/30 backdrop-blur-sm flex items-center justify-center hover:bg-white/60 transition-all duration-200 border border-white/20"
            >
                <ChevronLeft className="w-4 h-4 text-white" />
            </button>
            <button
                onClick={next}
                aria-label="Next slide"
                className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white/30 backdrop-blur-sm flex items-center justify-center hover:bg-white/60 transition-all duration-200 border border-white/20"
            >
                <ChevronRight className="w-4 h-4 text-white" />
            </button>

            {/* Dot indicators */}
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex gap-2">
                {slides.map((_, i) => (
                    <button
                        key={i}
                        onClick={() => goTo(i)}
                        aria-label={`Go to slide ${i + 1}`}
                        className="transition-all duration-300"
                        style={{
                            width: i === current ? "20px" : "6px",
                            height: "6px",
                            borderRadius: "3px",
                            background: "white",
                            opacity: i === current ? 1 : 0.5,
                            border: "none",
                            padding: 0,
                            cursor: "pointer",
                        }}
                    />
                ))}
            </div>
        </section>
    );
};

export default HeroBannerCarousel;
