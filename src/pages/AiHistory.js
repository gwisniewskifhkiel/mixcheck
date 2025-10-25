import React, { useState, useEffect } from 'react';
import axios from 'axios';

function AiHistory() {
  const [history, setHistory] = useState([]);
  const [message, setMessage] = useState('');

  const fetchHistory = async () => {
    try {
      const response = await axios.get('http://localhost:3001/api/history');
      setHistory(response.data);
    } catch (error) {
      setMessage(`Failed to fetch history: ${error.message}`);
      console.error('Fetch history error:', error);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  return (
    <div style={{ padding: '1rem' }}>
      <h1 style={{ fontSize: '1.875rem', lineHeight: '2.25rem', fontWeight: 'bold', marginBottom: '1.5rem', color: '#1f2937' }}>KI-Historie</h1>

      <div style={{ backgroundColor: '#ffffff', padding: '1.5rem', borderRadius: '0.5rem', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)' }}>
        {message && <p style={{ marginBottom: '1rem', fontSize: '0.875rem', lineHeight: '1.25rem', color: '#ef4444' }}>{message}</p>}
        {history.length === 0 ? (
          <p style={{ color: '#374151' }}>No AI interaction history yet.</p>
        ) : (
          <div>
            {history.map((entry, index) => (
              <div key={index} style={{ marginBottom: '1.5rem', padding: '1rem', border: '1px solid #e5e7eb', borderRadius: '0.5rem' }}>
                <p style={{ fontSize: '0.875rem', lineHeight: '1.25rem', color: '#6b7280', marginBottom: '0.5rem' }}>
                  <strong>Phase:</strong> {entry.phase} | 
                  <strong>Timestamp:</strong> {new Date(entry.timestamp).toLocaleString()}
                </p>
                
                <div style={{ marginBottom: '1rem' }}>
                  <h3 style={{ fontSize: '1.125rem', lineHeight: '1.75rem', fontWeight: 'semibold', color: '#1f2937' }}>Sent Prompt:</h3>
                  <pre style={{ backgroundColor: '#f3f4f6', padding: '0.75rem', borderRadius: '0.375rem', fontSize: '0.875rem', overflowX: 'auto', whiteSpace: 'pre-wrap' }}>
                    {JSON.stringify(entry.prompt, null, 2)}
                  </pre>
                </div>

                <div>
                  <h3 style={{ fontSize: '1.125rem', lineHeight: '1.75rem', fontWeight: 'semibold', color: '#1f2937' }}>Generated Response:</h3>
                  <pre style={{ backgroundColor: '#f3f4f6', padding: '0.75rem', borderRadius: '0.375rem', fontSize: '0.875rem', overflowX: 'auto', whiteSpace: 'pre-wrap' }}>
                    {JSON.stringify(entry.response, null, 2)}
                  </pre>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default AiHistory;
