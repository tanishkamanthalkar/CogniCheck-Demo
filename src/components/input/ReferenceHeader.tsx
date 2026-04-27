import { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronUp, BookOpen, Paperclip, FileText, X, Image as ImageIcon } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';

export default function ReferenceHeader() {
  const { referenceAnswer, setReferenceAnswer, diagram, setDiagram } = useAppStore();
  const [isExpanded, setIsExpanded] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    if (!file.type.startsWith('image/jpeg') && file.type !== 'application/pdf') {
      alert('Please upload a JPG image or PDF file');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      setDiagram(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  }, [setDiagram]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  return (
    <div className="w-full max-w-4xl mx-auto mb-6 z-30">
      <div 
        className={`relative bg-[var(--color-ag-surface)] backdrop-blur-xl border rounded-2xl overflow-hidden transition-all duration-300
          ${isDragging ? 'border-[var(--color-ag-accent-primary)] shadow-[var(--shadow-ag-glow)]' : 'border-[var(--color-ag-border)] shadow-[var(--shadow-ag-float)]'}
        `}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        <button 
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full p-4 flex items-center justify-between hover:bg-white/5 transition-colors"
        >
          <div className="flex items-center space-x-3 text-gray-300">
            <BookOpen className="w-5 h-5 text-[var(--color-ag-accent-secondary)]" />
            <span className="font-semibold uppercase tracking-wider text-xs">Target Knowledge / Reference Answer</span>
          </div>
          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
            >
              <div className="p-4 pt-0">
                <textarea
                  value={referenceAnswer}
                  onChange={(e) => setReferenceAnswer(e.target.value)}
                  placeholder="Paste the source material or answer key here..."
                  className="w-full min-h-[100px] p-4 bg-black/20 rounded-xl text-white placeholder-gray-600 resize-none outline-none focus:ring-1 focus:ring-[var(--color-ag-accent-primary)]/30 transition-all text-sm leading-relaxed"
                />

                <div className="flex items-center justify-between mt-3 px-1">
                  {diagram ? (
                    <div className="flex items-center space-x-3 px-3 py-1.5 bg-black/20 rounded-lg border border-white/5">
                      {diagram.startsWith('data:application/pdf') ? (
                        <FileText className="w-4 h-4 text-gray-400" strokeWidth={1.5} />
                      ) : (
                        <img src={diagram} className="w-6 h-6 object-cover rounded border border-white/10" alt="Attached preview" />
                      )}
                      <span className="text-xs text-gray-300">Attached File</span>
                      <button onClick={() => setDiagram(null)} className="text-gray-500 hover:text-red-400 transition-colors">
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ) : (
                    <div></div>
                  )}

                  <div className="flex flex-col items-end">
                    <button 
                      onClick={() => fileInputRef.current?.click()}
                      className="flex items-center space-x-2 px-3 py-1.5 rounded-lg hover:bg-white/5 text-gray-400 transition-colors border border-transparent hover:border-white/10"
                    >
                      <Paperclip className="w-4 h-4" strokeWidth={1.5} />
                      <span className="text-xs font-medium">Attach Reference (JPG/PDF)</span>
                    </button>
                    <span className="text-[10px] text-slate-500 mt-1 mr-2">
                      Supports up to 10 files (PDF/JPG), max 100MB each.
                    </span>
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      className="hidden" 
                      accept="image/jpeg, application/pdf"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          handleFile(e.target.files[0]);
                          // Reset input value so same file can be uploaded again if removed
                          e.target.value = '';
                        }
                      }}
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {isDragging && (
          <div className="absolute inset-0 bg-[var(--color-ag-accent-primary)]/10 backdrop-blur-sm border-2 border-dashed border-[var(--color-ag-accent-primary)] rounded-2xl flex items-center justify-center z-50 pointer-events-none">
            <ImageIcon className="w-10 h-10 text-[var(--color-ag-accent-primary)] animate-bounce" />
          </div>
        )}
      </div>
    </div>
  );
}
