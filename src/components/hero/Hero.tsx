import { motion } from 'framer-motion';

export default function Hero() {
  return (
    <div className="text-center mb-12">
      <motion.h1 
        className="text-5xl md:text-7xl font-extrabold tracking-tight mb-4"
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      >
        <span className="text-transparent bg-clip-text bg-gradient-to-r from-[var(--color-ag-accent-primary)] to-[var(--color-ag-accent-secondary)]">
          CogniCheck
        </span>
      </motion.h1>
      <motion.p 
        className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        Defeat the Illusion of Mastery. Explain your topic, and let our AI semantic probe discover what you truly know.
      </motion.p>
    </div>
  );
}
