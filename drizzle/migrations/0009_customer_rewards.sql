-- Keep guest orders private until linked using both of their order credentials.
ALTER TABLE public.orders
  ADD COLUMN customer_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  ADD COLUMN reward_number integer CHECK (reward_number > 0);
--> statement-breakpoint
CREATE INDEX orders_by_customer ON public.orders(customer_id, created_at DESC);
--> statement-breakpoint
CREATE UNIQUE INDEX customer_reward_once ON public.orders(customer_id, reward_number)
  WHERE reward_number IS NOT NULL AND fulfilment_status <> 'cancelled';
--> statement-breakpoint
CREATE FUNCTION public.customer_balance(_customer uuid)
RETURNS TABLE (spent bigint, redeemed integer)
LANGUAGE sql STABLE SECURITY INVOKER SET search_path = ''
AS $$
  SELECT coalesce(sum(subtotal_paise) FILTER (WHERE reward_number IS NULL), 0),
         count(reward_number)::integer
  FROM public.orders
  WHERE customer_id = _customer AND status = 'paid' AND fulfilment_status <> 'cancelled'
$$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION public.customer_balance(uuid) FROM PUBLIC, anon, authenticated;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION public.customer_balance(uuid) TO service_role;
--> statement-breakpoint
-- One claim per transaction. The expected count also protects against a repeated click
-- when a shopper has earned several bottles. Never trust a price from the browser.
CREATE FUNCTION public.claim_bottle(_customer uuid, _variant uuid, _ship_to text, _expected integer)
RETURNS text LANGUAGE plpgsql SECURITY INVOKER SET search_path = ''
AS $$
DECLARE
  source_order public.orders%ROWTYPE;
  spent_paise bigint;
  used integer;
  slot integer;
  bottle_name text;
  new_order uuid;
  receipt text;
BEGIN
  PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(_customer::text, 0));
  SELECT * INTO source_order FROM public.orders
    WHERE customer_id = _customer AND order_number = _ship_to AND status = 'paid'
      AND fulfilment_status <> 'cancelled' AND reward_number IS NULL FOR UPDATE;
  IF NOT FOUND THEN RETURN 'address'; END IF;
  SELECT spent, redeemed INTO spent_paise, used FROM public.customer_balance(_customer);
  IF used IS DISTINCT FROM _expected OR spent_paise < (used + 1)::bigint * 500000
    THEN RETURN 'balance'; END IF;
  SELECT n INTO slot FROM pg_catalog.generate_series(1, used + 1) AS n
    WHERE NOT EXISTS (SELECT FROM public.orders WHERE customer_id = _customer
      AND reward_number = n AND fulfilment_status <> 'cancelled')
    ORDER BY n LIMIT 1;
  UPDATE public.product_variants v SET stock = v.stock - 1
    FROM public.products p
    WHERE v.id = _variant AND v.stock > 0 AND v.size_label = '30 ml'
      AND p.id = v.product_id AND p.active
      AND p.slug IN ('royal-oud','velvet-rose','midnight-noir','golden-aura','ocean-veil')
    RETURNING p.name INTO bottle_name;
  IF NOT FOUND THEN RETURN 'stock'; END IF;
  INSERT INTO public.orders (customer_id, reward_number, status, paid_at, full_name, email, phone,
    address_line1, address_line2, city, state, pincode, subtotal_paise, shipping_paise, tax_paise, total_paise)
  VALUES (_customer, slot, 'paid', now(), source_order.full_name, source_order.email, source_order.phone,
    source_order.address_line1, source_order.address_line2, source_order.city, source_order.state,
    source_order.pincode, 0, 0, 0, 0)
  RETURNING id, order_number INTO new_order, receipt;
  INSERT INTO public.order_items(order_id, variant_id, product_name, size_label, unit_price_paise, quantity)
  VALUES (new_order, _variant, bottle_name || ' (Loyalty reward)', '30 ml', 0, 1);
  RETURN receipt;
END $$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION public.claim_bottle(uuid, uuid, text, integer) FROM PUBLIC, anon, authenticated;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION public.claim_bottle(uuid, uuid, text, integer) TO service_role;
