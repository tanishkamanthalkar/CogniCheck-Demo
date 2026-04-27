import { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Loader2, AlertCircle } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';

export default function ActiveRecallBox() {
  const { studentAnswer, setStudentAnswer, submitExplanation, isAnalyzing, error } = useAppStore();
  const [isFocused, setIsFocused] = useState(false);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && e.metaKey) {
      submitExplanation();
    }
  };

  return (
    <div className="w-full sticky bottom-0 left-0 p-6 pt-0 bg-gradient-to-t from-black via-black/90 to-transparent z-40">
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="w-full max-w-4xl mx-auto"
      >
        <div 
          className={`relative transition-all duration-300 rounded-3xl overflow-hidden
            bg-[var(--color-ag-surface)] backdrop-blur-2xl flex flex-col border
            ${isFocused ? 'border-[var(--color-ag-accent-primary)] shadow-[var(--shadow-ag-glow)]' : 'border-[var(--color-ag-border)] shadow-2xl'}
          `}
        >
          <div className="flex items-end p-2 px-4 space-x-2">
            <textarea
              value={studentAnswer}
              onChange={(e) => setStudentAnswer(e.target.value)}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              onKeyDown={handleKeyDown}
              placeholder="Explain the concept in your own words... (⌘ + Enter to send)"
              className="flex-1 min-h-[60px] max-h-[200px] p-3 pt-4 bg-transparent text-white placeholder-gray-500 resize-none outline-none focus:ring-0 leading-relaxed text-lg"
            />

            <div className="flex flex-col items-center space-y-2 mb-2">
              <span className="text-[10px] text-gray-600 font-mono">
                {studentAnswer.length}
              </span>
              <button 
                onClick={submitExplanation}
                disabled={studentAnswer.length < 10 || isAnalyzing}
                className="p-4 rounded-2xl bg-[var(--color-ag-accent-primary)] text-white hover:brightness-110 transition-all disabled:opacity-30 disabled:grayscale"
              >
                {isAnalyzing ? (
                  <Loader2 className="w-6 h-6 animate-spin" />
                ) : (
                  <Sparkles className="w-6 h-6" />
                )}
              </button>
            </div>
          </div>
          
          {error && (
            <div className="px-6 py-2 bg-red-900/20 text-red-400 text-xs flex items-center border-t border-red-500/10">
              <AlertCircle className="w-3 h-3 mr-2" />
              {error}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
