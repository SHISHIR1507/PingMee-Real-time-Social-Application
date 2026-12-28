import { useEffect, useId, useRef } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";

// Pingy, the Ping Mee ghost. Its eyes follow the pointer; it floats and blinks.
// mood: "happy" | "wow" | "sad" | "sleepy"
const Ghost = ({ size = 120, mood = "happy", float = true, className = "", title }) => {
  const ref = useRef(null);
  const gid = `ghost-shade-${useId().replace(/:/g, "")}`;
  const reduce = useReducedMotion();
  const px = useSpring(useMotionValue(0), { stiffness: 220, damping: 18 });
  const py = useSpring(useMotionValue(0), { stiffness: 220, damping: 18 });

  useEffect(() => {
    if (reduce || mood === "sleepy") return;
    const onMove = (e) => {
      const r = ref.current?.getBoundingClientRect();
      if (!r) return;
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2.4);
      const d = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, d / 260);
      px.set((dx / d) * 4.5 * k);
      py.set((dy / d) * 4.5 * k);
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, [reduce, mood, px, py]);

  const closed = mood === "sleepy";

  return (
    <motion.svg
      ref={ref}
      viewBox="0 0 120 140"
      width={size}
      height={(size * 140) / 120}
      className={`ghost ${className}`}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      animate={float && !reduce ? { y: [0, -9, 0], rotate: [-2, 2, -2] } : undefined}
      transition={{ duration: 4.6, repeat: Infinity, ease: "easeInOut" }}
    >
      <defs>
        <radialGradient id={gid} cx="35%" cy="25%" r="80%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#d8f3e2" />
        </radialGradient>
      </defs>
      <ellipse cx="60" cy="134" rx="30" ry="4" className="ghost-shadow" />
      <path
        className="ghost-body"
        fill={`url(#${gid})`}
        d="M60 6C31 6 14 28 14 56v60c0 4 4 6 7 3l8-8c2-2 5-2 7 0l8 9c2 2 5 2 7 0l8-9c2-2 5-2 7 0l8 9c2 2 5 2 7 0l8-9c2-2 5-2 7 0l8 8c3 3 7 1 7-3V56C106 28 89 6 60 6Z"
      />
      <ellipse cx="38" cy="70" rx="7" ry="4" className="ghost-cheek" />
      <ellipse cx="82" cy="70" rx="7" ry="4" className="ghost-cheek" />
      {closed ? (
        <g className="ghost-ink" fill="none" strokeWidth="3.5" strokeLinecap="round">
          <path d="M37 56q7 6 14 0" />
          <path d="M69 56q7 6 14 0" />
        </g>
      ) : (
        <motion.g
          style={{ x: px, y: py, transformOrigin: "60px 54px" }}
          animate={reduce ? undefined : { scaleY: [1, 1, 0.1, 1, 1] }}
          transition={{ duration: 4.2, repeat: Infinity, times: [0, 0.9, 0.93, 0.96, 1] }}
        >
          <ellipse cx="44" cy="54" rx="6.5" ry="8.5" className="ghost-eye" />
          <ellipse cx="76" cy="54" rx="6.5" ry="8.5" className="ghost-eye" />
          <circle cx="46" cy="50" r="2.2" fill="#fff" />
          <circle cx="78" cy="50" r="2.2" fill="#fff" />
        </motion.g>
      )}
      {mood === "happy" && <path d="M52 76q8 8 16 0" className="ghost-ink" fill="none" strokeWidth="3.5" strokeLinecap="round" />}
      {mood === "wow" && <ellipse cx="60" cy="80" rx="5" ry="6.5" className="ghost-eye" />}
      {mood === "sad" && <path d="M51 82q9-8 18 0" className="ghost-ink" fill="none" strokeWidth="3.5" strokeLinecap="round" />}
      {mood === "sleepy" && (
        <>
          <path d="M54 78q6 4 12 0" className="ghost-ink" fill="none" strokeWidth="3" strokeLinecap="round" />
          <motion.text
            x="94" y="20" className="ghost-z"
            animate={reduce ? undefined : { opacity: [0, 1, 0], y: [22, 6, -6] }}
            transition={{ duration: 2.6, repeat: Infinity }}
          >z</motion.text>
        </>
      )}
    </motion.svg>
  );
};

export default Ghost;
