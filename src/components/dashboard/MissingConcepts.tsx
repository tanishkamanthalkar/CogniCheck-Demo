import { motion } from 'framer-motion';
import { AlertTriangle } from 'lucide-react';

export default function MissingConcepts({ concepts }: { concepts: string[] }) {
  if (!concepts || concepts.length === 0) return null;

  return (
    <div className="mt-8 border-t border-[var(--color-ag-border)] pt-8">
      <h3 className="text-lg font-semibold text-white mb-6 flex items-center">
        <AlertTriangle className="w-5 h-5 mr-3 text-red-400" />
        Missing Concepts
      </h3>
      <div className="grid grid-cols-1 gap-4">
        {concepts.map((concept, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 + idx * 0.1 }}
            className="p-5 rounded-xl bg-[var(--color-ag-surface)] border border-[var(--color-ag-border)] hover:bg-[var(--color-ag-surface-hover)] transition-all cursor-default"
          >
            <p className="text-sm text-gray-300 leading-relaxed">
              {concept}
            </p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
