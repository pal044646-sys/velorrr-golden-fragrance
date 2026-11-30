-- Set-only variants track bottle inventory. The storefront prices the complete sets.
INSERT INTO public.product_variants (product_id, size_label, price_paise, stock, sort_order)
SELECT p.id, s.size_label, 0, 0, s.sort_order
FROM public.products p
CROSS JOIN (VALUES ('30 ml', 3), ('10 ml', 4)) AS s(size_label, sort_order)
WHERE p.slug IN ('royal-oud', 'velvet-rose', 'midnight-noir', 'golden-aura', 'ocean-veil')
  AND NOT EXISTS (
    SELECT 1 FROM public.product_variants v
    WHERE v.product_id = p.id AND v.size_label = s.size_label
  );
