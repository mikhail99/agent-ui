import React from 'react';
import { clsx } from 'clsx';
import type { StageInfo, WorkflowStage } from '../../types/workflow';
import './WorkflowPipeline.css';

export interface WorkflowPipelineProps {
  stages: StageInfo[];
  currentStage: WorkflowStage;
  completedStages: WorkflowStage[];
  errorStage?: WorkflowStage;
  className?: string;
}

export const WorkflowPipeline: React.FC<WorkflowPipelineProps> = ({
  stages,
  currentStage,
  completedStages,
  errorStage,
  className,
}) => {
  const getStageStatus = (stageId: WorkflowStage): 'pending' | 'active' | 'completed' | 'error' => {
    if (errorStage === stageId) return 'error';
    if (completedStages.includes(stageId)) return 'completed';
    if (currentStage === stageId) return 'active';
    return 'pending';
  };

  return (
    <div className={clsx('workflow-pipeline', className)}>
      <div className="workflow-pipeline__stages">
        {stages.map((stage, index) => {
          const status = getStageStatus(stage.id);
          const showConnector = index < stages.length - 1;

          return (
            <React.Fragment key={stage.id}>
              <div
                className={clsx(
                  'workflow-pipeline__stage',
                  `workflow-pipeline__stage--${status}`
                )}
                role="status"
                aria-label={`${stage.name}: ${status}`}
              >
                <div className="workflow-pipeline__stage-icon">
                  {status === 'completed' ? '✅' : status === 'error' ? '❌' : stage.icon}
                </div>
                <div className="workflow-pipeline__stage-content">
                  <div className="workflow-pipeline__stage-name">{stage.name}</div>
                  <div className="workflow-pipeline__stage-description">
                    {stage.description}
                  </div>
                </div>
                {status === 'active' && (
                  <div className="workflow-pipeline__stage-pulse" />
                )}
              </div>

              {showConnector && (
                <div
                  className={clsx(
                    'workflow-pipeline__connector',
                    status === 'completed' && 'workflow-pipeline__connector--completed'
                  )}
                >
                  <div className="workflow-pipeline__connector-line" />
                  {status === 'active' && (
                    <div className="workflow-pipeline__connector-particle" />
                  )}
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

