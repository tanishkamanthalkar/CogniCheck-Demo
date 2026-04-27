export interface AssessmentResult {
  grade: number;
  missing_concepts: string[];
  semantic_similarity_percent: number;
  diagram_accuracy_percent: number;
  fact_check_feedback: string;
  // Add this line:
  knowledge_check: string;
}

export interface KnowledgeCheckResult {
  isCorrect: boolean;
  feedback: string;
  correctExplanation: string;
}