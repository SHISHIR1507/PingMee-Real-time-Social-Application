import { Outlet, useLocation } from "react-router";
import { motion } from "motion/react";
import Navbar from "./Navbar";
import CommandPalette from "./CommandPalette";
import { EASE } from "../lib/motion";

const Layout = () => {
  const { pathname } = useLocation();
  return (
    <div className="grain relative min-h-screen overflow-x-clip">
      <div className="aurora" aria-hidden="true" />
      <div className="relative z-10">
        <Navbar />
        <motion.main
          key={pathname}
          initial={{ opacity: 0, y: 18, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.6, ease: EASE }}
          className="pb-28 lg:pb-12"
        >
          <Outlet />
        </motion.main>
        <CommandPalette />
      </div>
    </div>
  );
};

export default Layout;
