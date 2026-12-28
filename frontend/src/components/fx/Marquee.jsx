// Endless band of giant type. Content is decorative, so it is hidden from screen readers.
import { GREETINGS } from "../../constants";

const Marquee = ({ words = GREETINGS, reverse = false, fast = false, className = "", itemClassName = "" }) => {
  const row = [...words, ...words];
  return (
    <div className={`marquee relative flex overflow-hidden select-none ${className}`} aria-hidden="true">
      <div
        className={`flex shrink-0 items-center gap-10 pr-10 whitespace-nowrap ${fast ? "animate-marquee-fast" : "animate-marquee"}`}
        style={reverse ? { animationDirection: "reverse" } : undefined}
      >
        {row.map((w, i) => (
          <span key={i} className={`flex items-center gap-10 ${itemClassName}`}>
            {w}
            <span className="inline-block size-3 rounded-full bg-current opacity-40" />
          </span>
        ))}
      </div>
    </div>
  );
};

export default Marquee;
