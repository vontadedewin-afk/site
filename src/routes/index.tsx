import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { useEffect, useState, type CSSProperties } from "react";
import { Logo } from "@/components/site/Logo";
import { MusicPlayer } from "@/components/site/MusicPlayer";
import { About, Footer, Header, Hero, Join, News, Team } from "@/components/site/Sections";
import { siteQuery } from "@/lib/site-query";

const title = "ecco — Mais que uma equipe, uma família.";
const description = "Conheça a ecco: a equipe, as novidades da comunidade e o nosso Discord.";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(siteQuery),
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
  errorComponent: LoadError,
  notFoundComponent: () => <Message text="Página não encontrada." />,
});

function Message({ text, children }: { text: string; children?: React.ReactNode }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 px-6 text-center">
      <span className="logo-text text-5xl">ecco</span>
      <p className="text-muted-foreground">{text}</p>
      {children}
    </main>
  );
}

function LoadError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <Message text="Não foi possível carregar o site agora.">
      <button
        type="button"
        className="pill-button"
        onClick={() => {
          void router.invalidate();
          reset();
        }}
      >
        Tentar novamente
      </button>
    </Message>
  );
}

const REDUCED_KEY = "ecco:reduced-effects";

function Index() {
  const { data } = useSuspenseQuery(siteQuery);
  const { content, theme, effects } = data.settings;
  // null until the browser tells us, so server and first client render match.
  const [reduced, setReduced] = useState<boolean | null>(null);
  const [intro, setIntro] = useState(effects.intro);

  useEffect(() => {
    const saved = localStorage.getItem(REDUCED_KEY);
    setReduced(saved ? saved === "1" : window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    if (sessionStorage.getItem("ecco:intro-seen")) setIntro(false);
    else sessionStorage.setItem("ecco:intro-seen", "1");
  }, []);

  const transitions = reduced !== true && effects.transitions;

  useEffect(() => {
    document.documentElement.style.scrollBehavior = transitions ? "smooth" : "auto";
    return () => {
      document.documentElement.style.scrollBehavior = "";
    };
  }, [transitions]);

  if (!content.siteOnline) {
    return <Message text="Estamos em manutenção. Voltamos em breve." />;
  }

  const style = {
    "--background": "var(--site-background)",
    "--foreground": theme.foreground,
    "--ecco-accent": theme.accent,
    "--ecco-card": String(theme.cardOpacity / 100),
    "--ecco-blur": `${theme.cardBlur}px`,
    "--ecco-radius": `${theme.cardRadius}px`,
    "--ecco-dur": `${effects.animationDuration}s`,
    "--ecco-trans": transitions ? `${effects.transitionDuration}s` : "0s",
    "--ecco-glow": "0",
    "--ecco-hover": effects.cardHover && reduced !== true ? String(effects.cardHoverIntensity / 100) : "0",
  } as CSSProperties;

  return (
    <div
      style={style}
      data-entrance={effects.entrance}
      data-anim={reduced === true || !effects.animations ? "off" : "on"}
      className="relative min-h-screen overflow-x-clip bg-background text-foreground"
    >
      {reduced !== null && <span data-testid="site-ready" className="sr-only">Site pronto</span>}
      <Header content={content} />
      <main className="relative z-10 flex flex-col gap-20 sm:gap-24">
        <Hero content={content} glow={false} />
        <About content={content} smoke={0} animate={false} />
        <Team content={content} members={data.members} />
        <News content={content} posts={data.posts} />
        <Join content={content} />
      </main>
      <div className="relative z-10">
        <Footer
          content={content}
          reduced={reduced === true}
          onToggleReduced={() => {
            const next = !(reduced === true);
            localStorage.setItem(REDUCED_KEY, next ? "1" : "0");
            setReduced(next);
          }}
        />
      </div>
      {effects.player && <MusicPlayer tracks={data.tracks} position={effects.playerPosition} />}
      {intro && reduced !== true && (
        <div
          aria-hidden
          className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-background"
          style={{ animation: "ecco-intro-out 2.2s ease forwards" }}
        >
          <span className="text-[clamp(3rem,12vw,8rem)]" style={{ animation: "ecco-intro-logo 1.6s cubic-bezier(0.2,0.7,0.2,1) both" }}>
            <Logo brand={content.brand} logoUrl={content.logoUrl} />
          </span>
        </div>
      )}
    </div>
  );
}
