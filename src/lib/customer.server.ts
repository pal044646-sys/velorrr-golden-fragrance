import { getRequestHeader } from "@tanstack/react-start/server";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

export function customerId(optional?: false): Promise<string>;
export function customerId(optional: true): Promise<string | null>;
export async function customerId(optional = false) {
  const header = getRequestHeader("authorization");
  if (!header && optional) return null;
  if (!header?.startsWith("Bearer ")) throw new Error("Please sign in.");
  const { data, error } = await supabaseAdmin.auth.getUser(header.slice(7));
  if (error || !data.user || data.user.is_anonymous) throw new Error("Please sign in again.");
  return data.user.id;
}
