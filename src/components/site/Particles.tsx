import { useEffect, useRef } from "react";

type Props = { amount: number; animate: boolean; mode?: "fixed" | "contained" };

export function Particles({ amount, animate, mode = "fixed" }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    let raf = 0;
    let w = 0;
    let h = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const count = Math.round((amount / 100) * (mode === "fixed" ? 90 : 40));
    const dots = Array.from({ length: count }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.4 + Math.random() * 1.1,
      vx: (Math.random() - 0.5) * 0.004,
      vy: -(0.002 + Math.random() * 0.008),
      ph: Math.random() * Math.PI * 2,
      sp: 0.4 + Math.random() * 1.2,
      cross: Math.random() < 0.06,
    }));
    let t = 0;
    let last = performance.now();
    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (animate) t += dt;
      ctx.clearRect(0, 0, w, h);
      for (const d of dots) {
        if (animate) {
          d.x += d.vx * dt;
          d.y += d.vy * dt;
          if (d.y < -0.02) d.y = 1.02;
          if (d.x < -0.02) d.x = 1.02;
          if (d.x > 1.02) d.x = -0.02;
        }
        const a = 0.12 + 0.38 * (0.5 + 0.5 * Math.sin(t * d.sp + d.ph));
        const x = d.x * w;
        const y = d.y * h;
        if (d.cross) {
          ctx.strokeStyle = `rgba(255,255,255,${a * 0.7})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(x - 6, y);
          ctx.lineTo(x + 6, y);
          ctx.moveTo(x, y - 6);
          ctx.lineTo(x, y + 6);
          ctx.stroke();
        } else {
          ctx.fillStyle = `rgba(255,255,255,${a})`;
          ctx.beginPath();
          ctx.arc(x, y, d.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      if (animate) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    const onResize = () => {
      resize();
      if (!animate) requestAnimationFrame(draw);
    };
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, [amount, animate, mode]);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className={
        mode === "fixed"
          ? "pointer-events-none fixed inset-0 z-0 h-full w-full"
          : "pointer-events-none absolute inset-0 h-full w-full"
      }
    />
  );
}
