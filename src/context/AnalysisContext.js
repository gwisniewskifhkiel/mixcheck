import React, { createContext, useState, useContext, useEffect, useRef } from 'react';
import axios from 'axios';

const AnalysisContext = createContext();

export const AnalysisProvider = ({ children }) => {
  const [isAnalysisRunning, setIsAnalysisRunning] = useState(false);
  const [structuredInitialReport, setStructuredInitialReport] = useState(null);
  const [finalDetailedReport, setFinalDetailedReport] = useState(null);
  const [analysisError, setAnalysisError] = useState(null);
  const [clientId, setClientId] = useState(null);
  const [currentAnalysisId, setCurrentAnalysisId] = useState(null);
  const wsRef = useRef(null);

  useEffect(() => {
    // Use dynamic WebSocket URL from environment variables
    const websocketUrl = process.env.REACT_APP_WEBSOCKET_URL || 'ws://localhost:3002';
    wsRef.current = new WebSocket(websocketUrl);

    wsRef.current.onopen = () => {
      console.log('Report WebSocket connected');
    };

    wsRef.current.onmessage = async (event) => {
      const message = JSON.parse(event.data);
      console.log('WS Message received:', message);

      if (message.type === 'clientId') {
        setClientId(message.data);
      } else if (message.type === 'analysisComplete') {
        if (message.data.analysisId === currentAnalysisId) {
          // Directly use the results sent in the message
          setStructuredInitialReport(message.initialResponse);
          setFinalDetailedReport(message.detailedResponse);
          setIsAnalysisRunning(false);
          setCurrentAnalysisId(null); // Reset after completion
        }
      } else if (message.type === 'error') {
        if (message.analysisId === currentAnalysisId) {
          setAnalysisError(message.data);
          setIsAnalysisRunning(false);
          setCurrentAnalysisId(null); // Reset after error
        }
      } else if (message.type === 'log') {
        // Handle console logs if needed, or ignore if ConsoleOverlay handles it
        console.log('Backend Log:', message.data);
      }
    };

    wsRef.current.onclose = () => {
      console.log('Report WebSocket disconnected');
      setClientId(null);
    };

    wsRef.current.onerror = (error) => {
      console.error('Report WebSocket error:', error);
      setAnalysisError(`WebSocket error: ${error.message}`);
      setClientId(null);
    };

    return () => {
      wsRef.current.close();
    };
  }, [currentAnalysisId]); // Re-run effect if currentAnalysisId changes

  return (
    <AnalysisContext.Provider
      value={{
        isAnalysisRunning,
        setIsAnalysisRunning,
        structuredInitialReport,
        setStructuredInitialReport,
        finalDetailedReport,
        setFinalDetailedReport,
        analysisError,
        setAnalysisError,
        clientId,
        setCurrentAnalysisId,
        currentAnalysisId,
      }}
    >
      {children}
    </AnalysisContext.Provider>
  );
};

export const useAnalysis = () => useContext(AnalysisContext);
