import { z } from 'zod';

/**
 * Denario workflow stage definitions
 */
export const DenarioStageSchema = z.enum([
  'initialize',
  'idea_generation',
  'literature',
  'planning',
  'review',
  'proposal',
]);
export type DenarioStage = z.infer<typeof DenarioStageSchema>;

/**
 * Denario input schema
 */
export const DenarioInputSchema = z.object({
  type: z.enum(['text', 'files']),
  content: z.string(),
  files: z.array(z.string()).optional(),
  clarifications: z.record(z.string()).optional(), // User responses to LLM questions
});
export type DenarioInput = z.infer<typeof DenarioInputSchema>;

/**
 * LLM Review criteria
 */
export const ReviewCriteriaSchema = z.object({
  feasibility: z.number().min(0).max(10),
  novelty: z.number().min(0).max(10),
  impact: z.number().min(0).max(10),
  clarity: z.number().min(0).max(10),
  comments: z.string(),
});
export type ReviewCriteria = z.infer<typeof ReviewCriteriaSchema>;

/**
 * Denario workflow configuration
 */
export const DenarioConfigSchema = z.object({
  enableLiteratureReview: z.boolean().default(true),
  enableAutoReview: z.boolean().default(true),
  maxIterations: z.number().default(3),
  timeout: z.number().default(600000), // 10 minutes
});
export type DenarioConfig = z.infer<typeof DenarioConfigSchema>;

/**
 * Denario workflow state
 */
export const DenarioWorkflowStateSchema = z.object({
  id: z.string(),
  stage: DenarioStageSchema,
  progress: z.number().min(0).max(100),
  status: z.enum(['pending', 'running', 'completed', 'awaiting_feedback', 'error']),
  input: DenarioInputSchema,
  config: DenarioConfigSchema,
  startTime: z.number(),
  endTime: z.number().optional(),
  error: z.string().optional(),
  iteration: z.number().default(1),
  userFeedback: z.string().optional(),
  llmQuestions: z.array(z.string()).optional(), // Questions from LLM to user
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
    description: 'Setting up AI agents',
  },
  {
    id: 'idea_generation',
    name: 'Idea Generation',
    icon: '💡',
    description: 'Generating and refining ideas',
  },
  {
    id: 'literature',
    name: 'Literature Review',
    icon: '📚',
    description: 'Checking novelty and finding papers',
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
    description: 'Evaluating feasibility and impact',
  },
  {
    id: 'proposal',
    name: 'Proposal Writing',
    icon: '✍️',
    description: 'Generating research proposal',
  },
];

/**
 * Denario processing result
 */
export interface DenarioResult {
  status: 'success' | 'awaiting_feedback' | 'error';
  proposal?: string; // Markdown content
  ideaSummary?: string;
  literatureSummary?: string;
  codeSnippets?: string[];
  review?: ReviewCriteria;
  error?: string;
  traceback?: string;
  outputDirectory?: string;
  requiresFeedback?: boolean;
  llmQuestions?: string[]; // Questions for user
}
