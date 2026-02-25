-- Add sale_price to products table
ALTER TABLE public.products ADD COLUMN sale_price DECIMAL(10,2);

-- Also add a comment for documentation
COMMENT ON COLUMN public.products.sale_price IS 'Discounted price of the product';
