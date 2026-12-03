DROP TRIGGER IF EXISTS on_auth_user_created_admin ON auth.users;
--> statement-breakpoint
DROP FUNCTION IF EXISTS public.assign_first_admin();
