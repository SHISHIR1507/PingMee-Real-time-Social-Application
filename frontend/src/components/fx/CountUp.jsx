import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "motion/react";

// Counts up to `value` when it scrolls into view. Screen readers get the final number.
const CountUp = ({ value = 0, duration = 1100, pad = 2 }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (reduce) { setShown(value); return; }
    let raf, start;
    const tick = (t) => {
      start ??= t;
      const k = Math.min(1, (t - start) / duration);
      setShown(Math.round(value * (1 - Math.pow(1 - k, 4))));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value, duration, reduce]);

  return (
    <span ref={ref}>
      <span aria-hidden="true">{String(shown).padStart(pad, "0")}</span>
      <span className="sr-only">{value}</span>
    </span>
  );
};

export default CountUp;
