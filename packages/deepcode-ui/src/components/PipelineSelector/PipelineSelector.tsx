import React from 'react';
import { clsx } from 'clsx';
import type { PipelineType } from '../../types/denario';
import './PipelineSelector.css';

export interface PipelineSelectorProps {
  selectedPipeline: PipelineType;
  onSelect: (pipeline: PipelineType) => void;
  disabled?: boolean;
  className?: string;
}

export const PipelineSelector: React.FC<PipelineSelectorProps> = ({
  selectedPipeline,
  onSelect,
  disabled = false,
  className,
}) => {
  return (
    <div className={clsx('pipeline-selector', className)}>
      <h3 className="pipeline-selector__title">Select Research Pipeline</h3>
      
      <div className="pipeline-selector__options">
        <button
          type="button"
          className={clsx(
            'pipeline-selector__option',
            selectedPipeline === 'deepcode' && 'pipeline-selector__option--active'
          )}
          onClick={() => onSelect('deepcode')}
          disabled={disabled}
        >
          <div className="pipeline-selector__option-icon">🧬</div>
          <div className="pipeline-selector__option-content">
            <h4 className="pipeline-selector__option-title">DeepCode Pipeline</h4>
            <p className="pipeline-selector__option-description">
              Transform research papers into production code
            </p>
            <div className="pipeline-selector__option-features">
              <span className="pipeline-selector__feature">📄 Paper Analysis</span>
              <span className="pipeline-selector__feature">📦 Repo Integration</span>
              <span className="pipeline-selector__feature">💻 Code Generation</span>
            </div>
          </div>
        </button>

        <button
          type="button"
          className={clsx(
            'pipeline-selector__option',
            selectedPipeline === 'denario' && 'pipeline-selector__option--active'
          )}
          onClick={() => onSelect('denario')}
          disabled={disabled}
        >
          <div className="pipeline-selector__option-icon">🔬</div>
          <div className="pipeline-selector__option-content">
            <h4 className="pipeline-selector__option-title">Denario Pipeline</h4>
            <p className="pipeline-selector__option-description">
              AI-driven scientific research & paper generation
            </p>
            <div className="pipeline-selector__option-features">
              <span className="pipeline-selector__feature">💡 Idea Generation</span>
              <span className="pipeline-selector__feature">📚 Literature Review</span>
              <span className="pipeline-selector__feature">✍️ Paper Writing</span>
            </div>
          </div>
        </button>
      </div>

      <div className="pipeline-selector__comparison">
        <div className="pipeline-selector__comparison-header">
          <h4>Pipeline Comparison</h4>
        </div>
        <table className="pipeline-selector__table">
          <thead>
            <tr>
              <th>Feature</th>
              <th>DeepCode</th>
              <th>Denario</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Input</td>
              <td>Paper/URL/Description</td>
              <td>Research Prompt/Idea</td>
            </tr>
            <tr>
              <td>Output</td>
              <td>Implementation Code</td>
              <td>Scientific Paper + Analysis</td>
            </tr>
            <tr>
              <td>Use Case</td>
              <td>Reproduce existing research</td>
              <td>Generate new research</td>
            </tr>
            <tr>
              <td>Duration</td>
              <td>~5 minutes</td>
              <td>~10-15 minutes</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

