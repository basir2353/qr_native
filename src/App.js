import React, { useState } from 'react';
import QRScanner from './components/QRScanner';
import ScanResult from './components/ScanResult';
import TestQRGenerator from './components/TestQRGenerator';
import './App.css';

function App() {
  const [scanResult, setScanResult] = useState(null);
  const [isScanning, setIsScanning] = useState(true);
  const [notification, setNotification] = useState(null);
  const [scanHistory, setScanHistory] = useState([]);

  const handleScan = (result) => {
    console.log('QR Code scanned:', result);
    setScanResult(result);
    setIsScanning(false);
    
    // Add to scan history
    const newScan = {
      id: Date.now(),
      result: result,
      timestamp: new Date().toLocaleString()
    };
    setScanHistory(prev => [newScan, ...prev.slice(0, 9)]); // Keep last 10 scans
  };

  const handleScanError = (error) => {
    console.error('Scan error:', error);
    setNotification({
      type: 'error',
      message: error.message || 'Failed to scan QR code'
    });
    
    // Clear notification after 3 seconds
    setTimeout(() => setNotification(null), 3000);
  };

  const handleScanAgain = () => {
    setScanResult(null);
    setIsScanning(true);
  };

  const handleCopy = (message) => {
    setNotification({
      type: 'success',
      message: message
    });
    
    // Clear notification after 2 seconds
    setTimeout(() => setNotification(null), 2000);
  };

  const clearHistory = () => {
    setScanHistory([]);
  };

  const removeFromHistory = (id) => {
    setScanHistory(prev => prev.filter(item => item.id !== id));
  };

  return (
    <div className="app">
      <header className="app-header">
        <button className="back-button" onClick={() => window.history.back()}>
          ←
        </button>
      </header>

      <main className="app-main">
        {notification && (
          <div className={`notification ${notification.type}`}>
            {notification.message}
          </div>
        )}

        {isScanning ? (
          <>
            <QRScanner
              onScan={handleScan}
              onError={handleScanError}
              isActive={isScanning}
            />
            <TestQRGenerator onGenerate={(text) => console.log('Generated QR for:', text)} />
          </>
        ) : (
          <ScanResult
            result={scanResult}
            onScanAgain={handleScanAgain}
            onCopy={handleCopy}
          />
        )}

        {scanHistory.length > 0 && (
          <div className="scan-history">
            <div className="history-header">
              <h3>Recent Scans</h3>
              <button 
                className="clear-history-button"
                onClick={clearHistory}
                title="Clear history"
              >
                Clear All
              </button>
            </div>
            
            <div className="history-list">
              {scanHistory.map((item) => (
                <div key={item.id} className="history-item">
                  <div className="history-content">
                    <div className="history-result">
                      {item.result.length > 50 
                        ? `${item.result.substring(0, 50)}...` 
                        : item.result
                      }
                    </div>
                    <div className="history-timestamp">
                      {item.timestamp}
                    </div>
                  </div>
                  <button 
                    className="remove-history-button"
                    onClick={() => removeFromHistory(item.id)}
                    title="Remove from history"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      <footer className="app-footer">
        <p>Built with React • Ready for React Native integration</p>
      </footer>
    </div>
  );
}

export default App;
