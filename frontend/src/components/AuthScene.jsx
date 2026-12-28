import { motion } from "motion/react";
import Ghost from "./fx/Ghost";
import Fireflies from "./fx/Fireflies";
import Marquee from "./fx/Marquee";
import { GREETINGS } from "../constants";
import { EASE } from "../lib/motion";

const BUBBLES = [
  { text: "Hola! ¿Qué tal?", x: "8%", y: "18%", d: 0 },
  { text: "Bonjour 👋", x: "66%", y: "12%", d: 0.4 },
  { text: "こんにちは", x: "72%", y: "58%", d: 0.8 },
  { text: "Ciao bella", x: "4%", y: "62%", d: 1.2 },
];

// The illustrated half of the sign-in and sign-up pages.
// shy: Pingy closes its eyes (for example while a password is typed).
const AuthScene = ({ shy = false, title, subtitle }) => (
  <div className="relative hidden overflow-hidden bg-[radial-gradient(120%_80%_at_50%_0%,oklch(var(--p)/.22),transparent_60%),linear-gradient(160deg,#0f2a1f,#071510)] text-[#e6f2ea] lg:flex lg:flex-col">
    <Fireflies count={60} />
    <div className="relative flex flex-1 items-center justify-center">
      {BUBBLES.map((b) => (
        <motion.span
          key={b.text}
          className="absolute rounded-2xl rounded-bl-sm border border-white/10 bg-white/10 px-4 py-2 text-sm font-semibold backdrop-blur-md"
          style={{ left: b.x, top: b.y }}
          initial={{ opacity: 0, scale: 0.6, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: [0, -12, 0] }}
          transition={{ opacity: { delay: 0.4 + b.d, duration: 0.5 }, scale: { delay: 0.4 + b.d, duration: 0.6, ease: EASE }, y: { duration: 4 + b.d, repeat: Infinity, ease: "easeInOut" } }}
        >
          {b.text}
        </motion.span>
      ))}
      <div className="relative">
        <div className="absolute inset-0 -z-10 scale-150 rounded-full bg-[radial-gradient(circle,oklch(var(--p)/.35),transparent_65%)] blur-2xl" />
        <Ghost size={210} mood={shy ? "sleepy" : "happy"} />
      </div>
    </div>
    <div className="relative px-10 pb-6 text-center">
      <h2 className="font-display text-3xl font-black">{title}</h2>
      <p className="mx-auto mt-2 max-w-sm opacity-70">{subtitle}</p>
    </div>
    <Marquee className="relative border-t border-white/10 py-4 text-white/30" itemClassName="font-display text-3xl font-black" words={GREETINGS} fast />
  </div>
);

export default AuthScene;
