import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Pagination from "./Pagination";
import ProductCard from "./ProductCard";
import AnimatedSection from "../animations/AnimatedSection";
import { supabase } from "@/integrations/supabase/client";

interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  sale_price?: number | null;
  stock_quantity?: number;
  image_url: string | null;
  second_image_url?: string | null;
  images?: string[];
  is_new?: boolean;
  is_pre_order?: boolean;
  is_limited_edition?: boolean;
  slug: string;
  material?: string | null;
}

import { FilterState } from "./FilterSortBar";

interface ProductGridProps {
  category?: string;
  sortBy?: string;
  onCountChange?: (count: number) => void;
  filters?: FilterState;
}

// Products should be fetched from Supabase based on category filter
const ProductGrid = ({ category, sortBy = "featured", onCountChange, filters }: ProductGridProps) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchParams] = useSearchParams();
  const searchTerm = searchParams.get("search");
  const itemsPerPage = 12;

  useEffect(() => {
    // Reset to first page when category, sort, search or filters change
    setCurrentPage(1);
  }, [category, sortBy, filters, searchTerm]);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        // Determine if we are filtering by a specific category that needs an inner join
        const hasActiveCategoryFilter = filters && filters.categories.length > 0;
        const isSpecialCategory = category === 'new-arrivals' || category === 'new-in' || category === 'pre-orders' || category === 'limited-edition';
        const isGeneralShop = category === 'shop' || !category;
        const isFilteringByCategorySlug = !isGeneralShop && !isSpecialCategory;
        const needsInnerJoin = isFilteringByCategorySlug || hasActiveCategoryFilter;

        let categoryId = null;
        if (isFilteringByCategorySlug) {
          // Normalize the slug from URL: "ethnic-wear" -> "ethnic wear"
          const urlSlug = category!.toLowerCase();
          const normalizedUrlName = urlSlug.replace(/-/g, ' ');

          // Fetch categories to find the matching one
          const { data: categoriesData } = await supabase
            .from('categories')
            .select('id, slug, name');

          const matchingCategory = categoriesData?.find(cat => {
            const dbSlug = cat.slug.trim().toLowerCase();
            const dbName = cat.name.trim().toLowerCase();
            return dbSlug === urlSlug || 
                   dbName === urlSlug || 
                   dbName === normalizedUrlName ||
                   (urlSlug.includes('ethnic') && dbName.includes('ethnic'));
          });

          if (matchingCategory) {
            categoryId = matchingCategory.id;
          }
        }

        let query = supabase
          .from('products')
          .select(needsInnerJoin ? '*, categories!inner(name, slug)' : '*, categories(name, slug)');

        // Handle special "New In" filters
        if (category === 'new-arrivals' || category === 'new-in') {
          query = query.eq('is_new', true);
        } else if (category === 'pre-orders') {
          query = query.eq('is_pre_order', true);
        } else if (category === 'limited-edition') {
          query = query.eq('is_limited_edition', true);
        } else if (isFilteringByCategorySlug) {
          if (categoryId) {
            query = query.eq('category_id', categoryId);
          } else {
            // Fallback for cases where category metadata fetch failed or no exact match
            const originalSlug = decodeURIComponent(category!).trim();
            query = query.or(`slug.ilike.%${originalSlug}%,name.ilike.%${originalSlug}%`, { foreignTable: 'categories' });
          }
        }

        // Apply filters from FilterSortBar at DB level
        if (filters) {
          if (filters.categories.length > 0) {
            query = query.in('categories.name', filters.categories);
          }

          if (filters.priceRanges.length > 0) {
            // Price filtering logic moved to DB
            const priceFilters = filters.priceRanges.map(range => {
              if (range === "Under AED 100") return { min: 0, max: 99.99 };
              if (range === "AED 100 - AED 200") return { min: 100, max: 200 };
              if (range === "AED 200 - AED 500") return { min: 200, max: 500 };
              if (range === "AED 500+") return { min: 500.01, max: 1000000 };
              return null;
            }).filter(Boolean);

            if (priceFilters.length > 0) {
              const minPrice = Math.min(...priceFilters.map(r => r!.min));
              const maxPrice = Math.max(...priceFilters.map(r => r!.max));
              query = query.gte('price', minPrice).lte('price', maxPrice);
            }
          }
        }

        // Apply search filter if present
        if (searchTerm) {
          query = query.ilike('name', `%${searchTerm}%`);
        }

        // Apply sorting
        switch (sortBy) {
          case 'price-low':
            query = query.order('price', { ascending: true });
            break;
          case 'price-high':
            query = query.order('price', { ascending: false });
            break;
          case 'newest':
            query = query.order('created_at', { ascending: false });
            break;
          case 'name':
            query = query.order('name', { ascending: true });
            break;
          default:
            query = query.order('created_at', { ascending: false });
        }

        const { data, error } = await query;

        if (error) {
          console.error('Error fetching products:', error);
          setProducts([]);
          if (onCountChange) onCountChange(0);
        } else {
          const transformedProducts = (data || []).map((product: any) => ({
            id: product.id,
            name: product.name,
            category: product.categories?.name || 'Uncategorized',
            price: product.price,
            sale_price: product.sale_price || null,
            stock_quantity: product.stock_quantity ?? 0,
            image_url: product.image_url,
            second_image_url: product.second_image_url || null,
            images: product.images || (product.image_url ? [product.image_url] : []),
            is_new: product.is_new || false,
            is_pre_order: product.is_pre_order || false,
            is_limited_edition: product.is_limited_edition || false,
            slug: product.slug,
            material: product.material || null
          }));

          setProducts(transformedProducts);
          if (onCountChange) onCountChange(transformedProducts.length);
        }
      } catch (error) {
        console.error('Error fetching products:', error);
        setProducts([]);
        if (onCountChange) onCountChange(0);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [category, sortBy, filters, searchTerm]);

  // Scroll to top when page changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentPage]);

  // Recalculate these for the render section
  const hasActiveCategoryFilter = filters && filters.categories.length > 0;
  const isSpecialCategory = category === 'new-arrivals' || category === 'new-in' || category === 'pre-orders' || category === 'limited-edition';
  const isGeneralShop = category === 'shop' || !category;

  // Calculate paginated products
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentProducts = products.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(products.length / itemsPerPage);

  if (loading) {
    return (
      <section className="w-full px-6 md:px-10 mb-16">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-5 gap-y-10 md:gap-x-7 md:gap-y-12">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="aspect-[3/4] bg-secondary/30 mb-4"></div>
              <div className="space-y-2 px-0.5">
                <div className="h-3 bg-secondary/30 rounded w-1/3"></div>
                <div className="h-4 bg-secondary/30 rounded w-3/4"></div>
                <div className="h-3 bg-secondary/30 rounded w-1/4"></div>
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section className="w-full px-6 md:px-10 mb-16">
      {isGeneralShop && !hasActiveCategoryFilter ? (
        <div className="space-y-16">
          {Object.entries(
            products.reduce((acc, product) => {
              const catName = product.category.trim();
              if (!acc[catName]) acc[catName] = [];
              acc[catName].push(product);
              return acc;
            }, {} as Record<string, Product[]>)
          ).map(([catName, catProducts]) => (
            <div key={catName} className="space-y-8">
              <div className="flex items-center justify-between border-b border-border/40 pb-4">
                <h2 className="text-xl font-light tracking-widest uppercase">{catName}</h2>
                <span className="text-xs text-muted-foreground uppercase tracking-widest">{catProducts.length} items</span>
              </div>
              <AnimatedSection animation="fadeUp" stagger={0.04} className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-5 gap-y-10 md:gap-x-7 md:gap-y-12">
                {catProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    id={product.id}
                    name={product.name}
                    category={product.category}
                    price={product.price}
                    sale_price={product.sale_price}
                    stock_quantity={product.stock_quantity}
                    image_url={product.image_url}
                    second_image_url={product.second_image_url}
                    images={product.images}
                    is_new={product.is_new}
                    is_pre_order={product.is_pre_order}
                    is_limited_edition={product.is_limited_edition}
                    slug={product.slug}
                  />
                ))}
              </AnimatedSection>
            </div>
          ))}
          {products.length === 0 && (
            <div className="col-span-full text-center py-20">
              <p className="text-muted-foreground text-sm tracking-wider">No products found.</p>
            </div>
          )}
        </div>
      ) : (
        <AnimatedSection animation="fadeUp" stagger={0.04} className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-5 gap-y-10 md:gap-x-7 md:gap-y-12">
          {currentProducts.length === 0 ? (
            <div className="col-span-full text-center py-20">
              <p className="text-muted-foreground text-sm tracking-wider">No products found.</p>
            </div>
          ) : (
            currentProducts.map((product) => (
              <ProductCard
                key={product.id}
                id={product.id}
                name={product.name}
                category={product.category}
                price={product.price}
                sale_price={product.sale_price}
                stock_quantity={product.stock_quantity}
                image_url={product.image_url}
                second_image_url={product.second_image_url}
                images={product.images}
                is_new={product.is_new}
                is_pre_order={product.is_pre_order}
                is_limited_edition={product.is_limited_edition}
                slug={product.slug}
              />
            ))
          )}
        </AnimatedSection>
      )}

      {totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      )}
    </section>
  );
};

export default ProductGrid;