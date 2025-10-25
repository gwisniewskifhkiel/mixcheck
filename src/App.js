import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import MixdownUpload from './pages/MixdownUpload';
import Report from './pages/Report';
import ReferenceManager from './pages/ReferenceManager';
import AiHistory from './pages/AiHistory';
import ConsoleOverlay from './components/ConsoleOverlay';
import { AnalysisProvider } from './context/AnalysisContext'; // Import AnalysisProvider

function App() {
  const [showConsole, setShowConsole] = useState(false);

  const startConsoleStream = () => {
    setShowConsole(true);
  };

  const navLinkStyle = {
    color: '#d1d5db', // gray-300
    textDecoration: 'none',
    padding: '0.5rem 1rem',
    transition: 'color 0.3s ease',
  };

  const navLinkHoverStyle = {
    color: '#ffffff', // white
  };

  const buttonStyle = {
    marginLeft: '1rem',
    padding: '0.5rem 0.75rem',
    backgroundColor: '#2563eb', // blue-600
    color: '#ffffff', // white
    borderRadius: '0.25rem',
    border: 'none',
    cursor: 'pointer',
    transition: 'background-color 0.3s ease',
  };

  const buttonHoverStyle = {
    backgroundColor: '#1d4ed8', // blue-700
  };

  return (
    <Router>
      <AnalysisProvider> {/* Wrap with AnalysisProvider */}
        <div style={{ minHeight: '100vh', backgroundColor: '#f3f4f6' /* gray-100 */ }}>
          <nav style={{ backgroundColor: '#1f2937', padding: '1rem' /* gray-800 p-4 */ }}>
            <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' /* container mx-auto flex justify-between items-center */ }}>
              <Link to="/" style={{ color: '#ffffff', fontSize: '1.125rem', fontWeight: 'bold', textDecoration: 'none' /* text-white text-lg font-bold */ }}>AI Mixdown Analyzer</Link>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' /* space-x-4 flex items-center */ }}>
                <Link to="/upload" style={navLinkStyle} onMouseOver={e => e.currentTarget.style.color = navLinkHoverStyle.color} onMouseOut={e => e.currentTarget.style.color = navLinkStyle.color}>Mixdown Upload</Link>
                <Link to="/report" style={navLinkStyle} onMouseOver={e => e.currentTarget.style.color = navLinkHoverStyle.color} onMouseOut={e => e.currentTarget.style.color = navLinkStyle.color}>Bericht</Link>
                <Link to="/references" style={navLinkStyle} onMouseOver={e => e.currentTarget.style.color = navLinkHoverStyle.color} onMouseOut={e => e.currentTarget.style.color = navLinkStyle.color}>Referenz Fundus Verwaltung</Link>
                <Link to="/history" style={navLinkStyle} onMouseOver={e => e.currentTarget.style.color = navLinkHoverStyle.color} onMouseOut={e => e.currentTarget.style.color = navLinkStyle.color}>KI-Historie</Link>
                <button
                  onClick={() => setShowConsole(!showConsole)}
                  style={buttonStyle}
                  onMouseOver={e => e.currentTarget.style.backgroundColor = buttonHoverStyle.backgroundColor}
                  onMouseOut={e => e.currentTarget.style.backgroundColor = buttonStyle.backgroundColor}
                >
                  {showConsole ? 'Hide Console' : 'Show Console'}
                </button>
              </div>
            </div>
          </nav>

          <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '1rem' /* container mx-auto p-4 */ }}>
            <Routes>
              <Route path="/" element={<MixdownUpload startConsoleStream={startConsoleStream} />} />
              <Route path="/upload" element={<MixdownUpload startConsoleStream={startConsoleStream} />} />
              <Route path="/report" element={<Report />} /> {/* Report now consumes from context */}
              <Route path="/references" element={<ReferenceManager />} />
              <Route path="/history" element={<AiHistory />} />
            </Routes>
          </main>

          <ConsoleOverlay isVisible={showConsole} onClose={() => setShowConsole(false)} />
        </div>
      </AnalysisProvider>
    </Router>
  );
}

export default App;