import React, { useState, useRef } from 'react';
import { clsx } from 'clsx';
import type { PaperInput as PaperInputType } from '../../types/workflow';
import './PaperInput.css';

export interface PaperInputProps {
  onSubmit: (input: PaperInputType) => void;
  disabled?: boolean;
  className?: string;
}

type InputMethod = 'file' | 'url' | 'chat';

export const PaperInput: React.FC<PaperInputProps> = ({
  onSubmit,
  disabled = false,
  className,
}) => {
  const [inputMethod, setInputMethod] = useState<InputMethod>('file');
  const [urlValue, setUrlValue] = useState('');
  const [chatValue, setChatValue] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleSubmit = () => {
    let input: PaperInputType | null = null;

    if (inputMethod === 'file' && selectedFile) {
      input = {
        type: 'file',
        source: selectedFile.name,
        metadata: {
          size: selectedFile.size,
          type: selectedFile.type,
          file: selectedFile,
        },
      };
    } else if (inputMethod === 'url' && urlValue.trim()) {
      input = {
        type: 'url',
        source: urlValue.trim(),
      };
    } else if (inputMethod === 'chat' && chatValue.trim()) {
      input = {
        type: 'chat',
        source: chatValue.trim(),
      };
    }

    if (input) {
      onSubmit(input);
    }
  };

  const canSubmit = () => {
    if (disabled) return false;
    if (inputMethod === 'file') return selectedFile !== null;
    if (inputMethod === 'url') return urlValue.trim().length > 0;
    if (inputMethod === 'chat') return chatValue.trim().length > 20;
    return false;
  };

  return (
    <div className={clsx('paper-input', className)}>
      <div className="paper-input__header">
        <h3 className="paper-input__title">🚀 Start Processing</h3>
        <p className="paper-input__subtitle">Choose your input method:</p>
      </div>

      <div className="paper-input__method-selector">
        <button
          type="button"
          className={clsx(
            'paper-input__method-button',
            inputMethod === 'file' && 'paper-input__method-button--active'
          )}
          onClick={() => setInputMethod('file')}
          disabled={disabled}
        >
          📁 Upload File
        </button>
        <button
          type="button"
          className={clsx(
            'paper-input__method-button',
            inputMethod === 'url' && 'paper-input__method-button--active'
          )}
          onClick={() => setInputMethod('url')}
          disabled={disabled}
        >
          🌐 Enter URL
        </button>
        <button
          type="button"
          className={clsx(
            'paper-input__method-button',
            inputMethod === 'chat' && 'paper-input__method-button--active'
          )}
          onClick={() => setInputMethod('chat')}
          disabled={disabled}
        >
          💬 Chat Input
        </button>
      </div>

      <div className="paper-input__content">
        {inputMethod === 'file' && (
          <div className="paper-input__file-upload">
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,.doc,.txt,.md"
              onChange={handleFileChange}
              disabled={disabled}
              className="paper-input__file-input"
              id="file-upload"
            />
            <label htmlFor="file-upload" className="paper-input__file-label">
              {selectedFile ? (
                <>
                  <span className="paper-input__file-icon">📄</span>
                  <span className="paper-input__file-name">{selectedFile.name}</span>
                  <span className="paper-input__file-size">
                    ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
                  </span>
                </>
              ) : (
                <>
                  <span className="paper-input__file-icon">📁</span>
                  <span>Click to upload or drag and drop</span>
                  <span className="paper-input__file-hint">
                    PDF, DOCX, TXT, MD (Max 200MB)
                  </span>
                </>
              )}
            </label>
          </div>
        )}

        {inputMethod === 'url' && (
          <div className="paper-input__url-input">
            <input
              type="url"
              value={urlValue}
              onChange={(e) => setUrlValue(e.target.value)}
              placeholder="https://arxiv.org/abs/..., https://ieeexplore.ieee.org/..."
              disabled={disabled}
              className="paper-input__url-field"
            />
            <p className="paper-input__hint">
              Enter a direct link to a research paper (arXiv, IEEE, ACM, etc.)
            </p>
          </div>
        )}

        {inputMethod === 'chat' && (
          <div className="paper-input__chat-input">
            <textarea
              value={chatValue}
              onChange={(e) => setChatValue(e.target.value)}
              placeholder="Example: I want to build a web application that can analyze user sentiment from social media posts..."
              disabled={disabled}
              className="paper-input__chat-field"
              rows={8}
            />
            <p className="paper-input__hint">
              Describe your coding requirements (minimum 20 characters)
            </p>
            <div className="paper-input__char-count">
              {chatValue.length} characters
            </div>
          </div>
        )}
      </div>

      <div className="paper-input__actions">
        <button
          type="button"
          onClick={handleSubmit}
          disabled={!canSubmit()}
          className="paper-input__submit-button"
        >
          🚀 Start Processing
        </button>
      </div>
    </div>
  );
};

