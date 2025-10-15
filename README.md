# QR Code Scanner React Component

A modern, responsive QR code scanner built with React that can be easily integrated into React Native applications.

## Features

- 📱 **Camera Access**: Uses device camera for real-time QR code scanning
- 🎯 **Real-time Detection**: Instant QR code recognition with visual feedback
- 📋 **Copy to Clipboard**: Easy copying of scanned results
- 🔗 **Smart URL Detection**: Automatically detects and opens URLs
- 📊 **Scan History**: Keeps track of recent scans
- 🎨 **Modern UI**: Beautiful, responsive design with dark mode support
- 📱 **Mobile Optimized**: Optimized for mobile devices and touch interfaces
- ⚡ **Error Handling**: Comprehensive error handling for camera permissions and scan failures

## Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm start
```

3. Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

## Usage

### Basic Usage

```jsx
import QRScanner from './components/QRScanner';

function App() {
  const handleScan = (result) => {
    console.log('Scanned:', result);
  };

  const handleError = (error) => {
    console.error('Scan error:', error);
  };

  return (
    <QRScanner
      onScan={handleScan}
      onError={handleError}
      isActive={true}
    />
  );
}
```

### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `onScan` | `function` | - | Callback function called when a QR code is successfully scanned |
| `onError` | `function` | - | Callback function called when an error occurs |
| `isActive` | `boolean` | `true` | Controls whether the scanner is actively scanning |

### Scan Result Component

```jsx
import ScanResult from './components/ScanResult';

function App() {
  const handleScanAgain = () => {
    // Reset scanner state
  };

  const handleCopy = (message) => {
    console.log(message); // "Copied to clipboard!"
  };

  return (
    <ScanResult
      result="https://example.com"
      onScanAgain={handleScanAgain}
      onCopy={handleCopy}
    />
  );
}
```

## React Native Integration

This React component is designed to be easily ported to React Native. Here are the key considerations:

### Dependencies for React Native

```bash
npm install react-native-camera react-native-qrcode-scanner
```

### Key Differences for React Native

1. **Camera Component**: Replace `react-webcam` with `react-native-camera`
2. **Styling**: Use React Native's StyleSheet instead of CSS
3. **Permissions**: Handle camera permissions using React Native's permission system
4. **Navigation**: Integrate with React Native navigation libraries

### Example React Native Integration

```jsx
// React Native version
import { RNCamera } from 'react-native-camera';

const QRScannerRN = ({ onScan, onError }) => {
  const onBarCodeRead = (e) => {
    onScan(e.data);
  };

  return (
    <RNCamera
      style={{ flex: 1 }}
      onBarCodeRead={onBarCodeRead}
      captureAudio={false}
    />
  );
};
```

## Browser Compatibility

- ✅ Chrome 60+
- ✅ Firefox 55+
- ✅ Safari 11+
- ✅ Edge 79+
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)

## Camera Permissions

The scanner requires camera access. Users will be prompted to grant permission when the component first loads. If permission is denied, an error message will be displayed with a retry option.

## Error Handling

The component handles various error scenarios:

- Camera permission denied
- Camera not available
- QR code decode errors
- Network connectivity issues

## Styling

The component includes modern CSS with:
- Responsive design
- Dark mode support
- Smooth animations
- Mobile-first approach
- Customizable colors and themes

## Development

### Project Structure

```
src/
├── components/
│   ├── QRScanner.js          # Main scanner component
│   ├── QRScanner.css         # Scanner styles
│   ├── ScanResult.js         # Result display component
│   └── ScanResult.css        # Result styles
├── App.js                    # Main app component
├── App.css                   # App styles
├── index.js                  # Entry point
└── index.css                 # Global styles
```

### Available Scripts

- `npm start` - Runs the app in development mode
- `npm build` - Builds the app for production
- `npm test` - Launches the test runner
- `npm eject` - Ejects from Create React App

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details.

## Support

For issues and questions, please open an issue on the GitHub repository.
