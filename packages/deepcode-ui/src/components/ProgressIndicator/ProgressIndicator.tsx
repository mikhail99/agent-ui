import React from 'react';
import { clsx } from 'clsx';
import type { WorkflowState } from '../../types/workflow';
import { WORKFLOW_STAGES } from '../../types/workflow';
import './ProgressIndicator.css';

export interface ProgressIndicatorProps {
  workflow: WorkflowState;
  showMetrics?: boolean;
  className?: string;
}

export const ProgressIndicator: React.FC<ProgressIndicatorProps> = ({
  workflow,
  showMetrics = true,
  className,
}) => {
  const currentStageIndex = WORKFLOW_STAGES.findIndex((s) => s.id === workflow.stage);
  const estimatedTimeRemaining = workflow.endTime
    ? 0
    : Math.max(0, workflow.config.timeout - (Date.now() - workflow.startTime));

  const formatTime = (ms: number): string => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const elapsedTime = workflow.endTime
    ? workflow.endTime - workflow.startTime
    : Date.now() - workflow.startTime;

  return (
    <div className={clsx('progress-indicator', className)}>
      {/* Progress Bar */}
      <div className="progress-indicator__bar-container">
        <div className="progress-indicator__bar-track">
          <div
            className={clsx(
              'progress-indicator__bar-fill',
              workflow.status === 'error' && 'progress-indicator__bar-fill--error',
              workflow.status === 'completed' && 'progress-indicator__bar-fill--completed'
            )}
            style={{ width: `${workflow.progress}%` }}
          >
            {workflow.status === 'running' && (
              <div className="progress-indicator__bar-pulse" />
            )}
          </div>
        </div>
        <div className="progress-indicator__bar-label">
          {workflow.status === 'running' && (
            <>
              {workflow.progress}% • {WORKFLOW_STAGES[currentStageIndex]?.name || 'Processing'}...
            </>
          )}
          {workflow.status === 'completed' && '✅ Complete'}
          {workflow.status === 'error' && '❌ Error'}
          {workflow.status === 'pending' && 'Pending...'}
        </div>
      </div>

      {/* Metrics */}
      {showMetrics && (
        <div className="progress-indicator__metrics">
          <div className="progress-indicator__metric">
            <span className="progress-indicator__metric-icon">⏱️</span>
            <div className="progress-indicator__metric-content">
              <div className="progress-indicator__metric-label">Elapsed Time</div>
              <div className="progress-indicator__metric-value">
                {formatTime(elapsedTime)}
              </div>
            </div>
          </div>

          {workflow.status === 'running' && (
            <div className="progress-indicator__metric">
              <span className="progress-indicator__metric-icon">⏳</span>
              <div className="progress-indicator__metric-content">
                <div className="progress-indicator__metric-label">Est. Remaining</div>
                <div className="progress-indicator__metric-value">
                  {formatTime(estimatedTimeRemaining)}
                </div>
              </div>
            </div>
          )}

          <div className="progress-indicator__metric">
            <span className="progress-indicator__metric-icon">📊</span>
            <div className="progress-indicator__metric-content">
              <div className="progress-indicator__metric-label">Current Stage</div>
              <div className="progress-indicator__metric-value">
                {currentStageIndex + 1} / {WORKFLOW_STAGES.length}
              </div>
            </div>
          </div>

          <div className="progress-indicator__metric">
            <span className="progress-indicator__metric-icon">
              {workflow.status === 'running' && '🔄'}
              {workflow.status === 'completed' && '✅'}
              {workflow.status === 'error' && '❌'}
              {workflow.status === 'pending' && '⏸️'}
            </span>
            <div className="progress-indicator__metric-content">
              <div className="progress-indicator__metric-label">Status</div>
              <div
                className={clsx(
                  'progress-indicator__metric-value',
                  `progress-indicator__metric-value--${workflow.status}`
                )}
              >
                {workflow.status.charAt(0).toUpperCase() + workflow.status.slice(1)}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Current Stage Details */}
      {workflow.status === 'running' && (
        <div className="progress-indicator__stage-details">
          <div className="progress-indicator__stage-icon">
            {WORKFLOW_STAGES[currentStageIndex]?.icon}
          </div>
          <div className="progress-indicator__stage-text">
            <div className="progress-indicator__stage-name">
              {WORKFLOW_STAGES[currentStageIndex]?.name}
            </div>
            <div className="progress-indicator__stage-description">
              {WORKFLOW_STAGES[currentStageIndex]?.description}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

