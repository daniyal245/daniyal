import { useRef, useEffect, useState } from "react";
import { Link } from "react-router-dom";

const categories = [
    {
        name: "Dresses",
        slug: "dresses",
        image: "/images/categories/dresses/1.png",
        description: "Elegant for every occasion",
        accent: "#e8d5f5",
    },
    {
        name: "Tops & Shirts",
        slug: "tops",
        image: "/images/categories/tops/1.png",
        description: "Everyday chic",
        accent: "#f5d5e8",
    },
    {
        name: "Party Dresses",
        slug: "party-dress",
        image: "/images/categories/party-wear/1.png",
        description: "Shine at every event",
        accent: "#d5d5f5",
    },
    {
        name: "Skirts",
        slug: "skirts",
        image: "/images/categories/skirts/1.png",
        description: "Feminine & versatile",
        accent: "#d5f0f5",
    },
    {
        name: "Co-ord Sets",
        slug: "co-ord-set",
        image: "/images/categories/co-ords/1.png",
        description: "Perfectly matched",
        accent: "#f5ead5",
    },
    {
        name: "Ethnic Wear",
        slug: "ethnic-wear",
        image: "/images/categories/ethnic-wear/1.png",
        description: "Traditional elegance",
        accent: "#ddf5d5",
    },
];

const VISIBLE_CARDS = 2; // cards visible at once on desktop
const TOTAL_CARDS = categories.length;
// We need (TOTAL_CARDS - VISIBLE_CARDS) extra scroll lengths to traverse
// Plus 1 screen to "enter" and "exit" the section
const SCROLL_MULTIPLIER = TOTAL_CARDS - VISIBLE_CARDS; // 4 extra card-widths to scroll

const HorizontalScrollCategories = () => {
    const wrapperRef = useRef<HTMLDivElement>(null);
    const [translateX, setTranslateX] = useState(0);
    const [progress, setProgress] = useState(0);

    useEffect(() => {
        const handleScroll = () => {
            const wrapper = wrapperRef.current;
            if (!wrapper) return;

            const wrapperTop = wrapper.getBoundingClientRect().top + window.scrollY;
            const wrapperHeight = wrapper.offsetHeight;
            const viewportHeight = window.innerHeight;

            const scrolledIntoSection = window.scrollY - wrapperTop;
            const maxScroll = wrapperHeight - viewportHeight;

            if (scrolledIntoSection <= 0) {
                setTranslateX(0);
                setProgress(0);
                return;
            }

            const visibleCards = window.innerWidth < 768 ? 1 : VISIBLE_CARDS;
            const cardWidthPx = window.innerWidth / visibleCards;

            if (scrolledIntoSection >= maxScroll) {
                const totalTranslate = (TOTAL_CARDS - visibleCards) * cardWidthPx;
                setTranslateX(-totalTranslate);
                setProgress(1);
                return;
            }

            const rawProgress = scrolledIntoSection / maxScroll;
            setProgress(rawProgress);

            const totalTranslate = (TOTAL_CARDS - visibleCards) * cardWidthPx;
            setTranslateX(-(rawProgress * totalTranslate));
        };

        window.addEventListener("scroll", handleScroll, { passive: true });
        window.addEventListener("resize", handleScroll, { passive: true });
        handleScroll(); // Run once on mount
        return () => {
            window.removeEventListener("scroll", handleScroll);
            window.removeEventListener("resize", handleScroll);
        };
    }, []);

    // Active card index based on progress
    // Ensure we handle SSR safely
    const [isMobile, setIsMobile] = useState(false);
    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth < 768);
        checkMobile();
        window.addEventListener("resize", checkMobile);
        return () => window.removeEventListener("resize", checkMobile);
    }, []);

    const visibleCards = isMobile ? 1 : VISIBLE_CARDS;
    const activeIndex = Math.min(
        Math.round(progress * (TOTAL_CARDS - visibleCards)),
        TOTAL_CARDS - 1
    );

    return (
        <section
            ref={wrapperRef}
            className="relative"
            style={{ height: `${(SCROLL_MULTIPLIER + 1) * 100}vh` }}
        >
            <div className="sticky top-0 h-screen overflow-hidden flex flex-col">
                <div className="flex items-end justify-between px-4 md:px-8 pt-8 pb-5 flex-shrink-0">
                    <div>
                        <p className="text-[10px] font-medium uppercase tracking-[0.25em] text-muted-foreground mb-1">
                            Explore
                        </p>
                        <h2 className="text-2xl md:text-3xl font-light text-foreground">
                            Shop by Category
                        </h2>
                    </div>
                    <div className="flex items-center gap-2">
                        {categories.map((_, i) => (
                            <span
                                key={i}
                                className="block rounded-full transition-all duration-500"
                                style={{
                                    width: i === activeIndex ? "20px" : "6px",
                                    height: "6px",
                                    background: i === activeIndex
                                        ? "hsl(262 60% 65%)"
                                        : "hsl(262 30% 85%)",
                                }}
                            />
                        ))}
                    </div>
                </div>

                <div className="flex-1 relative overflow-hidden">
                    <div
                        className="flex h-full w-max"
                        style={{
                            transform: `translateX(${translateX}px)`,
                            transition: "transform 0.05s linear",
                            willChange: "transform",
                        }}
                    >
                        {categories.map((cat, i) => (
                            <Link
                                key={cat.slug}
                                to={`/category/${cat.slug}`}
                                className="relative flex-shrink-0 group overflow-hidden w-[100vw] md:w-[50vw]"
                            >
                                <img
                                    src={cat.image}
                                    alt={cat.name}
                                    className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                                />

                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />

                                <div className="absolute top-5 left-5">
                                    <span
                                        className="text-[11px] font-light tracking-[0.3em] text-white/60"
                                        style={{ fontFamily: "monospace" }}
                                    >
                                        {String(i + 1).padStart(2, "0")} / {String(TOTAL_CARDS).padStart(2, "0")}
                                    </span>
                                </div>

                                <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8">
                                    <p className="text-[10px] font-medium uppercase tracking-[0.25em] text-white/60 mb-2">
                                        {cat.description}
                                    </p>
                                    <div className="flex items-end justify-between">
                                        <h3 className="text-3xl md:text-4xl font-light text-white leading-tight">
                                            {cat.name}
                                        </h3>
                                        <span className="text-white/70 text-2xl group-hover:translate-x-1 transition-transform duration-300">
                                            →
                                        </span>
                                    </div>
                                </div>

                                <div className="absolute top-8 bottom-8 right-0 w-px bg-white/10" />
                            </Link>
                        ))}
                    </div>
                </div>

                {/* Scroll hint — only shown when at start */}
                <div
                    className="absolute bottom-6 right-6 flex items-center gap-2 transition-opacity duration-500"
                    style={{ opacity: progress < 0.05 ? 1 : 0 }}
                >
                    <p className="text-[10px] font-light uppercase tracking-[0.2em] text-muted-foreground">
                        Scroll to explore
                    </p>
                    <span className="text-muted-foreground text-sm animate-bounce">↓</span>
                </div>

                {/* Thin progress bar at very bottom */}
                <div className="h-[2px] bg-muted/30 flex-shrink-0">
                    <div
                        className="h-full bg-primary/60 transition-all duration-100"
                        style={{ width: `${progress * 100}%` }}
                    />
                </div>
            </div>
        </section>
    );
};

export default HorizontalScrollCategories;
