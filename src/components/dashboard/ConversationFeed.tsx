import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from '../../store/useAppStore';
import ScoreVisualizer from './ScoreVisualizer';
import DetailedMetrics from './DetailedMetrics';
import MissingConcepts from './MissingConcepts';
import { Loader2, Trash2, User } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { verifyKnowledgeCheck } from '../../services/geminiService';
import type { KnowledgeCheckResult } from '../../types/assessment';

export default function ConversationFeed() {
  const { history, reset } = useAppStore();
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history]);

  if (history.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center text-gray-500 italic">
        Your learning journey starts here. Submit your first explanation below.
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-4 py-8 space-y-12 scroll-smooth no-scrollbar" ref={scrollRef}>
      <AnimatePresence initial={false}>
        {history.map((entry) => (
          <div key={entry.id} className="w-full max-w-4xl mx-auto space-y-6">
            {/* User Message */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex flex-col items-end space-y-2"
            >
              <div className="flex items-center space-x-2 text-gray-400 mb-1">
                <span className="text-xs font-medium uppercase tracking-tighter">You</span>
                <User className="w-3 h-3" />
              </div>
              <div className="bg-[var(--color-ag-accent-primary)]/10 border border-[var(--color-ag-accent-primary)]/20 p-6 rounded-2xl rounded-tr-none max-w-[85%]">
                <p className="text-white text-lg leading-relaxed">{entry.studentAnswer}</p>
                {entry.diagram && (
                  <img src={entry.diagram} alt="Submitted Diagram" className="mt-4 max-h-48 rounded-lg border border-white/10" />
                )}
              </div>
            </motion.div>

            {/* AI Response */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex flex-col items-start space-y-2"
            >
              <div className="flex items-center space-x-2 text-gray-400 mb-1">
                <div className="w-3 h-3 rounded-full bg-[var(--color-ag-accent-secondary)]" />
                <span className="text-xs font-medium uppercase tracking-tighter">AI Evaluator</span>
              </div>

              {!entry.result ? (
                <div className="bg-[var(--color-ag-surface)] border border-[var(--color-ag-border)] p-8 rounded-2xl rounded-tl-none flex items-center space-x-3 shadow-lg">
                  <Loader2 className="w-5 h-5 text-[var(--color-ag-accent-secondary)] animate-spin" />
                  <span className="text-gray-400 animate-pulse">Analyzing your explanation...</span>
                </div>
              ) : (
                <div className="bg-[var(--color-ag-surface)] border border-[var(--color-ag-border)] p-8 md:p-10 rounded-3xl rounded-tl-none w-full shadow-[var(--shadow-ag-float)] relative">
                  <div className="grid grid-cols-1 md:grid-cols-[auto_1fr] gap-10 items-stretch">
                    <ScoreVisualizer grade={entry.result.grade} />
                    <DetailedMetrics
                      semanticSimilarity={entry.result.semantic_similarity_percent}
                      diagramAccuracy={entry.result.diagram_accuracy_percent}
                      feedback={entry.result.fact_check_feedback}
                    />
                  </div>
                  <MissingConcepts concepts={entry.result.missing_concepts} />
                </div>
              )}

              {/* Add this block below */}
              {entry.result?.knowledge_check && (
                <KnowledgeCheckBlock question={entry.result.knowledge_check} />
              )}
            </motion.div>
          </div>
        ))}
      </AnimatePresence>

      {/* Clear History Button */}
      {history.length > 0 && (
        <div className="w-full flex justify-center pt-8">
          <button
            onClick={reset}
            className="flex items-center space-x-2 px-6 py-3 rounded-full bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 transition-all text-sm font-medium"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear History</span>
          </button>
        </div>
      )}
    </div>
  );
}

function KnowledgeCheckBlock({ question }: { question: string }) {
  const [input, setInput] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [result, setResult] = useState<KnowledgeCheckResult | null>(null);

  const handleVerify = async () => {
    if (!input.trim()) return;
    setIsVerifying(true);
    try {
      const res = await verifyKnowledgeCheck(question, input);
      setResult(res);
    } catch (error) {
      console.error(error);
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="mt-6 p-6 rounded-2xl bg-[var(--color-ag-surface)] border border-[var(--color-ag-border)]">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-xl">🧠</span>
        <h4 className="text-xs font-medium uppercase tracking-widest text-[var(--color-ag-accent-secondary)]">
          Knowledge Check
        </h4>
      </div>
      <p className="text-white/80 italic leading-relaxed">
        "{question}"
      </p>
      
      {!result ? (
        <div className="mt-4 flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isVerifying}
            placeholder="Type your answer to test yourself..."
            className="flex-1 bg-black/40 border border-[var(--color-ag-border)] rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[var(--color-ag-accent-secondary)] transition-colors disabled:opacity-50"
            onKeyDown={(e) => e.key === 'Enter' && handleVerify()}
          />
          <button
            onClick={handleVerify}
            disabled={isVerifying || !input.trim()}
            className="px-6 py-3 rounded-xl bg-[var(--color-ag-accent-primary)]/10 text-[var(--color-ag-accent-primary)] border border-[var(--color-ag-accent-primary)]/20 hover:bg-[var(--color-ag-accent-primary)]/20 transition-all font-medium text-sm flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isVerifying ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Verify'}
          </button>
        </div>
      ) : (
        <div 
          className="mt-4 p-5 rounded-xl border bg-black/40"
          style={{ 
            borderColor: result.isCorrect ? 'var(--color-ag-accent-secondary)' : 'var(--color-ag-accent-primary)',
            boxShadow: result.isCorrect ? '0 0 10px rgba(0, 240, 255, 0.1)' : '0 0 10px rgba(170, 59, 255, 0.1)'
          }}
        >
          <div className="flex items-center gap-2 mb-2">
            <span 
              className="text-sm font-bold uppercase tracking-wider"
              style={{ color: result.isCorrect ? 'var(--color-ag-accent-secondary)' : 'var(--color-ag-accent-primary)' }}
            >
              {result.isCorrect ? '✓ Correct' : '✗ Not Quite'}
            </span>
          </div>
          <p className="text-sm text-white/90 leading-relaxed mb-4">{result.feedback}</p>
          <div className="pt-4 border-t border-[var(--color-ag-border)]">
            <p className="text-[10px] text-gray-500 mb-2 uppercase tracking-widest font-bold">Optimal Answer</p>
            <p className="text-sm text-white/70 italic leading-relaxed">{result.correctExplanation}</p>
          </div>
        </div>
      )}
    </div>
  );
}
