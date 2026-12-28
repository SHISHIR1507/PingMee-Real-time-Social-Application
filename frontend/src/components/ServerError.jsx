import { motion } from "motion/react";
import { RefreshCwIcon } from "lucide-react";
import Ghost from "./fx/Ghost";

const ServerError = ({ onRetry }) => (
  <div className="grain relative flex min-h-screen flex-col items-center justify-center gap-5 overflow-hidden bg-base-100 p-4 text-center text-base-content">
    <div className="aurora" aria-hidden="true" />
    <div className="relative z-10 flex flex-col items-center gap-5">
      <Ghost size={130} mood="sleepy" />
      <h1 className="font-display text-4xl font-black sm:text-5xl">Could not reach the server</h1>
      <p className="max-w-md opacity-70">Pingy dozed off waiting for a reply. Check your connection and try again.</p>
      <motion.button whileTap={{ scale: 0.95 }} className="btn btn-primary btn-lg gap-2" onClick={onRetry}>
        <RefreshCwIcon className="size-4" aria-hidden="true" />
        Try again
      </motion.button>
    </div>
  </div>
);

export default ServerError;
