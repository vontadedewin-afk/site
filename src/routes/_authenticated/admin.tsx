import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { AdminPanel } from "@/components/admin/AdminPanel";
export const Route = createFileRoute("/_authenticated/admin")({
  validateSearch: z.object({ tab: z.string().optional() }),
  head: () => ({ meta: [{ title: "Painel administrativo — ecco" }, { name: "robots", content: "noindex" }, { name: "description", content: "Gerenciamento da comunidade ecco." }] }),
  component: AdminPanel,
});
