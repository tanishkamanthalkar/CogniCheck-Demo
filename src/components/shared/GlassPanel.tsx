import type { ReactNode } from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';

interface GlassPanelProps extends HTMLMotionProps<"div"> {
  children: ReactNode;
  className?: string;
}

export default function GlassPanel({ children, className = '', ...props }: GlassPanelProps) {
  return (
    <motion.div
      className={`glass-panel ${className}`}
      whileHover={{ y: -5, boxShadow: 'var(--shadow-ag-glow)' }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      {...props}
    >
      {children}
    </motion.div>
  );
}
