import { GoogleGenAI } from '@google/genai';
import type { AssessmentResult } from '../types/assessment';

let aiClient: GoogleGenAI | null = null;

const getClient = () => {
  if (!aiClient) {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("VITE_GEMINI_API_KEY is not defined in .env");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: { timeout: 60000 }
    });
  }
  return aiClient;
}

const SYSTEM_PROMPT = `You are an academic evaluator for CogniCheck. Compare the student_answer to the reference_answer, along with any provided diagrams.

STRICT GRADING RULE: If the student_answer matches the reference_answer by more than 90%, you MUST return a lower score for lack of original thought.

Return a JSON object exactly matching this structure:
{
  "grade": <number 0-100>,
  "missing_concepts": [<array of strings>],
  "semantic_similarity_percent": <number 0-100>,
  "diagram_accuracy_percent": <number 0-100>,
  "fact_check_feedback": "<detailed string>",
  "knowledge_check": "<one challenging follow-up question to test the user's understanding of the topic>"
};`;

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const analyzeExplanation = async (referenceAnswer: string, studentAnswer: string, diagramBase64?: string | null): Promise<AssessmentResult> => {
  let retries = 0;
  const backoffDelays = [2000, 4000, 8000];

  while (true) {
    try {
      const client = getClient();

      let contents: any[] = [`Reference Answer:\n${referenceAnswer}\n\nStudent Answer:\n${studentAnswer}`];

      if (diagramBase64) {
        const mimeTypeMatch = diagramBase64.match(/^data:(.*?);base64,/);
        const mimeType = mimeTypeMatch ? mimeTypeMatch[1] : 'image/jpeg';
        const base64Data = diagramBase64.replace(/^data:.*?;base64,/, '');

        contents.push({
          inlineData: {
            data: base64Data,
            mimeType: mimeType
          }
        });
      }

      const response = await client.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: contents,
        config: {
          systemInstruction: SYSTEM_PROMPT,
          responseMimeType: 'application/json',
        }
      });

      const text = response.text;
      if (!text) {
        throw new Error("Empty response from Gemini API.");
      }

      try {
        return JSON.parse(text) as AssessmentResult;
      } catch (parseError) {
        console.error("Failed to parse JSON from Gemini", text);
        throw new Error("Received malformed JSON from AI evaluator.");
      }
    } catch (error: any) {
      console.error(`Gemini API Error (Attempt ${retries + 1}):`, error);

      if ((error.message?.includes('503') || error.status === 503) && retries < backoffDelays.length) {
        const delay = backoffDelays[retries];
        console.log(`Received 503 Service Unavailable, retrying in ${delay}ms...`);
        await wait(delay);
        retries++;
        continue;
      }

      if (error.message?.includes('429') || error.status === 429 || error.status === 423) {
        throw new Error("API limit exceeded. Please wait a moment and try again.");
      } else if (error.message?.includes('fetch') || error.message?.includes('network')) {
        throw new Error("Network error. Please check your connection and try again.");
      }
      throw new Error(error.message || "An unexpected error occurred during evaluation.");
    }
  }
};

const KNOWLEDGE_CHECK_PROMPT = `You are an academic evaluator for CogniCheck. Evaluate the user's answer to the follow-up question.

Return a JSON object exactly matching this structure:
{
  "isCorrect": <boolean>,
  "feedback": "<string: brief, encouraging feedback>",
  "correctExplanation": "<string: the ideal answer or explanation>"
}`;

export const verifyKnowledgeCheck = async (question: string, userAnswer: string): Promise<import('../types/assessment').KnowledgeCheckResult> => {
  let retries = 0;
  const backoffDelays = [2000, 4000, 8000];

  while (true) {
    try {
      const client = getClient();
      const contents = [`Question:\n${question}\n\nUser Answer:\n${userAnswer}`];

      const response = await client.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: contents,
        config: {
          systemInstruction: KNOWLEDGE_CHECK_PROMPT,
          responseMimeType: 'application/json',
        }
      });

      const text = response.text;
      if (!text) {
        throw new Error("Empty response from Gemini API.");
      }

      try {
        return JSON.parse(text) as import('../types/assessment').KnowledgeCheckResult;
      } catch (parseError) {
        console.error("Failed to parse JSON from Gemini", text);
        throw new Error("Received malformed JSON from AI evaluator.");
      }
    } catch (error: any) {
      console.error(`Gemini API Error (Attempt ${retries + 1}):`, error);

      if ((error.message?.includes('503') || error.status === 503) && retries < backoffDelays.length) {
        const delay = backoffDelays[retries];
        console.log(`Received 503 Service Unavailable, retrying in ${delay}ms...`);
        await wait(delay);
        retries++;
        continue;
      }

      if (error.message?.includes('429') || error.status === 429 || error.status === 423) {
        throw new Error("API limit exceeded. Please wait a moment and try again.");
      } else if (error.message?.includes('fetch') || error.message?.includes('network')) {
        throw new Error("Network error. Please check your connection and try again.");
      }
      throw new Error(error.message || "An unexpected error occurred during evaluation.");
    }
  }
};
