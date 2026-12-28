// A one-shot burst of little ghosts and sparks from a point on screen (e.g. a clicked button).
export function burst(target, { count = 18, colors } = {}) {
  if (typeof document === "undefined" || !document.body.animate) return;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
  const r = target?.getBoundingClientRect?.();
  if (!r) return;
  const x = r.left + r.width / 2, y = r.top + r.height / 2;
  const css = getComputedStyle(document.querySelector("[data-theme]") || document.documentElement);
  const pick = colors || ["--p", "--s", "--a"].map((v) => `oklch(${css.getPropertyValue(v).trim() || "0.9 0.2 120"})`);
  for (let i = 0; i < count; i++) {
    const el = document.createElement("span");
    const ghost = i % 4 === 0;
    el.className = ghost ? "burst-ghost" : "burst-dot";
    el.style.cssText = `left:${x}px;top:${y}px;background:${ghost ? "" : pick[i % pick.length]}`;
    document.body.appendChild(el);
    const ang = (Math.PI * 2 * i) / count + Math.random() * 0.5;
    const dist = 60 + Math.random() * 90;
    el.animate(
      [
        { transform: "translate(-50%,-50%) scale(.4)", opacity: 1 },
        { transform: `translate(calc(-50% + ${Math.cos(ang) * dist}px), calc(-50% + ${Math.sin(ang) * dist - 30}px)) scale(1) rotate(${Math.random() * 180}deg)`, opacity: 0 },
      ],
      { duration: 800 + Math.random() * 500, easing: "cubic-bezier(.16,1,.3,1)" }
    ).onfinish = () => el.remove();
  }
}
