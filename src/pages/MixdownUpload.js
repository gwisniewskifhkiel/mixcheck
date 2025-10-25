import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAnalysis } from '../context/AnalysisContext'; // Import useAnalysis hook

function MixdownUpload({ startConsoleStream }) {
  const {
    isAnalysisRunning,
    setIsAnalysisRunning,
    setAnalysisError,
    clientId,
    setCurrentAnalysisId,
  } = useAnalysis(); // Use global analysis state and get clientId

  const backendApiUrl = process.env.REACT_APP_BACKEND_API_URL || 'http://localhost:3001';

  const [stereoSumFile, setStereoSumFile] = useState(null);
  const [individualTrackFiles, setIndividualTrackFiles] = useState([]);
  const [uploadMessage, setUploadMessage] = useState('');
  const [genres, setGenres] = useState([]); // State for available genres
  const [selectedGenre, setSelectedGenre] = useState(''); // State for selected genre
  const [selectedReferenceId, setSelectedReferenceId] = useState(''); // State for selected reference ID
  const [references, setReferences] = useState([]); // State for all references
  const [uploadedMixdownS3Keys, setUploadedMixdownS3Keys] = useState([]); // Store S3 keys of uploaded mixdown files

  // Fetch genres and references on component mount
  useEffect(() => {
    const fetchGenresAndReferences = async () => {
      try {
        const [genresResponse, referencesResponse] = await Promise.all([
          axios.get(`${backendApiUrl}/api/genres`),
          axios.get(`${backendApiUrl}/api/references`)
        ]);
        setGenres(genresResponse.data);
        setReferences(referencesResponse.data);
      } catch (error) {
        console.error('Failed to fetch genres or references:', error);
      }
    };
    fetchGenresAndReferences();
  }, [backendApiUrl]);

  const handleStereoSumFileChange = (event) => {
    setStereoSumFile(event.target.files[0]);
  };

  const handleIndividualTrackFileChange = (event) => {
    setIndividualTrackFiles(Array.from(event.target.files));
  };

  const handleGenreChange = (event) => {
    setSelectedGenre(event.target.value);
    // Optionally, filter references based on selected genre and pre-select one
    const filteredRefs = references.filter(ref => ref.genre === event.target.value);
    if (filteredRefs.length > 0) {
      setSelectedReferenceId(filteredRefs[0].id);
    } else {
      setSelectedReferenceId('');
    }
  };

  const handleUpload = async () => {
    if (!stereoSumFile && individualTrackFiles.length === 0) {
      setUploadMessage('Please select a Stereo Sum file or at least one Individual Track file.');
      return;
    }

    // Clear previous analysis results and errors
    setAnalysisError(null);

    // Upload mixdown files
    setIsAnalysisRunning(true); // Indicate analysis is starting (upload is part of it)
    setUploadMessage('Uploading mixdown files...');
    startConsoleStream(); // Show console overlay

    const formData = new FormData();
    if (stereoSumFile) {
      formData.append('files', stereoSumFile);
    }
    individualTrackFiles.forEach(file => {
      formData.append('files', file);
    });

    try {
      const uploadResponse = await axios.post(`${backendApiUrl}/api/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setUploadedMixdownS3Keys(uploadResponse.data.files); // Capture S3 keys
      setUploadMessage('Mixdown files uploaded successfully. Starting analysis...');
      // Proceed to start analysis after successful upload
      handleStartAnalysis(uploadResponse.data.files); // Pass S3 keys to start analysis
    } catch (error) {
      setUploadMessage(`Upload failed: ${error.message}`);
      setAnalysisError(`Upload failed: ${error.message}`);
      console.error('Upload error:', error);
      setIsAnalysisRunning(false);
    }
  };

  const handleStartAnalysis = async (s3Keys) => {
    if (!selectedGenre || !selectedReferenceId) {
      setUploadMessage('Please select a genre and ensure a reference track is available for it.');
      setIsAnalysisRunning(false);
      return;
    }
    if (!clientId) {
      setUploadMessage('WebSocket connection not established. Please refresh and try again.');
      setIsAnalysisRunning(false);
      return;
    }

    setUploadMessage('Starting analysis...');
    setIsAnalysisRunning(true);
    startConsoleStream(); // Ensure console is visible

    try {
      const response = await axios.post(`${backendApiUrl}/api/analysis/start`, {
        mixdownFiles: s3Keys, // Send S3 keys
        selectedReferenceId: selectedReferenceId,
        clientId: clientId, // Send clientId
      });
      setUploadMessage(response.data.message);
      setCurrentAnalysisId(response.data.analysisId); // Store the analysisId
    } catch (error) {
      setUploadMessage(`Analysis failed: ${error.message}`);
      setAnalysisError(`Analysis failed: ${error.message}`);
      console.error('Analysis error:', error);
      setIsAnalysisRunning(false);
    } finally {
      // setIsAnalysisRunning(false) will be handled by AnalysisContext's WebSocket listener
    }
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

  const successButtonStyle = {
    ...commonButtonStyle,
    backgroundColor: '#22c55e', // green-500
  };

  const successButtonHoverStyle = {
    backgroundColor: '#16a34a', // green-700
  };

  const disabledStyle = {
    opacity: 0.5,
    cursor: 'not-allowed',
  };

  return (
    <div style={{ padding: '1rem' }}>
      <h1 style={{ fontSize: '1.875rem', lineHeight: '2.25rem', fontWeight: 'bold', marginBottom: '1.5rem', color: '#1f2937' }}>Mixdown Upload & Analysis</h1>

      <div style={{ backgroundColor: '#ffffff', padding: '1.5rem', borderRadius: '0.5rem', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)', marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.25rem', lineHeight: '1.75rem', fontWeight: 'semibold', marginBottom: '1rem', color: '#374151' }}>Upload Your Tracks</h2>
        
        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'block', color: '#374151', fontSize: '0.875rem', lineHeight: '1.25rem', fontWeight: 'bold', marginBottom: '0.5rem' }} htmlFor="stereoSumFile">
            Stereo Sum File (e.g., YourMix_StereoSum.wav)
          </label>
          <input
            type="file"
            id="stereoSumFile"
            onChange={handleStereoSumFileChange}
            style={{ boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)', appearance: 'none', border: '1px solid #d1d5db', borderRadius: '0.25rem', width: '100%', padding: '0.5rem 0.75rem', color: '#374151', lineHeight: '1.25rem', outline: 'none' }}
          />
          {stereoSumFile && (
            <p style={{ fontSize: '0.875rem', lineHeight: '1.25rem', color: '#4b5563', marginTop: '0.5rem' }}>Selected Stereo Sum: {stereoSumFile.name}</p>
          )}
        </div>

        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'block', color: '#374151', fontSize: '0.875rem', lineHeight: '1.25rem', fontWeight: 'bold', marginBottom: '0.5rem' }} htmlFor="individualTrackFiles">
            Individual Track Files (e.g., Kick.wav, Bass.wav, Vocal.wav)
          </label>
          <input
            type="file"
            id="individualTrackFiles"
            multiple
            onChange={handleIndividualTrackFileChange}
            style={{ boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)', appearance: 'none', border: '1px solid #d1d5db', borderRadius: '0.25rem', width: '100%', padding: '0.5rem 0.75rem', color: '#374151', lineHeight: '1.25rem', outline: 'none' }}
          />
          {individualTrackFiles.length > 0 && (
            <p style={{ fontSize: '0.875rem', lineHeight: '1.25rem', color: '#4b5563', marginTop: '0.5rem' }}>Selected Individual Tracks: {individualTrackFiles.map(f => f.name).join(', ')}</p>
          )}
        </div>

        <div style={{ marginBottom: '1.5rem' }}>
          <label style={{ display: 'block', color: '#374151', fontSize: '0.875rem', lineHeight: '1.25rem', fontWeight: 'bold', marginBottom: '0.5rem' }} htmlFor="genreSelect">
            Select Reference Genre
          </label>
          <select
            id="genreSelect"
            value={selectedGenre}
            onChange={handleGenreChange}
            style={{ boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)', appearance: 'none', border: '1px solid #d1d5db', borderRadius: '0.25rem', width: '100%', padding: '0.5rem 0.75rem', color: '#374151', lineHeight: '1.25rem', outline: 'none', backgroundColor: '#ffffff' }}
          >
            <option value="">-- Select a Genre --</option>
            {genres.map(g => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>
          {selectedGenre && references.filter(ref => ref.genre === selectedGenre).length === 0 && (
            <p style={{ fontSize: '0.875rem', lineHeight: '1.25rem', color: '#ef4444', marginTop: '0.5rem' }}>No reference tracks found for this genre. Please upload one in Reference Management.</p>
          )}
        </div>

        <button
          onClick={handleUpload}
          disabled={isAnalysisRunning || !stereoSumFile || individualTrackFiles.length === 0 || !selectedGenre || !selectedReferenceId}
          style={isAnalysisRunning || !stereoSumFile || individualTrackFiles.length === 0 || !selectedGenre || !selectedReferenceId ? { ...primaryButtonStyle, ...disabledStyle } : primaryButtonStyle}
          onMouseOver={e => !e.currentTarget.disabled && (e.currentTarget.style.backgroundColor = primaryButtonHoverStyle.backgroundColor)} 
          onMouseOut={e => !e.currentTarget.disabled && (e.currentTarget.style.backgroundColor = primaryButtonStyle.backgroundColor)}
        >
          {isAnalysisRunning ? 'Analysis Running...' : 'Upload Mixdown & Start Analysis'}
        </button>
        {uploadMessage && <p style={{ marginTop: '0.75rem', fontSize: '0.875rem', lineHeight: '1.25rem', color: '#374151' }}>{uploadMessage}</p>}
      </div>
    </div>
  );
}

export default MixdownUpload;
