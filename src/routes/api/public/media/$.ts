import { createFileRoute } from "@tanstack/react-router";

// Public, read-only: serves site images and music from the private bucket.
export const Route = createFileRoute("/api/public/media/$")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const path = params._splat ?? "";
        if (!path || path.includes("..") || path.length > 300 || !/^[\w\-./]+$/.test(path)) {
          return new Response("Not found", { status: 404 });
        }
        // A guessed path must not expose an unused upload or a draft's file.
        const { fetchSiteData } = await import("@/lib/site.server");
        const site = await fetchSiteData();
        const url = `/api/public/media/${path}`;
        const referenced = [
          site.settings.content.logoUrl, site.settings.content.aboutImageUrl, site.settings.theme.backgroundImageUrl,
          ...site.members.map(m => m.avatar_url), ...site.posts.map(p => p.cover_url),
          ...site.tracks.flatMap(t => [t.audio_url, t.cover_url]),
        ].includes(url);
        if (!referenced) return new Response("Not found", { status: 404 });
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data, error } = await supabaseAdmin.storage.from("media").createSignedUrl(path, 3600);
        if (error || !data?.signedUrl) return new Response("Not found", { status: 404 });
        const publicBase = (import.meta.env["VITE_SUPABASE_URL"] as string | undefined)?.replace(/\/+$/, "");
        const signed = new URL(data.signedUrl);
        const target = publicBase ? publicBase + signed.pathname + signed.search : data.signedUrl;
        return new Response(null, {
          status: 302,
          headers: { Location: target, "Cache-Control": "public, max-age=1800" },
        });
      },
    },
  },
});
