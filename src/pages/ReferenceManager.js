import React, { useState, useEffect } from 'react';
import axios from 'axios';

function ReferenceManager() {
  const [references, setReferences] = useState([]);
  const [file, setFile] = useState(null);
  const [genre, setGenre] = useState(''); // New state for genre
  const [message, setMessage] = useState('');
  const [openItems, setOpenItems] = useState({}); // State to manage individual accordion items
  const [allExpanded, setAllExpanded] = useState(false); // State for expand/collapse all

  const fetchReferences = async () => {
    try {
      const response = await axios.get('http://localhost:3001/api/references');
      setReferences(response.data);
    } catch (error) {
      setMessage(`Failed to fetch references: ${error.message}`);
      console.error('Fetch references error:', error);
    }
  };

  useEffect(() => {
    fetchReferences();
  }, []);

  const handleFileChange = (event) => {
    setFile(event.target.files[0]);
  };

  const handleGenreChange = (event) => { // New handler for genre input
    setGenre(event.target.value);
  };

  const commonButtonStyle = {
    padding: '0.5rem 1rem',
    borderRadius: '0.25rem',
    fontWeight: 'bold',
    color: 'white',
    border: 'none',
    cursor: 'pointer',
    transition: 'background-color 0.3s ease',
  };

  const primaryButtonStyle = {
    ...commonButtonStyle,
    backgroundColor: '#3b82f6', // blue-500
  };

  const primaryButtonHoverStyle = {
    backgroundColor: '#2563eb', // blue-700
  };

  const secondaryButtonStyle = {
    ...commonButtonStyle,
    backgroundColor: '#d1d5db', // gray-300
    color: '#1f2937', // gray-800
  };

  const secondaryButtonHoverStyle = {
    backgroundColor: '#9ca3af', // gray-400
  };

  const dangerButtonStyle = {
    ...commonButtonStyle,
    backgroundColor: '#ef4444', // red-500
    fontSize: '0.875rem', // text-sm
    padding: '0.25rem 0.75rem', // py-1 px-3
  };

  const dangerButtonHoverStyle = {
    backgroundColor: '#dc2626', // red-700
  };

  const handleUpload = async () => {
    if (!file) {
      setMessage('Please select a file to upload.');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('genre', genre); // Append genre to form data

    try {
      const response = await axios.post('http://localhost:3001/api/references', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setMessage(`Reference uploaded: ${response.data.fileName} (Genre: ${response.data.genre})`);
      setFile(null); // Clear selected file
      setGenre(''); // Clear genre input
      fetchReferences(); // Refresh list
    } catch (error) {
      setMessage(`Upload failed: ${error.message}`);
      console.error('Upload error:', error);
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`http://localhost:3001/api/references/${id}`);
      setMessage('Reference deleted successfully.');
      fetchReferences(); // Refresh list
    } catch (error) {
      setMessage(`Delete failed: ${error.message}`);
      console.error('Delete error:', error);
    }
  };

  const toggleItem = (id) => {
    setOpenItems(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleExpandCollapseAll = () => {
    const newExpandedState = !allExpanded;
    const newOpenItems = {};
    references.forEach(ref => {
      newOpenItems[ref.id] = newExpandedState;
    });
    setOpenItems(newOpenItems);
    setAllExpanded(newExpandedState);
  };

  return (
    <div style={{ padding: '1rem' }}>
      <h1 style={{ fontSize: '1.875rem', lineHeight: '2.25rem', fontWeight: 'bold', marginBottom: '1.5rem', color: '#1f2937' }}>Referenz Fundus Verwaltung</h1>

      <div style={{ backgroundColor: '#ffffff', padding: '1.5rem', borderRadius: '0.5rem', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)', marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.25rem', lineHeight: '1.75rem', fontWeight: 'semibold', marginBottom: '1rem', color: '#374151' }}>Upload New Reference</h2>
        <div style={{ marginBottom: '1rem' }}>
          <input
            type="file"
            onChange={handleFileChange}
            style={{ boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)', appearance: 'none', border: '1px solid #d1d5db', borderRadius: '0.25rem', width: '100%', padding: '0.5rem 0.75rem', color: '#374151', lineHeight: '1.25rem', outline: 'none', marginBottom: '0.5rem' }}
          />
          <input
            type="text"
            placeholder="Genre (e.g., 'House', 'Techno')"
            value={genre}
            onChange={handleGenreChange}
            style={{ boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)', appearance: 'none', border: '1px solid #d1d5db', borderRadius: '0.25rem', width: '100%', padding: '0.5rem 0.75rem', color: '#374151', lineHeight: '1.25rem', outline: 'none' }}
          />
        </div>
        <button
          onClick={handleUpload}
          style={primaryButtonStyle}
          onMouseOver={e => e.currentTarget.style.backgroundColor = primaryButtonHoverStyle.backgroundColor}
          onMouseOut={e => e.currentTarget.style.backgroundColor = primaryButtonStyle.backgroundColor}
        >
          Upload Reference
        </button>
        {message && <p style={{ marginTop: '0.75rem', fontSize: '0.875rem', lineHeight: '1.25rem', color: '#374151' }}>{message}</p>}
      </div>

      <div style={{ backgroundColor: '#ffffff', padding: '1.5rem', borderRadius: '0.5rem', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)' }}>
        <h2 style={{ fontSize: '1.25rem', lineHeight: '1.75rem', fontWeight: 'semibold', marginBottom: '1rem', color: '#374151' }}>Existing References</h2>
        <div style={{ marginBottom: '1rem', display: 'flex', gap: '0.5rem' }}>
          <button
            onClick={handleExpandCollapseAll}
            style={secondaryButtonStyle}
            onMouseOver={e => e.currentTarget.style.backgroundColor = secondaryButtonHoverStyle.backgroundColor}
            onMouseOut={e => e.currentTarget.style.backgroundColor = secondaryButtonStyle.backgroundColor}
          >
            {allExpanded ? 'Collapse All' : 'Expand All'}
          </button>
        </div>
        {references.length === 0 ? (
          <p style={{ color: '#374151' }}>No reference tracks uploaded yet.</p>
        ) : (
          <div>
            {references.map((ref) => (
              <div key={ref.id} style={{ borderBottom: '1px solid #e5e7eb', /* border-b border-gray-200 */ paddingBottom: '1rem', marginBottom: '1rem' /* last:border-b-0 */ }}>
                <button
                  style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', padding: '1rem 0', fontSize: '1.125rem', fontWeight: 'semibold', textAlign: 'left', color: '#1f2937', border: 'none', background: 'none', cursor: 'pointer', outline: 'none' }}
                  onClick={() => toggleItem(ref.id)}
                >
                  {ref.fileName} (Genre: {ref.genre || 'N/A'})
                  <span style={{ color: '#6b7280' }}>
                    {openItems[ref.id] ? '▲' : '▼'}
                  </span>
                </button>
                {openItems[ref.id] && (
                  <div style={{ paddingBottom: '1rem', color: '#374151' }}>
                    <p><strong>ID:</strong> {ref.id}</p>
                    <p><strong>Uploaded At:</strong> {new Date(ref.uploadedAt).toLocaleString()}</p>
                    {ref.analysis && ( // Display analysis summary if available
                      <div style={{ marginTop: '0.5rem' }}>
                        <p><strong>Analysis Summary:</strong></p>
                        <ul style={{ listStyleType: 'disc', marginLeft: '1.5rem' }}>
                          <li>Peak: {ref.analysis.dsp_metrics.peak_absolute?.toFixed(3) || 'N/A'}</li>
                          <li>RMS: {ref.analysis.dsp_metrics.rms_amplitude?.toFixed(3) || 'N/A'}</li>
                          <li>Dynamic Range: {ref.analysis.dsp_metrics.dynamic_range_db_calc || 'N/A'} dB</li>
                          <li>Clipped: {ref.analysis.dsp_metrics.is_clipped ? 'Yes' : 'No'}</li>
                        </ul>
                        {/* Display links to spectrogram and waveform if available */}
                        {ref.analysis.generated_files.spectrogram && ref.analysis.generated_files.spectrogram !== 'ERROR' && (
                          <p><a href={`http://localhost:3001/data/normalized/${ref.analysis.generated_files.spectrogram.split('/').pop()}`} target="_blank" rel="noopener noreferrer">Spectrogram</a></p>
                        )}
                        {ref.analysis.generated_files.waveform && ref.analysis.generated_files.waveform !== 'ERROR' && (
                          <p><a href={`http://localhost:3001/data/normalized/${ref.analysis.generated_files.waveform.split('/').pop()}`} target="_blank" rel="noopener noreferrer">Waveform</a></p>
                        )}
                      </div>
                    )}
                    <button
                      onClick={() => handleDelete(ref.id)}
                      style={dangerButtonStyle}
                      onMouseOver={e => e.currentTarget.style.backgroundColor = dangerButtonHoverStyle.backgroundColor}
                      onMouseOut={e => e.currentTarget.style.backgroundColor = dangerButtonStyle.backgroundColor}
                    >
                      Delete
                    </button>
                  </div>
                )}
              </div>
            ))
            }
          </div>
        )}
      </div>
    </div>
  );
}

export default ReferenceManager;
