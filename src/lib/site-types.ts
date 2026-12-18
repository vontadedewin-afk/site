export type Tag = { label: string; icon: string };
export type Social = { type: string; url: string };
export type Pillar = { icon: string; label: string };

export type SiteContent = {
  brand: string;
  logoUrl: string;
  badge: string;
  tagline: string;
  heroCta: string;
  aboutBadge: string;
  aboutTitle: string;
  aboutText: string;
  aboutImageUrl: string;
  aboutPillars: Pillar[];
  teamBadge: string;
  teamTitle: string;
  teamSubtitle: string;
  newsBadge: string;
  newsTitle: string;
  newsSubtitle: string;
  joinTitle: string;
  joinText: string;
  joinCta: string;
  discordUrl: string;
  contactEmail: string;
  socials: Social[];
  footerText: string;
  siteOnline: boolean;
};

export type SiteTheme = {
  background: string;
  foreground: string;
  accent: string;
  cardOpacity: number;
  cardBlur: number;
  cardRadius: number;
  backgroundImageUrl: string;
};

export type SiteEffects = {
  smoke: boolean;
  smokeIntensity: number;
  particles: boolean;
  particleAmount: number;
  glow: boolean;
  glowIntensity: number;
  animations: boolean;
  animationDuration: number;
  transitions: boolean;
  transitionDuration: number;
  entrance: "fade-up" | "fade" | "blur";
  intro: boolean;
  backgroundIntensity: number;
  cardHover: boolean;
  cardHoverIntensity: number;
  player: boolean;
  playerPosition: "bottom-left" | "bottom-right";
};

export type SiteSettings = { content: SiteContent; theme: SiteTheme; effects: SiteEffects };

export type Member = {
  id: string;
  name: string;
  role_title: string;
  description: string;
  avatar_url: string;
  tags: Tag[];
  socials: Social[];
  active: boolean;
  show_status: boolean;
  status: string;
  card_style: string;
  accent: string;
  sort_order: number;
};

export type Post = {
  id: string;
  title: string;
  body: string;
  cover_url: string;
  category: string;
  link_url: string;
  published: boolean;
  published_at: string;
};

export type Track = {
  id: string;
  title: string;
  artist: string;
  audio_url: string;
  cover_url: string;
  active: boolean;
  sort_order: number;
};

export type SiteData = { settings: SiteSettings; members: Member[]; posts: Post[]; tracks: Track[] };

export const DEFAULT_ROLES = ["Owner", "Co-Owner", "Manager", "Staff", "Developer", "Designer", "Member"];

export const DEFAULT_CONTENT: SiteContent = {
  brand: "ecco",
  logoUrl: "",
  badge: "EQUIPE ECCO",
  tagline: "Mais que uma equipe, uma família.",
  heroCta: "Conheça a equipe",
  aboutBadge: "SOBRE NÓS",
  aboutTitle: "Sobre a ecco",
  aboutText:
    "Somos uma equipe focada em evoluir juntos, compartilhar conquistas e construir uma comunidade forte. Na ecco, o respeito, o esforço e a união vêm sempre em primeiro lugar.",
  aboutImageUrl: "",
  aboutPillars: [
    { icon: "users", label: "Comunidade Unida" },
    { icon: "trophy", label: "Competitividade Real" },
    { icon: "heart", label: "Respeito Sempre" },
  ],
  teamBadge: "NOSSA EQUIPE",
  teamTitle: "Conheça o time",
  teamSubtitle: "Pessoas que fazem a ecco acontecer.",
  newsBadge: "CONTEÚDO",
  newsTitle: "Novidades da ecco",
  newsSubtitle: "Notícias, anúncios e tudo o que rola na comunidade.",
  joinTitle: "Faça parte da nossa comunidade",
  joinText: "Entre no nosso Discord e fique por dentro de tudo.",
  joinCta: "Entrar agora",
  discordUrl: "",
  contactEmail: "",
  socials: [],
  footerText: "Juntos somos mais fortes.",
  siteOnline: true,
};

export const DEFAULT_THEME: SiteTheme = {
  background: "#050505",
  foreground: "#ededed",
  accent: "#ffffff",
  cardOpacity: 4,
  cardBlur: 18,
  cardRadius: 26,
  backgroundImageUrl: "",
};

export const DEFAULT_EFFECTS: SiteEffects = {
  smoke: true,
  smokeIntensity: 70,
  particles: true,
  particleAmount: 60,
  glow: true,
  glowIntensity: 60,
  animations: true,
  animationDuration: 1.5,
  transitions: true,
  transitionDuration: 0.8,
  entrance: "fade-up",
  intro: true,
  backgroundIntensity: 70,
  cardHover: true,
  cardHoverIntensity: 80,
  player: true,
  playerPosition: "bottom-left",
};

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

/** Keeps only saved values whose type matches the default, so a bad or missing value falls back. */
function mergeDefaults<T extends object>(defaults: T, saved: unknown): T {
  if (!isRecord(saved)) return { ...defaults };
  const out: Record<string, unknown> = { ...defaults } as Record<string, unknown>;
  for (const key of Object.keys(defaults)) {
    const d = (defaults as Record<string, unknown>)[key];
    const s = saved[key];
    if (s === undefined || s === null) continue;
    if (Array.isArray(d)) {
      if (Array.isArray(s)) out[key] = s;
    } else if (typeof s === typeof d) {
      out[key] = s;
    }
  }
  return out as T;
}

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export function normalizeSettings(row: { content?: unknown; theme?: unknown; effects?: unknown } | null): SiteSettings {
  const content = mergeDefaults(DEFAULT_CONTENT, row?.content);
  content.aboutPillars = toPillars(content.aboutPillars);
  content.socials = toSocials(content.socials);
  const theme = mergeDefaults(DEFAULT_THEME, row?.theme);
  theme.cardOpacity = clamp(theme.cardOpacity, 0, 30);
  theme.cardBlur = clamp(theme.cardBlur, 0, 40);
  theme.cardRadius = clamp(theme.cardRadius, 0, 40);
  const effects = mergeDefaults(DEFAULT_EFFECTS, row?.effects);
  effects.smokeIntensity = clamp(effects.smokeIntensity, 0, 100);
  effects.particleAmount = clamp(effects.particleAmount, 0, 100);
  effects.glowIntensity = clamp(effects.glowIntensity, 0, 100);
  effects.backgroundIntensity = clamp(effects.backgroundIntensity, 0, 100);
  effects.cardHoverIntensity = clamp(effects.cardHoverIntensity, 0, 100);
  effects.animationDuration = clamp(effects.animationDuration, 0.3, 4);
  effects.transitionDuration = clamp(effects.transitionDuration, 0.2, 2);
  if (!["fade-up", "fade", "blur"].includes(effects.entrance)) effects.entrance = "fade-up";
  if (!["bottom-left", "bottom-right"].includes(effects.playerPosition)) effects.playerPosition = "bottom-left";
  return { content, theme, effects };
}

export function toTags(v: unknown): Tag[] {
  if (!Array.isArray(v)) return [];
  return v.flatMap((t) =>
    isRecord(t) && typeof t["label"] === "string" && t["label"].trim()
      ? [{ label: t["label"], icon: typeof t["icon"] === "string" ? t["icon"] : "tag" }]
      : [],
  );
}

export function toSocials(v: unknown): Social[] {
  if (!Array.isArray(v)) return [];
  return v.flatMap((t) =>
    isRecord(t) && typeof t["url"] === "string" && typeof t["type"] === "string"
      ? [{ type: t["type"], url: t["url"] }]
      : [],
  );
}

export function toPillars(v: unknown): Pillar[] {
  if (!Array.isArray(v)) return [];
  return v.flatMap((t) =>
    isRecord(t) && typeof t["label"] === "string"
      ? [{ label: t["label"], icon: typeof t["icon"] === "string" ? t["icon"] : "star" }]
      : [],
  );
}

/** Only http(s) and mailto links are ever rendered as hrefs. */
export function safeUrl(url: string): string {
  const u = url.trim();
  if (!u) return "";
  if (/^(https?:\/\/|mailto:)/i.test(u)) return u;
  if (/^[a-z][a-z0-9+.-]*:/i.test(u)) return "";
  return `https://${u}`;
}
