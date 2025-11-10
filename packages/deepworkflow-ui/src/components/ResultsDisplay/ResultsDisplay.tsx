import React, { useState } from 'react';
import { clsx } from 'clsx';
import type { ProcessingResult } from '../../types/workflow';
import './ResultsDisplay.css';

export interface ResultsDisplayProps {
  result: ProcessingResult;
  className?: string;
  onDownload?: () => void;
}

type TabType = 'analysis' | 'download' | 'repo' | 'files' | 'error';

export const ResultsDisplay: React.FC<ResultsDisplayProps> = ({
  result,
  className,
  onDownload,
}) => {
  const [activeTab, setActiveTab] = useState<TabType>(() => {
    if (result.status === 'error') return 'error';
    return 'analysis';
  });

  const tabs = [
    {
      id: 'analysis' as const,
      label: 'Analysis',
      icon: '📊',
      visible: !!result.analysisResult,
    },
    {
      id: 'download' as const,
      label: 'Download',
      icon: '📥',
      visible: !!result.downloadResult,
    },
    {
      id: 'repo' as const,
      label: 'Repositories',
      icon: '📦',
      visible: !!result.repoResult,
    },
    {
      id: 'files' as const,
      label: 'Generated Files',
      icon: '📄',
      visible: !!result.generatedFiles && result.generatedFiles.length > 0,
    },
    {
      id: 'error' as const,
      label: 'Error',
      icon: '❌',
      visible: result.status === 'error',
    },
  ].filter((tab) => tab.visible);

  return (
    <div className={clsx('results-display', className)}>
      <div className="results-display__header">
        <h3 className="results-display__title">
          {result.status === 'success' ? '✅ Processing Complete' : '❌ Processing Error'}
        </h3>
        {result.status === 'success' && result.outputDirectory && (
          <div className="results-display__output-info">
            Output directory: <code>{result.outputDirectory}</code>
          </div>
        )}
      </div>

      <div className="results-display__tabs">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={clsx(
              'results-display__tab',
              activeTab === tab.id && 'results-display__tab--active'
            )}
            onClick={() => setActiveTab(tab.id)}
          >
            <span className="results-display__tab-icon">{tab.icon}</span>
            <span className="results-display__tab-label">{tab.label}</span>
          </button>
        ))}
      </div>

      <div className="results-display__content">
        {activeTab === 'analysis' && result.analysisResult && (
          <div className="results-display__section">
            <h4 className="results-display__section-title">📊 Analysis Results</h4>
            <pre className="results-display__code">{result.analysisResult}</pre>
          </div>
        )}

        {activeTab === 'download' && result.downloadResult && (
          <div className="results-display__section">
            <h4 className="results-display__section-title">📥 Download Information</h4>
            <pre className="results-display__code">{result.downloadResult}</pre>
          </div>
        )}

        {activeTab === 'repo' && result.repoResult && (
          <div className="results-display__section">
            <h4 className="results-display__section-title">📦 Repository Analysis</h4>
            <pre className="results-display__code">{result.repoResult}</pre>
          </div>
        )}

        {activeTab === 'files' && result.generatedFiles && (
          <div className="results-display__section">
            <h4 className="results-display__section-title">
              📄 Generated Files ({result.generatedFiles.length})
            </h4>
            <div className="results-display__file-list">
              {result.generatedFiles.map((file, index) => (
                <div key={index} className="results-display__file-item">
                  <span className="results-display__file-icon">📄</span>
                  <span className="results-display__file-name">{file}</span>
                </div>
              ))}
            </div>
            {onDownload && (
              <button
                type="button"
                className="results-display__download-button"
                onClick={onDownload}
              >
                💾 Download All Files
              </button>
            )}
          </div>
        )}

        {activeTab === 'error' && result.status === 'error' && (
          <div className="results-display__section results-display__section--error">
            <h4 className="results-display__section-title">❌ Error Details</h4>
            {result.error && (
              <div className="results-display__error-message">{result.error}</div>
            )}
            {result.traceback && (
              <details className="results-display__traceback">
                <summary className="results-display__traceback-summary">
                  Show Traceback
                </summary>
                <pre className="results-display__code results-display__code--error">
                  {result.traceback}
                </pre>
              </details>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

