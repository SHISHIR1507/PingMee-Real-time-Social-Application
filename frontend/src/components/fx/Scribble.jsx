import { motion } from "motion/react";

// A hand-drawn loop that draws itself around whatever sits inside it.
const Scribble = ({ children, className = "", color = "currentColor", delay = 0.2 }) => (
  <span className={`relative inline-block ${className}`}>
    <span className="relative z-10">{children}</span>
    <svg viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true"
      className="pointer-events-none absolute -inset-x-[22%] -inset-y-[24%] h-[148%] w-[144%]">
      <motion.path
        d="M30 52C24 22 92 8 150 16c44 6 52 36 34 56-22 24-104 26-146 10C8 70 14 40 52 26"
        fill="none" stroke={color} strokeWidth="5" strokeLinecap="round"
        initial={{ pathLength: 0, opacity: 0 }}
        whileInView={{ pathLength: 1, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.1, ease: [0.65, 0, 0.35, 1], delay }}
      />
    </svg>
  </span>
);

export default Scribble;
