import { motion } from 'framer-motion';
import { Activity, CheckCircle2, FileImage, Info } from 'lucide-react';
import { useEffect, useState } from 'react';

interface DetailedMetricsProps {
  semanticSimilarity: number;
  diagramAccuracy: number;
  feedback: string;
}

export default function DetailedMetrics({ semanticSimilarity, diagramAccuracy, feedback }: DetailedMetricsProps) {
  const [dailyUsage, setDailyUsage] = useState(0);
  const maxUsage = 1500;

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    const limitStr = localStorage.getItem(`cognicheck_limit_${today}`);
    setDailyUsage(limitStr ? parseInt(limitStr, 10) : 1);
  }, []);

  return (
    <motion.div 
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.3 }}
      className="p-8 bg-[var(--color-ag-surface-hover)] rounded-2xl border border-[var(--color-ag-border)] flex flex-col space-y-6 w-full"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {/* Semantic Similarity Metric */}
        <div className="bg-[var(--color-ag-surface)] p-4 rounded-xl border border-[var(--color-ag-border)] relative overflow-hidden">
          <div className="flex items-center space-x-2 text-gray-300 mb-2">
            <Activity className="w-5 h-5 text-blue-400" />
            <h3 className="font-medium">Semantic Match</h3>
          </div>
          <div className="text-3xl font-bold text-white mb-2">{semanticSimilarity}%</div>
          <div className="w-full bg-gray-700 h-2 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${semanticSimilarity}%` }}
              transition={{ duration: 1, delay: 0.5 }}
              className="h-full bg-blue-500 rounded-full"
            />
          </div>
        </div>

        {/* Diagram Accuracy Metric */}
        <div className="bg-[var(--color-ag-surface)] p-4 rounded-xl border border-[var(--color-ag-border)] relative overflow-hidden">
          <div className="flex items-center space-x-2 text-gray-300 mb-2">
            <FileImage className="w-5 h-5 text-purple-400" />
            <h3 className="font-medium">Diagram Match</h3>
          </div>
          <div className="text-3xl font-bold text-white mb-2">{diagramAccuracy}%</div>
          <div className="w-full bg-gray-700 h-2 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${diagramAccuracy}%` }}
              transition={{ duration: 1, delay: 0.7 }}
              className="h-full bg-purple-500 rounded-full"
            />
          </div>
        </div>
      </div>

      {/* Detailed Feedback */}
      <div className="bg-[var(--color-ag-surface)] p-5 rounded-xl border border-[var(--color-ag-border)]">
        <div className="flex items-start space-x-3">
          <CheckCircle2 className="w-6 h-6 text-green-400 shrink-0 mt-0.5" />
          <p className="text-gray-300 leading-relaxed">
            {feedback}
          </p>
        </div>
      </div>

      {/* API Usage */}
      <div className="flex items-center justify-between text-xs text-gray-500 pt-2 border-t border-[var(--color-ag-border)]/50">
        <div className="flex items-center">
          <Info className="w-4 h-4 mr-1" />
          <span>API Usage</span>
        </div>
        <div>
          <span className="font-mono text-[var(--color-ag-accent-secondary)]">{dailyUsage}</span> / {maxUsage} daily requests
        </div>
      </div>
    </motion.div>
  );
}
