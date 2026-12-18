import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { normalizeSettings, toSocials, toTags, type SiteData } from "./site-types";

function publicClient() {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  return createClient<Database>(process.env["SUPABASE_URL"]!, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

export async function fetchSiteData(): Promise<SiteData> {
  const sb = publicClient();
  const [settings, members, posts, tracks] = await Promise.all([
    sb.from("site_settings").select("content, theme, effects").eq("id", 1).maybeSingle(),
    sb
      .from("members")
      .select("id,name,role_title,description,avatar_url,tags,socials,active,show_status,status,card_style,accent,sort_order")
      .eq("active", true)
      .order("sort_order")
      .order("created_at")
      .limit(200),
    sb
      .from("posts")
      .select("id,title,body,cover_url,category,link_url,published,published_at")
      .eq("published", true)
      .order("published_at", { ascending: false })
      .limit(24),
    sb
      .from("tracks")
      .select("id,title,artist,audio_url,cover_url,active,sort_order")
      .eq("active", true)
      .order("sort_order")
      .order("created_at")
      .limit(100),
  ]);
  const err = settings.error ?? members.error ?? posts.error ?? tracks.error;
  if (err) {
    console.error("[site] load failed", err);
    throw new Error("Não foi possível carregar o site.");
  }
  return {
    settings: normalizeSettings(settings.data),
    members: (members.data ?? []).map((m) => ({ ...m, tags: toTags(m.tags), socials: toSocials(m.socials) })),
    posts: posts.data ?? [],
    tracks: tracks.data ?? [],
  };
}

type Result = { ok: true } | { ok: false; error: string };

async function createAdminUser(email: string, password: string): Promise<Result> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const created = await supabaseAdmin.auth.admin.createUser({ email, password, email_confirm: true });
  if (created.error || !created.data.user) {
    console.error("[admin] create user failed", created.error);
    const msg = created.error?.message ?? "";
    if (/already|registered|exists/i.test(msg)) return { ok: false, error: "Este e-mail já está cadastrado." };
    if (/password/i.test(msg)) return { ok: false, error: "Senha fraca demais. Escolha outra senha." };
    return { ok: false, error: "Não foi possível criar a conta." };
  }
  const role = await supabaseAdmin.from("user_roles").insert({ user_id: created.data.user.id, role: "admin" });
  if (role.error) {
    console.error("[admin] role insert failed", role.error);
    await supabaseAdmin.auth.admin.deleteUser(created.data.user.id);
    return { ok: false, error: "Não foi possível criar a conta." };
  }
  return { ok: true };
}

export async function addAdminAccount(email: string, password: string): Promise<Result> {
  return createAdminUser(email, password);
}
