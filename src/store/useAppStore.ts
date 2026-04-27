import { create } from 'zustand';
import type { AssessmentResult } from '../types/assessment';
import { analyzeExplanation } from '../services/geminiService';

export interface ChatEntry {
  id: string;
  studentAnswer: string;
  diagram: string | null;
  result: AssessmentResult | null;
}

interface AppState {
  referenceAnswer: string;
  studentAnswer: string;
  diagram: string | null;
  isAnalyzing: boolean;
  history: ChatEntry[];
  error: string | null;
  
  setReferenceAnswer: (ref: string) => void;
  setStudentAnswer: (student: string) => void;
  setDiagram: (diagram: string | null) => void;
  submitExplanation: () => Promise<void>;
  reset: () => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  referenceAnswer: '',
  studentAnswer: '',
  diagram: null,
  isAnalyzing: false,
  history: [],
  error: null,

  setReferenceAnswer: (ref) => set({ referenceAnswer: ref }),
  setStudentAnswer: (student) => set({ studentAnswer: student }),
  setDiagram: (diagram) => set({ diagram }),
  
  submitExplanation: async () => {
    const { referenceAnswer, studentAnswer, diagram, history } = get();
    if (!studentAnswer || studentAnswer.length < 10) return;
    
    const newEntryId = Date.now().toString();
    const newEntry: ChatEntry = {
      id: newEntryId,
      studentAnswer,
      diagram,
      result: null
    };

    set({ 
      isAnalyzing: true, 
      error: null,
      history: [...history, newEntry],
      studentAnswer: '',
      diagram: null
    });
    
    try {
      const result = await analyzeExplanation(referenceAnswer || 'No reference provided.', newEntry.studentAnswer, newEntry.diagram);
      
      const today = new Date().toISOString().split('T')[0];
      const limitStr = localStorage.getItem(`cognicheck_limit_${today}`);
      let currentLimit = limitStr ? parseInt(limitStr, 10) : 0;
      currentLimit += 1;
      localStorage.setItem(`cognicheck_limit_${today}`, currentLimit.toString());

      set((state) => ({
        isAnalyzing: false,
        history: state.history.map(entry => 
          entry.id === newEntryId ? { ...entry, result } : entry
        )
      }));
    } catch (err: any) {
      console.error(err);
      set((state) => ({ 
        error: err.message || 'Failed to analyze explanation.', 
        isAnalyzing: false,
        history: state.history.filter(entry => entry.id !== newEntryId),
        studentAnswer: newEntry.studentAnswer,
        diagram: newEntry.diagram
      }));
    }
  },

  reset: () => set({ 
    referenceAnswer: '', 
    studentAnswer: '', 
    diagram: null,
    isAnalyzing: false, 
    history: [], 
    error: null 
  })
}));
