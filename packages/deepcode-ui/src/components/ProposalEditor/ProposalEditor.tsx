import React, { useState } from 'react';
import { clsx } from 'clsx';
import './ProposalEditor.css';

export interface ProposalEditorProps {
  content: string;
  onSubmitFeedback: (feedback: string, editedContent?: string) => void;
  isSubmitting?: boolean;
  className?: string;
}

export const ProposalEditor: React.FC<ProposalEditorProps> = ({
  content,
  onSubmitFeedback,
  isSubmitting = false,
  className,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState(content);
  const [feedback, setFeedback] = useState('');

  const handleSubmit = () => {
    if (feedback.trim()) {
      onSubmitFeedback(
        feedback,
        isEditing && editedContent !== content ? editedContent : undefined
      );
      setFeedback('');
      setIsEditing(false);
    }
  };

  const handleReset = () => {
    setEditedContent(content);
    setIsEditing(false);
    setFeedback('');
  };

  return (
    <div className={clsx('proposal-editor', className)}>
      <div className="proposal-editor__header">
        <h3 className="proposal-editor__title">📄 Research Proposal</h3>
        <div className="proposal-editor__actions">
          <button
            type="button"
            onClick={() => setIsEditing(!isEditing)}
            className={clsx(
              'proposal-editor__toggle-button',
              isEditing && 'proposal-editor__toggle-button--active'
            )}
            disabled={isSubmitting}
          >
            {isEditing ? '👁️ View Mode' : '✏️ Edit Mode'}
          </button>
        </div>
      </div>

      <div className="proposal-editor__content">
        {isEditing ? (
          <textarea
            value={editedContent}
            onChange={(e) => setEditedContent(e.target.value)}
            className="proposal-editor__textarea"
            disabled={isSubmitting}
          />
        ) : (
          <div 
            className="proposal-editor__preview"
            dangerouslySetInnerHTML={{ 
              __html: renderMarkdown(editedContent) 
            }}
          />
        )}
      </div>

      <div className="proposal-editor__feedback-section">
        <h4 className="proposal-editor__feedback-title">💬 Your Feedback</h4>
        <textarea
          value={feedback}
          onChange={(e) => setFeedback(e.target.value)}
          placeholder="Provide feedback to improve the proposal (e.g., 'Add more details about methodology', 'Focus more on biological aspects', 'Simplify the technical approach')..."
          className="proposal-editor__feedback-textarea"
          rows={4}
          disabled={isSubmitting}
        />
        <div className="proposal-editor__feedback-actions">
          <button
            type="button"
            onClick={handleReset}
            className="proposal-editor__feedback-button proposal-editor__feedback-button--secondary"
            disabled={isSubmitting}
          >
            🔄 Reset
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            className="proposal-editor__feedback-button proposal-editor__feedback-button--primary"
            disabled={!feedback.trim() || isSubmitting}
          >
            {isSubmitting ? '⏳ Submitting...' : '🚀 Submit & Restart Workflow'}
          </button>
        </div>
      </div>

      {isEditing && editedContent !== content && (
        <div className="proposal-editor__changes-notice">
          ℹ️ Your edits will be included when you submit feedback
        </div>
      )}
    </div>
  );
};

// Simple markdown renderer (basic implementation)
function renderMarkdown(markdown: string): string {
  let html = markdown;
  
  // Headers
  html = html.replace(/^### (.*$)/gim, '<h3>$1</h3>');
  html = html.replace(/^## (.*$)/gim, '<h2>$1</h2>');
  html = html.replace(/^# (.*$)/gim, '<h1>$1</h1>');
  
  // Bold
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  
  // Italic
  html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
  
  // Lists
  html = html.replace(/^\* (.*$)/gim, '<li>$1</li>');
  html = html.replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>');
  
  // Line breaks
  html = html.replace(/\n\n/g, '</p><p>');
  html = '<p>' + html + '</p>';
  
  // Code blocks
  html = html.replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>');
  
  // Inline code
  html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
  
  return html;
}

