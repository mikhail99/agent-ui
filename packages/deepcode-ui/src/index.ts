// Components
export {
  WorkflowPipeline,
  PaperInput,
  ResultsDisplay,
  ControlPanel,
  ProgressIndicator,
} from './components';
export { ProposalEditor } from './components/ProposalEditor';
export { ClarificationDialog } from './components/ClarificationDialog';

// Re-export component prop types
export type { WorkflowPipelineProps } from './components/WorkflowPipeline';
export type { PaperInputProps } from './components/PaperInput';
export type { ResultsDisplayProps } from './components/ResultsDisplay';
export type { ControlPanelProps } from './components/ControlPanel';
export type { ProgressIndicatorProps } from './components/ProgressIndicator';
export type { ProposalEditorProps } from './components/ProposalEditor';
export type { ClarificationDialogProps } from './components/ClarificationDialog';

// Hooks
export { useWorkflow } from './hooks';
export { useDenarioWorkflow } from './hooks/useDenarioWorkflow';
export type { UseWorkflowOptions } from './hooks/useWorkflow';
export type { UseDenarioWorkflowOptions } from './hooks/useDenarioWorkflow';

// DeepCode Types
export type {
  WorkflowStage,
  WorkflowState,
  WorkflowConfig,
  PaperInput as PaperInputType,
  ProcessingResult,
  StageInfo,
} from './types/workflow';

export { WORKFLOW_STAGES, CHAT_WORKFLOW_STAGES } from './types/workflow';

// Denario Types
export type {
  DenarioStage,
  DenarioWorkflowState,
  DenarioResult,
  DenarioStageInfo,
  ClarificationQuestion,
  ClarificationResponse,
} from './types/denario-workflow';

export { DENARIO_STAGES } from './types/denario-workflow';

