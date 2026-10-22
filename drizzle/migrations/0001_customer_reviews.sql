CREATE TABLE public.customer_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 60),
  city text CHECK (city IS NULL OR char_length(city) <= 60),
  product text CHECK (product IS NULL OR char_length(product) <= 60),
  rating int NOT NULL CHECK (rating BETWEEN 1 AND 5),
  text text NOT NULL CHECK (char_length(text) BETWEEN 5 AND 600),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.customer_reviews TO anon, authenticated;
GRANT ALL ON public.customer_reviews TO service_role;
ALTER TABLE public.customer_reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read reviews" ON public.customer_reviews FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Anyone can post a review" ON public.customer_reviews FOR INSERT TO anon, authenticated WITH CHECK (true);