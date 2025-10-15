import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Html5QrcodeScanner, Html5QrcodeScanType } from 'html5-qrcode';
import './QRScanner.css';

const QRScanner = ({ onScan, onError, isActive = true }) => {
  const scannerRef = useRef(null);
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState(null);
  const [lastScanTime, setLastScanTime] = useState(0);
  const [isHttps, setIsHttps] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [manualInput, setManualInput] = useState('');
  const [debugInfo, setDebugInfo] = useState([]);
  const fileInputRef = useRef(null);
  const [permissionAttempted, setPermissionAttempted] = useState(false);

  // Check if running on HTTPS or localhost
  useEffect(() => {
    const isSecure = window.location.protocol === 'https:' || 
                    window.location.hostname === 'localhost' || 
                    window.location.hostname === '127.0.0.1';
    setIsHttps(isSecure);
    
    // Add initial debug info
    setDebugInfo([
      `Protocol: ${window.location.protocol}`,
      `Hostname: ${window.location.hostname}`,
      `HTTPS/Localhost: ${isSecure}`
    ]);
  }, []);

  const handleScan = useCallback((decodedText, decodedResult) => {
    const now = Date.now();
    // Prevent duplicate scans within 1 second
    if (now - lastScanTime < 1000) {
      return;
    }
    
    console.log('QR Code detected:', decodedText);
    console.log('QR Code result:', decodedResult);
    setLastScanTime(now);
    
    if (onScan) {
      onScan(decodedText);
    }
  }, [onScan, lastScanTime]);

  const handleError = useCallback((error) => {
    console.error('QR Scanner Error:', error);
    console.error('Error details:', {
      name: error.name,
      message: error.message,
      stack: error.stack
    });
    
    let errorMessage = 'Failed to scan QR code';
    
    if (error.name === 'NotAllowedError') {
      errorMessage = 'Camera access denied. Please allow camera permissions.';
    } else if (error.name === 'NotFoundError') {
      errorMessage = 'Camera not found. Please check your camera connection.';
    } else if (error.name === 'NotSupportedError') {
      errorMessage = 'Camera not supported. Please use a different browser or device.';
    } else if (error.name === 'NotReadableError') {
      errorMessage = 'Camera is already in use by another application.';
    } else if (error.name === 'OverconstrainedError') {
      errorMessage = 'Camera constraints cannot be satisfied.';
    } else if (error.name === 'SecurityError') {
      errorMessage = 'Camera access blocked due to security restrictions.';
    } else if (error.message) {
      errorMessage = error.message;
    }
    
    setError(errorMessage);
    setScanning(false);
    setDebugInfo(prev => [...prev, `Scanner Error: ${error.name} - ${error.message} (${new Date().toLocaleTimeString()})`]);
    
    if (onError) {
      onError(error);
    }
  }, [onError]);

  const startScanning = useCallback(async () => {
    if (!isHttps) {
      setError('Camera access requires HTTPS or localhost. Please use https://localhost:3000 or run with HTTPS.');
      return;
    }

    if (scanning || scannerRef.current) {
      console.log('Scanner already running');
      return;
    }

    console.log('Starting QR scanner...');
    setError(null);
    setScanning(true);

    try {
      const config = {
        fps: 10,
        qrbox: { width: 250, height: 250 },
        aspectRatio: 1.0,
        disableFlip: false,
        rememberLastUsedCamera: true,
        supportedScanTypes: [Html5QrcodeScanType.SCAN_TYPE_CAMERA],
        experimentalFeatures: { useBarCodeDetectorIfSupported: true },
        showTorchButtonIfSupported: true,
        showZoomSliderIfSupported: true
      };

      const html5QrcodeScanner = new Html5QrcodeScanner(
        "qr-reader",
        config,
        false
      );

      html5QrcodeScanner.render(
        (decodedText, decodedResult) => {
          console.log('QR Code detected:', decodedText);
          handleScan(decodedText, decodedResult);
        },
        (errorMessage) => {
          console.log('Scan error:', errorMessage);
        }
      );

      scannerRef.current = html5QrcodeScanner;

      // Wait for camera to be ready
      const checkCameraReady = () => {
        const video = document.querySelector('#qr-reader video');
        if (video && video.readyState >= 2 && video.srcObject) {
          setCameraReady(true);
          setDebugInfo(prev => [...prev, 'Camera ready']);
          return;
        }
        setTimeout(checkCameraReady, 500);
      };
      
      setTimeout(checkCameraReady, 1000);
      setDebugInfo(prev => [...prev, `Scanner started: ${new Date().toLocaleTimeString()}`]);

    } catch (error) {
      console.error('Error starting scanner:', error);
      handleError(error);
    }
  }, [isHttps, scanning, handleScan, handleError]);

  const stopScanning = useCallback(async () => {
    if (scannerRef.current) {
      try {
        console.log('Stopping QR scanner...');
        await scannerRef.current.clear();
      } catch (e) {
        console.warn('Error while clearing scanner (ignored):', e);
      } finally {
        scannerRef.current = null;
      }
    }
    setScanning(false);
    setCameraReady(false);
  }, []);

  const handleFileUpload = useCallback(async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    console.log('Scanning uploaded file:', file.name, 'Size:', file.size, 'Type:', file.type);

    // Validate file type (allow missing MIME if extension matches)
    const lowerName = (file.name || '').toLowerCase();
    const looksLikeImageByName = lowerName.endsWith('.png') || lowerName.endsWith('.jpg') || lowerName.endsWith('.jpeg') || lowerName.endsWith('.gif') || lowerName.endsWith('.bmp') || lowerName.endsWith('.webp');
    if (!(file.type && file.type.startsWith('image/')) && !looksLikeImageByName) {
      setError('Please select an image file (JPG, PNG, GIF, etc.)');
      event.target.value = '';
      return;
    }

    // Validate file size (max 15MB to be a bit more lenient)
    if (file.size > 15 * 1024 * 1024) {
      setError('File too large. Please select an image smaller than 15MB.');
      event.target.value = '';
      return;
    }

    setError(null);

    // Helper: downscale very large images to help the decoder
    const downscaleImageIfNeeded = (srcFile) => new Promise((resolve, reject) => {
      try {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('Failed to read image'));
        reader.onload = () => {
          const img = new Image();
          img.onload = () => {
            const maxDim = 1200; // keep reasonable size for decoding
            let { width, height } = img;
            if (width <= maxDim && height <= maxDim) {
              resolve(srcFile);
              return;
            }
            const scale = Math.min(maxDim / width, maxDim / height);
            const targetWidth = Math.round(width * scale);
            const targetHeight = Math.round(height * scale);
            const canvas = document.createElement('canvas');
            canvas.width = targetWidth;
            canvas.height = targetHeight;
            const ctx = canvas.getContext('2d');
            if (!ctx) {
              resolve(srcFile);
              return;
            }
            ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
            canvas.toBlob((blob) => {
              if (blob) {
                const optimized = new File([blob], 'upload-optimized.png', { type: 'image/png' });
                resolve(optimized);
              } else {
                resolve(srcFile);
              }
            }, 'image/png', 0.92);
          };
          img.onerror = () => resolve(srcFile);
          img.src = reader.result;
        };
        reader.readAsDataURL(srcFile);
      } catch (e) {
        console.warn('Downscale step skipped due to error:', e);
        resolve(srcFile);
      }
    });

    try {
      console.log('Preparing image for scan...');
      const optimizedFile = await downscaleImageIfNeeded(file);

      // Import Html5Qrcode for file scanning
      const { Html5Qrcode } = await import('html5-qrcode');
      const html5QrCode = new Html5Qrcode('file-reader');

      // Prefer newer API if available
      let result;
      if (typeof html5QrCode.scanFileV2 === 'function') {
        result = await html5QrCode.scanFileV2(optimizedFile, true);
        if (result && result.decodedText) {
          console.log('QR Code found in file (V2):', result.decodedText);
          handleScan(result.decodedText);
        } else {
          throw Object.assign(new Error('No QR code found'), { name: 'NotFoundException' });
        }
      } else {
        result = await html5QrCode.scanFile(optimizedFile, true);
        if (result) {
          console.log('QR Code found in file:', result);
          handleScan(result);
        } else {
          throw Object.assign(new Error('No QR code found'), { name: 'NotFoundException' });
        }
      }
    } catch (error) {
      console.error('File scan error:', error);
      console.error('File scan error details:', {
        name: error.name,
        message: error.message,
        stack: error.stack
      });

      // Add debug info
      setDebugInfo(prev => [...prev, `File Scan Error: ${error.name} - ${error.message} (${new Date().toLocaleTimeString()})`]);

      if (error.name === 'NotFoundException') {
        setError('No QR code found in the uploaded image. Ensure the code is clear, high-contrast, and not cropped. Try another image or different lighting.');
      } else if (error.name === 'InvalidImageError') {
        setError('Invalid image format. Please try a different image file.');
      } else if (error.name === 'SecurityError') {
        setError('Security error while processing image. Please try a different image.');
      } else if (error.message && error.message !== 'Unknown error') {
        setError(`Error scanning image: ${error.message}`);
      } else {
        setError(`Error scanning image: ${error.name || 'Unknown error'} - Please try a different image or use manual input.`);
      }
    }

    // Reset file input
    event.target.value = '';
  }, [handleScan]);

  const handleManualSubmit = useCallback(() => {
    if (manualInput.trim()) {
      console.log('Manual QR code input:', manualInput);
      handleScan(manualInput.trim());
      setManualInput('');
    }
  }, [manualInput, handleScan]);


  // Unmount cleanup
  useEffect(() => {
    return () => {
      stopScanning();
    };
  }, [stopScanning]);

  // Auto-start scanning when component is active
  useEffect(() => {
    if (isActive && isHttps && !scannerRef.current) {
      startScanning();
    }
    if (!isActive && scannerRef.current) {
      stopScanning();
    }
  }, [isActive, isHttps, startScanning, stopScanning]);

  return (
    <div className="qr-scanner-container">
      <div className="scanner-wrapper">
        {isHttps ? (
          <>
            <div id="qr-reader" className="modern-scanner">
              {/* Scanning overlay */}
              <div className="scanning-overlay">
                {/* Corner brackets */}
                <div className="corner-bracket top-left"></div>
                <div className="corner-bracket top-right"></div>
                <div className="corner-bracket bottom-left"></div>
                <div className="corner-bracket bottom-right"></div>
                
                {/* Scanning line */}
                <div className="scanning-line"></div>
              </div>
            </div>
            <div id="file-reader" style={{ display: 'none' }}></div>
            
            {/* Scanning status */}
            <div className="scanning-status">
              <div className="status-text">
                <span className="scanning-label">Scanning</span>
                <span className="scanning-dots">...</span>
              </div>
            </div>
          </>
        ) : (
          <div className="https-warning">
            <div className="warning-content">
              <h3>🔒 HTTPS Required</h3>
              <p>Camera access requires a secure connection (HTTPS or localhost).</p>
              <div className="warning-actions">
                <p><strong>For Development:</strong></p>
                <code>npm run start:https</code>
                <p><strong>Or visit:</strong></p>
                <code>https://localhost:3000</code>
                <p><strong>Current URL:</strong></p>
                <code>{window.location.href}</code>
              </div>
            </div>
          </div>
        )}
        
        {error && (
          <div className="error-overlay">
            <div className="error-message">
              <h4>⚠️ Error</h4>
              <p>{error}</p>
              <div className="error-actions">
                <button 
                  className="retry-button"
                  onClick={() => {
                    setError(null);
                    if (isActive) {
                      startScanning();
                    }
                  }}
                >
                  🔄 Retry Scanning
                </button>
                <button 
                  className="clear-error-button"
                  onClick={() => {
                    setError(null);
                  }}
                >
                  ✕ Clear Error
                </button>
              </div>
              <div className="error-help">
                <p><strong>Need help?</strong></p>
                <ul>
                  <li>Make sure you're using HTTPS</li>
                  <li>Allow camera permissions</li>
                  <li>Try refreshing the page</li>
                  <li>Use the file upload option</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
      
      <div className="scanner-controls">
        <div className="status-indicator">
          {!isHttps ? (
            <span className="status-error">HTTPS Required</span>
          ) : !cameraReady ? (
            <span className="status-ready">Initializing Camera...</span>
          ) : scanning ? (
            <span className="status-scanning">
              Scanning...
            </span>
          ) : error ? (
            <span className="status-error">Error</span>
          ) : (
            <span className="status-ready">Ready</span>
          )}
        </div>
        
        <div className="instructions">
          <p>Position the QR code within the frame</p>
          {!scanning && (
            <button 
              className="manual-scan-button"
              onClick={() => {
                console.log('Manual scan triggered');
                startScanning();
              }}
            >
              Start Scanning
            </button>
          )}
          <div className="file-upload-section">
            <p>Or upload an image:</p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              style={{ display: 'none' }}
            />
            <button 
              className="upload-button"
              onClick={() => fileInputRef.current?.click()}
            >
              📁 Upload Image
            </button>
          </div>
          
          <div className="manual-input-section">
            <p>Or enter QR code content manually:</p>
            <div className="input-group">
              <input
                type="text"
                value={manualInput}
                onChange={(e) => setManualInput(e.target.value)}
                placeholder="Enter QR code content (e.g., YouTube URL)"
                className="manual-input"
                onKeyPress={(e) => e.key === 'Enter' && handleManualSubmit()}
              />
              <button 
                className="submit-button"
                onClick={handleManualSubmit}
                disabled={!manualInput.trim()}
              >
                Submit
              </button>
            </div>
          </div>
        </div>
        
      </div>
    </div>
  );
};

export default QRScanner;