import { describe, expect, it } from "vitest";
import { normalizeSettings, safeUrl, toTags } from "@/lib/site-types";
describe("ecco rules", () => {
  it("keeps Discord unset until the owner supplies a link", () => { expect(normalizeSettings(null).content.discordUrl).toBe(""); });
  it("preserves disabled effects in saved settings", () => { const s = normalizeSettings({ effects: { smoke: false, particles: false, animations: false, player: false } }); expect(s.effects.smoke).toBe(false); expect(s.effects.particles).toBe(false); expect(s.effects.animations).toBe(false); expect(s.effects.player).toBe(false); });
  it("does not allow unsafe social links", () => { expect(safeUrl("javascript:alert(1)")).toBe(""); expect(safeUrl("https://discord.gg/ecco")).toBe("https://discord.gg/ecco"); });
  it("keeps custom roles' tags and selected icons", () => { expect(toTags([{ label: "Líder", icon: "crown" }])).toEqual([{ label: "Líder", icon: "crown" }]); });
});
