import { useEffect, useRef } from "react";

// Glowing particles drifting upward, drawn on a canvas in the theme's primary colour.
const Fireflies = ({ count = 42, className = "" }) => {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext?.("2d");
    if (!ctx) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const css = getComputedStyle(canvas);
    const p = css.getPropertyValue("--p").trim();
    const a = css.getPropertyValue("--s").trim();
    const colors = [p ? `oklch(${p})` : "#c4f04a", a ? `oklch(${a})` : "#34d3a6"];
    let w = 0, h = 0, raf = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const dots = Array.from({ length: count }, () => ({
      x: Math.random() * w, y: Math.random() * h, r: 0.8 + Math.random() * 2.2,
      vy: 0.15 + Math.random() * 0.45, t: Math.random() * 6.28, c: colors[Math.random() < 0.7 ? 0 : 1],
    }));
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const d of dots) {
        d.t += 0.02; d.y -= d.vy; d.x += Math.sin(d.t) * 0.35;
        if (d.y < -10) { d.y = h + 10; d.x = Math.random() * w; }
        ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(d.t * 0.7));
        ctx.shadowBlur = 14; ctx.shadowColor = d.c; ctx.fillStyle = d.c;
        ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, 6.283); ctx.fill();
      }
      if (!reduce) raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, [count]);

  return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} />;
};

export default Fireflies;
