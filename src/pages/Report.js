import React, { useState, useEffect } from 'react';
import { useAnalysis } from '../context/AnalysisContext';

// Helper function to create a valid URL for an image from its S3 path
const getImageUrl = (s3Path) => {
  if (!s3Path || typeof s3Path !== 'string') return '';
  // Backend now provides full S3 URLs, so just return it
  return s3Path;
};

function Report() {
  const { structuredInitialReport, finalDetailedReport } = useAnalysis();
  const [openAccordion, setOpenAccordion] = useState(null);
  const [openProblemDetails, setOpenProblemDetails] = useState({});

  if (!structuredInitialReport || !finalDetailedReport) {
    return (
      <div style={{ padding: '1rem' }}>
        <h1 style={{ fontSize: '1.875rem', lineHeight: '2.25rem', fontWeight: 'bold', marginBottom: '1.5rem', color: '#1f2937' }}>Bericht</h1>
        <p style={{ color: '#374151' }}>No report available yet. Please run an analysis first.</p>
      </div>
    );
  }

  const { general_review, visual_analysis, main_part_analysis, problem_zones } = structuredInitialReport;
  // mixdownAnalysis and referenceAnalysis are now part of the initial report
  const { mixdownAnalysis, referenceAnalysis } = structuredInitialReport;

  const toggleProblemDetails = (zoneIndex) => {
    setOpenProblemDetails(prev => ({ ...prev, [zoneIndex]: !prev[zoneIndex] }));
  };

  const sections = [
    { title: 'Allgemeine Bewertung', content: general_review, type: 'general' },
    {
      title: 'Visuelle Analyse',
      content: (
        <div>
          <pre style={{ whiteSpace: 'pre-wrap', fontFamily: 'sans-serif', marginBottom: '1rem' }}>{visual_analysis}</pre>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
            <div>
              <h4 style={{ fontWeight: 'bold', marginBottom: '0.5rem' }}>Mixdown Waveform</h4>
              <img src={getImageUrl(mixdownAnalysis?.generated_files?.waveform)} alt="Mixdown Waveform" style={{ width: '100%', borderRadius: '0.25rem' }} />
            </div>
            <div>
              <h4 style={{ fontWeight: 'bold', marginBottom: '0.5rem' }}>Mixdown Spectrogram</h4>
              <img src={getImageUrl(mixdownAnalysis?.generated_files?.spectrogram)} alt="Mixdown Spectrogram" style={{ width: '100%', borderRadius: '0.25rem' }} />
            </div>
            <div>
              <h4 style={{ fontWeight: 'bold', marginBottom: '0.5rem' }}>Reference Waveform</h4>
              <img src={getImageUrl(referenceAnalysis?.generated_files?.waveform)} alt="Reference Waveform" style={{ width: '100%', borderRadius: '0.25rem' }} />
            </div>
            <div>
              <h4 style={{ fontWeight: 'bold', marginBottom: '0.5rem' }}>Reference Spectrogram</h4>
              <img src={getImageUrl(referenceAnalysis?.generated_files?.spectrogram)} alt="Reference Spectrogram" style={{ width: '100%', borderRadius: '0.25rem' }} />
            </div>
          </div>
        </div>
      ),
      type: 'visual_analysis'
    },
    { title: 'Hauptteil-Analyse', content: main_part_analysis, type: 'general' },
    ...problem_zones.map((zone, index) => ({
      title: `Problemzone ${index + 1}: ${zone.problem_description} (${zone.timecode})`,
      content: `
        **Technischer Vorschlag:** ${zone.technical_proposal}
        **Absichtlich still/leise:** ${zone.is_silent_or_low_volume ? 'Ja' : 'Nein'}
      `,
      detailed_explanation: zone.detailed_explanation,
      highResImages: zone.highResImagesByTrack,
      type: 'problem_zone',
      zoneIndex: index,
    })),
    {
      title: 'Zusammengefasste Korrekturvorschläge',
      content: (
        <div>
          <h4 style={{ fontSize: '1.1rem', fontWeight: 'semibold', color: '#1f2937', marginTop: '1rem' }}>Tracks requiring adjustment:</h4>
          {structuredDetailedAiReport.summarized_technical_corrections?.tracks_to_adjust?.length > 0 ? (
            structuredDetailedAiReport.summarized_technical_corrections.tracks_to_adjust.map((trackCorrection, trackIndex) => (
              <div key={`adjust-${trackIndex}`} style={{ marginBottom: '0.5rem' }}>
                <h5 style={{ fontSize: '1rem', fontWeight: 'semibold', color: '#1f2937' }}>Track: {trackCorrection.track}</h5>
                <ul style={{ listStyleType: 'disc', marginLeft: '1.25rem' }}>
                  {trackCorrection.corrections.map((correction, corrIndex) => (
                    <li key={corrIndex}>{correction.type}: {correction.parameters}</li>
                  ))}
                </ul>
              </div>
            ))
          ) : (
            <p>No tracks require specific adjustments.</p>
          )}
          <h4 style={{ fontSize: '1.1rem', fontWeight: 'semibold', color: '#1f2937', marginTop: '1rem' }}>Tracks that are OK:</h4>
          {structuredDetailedAiReport.summarized_technical_corrections?.tracks_ok?.length > 0 ? (
            <ul style={{ listStyleType: 'disc', marginLeft: '1.25rem' }}>
              {structuredDetailedAiReport.summarized_technical_corrections.tracks_ok.map((trackName, trackIndex) => (
                <li key={`ok-${trackIndex}`}>{trackName}</li>
              ))}
            </ul>
          ) : (
            <p>No tracks were explicitly marked as OK.</p>
          )}
        </div>
      ),
      type: 'summary_corrections',
    },
  ];

  return (
    <div style={{ padding: '1rem' }}>
      <h1 style={{ fontSize: '1.875rem', lineHeight: '2.25rem', fontWeight: 'bold', marginBottom: '1.5rem', color: '#1f2937' }}>Bericht</h1>
      <div style={{ backgroundColor: '#ffffff', padding: '1.5rem', borderRadius: '0.5rem', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)' }}>
        {sections.map((section, index) => (
          <div key={index} style={{ borderBottom: '1px solid #e5e7eb', marginBottom: index === sections.length - 1 ? '0' : '1rem' }}>
            <button
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', padding: '1rem 0', fontSize: '1.125rem', fontWeight: 'semibold', textAlign: 'left', color: '#1f2937', border: 'none', background: 'none', cursor: 'pointer', outline: 'none' }}
              onClick={() => setOpenAccordion(openAccordion === index ? null : index)}
            >
              {section.title}
              <span style={{ color: '#6b7280' }}>
                {openAccordion === index ? '▲' : '▼'}
              </span>
            </button>
            {openAccordion === index && (
              <div style={{ paddingBottom: '1rem', color: '#374151' }}>
                {typeof section.content === 'string' ? (
                  <pre style={{ whiteSpace: 'pre-wrap', fontFamily: 'sans-serif' }}>{section.content}</pre>
                ) : (
                  section.content
                )}
                {section.type === 'problem_zone' && (
                  <>
                    {section.detailed_explanation && (
                      <div style={{ marginTop: '0.5rem' }}>
                        <button
                          onClick={() => toggleProblemDetails(section.zoneIndex)}
                          style={{ background: 'none', border: 'none', color: '#2563eb', cursor: 'pointer', textDecoration: 'underline', fontSize: '0.875rem' }}
                        >
                          {openProblemDetails[section.zoneIndex] ? 'Weniger Details' : 'Mehr Details'}
                        </button>
                        {openProblemDetails[section.zoneIndex] && (
                          <pre style={{ whiteSpace: 'pre-wrap', fontFamily: 'sans-serif', marginTop: '0.5rem' }}>{section.detailed_explanation}</pre>
                        )}
                      </div>
                    )}
                    {section.highResImages && Object.keys(section.highResImages).length > 0 && (
                      <div style={{ marginTop: '1rem' }}>
                        <h4 style={{ fontWeight: 'bold', marginBottom: '0.5rem' }}>Detail Images for this Zone</h4>
                        {Object.entries(section.highResImages).map(([trackName, images]) => (
                          <div key={trackName} style={{ marginBottom: '1rem' }}>
                            <h5 style={{ fontStyle: 'italic' }}>{trackName}</h5>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem', marginTop: '0.5rem' }}>
                              <div>
                                <h6 style={{ fontWeight: 'bold' }}>Waveform</h6>
                                <img src={getImageUrl(images.waveformPath)} alt={`${trackName} Waveform`} style={{ width: '100%', borderRadius: '0.25rem' }} />
                              </div>
                              <div>
                                <h6 style={{ fontWeight: 'bold' }}>Spectrogram</h6>
                                <img src={getImageUrl(images.spectrogramPath)} alt={`${trackName} Spectrogram`} style={{ width: '100%', borderRadius: '0.25rem' }} />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default Report;