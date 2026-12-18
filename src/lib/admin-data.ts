import { supabase } from "@/integrations/supabase/client";
import { normalizeSettings, toTags, toSocials } from "./site-types";
import { queryOptions } from "@tanstack/react-query";
export const adminQuery = queryOptions({ queryKey: ["admin-data"], queryFn: async () => {
  const [settings, members, posts, tracks] = await Promise.all([
    supabase.from("site_settings").select("*").eq("id", 1).single(),
    supabase.from("members").select("*").order("sort_order").order("id").limit(200),
    supabase.from("posts").select("*").order("published_at", { ascending: false }).limit(100),
    supabase.from("tracks").select("*").order("sort_order").order("id").limit(100),
  ]);
  const error = settings.error || members.error || posts.error || tracks.error;
  if (error) throw error;
  return { settings: normalizeSettings(settings.data), members: (members.data ?? []).map(m => ({ ...m, tags: toTags(m.tags), socials: toSocials(m.socials) })), posts: posts.data ?? [], tracks: tracks.data ?? [] };
}});
