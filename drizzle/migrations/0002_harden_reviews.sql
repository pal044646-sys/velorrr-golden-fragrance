DROP POLICY IF EXISTS "Anyone can post a review" ON public.customer_reviews;
CREATE POLICY "Anyone can post a valid review" ON public.customer_reviews FOR INSERT TO anon, authenticated
WITH CHECK (
  rating BETWEEN 1 AND 5
  AND char_length(btrim(name)) BETWEEN 1 AND 60
  AND char_length(btrim(text)) BETWEEN 5 AND 600
  AND (city IS NULL OR char_length(city) <= 60)
  AND (product IS NULL OR char_length(product) <= 60)
  AND text !~* '(https?://|www\.)'
  AND created_at >= now() - interval '1 minute' AND created_at <= now() + interval '1 minute'
);