import { z } from 'zod';

/**
 * Workflow stage definitions
 */
export const WorkflowStageSchema = z.enum([
  'initialize',
  'analyze',
  'download',
  'plan',
  'references',
  'repos',
  'index',
  'implement',
]);
export type WorkflowStage = z.infer<typeof WorkflowStageSchema>;

/**
 * Paper input schema
 */
export const PaperInputSchema = z.object({
  type: z.enum(['file', 'url', 'chat']),
  source: z.string(),
  metadata: z.record(z.unknown()).optional(),
});
export type PaperInput = z.infer<typeof PaperInputSchema>;

/**
 * Workflow configuration
 */
export const WorkflowConfigSchema = z.object({
  enableIndexing: z.boolean().default(true),
  enableReferences: z.boolean().default(true),
  timeout: z.number().default(300000), // 5 minutes
});
export type WorkflowConfig = z.infer<typeof WorkflowConfigSchema>;

/**
 * Workflow state
 */
export const WorkflowStateSchema = z.object({
  id: z.string(),
  stage: WorkflowStageSchema,
  progress: z.number().min(0).max(100),
  status: z.enum(['pending', 'running', 'completed', 'error']),
  input: PaperInputSchema,
  config: WorkflowConfigSchema,
  startTime: z.number(),
  endTime: z.number().optional(),
  error: z.string().optional(),
});
export type WorkflowState = z.infer<typeof WorkflowStateSchema>;

/**
 * Stage information
 */
export interface StageInfo {
  id: WorkflowStage;
  name: string;
  icon: string;
  description: string;
}

export const WORKFLOW_STAGES: StageInfo[] = [
  {
    id: 'initialize',
    name: 'Initialize',
    icon: '🚀',
    description: 'Setting up AI engine',
  },
  {
    id: 'analyze',
    name: 'Analyze',
    icon: '📊',
    description: 'Analyzing paper content',
  },
  {
    id: 'download',
    name: 'Download',
    icon: '📥',
    description: 'Processing document',
  },
  {
    id: 'plan',
    name: 'Plan',
    icon: '📋',
    description: 'Generating code plan',
  },
  {
    id: 'references',
    name: 'References',
    icon: '🔍',
    description: 'Analyzing references',
  },
  {
    id: 'repos',
    name: 'Repos',
    icon: '📦',
    description: 'Downloading repositories',
  },
  {
    id: 'index',
    name: 'Index',
    icon: '🗂️',
    description: 'Building code index',
  },
  {
    id: 'implement',
    name: 'Implement',
    icon: '⚙️',
    description: 'Implementing code',
  },
];

/**
 * Chat mode stages (simplified workflow)
 */
export const CHAT_WORKFLOW_STAGES: StageInfo[] = [
  {
    id: 'initialize',
    name: 'Initialize',
    icon: '🚀',
    description: 'Setting up chat engine',
  },
  {
    id: 'analyze',
    name: 'Planning',
    icon: '💬',
    description: 'Analyzing requirements',
  },
  {
    id: 'download',
    name: 'Setup',
    icon: '🏗️',
    description: 'Creating workspace',
  },
  {
    id: 'plan',
    name: 'Save Plan',
    icon: '📝',
    description: 'Saving implementation plan',
  },
  {
    id: 'implement',
    name: 'Implement',
    icon: '⚙️',
    description: 'Generating code',
  },
];

/**
 * Processing result
 */
export interface ProcessingResult {
  status: 'success' | 'error';
  analysisResult?: string;
  downloadResult?: string;
  repoResult?: string;
  error?: string;
  traceback?: string;
  generatedFiles?: string[];
  outputDirectory?: string;
}

