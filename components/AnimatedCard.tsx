"use client";

import { motion, type MotionProps } from "framer-motion";
import type { ReactNode } from "react";

interface AnimatedCardProps
  extends Pick<MotionProps, "initial" | "animate" | "whileHover" | "transition"> {
  children: ReactNode;
  className?: string;
  delay?: number;
}

export function AnimatedCard({
  children,
  className = "",
  delay = 0,
  initial,
  animate,
  whileHover,
  transition,
}: AnimatedCardProps) {
  return (
    <motion.div
      initial={initial ?? { opacity: 0, y: 18 }}
      animate={animate ?? { opacity: 1, y: 0 }}
      whileHover={whileHover ?? { y: -4 }}
      transition={transition ?? { duration: 0.45, delay, ease: "easeOut" }}
      className={`glass-card rounded-2xl ${className}`}
    >
      {children}
    </motion.div>
  );
}
