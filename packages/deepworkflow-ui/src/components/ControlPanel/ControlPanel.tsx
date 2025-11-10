import React from 'react';
import { clsx } from 'clsx';
import type { WorkflowConfig } from '../../types/workflow';
import './ControlPanel.css';

export interface ControlPanelProps {
  config: WorkflowConfig;
  onConfigChange: (config: Partial<WorkflowConfig>) => void;
  disabled?: boolean;
  className?: string;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  config,
  onConfigChange,
  disabled = false,
  className,
}) => {
  return (
    <div className={clsx('control-panel', className)}>
      <div className="control-panel__header">
        <h3 className="control-panel__title">⚙️ Settings</h3>
        <p className="control-panel__subtitle">Configure processing options</p>
      </div>

      <div className="control-panel__sections">
        <section className="control-panel__section">
          <h4 className="control-panel__section-title">Processing Options</h4>

          <div className="control-panel__option">
            <label className="control-panel__toggle">
              <input
                type="checkbox"
                checked={config.enableReferences}
                onChange={(e) => onConfigChange({ enableReferences: e.target.checked })}
                disabled={disabled}
                className="control-panel__checkbox"
              />
              <span className="control-panel__toggle-slider"></span>
              <span className="control-panel__toggle-label">
                <span className="control-panel__toggle-icon">🔍</span>
                <span>
                  <div className="control-panel__toggle-name">Analyze References</div>
                  <div className="control-panel__toggle-desc">
                    Extract and analyze cited papers
                  </div>
                </span>
              </span>
            </label>
          </div>

          <div className="control-panel__option">
            <label className="control-panel__toggle">
              <input
                type="checkbox"
                checked={config.enableIndexing}
                onChange={(e) => onConfigChange({ enableIndexing: e.target.checked })}
                disabled={disabled}
                className="control-panel__checkbox"
              />
              <span className="control-panel__toggle-slider"></span>
              <span className="control-panel__toggle-label">
                <span className="control-panel__toggle-icon">🗂️</span>
                <span>
                  <div className="control-panel__toggle-name">Enable Code Indexing</div>
                  <div className="control-panel__toggle-desc">
                    Build searchable code database
                  </div>
                </span>
              </span>
            </label>
          </div>
        </section>

        <section className="control-panel__section">
          <h4 className="control-panel__section-title">Timeout Settings</h4>

          <div className="control-panel__slider-group">
            <label className="control-panel__slider-label">
              <span className="control-panel__slider-name">
                ⏱️ Processing Timeout
              </span>
              <span className="control-panel__slider-value">
                {Math.round(config.timeout / 60000)} min
              </span>
            </label>
            <input
              type="range"
              min="60000"
              max="600000"
              step="60000"
              value={config.timeout}
              onChange={(e) => onConfigChange({ timeout: Number(e.target.value) })}
              disabled={disabled}
              className="control-panel__slider"
            />
            <div className="control-panel__slider-labels">
              <span>1 min</span>
              <span>10 min</span>
            </div>
          </div>
        </section>

        <section className="control-panel__section">
          <h4 className="control-panel__section-title">Quick Actions</h4>

          <div className="control-panel__actions">
            <button
              type="button"
              className="control-panel__action-button control-panel__action-button--preset"
              onClick={() =>
                onConfigChange({
                  enableReferences: true,
                  enableIndexing: true,
                  timeout: 300000,
                })
              }
              disabled={disabled}
            >
              <span className="control-panel__action-icon">🚀</span>
              Full Analysis
            </button>

            <button
              type="button"
              className="control-panel__action-button control-panel__action-button--preset"
              onClick={() =>
                onConfigChange({
                  enableReferences: false,
                  enableIndexing: false,
                  timeout: 120000,
                })
              }
              disabled={disabled}
            >
              <span className="control-panel__action-icon">⚡</span>
              Quick Mode
            </button>
          </div>
        </section>

        <section className="control-panel__section">
          <h4 className="control-panel__section-title">Information</h4>

          <div className="control-panel__info-items">
            <div className="control-panel__info-item">
              <span className="control-panel__info-icon">📊</span>
              <div className="control-panel__info-content">
                <div className="control-panel__info-label">Status</div>
                <div className="control-panel__info-value">
                  {disabled ? 'Processing...' : 'Ready'}
                </div>
              </div>
            </div>

            <div className="control-panel__info-item">
              <span className="control-panel__info-icon">💾</span>
              <div className="control-panel__info-content">
                <div className="control-panel__info-label">Mode</div>
                <div className="control-panel__info-value">
                  {config.enableReferences && config.enableIndexing
                    ? 'Full'
                    : 'Quick'}
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

