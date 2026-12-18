import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, ChevronDown, ChevronLeft, ChevronRight, Menu, Newspaper, X } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { safeUrl, type Member, type Post, type SiteContent } from "@/lib/site-types";
import { DiscordIcon, NamedIcon, SocialIcon, socialLabel } from "./icons";
import { Logo } from "./Logo";
import { MemberCard } from "./MemberCard";
import { Reveal } from "./Reveal";
import { SmokeCanvas } from "./SmokeCanvas";

const NAV = [
  { id: "inicio", label: "Início" },
  { id: "equipe", label: "Equipe" },
  { id: "sobre", label: "Sobre" },
  { id: "conteudo", label: "Conteúdo" },
  { id: "contato", label: "Contato" },
] as const;

function Badge({ children }: { children: string }) {
  return (
    <span className="chip">
      <span className="size-1.5 rounded-full bg-foreground" />
      {children}
    </span>
  );
}

/** Opens the invite, or says it is coming while no link is saved. */
export function DiscordButton({
  url,
  children,
  className,
}: {
  url: string;
  children: React.ReactNode;
  className?: string;
}) {
  const href = safeUrl(url);
  if (href) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cn("pill-button", className)}>
        {children}
      </a>
    );
  }
  return (
    <button
      type="button"
      className={cn("pill-button", className)}
      onClick={() => toast("O convite do Discord será divulgado em breve.")}
    >
      {children}
    </button>
  );
}

export function Header({ content }: { content: SiteContent }) {
  const [active, setActive] = useState<string>("inicio");
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      const mid = window.innerHeight * 0.4;
      let current = "inicio";
      for (const n of NAV) {
        const el = document.getElementById(n.id);
        if (el && el.getBoundingClientRect().top <= mid) current = n.id;
      }
      setActive(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 transition-[background-color,backdrop-filter,border-color] duration-500",
        open ? "border-b border-border bg-background" : scrolled ? "border-b border-border bg-background/85 backdrop-blur-xl" : "border-b border-transparent",
      )}
    >
      <div className="mx-auto flex h-20 max-w-[1180px] items-center justify-between gap-4 px-5 sm:px-8">
        <a href="#inicio" aria-label={`${content.brand} — início`} className="shrink-0 text-2xl">
          <Logo brand={content.brand} logoUrl={content.logoUrl} imgClassName="h-7" />
        </a>
        <nav aria-label="Principal" className="hidden items-center gap-9 md:flex">
          {NAV.map((n) => (
            <a
              key={n.id}
              href={`#${n.id}`}
              aria-current={active === n.id ? "true" : undefined}
              className={cn(
                "group relative flex items-center gap-2 text-[13px] transition-colors",
                active === n.id ? "font-semibold text-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              <span
                className={cn(
                  "size-1.5 rounded-full bg-foreground transition-all duration-500",
                  active === n.id ? "scale-100 opacity-100" : "scale-0 opacity-0",
                )}
              />
              {n.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <DiscordButton url={content.discordUrl} className="hidden px-4 py-2.5 text-xs sm:inline-flex">
            <DiscordIcon className="size-4" />
            Entrar no Discord
          </DiscordButton>
          <button
            type="button"
            aria-label={open ? "Fechar menu" : "Abrir menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="pill-button size-11 p-0 md:hidden"
          >
            {open ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </div>
      {open && (
        <nav aria-label="Menu" className="border-t border-border px-5 pb-5 pt-2 md:hidden">
          {NAV.map((n) => (
            <a
              key={n.id}
              href={`#${n.id}`}
              onClick={() => setOpen(false)}
              className={cn(
                "flex items-center gap-3 border-b border-border py-4 text-sm",
                active === n.id ? "text-foreground" : "text-muted-foreground",
              )}
            >
              <span className={cn("size-1.5 rounded-full", active === n.id ? "bg-foreground" : "bg-transparent")} />
              {n.label}
            </a>
          ))}
          <DiscordButton url={content.discordUrl} className="mt-4 w-full">
            <DiscordIcon className="size-4" />
            Entrar no Discord
          </DiscordButton>
        </nav>
      )}
    </header>
  );
}

export function Hero({ content, glow }: { content: SiteContent; glow: boolean }) {
  return (
    <section id="inicio" className="relative flex min-h-[600px] flex-col items-center justify-center px-5 pb-14 pt-32 text-center sm:min-h-[700px] sm:pb-20 sm:pt-40">
      {glow && (
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-[46%] h-[420px] w-[min(900px,95vw)] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
          style={{
            opacity: "var(--ecco-glow)",
            background: "radial-gradient(closest-side, color-mix(in oklab, var(--ecco-accent) 16%, transparent), transparent)",
          }}
        />
      )}
      <Reveal>
        <Badge>{content.badge}</Badge>
      </Reveal>
      <Reveal delay={120} className="mt-9 w-full sm:mt-10">
        <h1 className="text-[clamp(4.5rem,19vw,14rem)] font-normal leading-none">
          <Logo
            brand={content.brand}
            logoUrl={content.logoUrl}
            imgClassName="mx-auto h-[0.8em] max-w-[85vw]"
          />
        </h1>
      </Reveal>
      <Reveal delay={260}>
        <p className="mx-auto mt-7 max-w-[22ch] text-xl font-medium leading-relaxed tracking-normal text-foreground/85 sm:mt-8 sm:max-w-none sm:text-2xl sm:tracking-[0.02em]">
          {content.tagline}
        </p>
      </Reveal>
      <Reveal delay={400}>
        <a href="#equipe" className="mt-8 inline-flex min-h-12 items-center justify-center gap-3 rounded-full border border-primary bg-primary px-7 py-3.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring sm:mt-10">
          {content.heroCta}
          <ChevronDown className="size-4" />
        </a>
      </Reveal>
    </section>
  );
}

export function About({ content, smoke, animate }: { content: SiteContent; smoke: number; animate: boolean }) {
  return (
    <section id="sobre" className="scroll-mt-24 px-5 sm:px-8">
      <Reveal className="mx-auto max-w-[1180px]">
        <div className="glass grid gap-8 p-6 sm:p-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-center lg:gap-12">
          <div className="min-w-0">
            <Badge>{content.aboutBadge}</Badge>
            <h2 className="mt-5 text-4xl font-bold text-foreground sm:text-[2.75rem]">{content.aboutTitle}</h2>
            <p className="mt-5 whitespace-pre-line text-base leading-relaxed text-muted-foreground sm:text-lg">
              {content.aboutText}
            </p>
            {content.aboutPillars.length > 0 && (
              <ul className="mt-8 flex flex-wrap gap-x-8 gap-y-4 border-t border-border pt-6">
                {content.aboutPillars.map((p, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm text-muted-foreground">
                    <NamedIcon name={p.icon} className="size-6 shrink-0 text-foreground/90" />
                    <span className="max-w-[9ch] leading-snug">{p.label}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="relative aspect-[16/10] overflow-hidden rounded-[calc(var(--ecco-radius)*0.8)] border border-border bg-background">
            {content.aboutImageUrl ? (
              <img src={content.aboutImageUrl} alt="" loading="lazy" className="size-full object-cover" />
            ) : (
              <>
                {smoke > 0 && <SmokeCanvas intensity={Math.max(smoke, 55)} background={60} animate={animate} mode="contained" />}
                <div className="absolute inset-0 flex items-center justify-center text-[clamp(2.2rem,6vw,4rem)]">
                  <Logo brand={content.brand} logoUrl={content.logoUrl} className="opacity-80" imgClassName="h-[1em]" />
                </div>
              </>
            )}
            {["left-6 top-6", "right-6 top-6", "left-6 bottom-6", "right-6 bottom-6"].map((pos) => (
              <span key={pos} aria-hidden className={cn("absolute size-5 text-foreground/25", pos)}>
                <span className="absolute left-1/2 top-0 h-full w-px bg-current" />
                <span className="absolute left-0 top-1/2 h-px w-full bg-current" />
              </span>
            ))}
          </div>
        </div>
      </Reveal>
    </section>
  );
}

export function Team({ content, members }: { content: SiteContent; members: Member[] }) {
  const track = useRef<HTMLDivElement>(null);
  const [can, setCan] = useState({ prev: false, next: false });
  const update = useCallback(() => {
    const el = track.current;
    if (!el) return;
    setCan({ prev: el.scrollLeft > 4, next: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 });
  }, []);
  useEffect(() => {
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [update, members.length]);
  const scrollBy = (dir: number) => {
    const el = track.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.9, behavior: "smooth" });
  };

  return (
    <section id="equipe" className="scroll-mt-24 px-5 sm:px-8">
      <div className="mx-auto max-w-[1180px]">
        <Reveal className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4">
          <div className="min-w-0">
            <Badge>{content.teamBadge}</Badge>
            <h2 className="mt-4 text-3xl font-bold text-foreground sm:text-4xl">{content.teamTitle}</h2>
            <p className="mt-1 text-muted-foreground">{content.teamSubtitle}</p>
          </div>
          <div className="flex shrink-0 gap-3">
            <button type="button" aria-label="Membros anteriores" disabled={!can.prev} onClick={() => scrollBy(-1)} className="pill-button size-11 p-0 disabled:opacity-35">
              <ChevronLeft className="size-4" />
            </button>
            <button type="button" aria-label="Próximos membros" disabled={!can.next} onClick={() => scrollBy(1)} className="pill-button size-11 p-0 disabled:opacity-35">
              <ChevronRight className="size-4" />
            </button>
          </div>
        </Reveal>
        {members.length === 0 ? (
          <Reveal className="glass mt-8 p-10 text-center text-muted-foreground">Os membros da equipe aparecerão aqui em breve.</Reveal>
        ) : (
          <div
            ref={track}
            onScroll={update}
            className="no-scrollbar -mx-5 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-10 pt-3 sm:-mx-8 sm:px-8"
          >
            {members.map((m, i) => (
              <Reveal
                key={m.id}
                delay={Math.min(i, 6) * 90}
                className="w-[78%] shrink-0 snap-start sm:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-3rem)/4)]"
              >
                <MemberCard member={m} />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

const dateFmt = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", year: "numeric", timeZone: "America/Sao_Paulo" });

export function News({ content, posts }: { content: SiteContent; posts: Post[] }) {
  const [open, setOpen] = useState<Post | null>(null);
  return (
    <section id="conteudo" className="scroll-mt-24 px-5 sm:px-8">
      <div className="mx-auto max-w-[1180px]">
        <Reveal>
          <Badge>{content.newsBadge}</Badge>
          <h2 className="mt-4 text-3xl font-bold text-foreground sm:text-4xl">{content.newsTitle}</h2>
          <p className="mt-1 text-muted-foreground">{content.newsSubtitle}</p>
        </Reveal>
        {posts.length === 0 ? (
          <Reveal className="glass mt-8 flex flex-col items-center gap-3 p-10 text-center text-muted-foreground">
            <Newspaper className="size-6" aria-hidden />
            Nenhuma publicação por enquanto. As novidades da comunidade aparecem aqui.
          </Reveal>
        ) : (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((p, i) => (
              <Reveal key={p.id} delay={Math.min(i, 5) * 90}>
                <button
                  type="button"
                  onClick={() => setOpen(p)}
                  className="glass hover-card group flex h-full w-full flex-col overflow-hidden text-left focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-border bg-secondary/40">
                    {p.cover_url ? (
                      <img src={p.cover_url} alt="" loading="lazy" className="size-full object-cover transition-transform duration-700 group-hover:scale-105" />
                    ) : (
                      <div className="flex size-full items-center justify-center text-3xl">
                        <Logo brand={content.brand} className="opacity-40" />
                      </div>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
                      <span className="truncate rounded-full border border-border px-2.5 py-1 text-foreground/80">{p.category}</span>
                      <time dateTime={p.published_at} className="shrink-0">{dateFmt.format(new Date(p.published_at))}</time>
                    </div>
                    <h3 className="mt-4 line-clamp-2 text-lg font-semibold text-foreground">{p.title}</h3>
                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">{p.body}</p>
                    <span className="mt-auto flex items-center gap-1.5 pt-5 text-xs font-medium text-foreground/80">
                      Ler mais <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </button>
              </Reveal>
            ))}
          </div>
        )}
      </div>
      <Dialog open={open !== null} onOpenChange={(v) => !v && setOpen(null)}>
        <DialogContent className="max-h-[88vh] max-w-2xl overflow-y-auto border-border bg-popover">
          {open && (
            <>
              {open.cover_url && <img src={open.cover_url} alt="" className="aspect-[16/9] w-full rounded-lg object-cover" />}
              <DialogHeader className="text-left">
                <DialogDescription>
                  {open.category} · {dateFmt.format(new Date(open.published_at))}
                </DialogDescription>
                <DialogTitle className="text-2xl">{open.title}</DialogTitle>
              </DialogHeader>
              <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">{open.body}</p>
              {safeUrl(open.link_url) && (
                <a href={safeUrl(open.link_url)} target="_blank" rel="noopener noreferrer" className="pill-button self-start">
                  Abrir link <ArrowUpRight className="size-4" />
                </a>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}

export function Join({ content }: { content: SiteContent }) {
  const socials = content.socials.filter((s) => safeUrl(s.url));
  return (
    <section id="contato" className="scroll-mt-24 px-5 sm:px-8">
      <Reveal className="mx-auto max-w-[1180px]">
        <div className="glass relative grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-5 gap-y-6 overflow-hidden p-6 sm:flex sm:px-10 sm:py-8">
          <div
            aria-hidden
            className="pointer-events-none absolute -left-20 top-1/2 size-72 -translate-y-1/2 rounded-full blur-3xl"
            style={{ opacity: "var(--ecco-glow)", background: "radial-gradient(closest-side, color-mix(in oklab, var(--ecco-accent) 14%, transparent), transparent)" }}
          />
          <div className="relative flex size-14 shrink-0 items-center justify-center rounded-2xl border border-border bg-secondary/60 text-foreground/90">
            <DiscordIcon className="size-7" />
          </div>
          <div className="relative min-w-0 sm:flex-1">
            <h2 className="text-lg font-semibold text-foreground sm:text-xl">{content.joinTitle}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{content.joinText}</p>
          </div>
          <DiscordButton url={content.discordUrl} className="relative col-span-2 px-8 py-3.5 sm:shrink-0">
            {content.joinCta}
            <ArrowRight className="size-4" />
          </DiscordButton>
        </div>
        {(socials.length > 0 || content.contactEmail) && (
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
            {content.contactEmail && (
              <a href={`mailto:${content.contactEmail}`} className="pill-button px-4 py-2 text-xs">
                <SocialIcon type="email" className="size-4" />
                {content.contactEmail}
              </a>
            )}
            {socials.map((s, i) => (
              <a key={i} href={safeUrl(s.url)} target="_blank" rel="noopener noreferrer" aria-label={socialLabel(s.type)} className="pill-button size-10 p-0">
                <SocialIcon type={s.type} className="size-4" />
              </a>
            ))}
          </div>
        )}
      </Reveal>
    </section>
  );
}

export function Footer({ content, reduced, onToggleReduced }: { content: SiteContent; reduced: boolean; onToggleReduced: () => void }) {
  return (
    <footer className="px-5 pb-32 pt-14 text-center sm:px-8">
      <div className="flex items-center justify-center gap-6 text-xl text-muted-foreground">
        <span className="h-px w-14 bg-border" />
        <Logo brand={content.brand} logoUrl={content.logoUrl} className="opacity-60" imgClassName="h-5 opacity-60" />
        <span className="h-px w-14 bg-border" />
      </div>
      {content.footerText && <p className="mt-5 text-sm text-muted-foreground">{content.footerText}</p>}
      <button
        type="button"
        aria-pressed={reduced}
        onClick={onToggleReduced}
        className="mt-5 text-xs text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
      >
        {reduced ? "Ativar efeitos visuais" : "Reduzir efeitos visuais"}
      </button>
    </footer>
  );
}
