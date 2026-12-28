import { motion } from "motion/react";
import Brand from "./Brand";
import AuthScene from "./AuthScene";
import { EASE } from "../lib/motion";

// Two-panel frame for sign-in and sign-up: the form on the left, Pingy's scene on the right.
const AuthShell = ({ children, shy, title, subtitle }) => (
  <div data-theme="ghost" className="grain relative flex min-h-screen items-center justify-center bg-base-100 p-3 text-base-content sm:p-6">
    <div className="aurora" aria-hidden="true" />
    <motion.div
      initial={{ opacity: 0, y: 30, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.8, ease: EASE }}
      className="ring-soft relative z-10 grid w-full max-w-6xl overflow-hidden rounded-[2rem] bg-base-100 lg:min-h-[44rem] lg:grid-cols-2"
    >
      <div className="flex flex-col p-6 sm:p-10">
        <Brand size={34} />
        <div className="flex flex-1 flex-col justify-center py-8">{children}</div>
      </div>
      <AuthScene shy={shy} title={title} subtitle={subtitle} />
    </motion.div>
  </div>
);

export default AuthShell;
