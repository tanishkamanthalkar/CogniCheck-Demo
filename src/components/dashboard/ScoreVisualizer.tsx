import { motion } from 'framer-motion';

export default function ScoreVisualizer({ grade }: { grade: number }) {
  const isMastery = grade >= 75;
  const color = isMastery ? 'var(--color-ag-accent-secondary)' : 'var(--color-ag-accent-primary)';
  
  return (
    <div className="flex flex-col items-center justify-center p-6">
      <div className="relative w-48 h-48 flex items-center justify-center">
        <svg className="absolute inset-0 w-full h-full transform -rotate-90">
          <circle cx="96" cy="96" r="80" stroke="var(--color-ag-surface-hover)" strokeWidth="12" fill="none" />
          <motion.circle 
            cx="96" cy="96" r="80" 
            stroke={color} 
            strokeWidth="12" 
            fill="none" 
            strokeLinecap="round"
            initial={{ strokeDasharray: '0 502' }}
            animate={{ strokeDasharray: `${(grade / 100) * 502} 502` }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            style={{ filter: `drop-shadow(0 0 8px ${color})` }}
          />
        </svg>
        <div className="text-center">
          <motion.div 
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 }}
            className="text-5xl font-black text-white"
            style={{ textShadow: `0 0 15px ${color}` }}
          >
            {grade}
          </motion.div>
          <div className="text-xs text-gray-400 uppercase tracking-widest mt-1 font-semibold">Grade</div>
        </div>
      </div>
    </div>
  );
}
