-- Create coupons table
CREATE TABLE IF NOT EXISTS coupons (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code TEXT UNIQUE NOT NULL,
    discount_percentage NUMERIC NOT NULL CHECK (discount_percentage > 0 AND discount_percentage <= 100),
    is_active BOOLEAN DEFAULT true,
    expires_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Add RLS policies for coupons
ALTER TABLE coupons ENABLE ROW LEVEL SECURITY;

-- Allow anyone to read active coupons (to validate during checkout)
CREATE POLICY "Anyone can read coupons" 
ON coupons FOR SELECT 
USING (is_active = true AND (expires_at IS NULL OR expires_at > now()));

-- Allow admins full access to coupons
CREATE POLICY "Admins can manage coupons" 
ON coupons FOR ALL 
USING (
    EXISTS (
        SELECT 1 FROM user_roles
        WHERE user_roles.user_id = auth.uid()
        AND user_roles.role = 'admin'
    )
);
