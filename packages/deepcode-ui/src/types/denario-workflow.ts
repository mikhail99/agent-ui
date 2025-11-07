import { z } from 'zod';

/**
 * Denario workflow stage definitions
 */
export const DenarioStageSchema = z.enum([
  'initialize',
  'idea',
  'literature',
  'planning',
  'review',
  'writing',
  'user_review',
]);
export type DenarioStage = z.infer<typeof DenarioStageSchema>;

/**
 * Denario workflow state
 */
export const DenarioWorkflowStateSchema = z.object({
  id: z.string(),
  stage: DenarioStageSchema,
  progress: z.number().min(0).max(100),
  status: z.enum(['pending', 'running', 'completed', 'error', 'awaiting_user']),
  input: z.object({
    type: z.enum(['text', 'file']),
    source: z.string(),
    clarifications: z.record(z.string()).optional(), // LLM questions answered by user
  }),
  config: z.object({
    enableLiteratureReview: z.boolean().default(true),
    enableFeasibilityReview: z.boolean().default(true),
    maxIterations: z.number().default(3),
    timeout: z.number().default(600000), // 10 minutes
  }),
  startTime: z.number(),
  endTime: z.number().optional(),
  error: z.string().optional(),
  userFeedback: z.string().optional(), // Feedback from user review
  iterationCount: z.number().default(0),
});
export type DenarioWorkflowState = z.infer<typeof DenarioWorkflowStateSchema>;

/**
 * Stage information for Denario
 */
export interface DenarioStageInfo {
  id: DenarioStage;
  name: string;
  icon: string;
  description: string;
}

export const DENARIO_STAGES: DenarioStageInfo[] = [
  {
    id: 'initialize',
    name: 'Initialize',
    icon: '🚀',
    description: 'Setting up AI research assistant',
  },
  {
    id: 'idea',
    name: 'Idea Generation',
    icon: '💡',
    description: 'Generating research ideas',
  },
  {
    id: 'literature',
    name: 'Literature Review',
    icon: '📚',
    description: 'Checking novelty and prior work',
  },
  {
    id: 'planning',
    name: 'Planning',
    icon: '📋',
    description: 'Developing research plan',
  },
  {
    id: 'review',
    name: 'LLM Review',
    icon: '🔍',
    description: 'Reviewing feasibility',
  },
  {
    id: 'writing',
    name: 'Writing',
    icon: '✍️',
    description: 'Writing proposal',
  },
  {
    id: 'user_review',
    name: 'User Review',
    icon: '👤',
    description: 'Awaiting your feedback',
  },
];

/**
 * Denario processing result
 */
export interface DenarioResult {
  status: 'success' | 'error' | 'awaiting_feedback';
  proposal?: string; // Markdown content
  ideaSummary?: string;
  literatureSummary?: string;
  feasibilityReview?: string;
  generatedCode?: string[];
  plots?: string[]; // URLs to generated plots
  error?: string;
  traceback?: string;
  outputDirectory?: string;
  clarificationQuestions?: string[]; // Questions from LLM for user
}

/**
 * LLM Clarification Questions
 */
export interface ClarificationQuestion {
  id: string;
  question: string;
  context?: string;
  required: boolean;
}

export interface ClarificationResponse {
  questionId: string;
  answer: string;
}

