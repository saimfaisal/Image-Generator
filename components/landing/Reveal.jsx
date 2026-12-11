"use client";

import { motion, useInView, useReducedMotion } from "motion/react";
import { useRef } from "react";

export function Reveal({ children, className = "", delay = 0 }) {
  const ref = useRef(null);
  const visible = useInView(ref, { once: true, amount: 0.12 });
  const reducedMotion = useReducedMotion();
  const hidden = reducedMotion || visible ? { opacity: 1, y: 0 } : { opacity: 0, y: 22 };
  return <motion.div ref={ref} className={className} initial={reducedMotion ? false : { opacity: 0, y: 22 }} animate={hidden} transition={{ duration: 0.7, delay: reducedMotion ? 0 : delay / 1000, ease: [0.2, 0.8, 0.2, 1] }}>{children}</motion.div>;
}
