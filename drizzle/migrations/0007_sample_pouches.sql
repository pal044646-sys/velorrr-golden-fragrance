INSERT INTO public.product_variants (product_id, size_label, price_paise, stock, sort_order)
SELECT p.id, '3 ml', 30000, 0, 5
FROM public.products p
WHERE p.slug IN ('royal-oud', 'velvet-rose', 'midnight-noir', 'golden-aura', 'ocean-veil')
  AND NOT EXISTS (
    SELECT 1 FROM public.product_variants v
    WHERE v.product_id = p.id AND v.size_label = '3 ml'
  );
