import React, { useState } from 'react';
import './TestQRGenerator.css';

const TestQRGenerator = ({ onGenerate }) => {
  const [text, setText] = useState('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
  const [qrCodeUrl, setQrCodeUrl] = useState('');

  const generateQRCode = () => {
    // Using a simple QR code API
    const encodedText = encodeURIComponent(text);
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodedText}`;
    setQrCodeUrl(qrUrl);
    
    if (onGenerate) {
      onGenerate(text);
    }
  };

  return (
    <div className="test-qr-generator">
      <h3>Test QR Code Generator</h3>
      <p>Generate a test QR code to verify scanning works:</p>
      
      <div className="input-group">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Enter text or URL"
          className="qr-input"
        />
        <button onClick={generateQRCode} className="generate-button">
          Generate QR Code
        </button>
      </div>
      
      <div className="quick-links">
        <p>Quick test links:</p>
        <div className="link-buttons">
          <button 
            className="link-button youtube"
            onClick={() => {
              setText('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
              generateQRCode();
            }}
          >
            🎵 YouTube Video
          </button>
          <button 
            className="link-button"
            onClick={() => {
              setText('https://www.google.com');
              generateQRCode();
            }}
          >
            🔍 Google
          </button>
          <button 
            className="link-button"
            onClick={() => {
              setText('Hello World!');
              generateQRCode();
            }}
          >
            📝 Text
          </button>
        </div>
      </div>
      
      {qrCodeUrl && (
        <div className="qr-display">
          <img src={qrCodeUrl} alt="Generated QR Code" className="qr-image" />
          <p className="qr-text">Scan this QR code: <strong>{text}</strong></p>
        </div>
      )}
    </div>
  );
};

export default TestQRGenerator;
