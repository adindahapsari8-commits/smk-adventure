"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

export function TopProgressBar() {
  const pathname = usePathname();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => setLoading(false), 380);
    return () => clearTimeout(t);
  }, [pathname]);

  return (
    <AnimatePresence>
      {loading && (
        <motion.div
          key={pathname}
          initial={{ scaleX: 0, opacity: 1 }}
          animate={{ scaleX: 1, opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.36, ease: "easeOut" }}
          style={{ transformOrigin: "0% 50%" }}
          className="fixed top-0 inset-x-0 z-[120] h-[3px] bg-gradient-to-r from-cyan-400 via-fuchsia-400 to-amber-400 shadow-[0_0_12px_#22d3ee]"
        />
      )}
    </AnimatePresence>
  );
}
