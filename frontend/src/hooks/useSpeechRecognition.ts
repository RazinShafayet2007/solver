import { useState, useEffect } from 'react';

// The 'declare global' block that was here has been removed.

/**
 * A custom React hook to handle desktop-level speech recognition via Electron's main process.
 * @returns An object with state and functions to control speech recognition.
 */
export const useSpeechRecognition = () => {
  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [finalTranscript, setFinalTranscript] = useState('');
  
  const hasRecognitionSupport = !!window.electronAPI;

  useEffect(() => {
    if (!hasRecognitionSupport) {
      console.warn("Electron API for speech recognition not found. Are you running in Electron?");
      return;
    }

    const cleanup = window.electronAPI.onTranscriptUpdate((transcript) => {
      if (transcript.message_type === 'SessionBegins') {
        setIsListening(true);
      }
      
      if (transcript.message_type === 'SessionTerminates') {
        setIsListening(false);
      }

      if (transcript.text) {
        if (transcript.message_type === 'FinalTranscript') {
          setFinalTranscript(prev => (prev + ' ' + transcript.text).trim());
          setInterimTranscript('');
        } else {
          setInterimTranscript(transcript.text);
        }
      }
    });

    return cleanup;
  }, [hasRecognitionSupport]);

  const startListening = () => {
    if (hasRecognitionSupport) {
      setFinalTranscript('');
      setInterimTranscript('');
      window.electronAPI.startListening();
    }
  };

  const stopListening = () => {
    if (hasRecognitionSupport) {
      window.electronAPI.stopListening();
    }
  };

  return {
    isListening,
    interimTranscript,
    finalTranscript,
    startListening,
    stopListening,
    hasRecognitionSupport,
  };
};