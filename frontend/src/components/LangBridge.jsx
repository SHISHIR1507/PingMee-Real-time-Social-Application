import LanguageFlag from "./LanguageFlag";
import { capitalize } from "../lib/format";

// Native language on the left, learning language on the right, joined by a moving dashed line.
const LangBridge = ({ native, learning, className = "" }) => (
  <div className={`flex items-center gap-2 text-xs font-semibold ${className}`}>
    <span className="flex items-center gap-1 rounded-full bg-primary/15 px-2.5 py-1 text-primary">
      <LanguageFlag language={native} />Native: {capitalize(native)}
    </span>
    <svg viewBox="0 0 40 8" className="h-2 w-8 shrink-0 text-base-content/40" aria-hidden="true">
      <path d="M0 4h34" stroke="currentColor" strokeWidth="2" strokeDasharray="4 4" className="animate-[dash_1s_linear_infinite]" />
      <path d="M32 0l6 4-6 4" fill="currentColor" />
    </svg>
    <span className="flex items-center gap-1 rounded-full border border-base-content/15 px-2.5 py-1">
      <LanguageFlag language={learning} />Learning: {capitalize(learning)}
    </span>
  </div>
);

export default LangBridge;
