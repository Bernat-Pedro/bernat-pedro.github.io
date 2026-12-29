"use client";
import { motion, useScroll } from "framer-motion";
import { useRef, type ReactNode } from "react";
export function ReadingProgress({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null), { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  return <><motion.div aria-hidden className="fixed inset-x-0 top-[4.5rem] z-40 h-[3px] origin-left bg-gold" style={{ scaleX: scrollYProgress }} /><div ref={ref}>{children}</div></>;
}
