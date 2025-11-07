import React, { useState } from 'react';
import { clsx } from 'clsx';
import type { DenarioResult, ReviewCriteria } from '../../types/denario';
import './DenarioResults.css';

export interface DenarioResultsProps {
  result: DenarioResult;
  onProvideFeedback?: (feedback: string) => void;
  onRestart?: () => void;
  className?: string;
}

type TabType = 'proposal' | 'idea' | 'literature' | 'review' | 'code';

export const DenarioResults: React.FC<DenarioResultsProps> = ({
  result,
  onProvideFeedback,
  onRestart,
  className,
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('proposal');
  const [feedbackText, setFeedbackText] = useState('');
  const [showFeedbackForm, setShowFeedbackForm] = useState(result.requiresFeedback || false);

  const tabs = [
    {
      id: 'proposal' as const,
      label: 'Research Proposal',
      icon: '✍️',
      visible: !!result.proposal,
    },
    {
      id: 'idea' as const,
      label: 'Idea Summary',
      icon: '💡',
      visible: !!result.ideaSummary,
    },
    {
      id: 'literature' as const,
      label: 'Literature',
      icon: '📚',
      visible: !!result.literatureSummary,
    },
    {
      id: 'review' as const,
      label: 'LLM Review',
      icon: '🔍',
      visible: !!result.review,
    },
    {
      id: 'code' as const,
      label: 'Code Snippets',
      icon: '💻',
      visible: !!result.codeSnippets && result.codeSnippets.length > 0,
    },
  ].filter((tab) => tab.visible);

  const handleSubmitFeedback = () => {
    if (onProvideFeedback && feedbackText.trim()) {
      onProvideFeedback(feedbackText.trim());
      setShowFeedbackForm(false);
      setFeedbackText('');
    }
  };

  const renderReviewScore = (label: string, score: number) => (
    <div className="denario-results__score">
      <div className="denario-results__score-label">{label}</div>
      <div className="denario-results__score-bar">
        <div
          className={clsx(
            'denario-results__score-fill',
            score >= 7 && 'denario-results__score-fill--high',
            score >= 4 && score < 7 && 'denario-results__score-fill--medium',
            score < 4 && 'denario-results__score-fill--low'
          )}
          style={{ width: `${score * 10}%` }}
        />
      </div>
      <div className="denario-results__score-value">{score}/10</div>
    </div>
  );

  return (
    <div className={clsx('denario-results', className)}>
      <div className="denario-results__header">
        <h3 className="denario-results__title">
          {result.status === 'success' ? '✅ Proposal Generated' : result.status === 'awaiting_feedback' ? '⏸️ Awaiting Feedback' : '❌ Error'}
        </h3>
        {result.outputDirectory && (
          <div className="denario-results__output-info">
            Output directory: <code>{result.outputDirectory}</code>
          </div>
        )}
      </div>

      {showFeedbackForm && (
        <div className="denario-results__feedback-form">
          <h4 className="denario-results__feedback-title">
            💬 Provide Feedback to Improve the Proposal
          </h4>
          <textarea
            value={feedbackText}
            onChange={(e) => setFeedbackText(e.target.value)}
            placeholder="Your feedback... (e.g., 'Focus more on the methodology', 'Add more details about the dataset', 'The literature review is missing recent papers')"
            className="denario-results__feedback-textarea"
            rows={6}
          />
          <div className="denario-results__feedback-actions">
            <button
              type="button"
              onClick={handleSubmitFeedback}
              disabled={!feedbackText.trim()}
              className="denario-results__feedback-button denario-results__feedback-button--submit"
            >
              🔄 Restart with Feedback
            </button>
            <button
              type="button"
              onClick={() => setShowFeedbackForm(false)}
              className="denario-results__feedback-button denario-results__feedback-button--cancel"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="denario-results__tabs">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={clsx(
              'denario-results__tab',
              activeTab === tab.id && 'denario-results__tab--active'
            )}
            onClick={() => setActiveTab(tab.id)}
          >
            <span className="denario-results__tab-icon">{tab.icon}</span>
            <span className="denario-results__tab-label">{tab.label}</span>
          </button>
        ))}
      </div>

      <div className="denario-results__content">
        {activeTab === 'proposal' && result.proposal && (
          <div className="denario-results__section">
            <div className="denario-results__markdown-preview">
              <pre className="denario-results__markdown">{result.proposal}</pre>
            </div>
            <div className="denario-results__actions">
              {!showFeedbackForm && (
                <>
                  <button
                    type="button"
                    onClick={() => setShowFeedbackForm(true)}
                    className="denario-results__action-button"
                  >
                    ✏️ Provide Feedback
                  </button>
                  {onRestart && (
                    <button
                      type="button"
                      onClick={onRestart}
                      className="denario-results__action-button denario-results__action-button--secondary"
                    >
                      🔄 Start New Project
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        )}

        {activeTab === 'idea' && result.ideaSummary && (
          <div className="denario-results__section">
            <h4 className="denario-results__section-title">💡 Idea Summary</h4>
            <div className="denario-results__text-content">{result.ideaSummary}</div>
          </div>
        )}

        {activeTab === 'literature' && result.literatureSummary && (
          <div className="denario-results__section">
            <h4 className="denario-results__section-title">📚 Literature Summary</h4>
            <div className="denario-results__text-content">{result.literatureSummary}</div>
          </div>
        )}

        {activeTab === 'review' && result.review && (
          <div className="denario-results__section">
            <h4 className="denario-results__section-title">🔍 LLM Review & Assessment</h4>
            <div className="denario-results__review">
              {renderReviewScore('Feasibility', result.review.feasibility)}
              {renderReviewScore('Novelty', result.review.novelty)}
              {renderReviewScore('Impact', result.review.impact)}
              {renderReviewScore('Clarity', result.review.clarity)}
              
              {result.review.comments && (
                <div className="denario-results__review-comments">
                  <h5>📝 Review Comments</h5>
                  <p>{result.review.comments}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'code' && result.codeSnippets && (
          <div className="denario-results__section">
            <h4 className="denario-results__section-title">
              💻 Code Snippets ({result.codeSnippets.length})
            </h4>
            <div className="denario-results__code-list">
              {result.codeSnippets.map((code, index) => (
                <div key={index} className="denario-results__code-item">
                  <div className="denario-results__code-header">
                    Snippet {index + 1}
                  </div>
                  <pre className="denario-results__code">{code}</pre>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

