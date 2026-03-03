import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";

const slides = [
    {
        id: 1,
        image: "/images/hero/banner2.png",
        link: "/category/dresses",
    },
    {
        id: 2,
        image: "/images/hero/banner3.png",
        link: "/category/tops",
    },
];

const HeroBannerCarousel = () => {
    const [current, setCurrent] = useState(0);
    const [isTransitioning, setIsTransitioning] = useState(false);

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

    return (
        <section className="w-full mb-10 relative overflow-hidden bg-muted">
            {/* Aspect ratio container wrapper - using 3/1 to match the actual image dimensions and prevent any cropping */}
            <div className="relative w-full aspect-[3/1]">
                {/* Slides */}
                {slides.map((slide, i) => (
                    <div
                        key={slide.id}
                        className="absolute inset-0 transition-opacity duration-700 ease-in-out"
                        style={{ opacity: i === current ? 1 : 0, zIndex: i === current ? 1 : 0 }}
                    >
                        <Link to={slide.link} className="block w-full h-full">
                            <img
                                src={slide.image}
                                alt={`Banner ${slide.id}`}
                                className="w-full h-full object-cover object-center"
                            />
                        </Link>
                    </div>
                ))}
            </div>

            {/* Prev / Next arrows */}
            <button
                onClick={prev}
                aria-label="Previous slide"
                className="absolute left-3 md:left-6 top-1/2 -translate-y-1/2 z-10 w-9 h-9 md:w-12 md:h-12 rounded-full bg-white/40 backdrop-blur-md flex items-center justify-center hover:bg-white/80 transition-all duration-300 shadow-sm border border-white/50 group"
            >
                <ChevronLeft className="w-4 h-4 md:w-6 md:h-6 text-gray-800 group-hover:text-black" />
            </button>
            <button
                onClick={next}
                aria-label="Next slide"
                className="absolute right-3 md:right-6 top-1/2 -translate-y-1/2 z-10 w-9 h-9 md:w-12 md:h-12 rounded-full bg-white/40 backdrop-blur-md flex items-center justify-center hover:bg-white/80 transition-all duration-300 shadow-sm border border-white/50 group"
            >
                <ChevronRight className="w-4 h-4 md:w-6 md:h-6 text-gray-800 group-hover:text-black" />
            </button>

            {/* Dot indicators */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex gap-2.5">
                {slides.map((_, i) => (
                    <button
                        key={i}
                        onClick={() => goTo(i)}
                        aria-label={`Go to slide ${i + 1}`}
                        className="transition-all duration-300"
                        style={{
                            width: i === current ? "32px" : "8px",
                            height: "8px",
                            borderRadius: "4px",
                            background: "white",
                            opacity: i === current ? 1 : 0.6,
                            border: "none",
                            padding: 0,
                            cursor: "pointer",
                            boxShadow: "0 2px 4px rgba(0,0,0,0.15)"
                        }}
                    />
                ))}
            </div>
        </section>
    );
};

export default HeroBannerCarousel;
