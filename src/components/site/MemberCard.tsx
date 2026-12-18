import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { safeUrl, type Member } from "@/lib/site-types";
import { NamedIcon, SocialIcon, socialLabel } from "./icons";

type CardMember = Omit<Member, "id" | "sort_order" | "active">;

export function MemberCard({ member, className }: { member: CardMember; className?: string }) {
  const style = member.accent ? ({ "--member-accent": member.accent } as CSSProperties) : undefined;
  const featured = member.card_style === "destaque" || member.card_style === "destaque-plus";
  const online = member.status === "online";
  const socials = member.socials.filter((s) => safeUrl(s.url));
  return (
    <article
      style={style}
      className={cn(
        "glass hover-card relative flex h-full flex-col items-center overflow-hidden px-5 py-7 text-center",
        featured && "border-[color-mix(in_oklab,var(--member-accent,var(--ecco-accent))_28%,transparent)]",
        className,
      )}
    >
      {member.card_style === "destaque-plus" && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 -top-24 h-48 bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--member-accent,var(--ecco-accent))_22%,transparent),transparent)]"
        />
      )}
      <div className="relative">
        <div className="size-20 overflow-hidden rounded-full border border-border bg-secondary ring-1 ring-[color-mix(in_oklab,var(--member-accent,var(--ecco-accent))_25%,transparent)] ring-offset-2 ring-offset-background">
          {member.avatar_url ? (
            <img src={member.avatar_url} alt={`Foto de ${member.name}`} loading="lazy" className="size-full object-cover" />
          ) : (
            <div className="flex size-full items-center justify-center font-display text-2xl font-bold text-muted-foreground">
              {member.name.trim().charAt(0).toUpperCase() || "?"}
            </div>
          )}
        </div>
        {member.show_status && (
          <span
            title={online ? "Online" : "Offline"}
            className={cn(
              "absolute bottom-0.5 right-0.5 size-3.5 rounded-full border-2 border-background",
              online ? "bg-online" : "bg-muted-foreground",
            )}
          />
        )}
      </div>
      <h3 className="mt-4 max-w-full truncate text-lg font-semibold text-foreground">{member.name || "Sem nome"}</h3>
      {member.role_title && (
        <span className="mt-2 rounded-full border border-border bg-secondary/60 px-3 py-1 text-xs text-foreground/85">
          {member.role_title}
        </span>
      )}
      {member.description && (
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{member.description}</p>
      )}
      {member.tags.length > 0 && (
        <ul className="mt-4 flex flex-wrap justify-center gap-1.5">
          {member.tags.map((t, i) => (
            <li
              key={`${t.label}-${i}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-border px-2.5 py-1 text-[11px] text-foreground/80"
            >
              <NamedIcon name={t.icon} className="size-3" />
              {t.label}
            </li>
          ))}
        </ul>
      )}
      {socials.length > 0 && (
        <ul className="mt-auto flex flex-wrap justify-center gap-1 pt-5">
          {socials.map((s, i) => (
            <li key={`${s.type}-${i}`}>
              <a
                href={safeUrl(s.url)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${socialLabel(s.type)} de ${member.name}`}
                className="flex size-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                <SocialIcon type={s.type} className="size-4" />
              </a>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
