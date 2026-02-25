import { Link } from "react-router-dom";

const categories = [
    {
        name: "Dresses",
        slug: "dresses",
        image: "/images/categories/dresses/1.png",
        description: "Elegant for every occasion",
        objectPosition: "center top",
    },
    {
        name: "Tops & Shirts",
        slug: "tops",
        image: "/images/categories/tops/1.png",
        description: "Everyday chic",
        objectPosition: "center top",
    },
    {
        name: "Party Dresses",
        slug: "party-dress",
        image: "/images/categories/party-wear/1.png",
        description: "Shine at every event",
        objectPosition: "center top",
    },
    {
        name: "Skirts",
        slug: "skirts",
        image: "/images/categories/skirts/1.png",
        description: "Feminine & versatile",
        objectPosition: "center top",
    },
    {
        name: "Co-ord Sets",
        slug: "co-ord-set",
        image: "/images/categories/co-ords/1.png",
        description: "Perfectly matched",
        objectPosition: "center top",
    },
    {
        name: "Ethnic Wear",
        slug: "ethnic-wear",
        image: "/images/categories/ethnic-wear/1.png",
        description: "Traditional elegance",
        objectPosition: "center top",
    },
];

const BentoCategories = () => {
    return (
        <section className="w-full mb-14 px-4 md:px-6">
            {/* Section header */}
            <div className="mb-6 flex items-end justify-between">
                <div>
                    <p className="text-[10px] font-medium uppercase tracking-[0.25em] text-muted-foreground mb-1">
                        Explore
                    </p>
                    <h2
                        className="text-2xl md:text-3xl font-light text-foreground"
                        style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                    >
                        Shop by Category
                    </h2>
                </div>
                <Link
                    to="/category/dresses"
                    className="text-xs font-light text-muted-foreground hover:text-foreground border-b border-muted-foreground/40 hover:border-foreground pb-0.5 transition-colors duration-200"
                >
                    View all →
                </Link>
            </div>

            {/*
        Desktop bento (md+):
        ┌──────────────┬──────────────┬────────────────────────┐
        │              │  Tops &      │   Party Dresses        │
        │   Dresses    │  Shirts      │                        │
        │   (tall)     ├──────────────┼────────────────────────┤
        │              │  Skirts      │   Co-ord Sets          │
        ├──────────────┴──────────────┴────────────────────────┤
        │               Ethnic Wear (full width)               │
        └─────────────────────────────────────────────────────-┘

        Mobile: single column stack
      */}

            {/* --- Mobile layout (hidden on md+) --- */}
            <div className="flex flex-col gap-3 md:hidden">
                {/* Dresses - portrait tall */}
                <CategoryCard cat={categories[0]} heightClass="h-[420px]" />
                {/* 2-column row */}
                <div className="grid grid-cols-2 gap-3">
                    <CategoryCard cat={categories[1]} heightClass="h-[260px]" />
                    <CategoryCard cat={categories[2]} heightClass="h-[260px]" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                    <CategoryCard cat={categories[3]} heightClass="h-[260px]" />
                    <CategoryCard cat={categories[4]} heightClass="h-[260px]" />
                </div>
                {/* Ethnic wear - wide */}
                <CategoryCard cat={categories[5]} heightClass="h-[220px]" wide />
            </div>

            {/* --- Desktop layout (md+) --- */}
            <div className="hidden md:grid grid-cols-3 gap-4">
                {/* LEFT: Dresses — tall, spans 2 rows */}
                <Link
                    to={`/category/${categories[0].slug}`}
                    className="col-span-1 row-span-2 group relative overflow-hidden rounded-2xl"
                    style={{ height: "580px" }}
                >
                    <img
                        src={categories[0].image}
                        alt={categories[0].name}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        style={{ objectPosition: categories[0].objectPosition }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                    <div className="absolute bottom-0 left-0 p-5">
                        <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-white/70 mb-1">
                            {categories[0].description}
                        </p>
                        <h3
                            className="text-2xl font-light text-white"
                            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                        >
                            {categories[0].name}
                        </h3>
                    </div>
                    <div className="absolute inset-0 rounded-2xl ring-0 group-hover:ring-2 ring-white/40 transition-all duration-300" />
                </Link>

                {/* RIGHT GRID: 2×2 cards, each 280px tall */}
                {categories.slice(1, 5).map((cat) => (
                    <Link
                        key={cat.slug}
                        to={`/category/${cat.slug}`}
                        className="col-span-1 group relative overflow-hidden rounded-2xl"
                        style={{ height: "280px" }}
                    >
                        <img
                            src={cat.image}
                            alt={cat.name}
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                            style={{ objectPosition: cat.objectPosition }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/5 to-transparent" />
                        <div className="absolute bottom-0 left-0 p-4">
                            <h3
                                className="text-lg font-light text-white"
                                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                            >
                                {cat.name}
                            </h3>
                            <p className="text-[10px] font-light text-white/65">{cat.description}</p>
                        </div>
                        <div className="absolute inset-0 rounded-2xl ring-0 group-hover:ring-2 ring-white/40 transition-all duration-300" />
                    </Link>
                ))}

                {/* BOTTOM: Ethnic Wear — full 3 cols wide */}
                <Link
                    to={`/category/${categories[5].slug}`}
                    className="col-span-3 group relative overflow-hidden rounded-2xl"
                    style={{ height: "240px" }}
                >
                    <img
                        src={categories[5].image}
                        alt={categories[5].name}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        style={{ objectPosition: "center 20%" }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-black/20 to-transparent" />
                    <div className="absolute bottom-0 left-0 p-5">
                        <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-white/70 mb-1">
                            {categories[5].description}
                        </p>
                        <h3
                            className="text-2xl font-light text-white"
                            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                        >
                            {categories[5].name}
                        </h3>
                    </div>
                    <div className="absolute inset-0 rounded-2xl ring-0 group-hover:ring-2 ring-white/40 transition-all duration-300" />
                </Link>
            </div>
        </section>
    );
};

/* Reusable card for mobile layout */
const CategoryCard = ({
    cat,
    heightClass,
    wide = false,
}: {
    cat: (typeof categories)[0];
    heightClass: string;
    wide?: boolean;
}) => (
    <Link
        to={`/category/${cat.slug}`}
        className={`group relative overflow-hidden rounded-2xl ${heightClass} ${wide ? "w-full" : ""}`}
    >
        <img
            src={cat.image}
            alt={cat.name}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            style={{ objectPosition: cat.objectPosition }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
        <div className="absolute bottom-0 left-0 p-4">
            <h3
                className="text-lg font-light text-white"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
            >
                {cat.name}
            </h3>
        </div>
        <div className="absolute inset-0 rounded-2xl ring-0 group-hover:ring-2 ring-white/40 transition-all duration-300" />
    </Link>
);

export default BentoCategories;
