import { useEffect, useRef } from "react";
type Props = { intensity: number; background: number; animate: boolean; mode?: "fixed" | "contained" };
/** Layered translucent ribbons and soft haze; Canvas 2D avoids device-specific WebGL failures. */
export function SmokeCanvas({ intensity, background, animate, mode = "fixed" }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const config = useRef({ intensity, background, animate }); config.current = { intensity, background, animate };
  useEffect(() => {
    const canvas = ref.current; const ctx = canvas?.getContext("2d"); if (!canvas || !ctx) return;
    let raf = 0; let t = 12; let last = performance.now(); let lastFrame = 0; let dirty = true;
    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      if (now - lastFrame < 65) return; lastFrame = now;
      const c = config.current; const dt = Math.min((now - last) / 1000, .05); last = now;
      if (document.hidden || (!c.animate && !dirty)) return;
      if (c.animate) t += dt; dirty = false;
      const w = canvas.clientWidth; const h = canvas.clientHeight; const ratio = .45;
      if (canvas.width !== Math.floor(w * ratio) || canvas.height !== Math.floor(h * ratio)) { canvas.width = w * ratio; canvas.height = h * ratio; }
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0); ctx.clearRect(0, 0, w, h);
      for (let layer = 0; layer < 3; layer++) {
        const offset = layer * 1.8;
        const base = h * (.18 + layer * .19);
        for (let strand = 0; strand < 12; strand++) {
          const fall = strand * strand * .22;
          ctx.beginPath();
          for (let x = -20; x <= w + 20; x += 24) {
            const u = x / w;
            const y = base + Math.sin(u * 5.2 + offset + t * .035) * h * .13 + Math.sin(u * 10.2 - offset + t * .022) * h * .035 + fall * Math.sin(u * 3 + offset);
            if (x === -20) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          const g = ctx.createLinearGradient(0, 0, w, 0);
          const a = (.025 + .065 * Math.exp(-strand / 5)) * c.intensity / 100;
          g.addColorStop(0, `rgba(220,220,225,${a})`); g.addColorStop(.4, `rgba(220,220,225,${a * .14})`); g.addColorStop(.65, `rgba(220,220,225,${a * .3})`); g.addColorStop(1, `rgba(220,220,225,${a})`);
          ctx.strokeStyle = g; ctx.lineWidth = strand === 0 ? 1.5 : 2.5; ctx.filter = "none"; ctx.stroke();
        }
      }
      ctx.filter = "none";
      for (let i = 0; i < 3; i++) {
        const x = (i % 2 ? .9 : .06) * w; const y = h * (.2 + i * .3) + Math.sin(t * .02 + i) * h * .06;
        const r = Math.max(w, h) * .32; const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, `rgba(210,210,220,${.045 * c.background / 100})`); g.addColorStop(1, "rgba(210,210,220,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      }
    };
    const resize = () => { dirty = true; }; window.addEventListener("resize", resize); raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);
  useEffect(() => { window.dispatchEvent(new Event("resize")); }, [intensity, background, animate]);
  return <canvas ref={ref} aria-hidden className={mode === "fixed" ? "pointer-events-none fixed inset-0 z-0 h-full w-full" : "pointer-events-none absolute inset-0 h-full w-full"} />;
}
