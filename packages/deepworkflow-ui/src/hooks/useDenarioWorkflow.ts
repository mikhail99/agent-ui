import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState, useEffect } from 'react';
import type { DenarioWorkflowState, DenarioResult, ClarificationResponse } from '../types/denario-workflow';
import { DenarioWorkflowStateSchema } from '../types/denario-workflow';

export interface UseDenarioWorkflowOptions {
  apiEndpoint?: string;
  onComplete?: (result: DenarioResult) => void;
  onError?: (error: Error) => void;
  onClarificationNeeded?: (questions: string[]) => void;
}

export const useDenarioWorkflow = ({
  apiEndpoint = '/api/denario',
  onComplete,
  onError,
  onClarificationNeeded,
}: UseDenarioWorkflowOptions = {}) => {
  const queryClient = useQueryClient();
  const [currentWorkflowId, setCurrentWorkflowId] = useState<string | null>(null);

  // Query for current workflow state
  const workflowQuery = useQuery({
    queryKey: ['denario-workflow', currentWorkflowId],
    queryFn: async (): Promise<DenarioWorkflowState | null> => {
      if (!currentWorkflowId) return null;

      const response = await fetch(`${apiEndpoint}/${currentWorkflowId}`);
      if (!response.ok) {
        throw new Error(`Failed to fetch workflow: ${response.statusText}`);
      }

      const data = await response.json();
      return DenarioWorkflowStateSchema.parse(data);
    },
    enabled: !!currentWorkflowId,
    refetchInterval: (query) => {
      const data = query.state.data;
      if (!data) return false;
      if (data.status === 'completed' || data.status === 'error') {
        return false;
      }
      if (data.status === 'awaiting_user') {
        return false; // Stop polling when awaiting user input
      }
      return 2000; // Poll every 2 seconds while running
    },
  });

  // Mutation to start a new workflow
  const startWorkflow = useMutation({
    mutationFn: async ({
      input,
      config,
    }: {
      input: { type: 'text' | 'file'; source: string; clarifications?: Record<string, string> };
      config: DenarioWorkflowState['config'];
    }) => {
      const response = await fetch(`${apiEndpoint}/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input, config }),
      });

      if (!response.ok) {
        throw new Error(`Failed to start workflow: ${response.statusText}`);
      }

      return response.json() as Promise<{ workflowId: string }>;
    },
    onSuccess: (data) => {
      setCurrentWorkflowId(data.workflowId);
      queryClient.invalidateQueries({ queryKey: ['denario-workflow', data.workflowId] });
    },
    onError: (error) => {
      onError?.(error as Error);
    },
  });

  // Mutation to submit user feedback and restart
  const submitUserFeedback = useMutation({
    mutationFn: async ({
      workflowId,
      feedback,
      editedProposal,
    }: {
      workflowId: string;
      feedback: string;
      editedProposal?: string;
    }) => {
      const response = await fetch(`${apiEndpoint}/${workflowId}/feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ feedback, editedProposal }),
      });

      if (!response.ok) {
        throw new Error(`Failed to submit feedback: ${response.statusText}`);
      }

      return response.json();
    },
    onSuccess: () => {
      if (currentWorkflowId) {
        queryClient.invalidateQueries({ queryKey: ['denario-workflow', currentWorkflowId] });
      }
    },
  });

  // Mutation to answer clarification questions
  const answerClarifications = useMutation({
    mutationFn: async ({
      workflowId,
      answers,
    }: {
      workflowId: string;
      answers: ClarificationResponse[];
    }) => {
      const response = await fetch(`${apiEndpoint}/${workflowId}/clarify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers }),
      });

      if (!response.ok) {
        throw new Error(`Failed to submit clarifications: ${response.statusText}`);
      }

      return response.json();
    },
    onSuccess: () => {
      if (currentWorkflowId) {
        queryClient.invalidateQueries({ queryKey: ['denario-workflow', currentWorkflowId] });
      }
    },
  });

  // Mutation to cancel workflow
  const cancelWorkflow = useMutation({
    mutationFn: async (workflowId: string) => {
      const response = await fetch(`${apiEndpoint}/${workflowId}/cancel`, {
        method: 'POST',
      });

      if (!response.ok) {
        throw new Error(`Failed to cancel workflow: ${response.statusText}`);
      }

      return response.json();
    },
    onSuccess: () => {
      if (currentWorkflowId) {
        queryClient.invalidateQueries({ queryKey: ['denario-workflow', currentWorkflowId] });
      }
    },
  });

  // Query for workflow result
  const resultQuery = useQuery({
    queryKey: ['denario-result', currentWorkflowId],
    queryFn: async (): Promise<DenarioResult | null> => {
      if (!currentWorkflowId) return null;

      const response = await fetch(`${apiEndpoint}/${currentWorkflowId}/result`);
      if (!response.ok) {
        throw new Error(`Failed to fetch result: ${response.statusText}`);
      }

      return response.json() as Promise<DenarioResult>;
    },
    enabled: workflowQuery.data?.status === 'completed' || 
             workflowQuery.data?.status === 'error' ||
             workflowQuery.data?.status === 'awaiting_user',
  });

  // Handle completion callback
  useEffect(() => {
    if (resultQuery.data && onComplete) {
      if (resultQuery.data.status === 'success') {
        onComplete(resultQuery.data);
      }
    }
  }, [resultQuery.data, onComplete]);

  // Handle clarification questions
  useEffect(() => {
    if (resultQuery.data?.clarificationQuestions && onClarificationNeeded) {
      onClarificationNeeded(resultQuery.data.clarificationQuestions);
    }
  }, [resultQuery.data?.clarificationQuestions, onClarificationNeeded]);

  return {
    workflow: workflowQuery.data,
    result: resultQuery.data,
    isLoading: workflowQuery.isLoading || resultQuery.isLoading,
    isProcessing: workflowQuery.data?.status === 'running',
    isAwaitingUser: workflowQuery.data?.status === 'awaiting_user',
    startWorkflow: startWorkflow.mutate,
    submitUserFeedback: submitUserFeedback.mutate,
    answerClarifications: answerClarifications.mutate,
    cancelWorkflow: cancelWorkflow.mutate,
    isStarting: startWorkflow.isPending,
    isCancelling: cancelWorkflow.isPending,
    isSubmittingFeedback: submitUserFeedback.isPending,
    error: workflowQuery.error || resultQuery.error,
  };
};

