"use client";
import { motion } from "motion/react";

// Fades and lifts children into view once as they scroll in.
export default function Reveal({ children, delay = 0, y = 40, className = "", as = "div" }) {
  const M = motion[as] ?? motion.div;
  return (
    <M
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.9, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </M>
  );
}
