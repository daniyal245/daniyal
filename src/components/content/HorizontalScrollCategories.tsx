import { Link } from "react-router-dom";

const categories = [
    {
        name: "Dresses",
        slug: "dresses",
        image: "/images/categories/dresses/1.png",
    },
    {
        name: "Tops & Shirts",
        slug: "tops",
        image: "/images/categories/tops/1.png",
    },
    {
        name: "Party Dresses",
        slug: "party-dress",
        image: "/images/categories/party-wear/1.png",
    },
    {
        name: "Skirts",
        slug: "skirts",
        image: "/images/categories/skirts/1.png",
    },
    {
        name: "Co-ord Sets",
        slug: "co-ord-set",
        image: "/images/categories/co-ords/1.png",
    },
    {
        name: "Ethnic Wear",
        slug: "ethnic-wear",
        image: "/images/categories/ethnic-wear/1.png",
    },
];

const HorizontalScrollCategories = () => {
    return (
        <section className="w-full mb-14 px-4 md:px-8">
            {/* Section header */}
            <div className="mb-6 flex items-end justify-between">
                <div>
                    <p className="text-[10px] font-medium uppercase tracking-[0.25em] text-muted-foreground mb-1">
                        Explore
                    </p>
                    <h2 className="text-2xl md:text-3xl font-light text-foreground">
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

            {/* 2-column grid — works on both mobile & desktop, wider on md+ */}
            <div className="grid grid-cols-2 gap-x-3 gap-y-8 md:gap-x-5 md:gap-y-10">
                {categories.map((cat) => (
                    <Link
                        key={cat.slug}
                        to={`/category/${cat.slug}`}
                        className="group flex flex-col"
                    >
                        {/* Image card */}
                        <div className="relative overflow-hidden rounded-2xl bg-muted aspect-[3/4] md:aspect-[4/5]">
                            <img
                                src={cat.image}
                                alt={cat.name}
                                className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                            />
                        </div>

                        {/* Label below card */}
                        <div className="mt-3 flex items-center gap-1">
                            <span className="text-sm md:text-base font-light text-foreground group-hover:underline underline-offset-2 transition-all duration-200">
                                {cat.name}
                            </span>
                            <span className="text-sm md:text-base text-foreground opacity-70 group-hover:translate-x-1 transition-transform duration-300">
                                →
                            </span>
                        </div>
                    </Link>
                ))}
            </div>
        </section>
    );
};

export default HorizontalScrollCategories;
