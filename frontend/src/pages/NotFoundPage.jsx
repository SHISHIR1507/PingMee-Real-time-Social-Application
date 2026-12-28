import { Link } from "react-router";
import { motion } from "motion/react";
import { ArrowLeftIcon } from "lucide-react";
import Ghost from "../components/fx/Ghost";
import Marquee from "../components/fx/Marquee";

const NotFoundPage = () => (
  <div className="grain relative flex min-h-screen flex-col overflow-hidden bg-base-100 text-base-content">
    <div className="aurora" aria-hidden="true" />
    <div className="relative z-10 flex flex-1 flex-col items-center justify-center gap-6 p-4 text-center">
      <div className="relative">
        <motion.span
          className="font-display text-[9rem] font-black leading-none text-stroke opacity-30 sm:text-[14rem]"
          initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 0.3 }} transition={{ duration: 1 }}
          aria-hidden="true"
        >
          404
        </motion.span>
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.div animate={{ x: [-60, 60, -60] }} transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}>
            <Ghost size={120} mood="sad" />
          </motion.div>
        </div>
      </div>
      <h1 className="font-display text-4xl font-black sm:text-5xl">Page not found</h1>
      <p className="max-w-md opacity-70">The page you are looking for does not exist. Even Pingy got lost looking for it.</p>
      <Link to="/" className="btn btn-primary btn-lg gap-2"><ArrowLeftIcon className="size-4" aria-hidden="true" />Go home</Link>
    </div>
    <Marquee className="relative z-10 border-t border-base-content/10 py-4 opacity-40" itemClassName="font-display text-3xl font-black" words={["Lost", "Perdido", "Perdu", "Verloren", "迷子", "Perso"]} />
  </div>
);

export default NotFoundPage;
