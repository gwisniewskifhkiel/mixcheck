import React, { useState, useEffect, useRef } from 'react';

function ConsoleOverlay({ isVisible, onClose }) {
  const [logs, setLogs] = useState([]);
  const ws = useRef(null);
  const logContainerRef = useRef(null);

  useEffect(() => {
    if (isVisible) {
      ws.current = new WebSocket('ws://localhost:3002');

      ws.current.onopen = () => {
        console.log('WebSocket connected');
        setLogs(prevLogs => [...prevLogs, { type: 'info', data: 'WebSocket connected.' }]);
      };

      ws.current.onmessage = (event) => {
        const message = JSON.parse(event.data);
        if (message.type === 'report') {
          // For report messages, just log a string indicating report generation
          setLogs(prevLogs => [...prevLogs, { type: 'info', data: 'Analysis complete. Report generated.' }]);
        } else {
          // For other messages (like 'log' or 'error'), add them directly
          setLogs(prevLogs => [...prevLogs, message]);
        }
      };

      ws.current.onclose = () => {
        console.log('WebSocket disconnected');
        setLogs(prevLogs => [...prevLogs, { type: 'info', data: 'WebSocket disconnected.' }]);
      };

      ws.current.onerror = (error) => {
        console.error('WebSocket error:', error);
        setLogs(prevLogs => [...prevLogs, { type: 'error', data: `WebSocket error: ${error.message}` }]);
      };
    }

    return () => {
      if (ws.current) {
        ws.current.close();
      }
    };
  }, [isVisible]);

  useEffect(() => {
    // Scroll to bottom on new log messages
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [logs]);

  if (!isVisible) return null;

  return (
    <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0, 0, 0, 0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }}>
      <div style={{ backgroundColor: '#1f2937', color: '#ffffff', width: '75%', height: '75%', padding: '1rem', borderRadius: '0.5rem', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)', display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>Console Output</h2>
          <button onClick={onClose} style={{ color: '#9ca3af', /* gray-400 */ fontSize: '1.5rem', border: 'none', background: 'none', cursor: 'pointer' }}>&times;</button>
        </div>
        <div ref={logContainerRef} style={{ flexGrow: 1, overflowY: 'auto', backgroundColor: '#1f2937', padding: '0.5rem', borderRadius: '0.25rem', fontFamily: 'monospace', fontSize: '0.875rem' }}>
          {logs.map((log, index) => (
            <div key={index} style={{ color: log.type === 'error' ? '#ef4444' /* red-400 */ : '#e5e7eb' /* gray-200 */ }}>
              {log.data}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default ConsoleOverlay;
