ALTER TABLE public.store_settings ALTER COLUMN business_name SET DEFAULT 'Ittrafa';
--> statement-breakpoint
UPDATE public.store_settings
SET business_name = 'Ittrafa'
WHERE lower(btrim(business_name)) IN ('velorrr', 'vellorrr');
--> statement-breakpoint
ALTER TABLE public.orders ALTER COLUMN order_number
SET DEFAULT ('ITT-' || nextval('public.order_number_seq'::regclass)::text);
