import React from 'react';
import './ScanResult.css';

const ScanResult = ({ result, onScanAgain, onCopy }) => {
  const handleCopy = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(result).then(() => {
        if (onCopy) {
          onCopy('Copied to clipboard!');
        }
      }).catch(() => {
        if (onCopy) {
          onCopy('Failed to copy');
        }
      });
    } else {
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = result;
      document.body.appendChild(textArea);
      textArea.select();
      try {
        document.execCommand('copy');
        if (onCopy) {
          onCopy('Copied to clipboard!');
        }
      } catch (err) {
        if (onCopy) {
          onCopy('Failed to copy');
        }
      }
      document.body.removeChild(textArea);
    }
  };

  const isValidUrl = (string) => {
    try {
      // Check if it's a valid URL
      new URL(string);
      return true;
    } catch (_) {
      // Also check for common URL patterns that might not have protocol
      const urlPattern = /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/;
      return urlPattern.test(string);
    }
  };

  const normalizeUrl = (string) => {
    // Add https:// if no protocol is specified
    if (!string.startsWith('http://') && !string.startsWith('https://')) {
      return 'https://' + string;
    }
    return string;
  };

  const handleOpenUrl = () => {
    if (isValidUrl(result)) {
      const url = normalizeUrl(result);
      console.log('Opening URL:', url);
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div className="scan-result-container">
      <div className="result-header">
        <h3>Scan Result</h3>
        <div className="result-actions">
          <button 
            className="action-button copy-button"
            onClick={handleCopy}
            title="Copy to clipboard"
          >
            📋 Copy
          </button>
          {isValidUrl(result) && (
            <button 
              className="action-button open-button"
              onClick={handleOpenUrl}
              title="Open URL"
            >
              🔗 Open
            </button>
          )}
        </div>
      </div>
      
      <div className="result-content">
        <div className="result-text">
          {result}
        </div>
        
        <div className="result-type">
          {isValidUrl(result) ? (
            <span className="type-url">
              🔗 URL {result.includes('youtube.com') || result.includes('youtu.be') ? '(YouTube)' : ''}
            </span>
          ) : result.includes('@') && result.includes('.') ? (
            <span className="type-email">📧 Email</span>
          ) : /^\d+$/.test(result) ? (
            <span className="type-number">🔢 Number</span>
          ) : (
            <span className="type-text">📝 Text</span>
          )}
        </div>
      </div>
      
      <div className="result-footer">
        <button 
          className="scan-again-button"
          onClick={onScanAgain}
        >
          Scan Another QR Code
        </button>
      </div>
    </div>
  );
};

export default ScanResult;
