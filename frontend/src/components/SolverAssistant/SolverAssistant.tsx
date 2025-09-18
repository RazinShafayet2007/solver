import React, { useEffect, useRef, useState, useCallback } from "react";
import { useOS } from "../../hooks/useOS";
import { useSpeechRecognition } from "../../hooks/useSpeechRecognition";
import type { AnswerData } from "../../types";
import AnswerState from "./AnswerState";
import KeyDisplay from "./KeyDisplay";
import ThinkingState from "./ThinkingState";

const SolverAssistant: React.FC = () => {
   const [isHovering, setIsHovering] = useState(false);

   const API_URL = 'http://localhost:5000/api/chat';
   const [isInterfaceVisible, setIsInterfaceVisible] = useState(true);
   const [isPromptVisible, setIsPromptVisible] = useState(false);
   const [isLoading, setIsLoading] = useState(false);
   const [responseData, setResponseData] = useState<AnswerData | null>(null);
   const [prompt, setPrompt] = useState('');
   const [timer, setTimer] = useState(0);
   const { isMac } = useOS();
   const commandKey = isMac ? '⌘' : 'Ctrl';
   const promptInputRef = useRef<HTMLInputElement>(null);
   const formRef = useRef<HTMLFormElement>(null);
   
   const { 
       isListening, 
       interimTranscript, 
       finalTranscript, 
       startListening, 
       stopListening, 
       hasRecognitionSupport 
   } = useSpeechRecognition();

   // This effect dynamically toggles the window's click-through behavior based on hover
   useEffect(() => {
    if (window.electronAPI) {
        window.electronAPI.setIgnoreMouseEvents(!isHovering, { forward: true });
    }
   }, [isHovering]);

   const handleAskAi = useCallback(() => setIsPromptVisible(prev => !prev), []);
   const handleStartOver = useCallback(() => {
      setIsLoading(false);
      setResponseData(null);
      setPrompt('');
      stopListening();
   }, [stopListening]);
   const handleShowHide = useCallback(() => setIsInterfaceVisible(prev => !prev), []);

   // Timer effect
   useEffect(() => {
      let intervalId: number | undefined;
      if (isListening) {
         intervalId = window.setInterval(() => {
            setTimer(prev => prev + 1);
         }, 1000);
      } else {
         setTimer(0);
      }
      return () => window.clearInterval(intervalId);
   }, [isListening]);

   const formatTime = (seconds: number) => {
      const minutes = Math.floor(seconds / 60).toString().padStart(2, '0');
      const secs = (seconds % 60).toString().padStart(2, '0');
      return `${minutes}:${secs}`;
   };

   // Form submission handler
   const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      const currentPrompt = prompt;
      if (!currentPrompt.trim()) return;
      setIsPromptVisible(false); setResponseData(null); setIsLoading(true);
      try {
         const structuredPrompt = `For the question "${currentPrompt}", provide a structured JSON response with keys "correctAnswer", "reasoning", and "alternatives".`;
         const response = await fetch(API_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: structuredPrompt }) });
         if (!response.ok) { throw new Error(`Server error: ${response.status} ${response.statusText}`); }
         const data = await response.json();
         const jsonString = data.reply.replace(/```json\n?/, '').replace(/\n?```/, '');
         const parsedResponse: AnswerData = JSON.parse(jsonString);
         setResponseData(parsedResponse);
      } catch (error) {
         const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
         setResponseData({ correctAnswer: "Error", reasoning: "Could not connect to service.", alternatives: errorMessage });
      } finally { setIsLoading(false); setPrompt(''); }
   };

   // Global shortcut listener effect
   useEffect(() => {
    if (window.electronAPI) {
      const cleanup = window.electronAPI.onShortcut((action: string) => {
        switch(action) {
            case 'ask-ai':
                if (isListening) {
                   stopListening();
                   setPrompt(finalTranscript + interimTranscript);
                   setIsPromptVisible(true);
                   setTimeout(() => promptInputRef.current?.focus(), 100);
                } else {
                   handleAskAi();
                }
                break;
            case 'start-over':
                handleStartOver();
                break;
            case 'show-hide':
                handleShowHide();
                break;
            case 'mic-toggle':
                if (isListening) {
                    stopListening();
                } else {
                    startListening();
                }
                break;
        }
      });
      return cleanup;
    }
   }, [isListening, finalTranscript, interimTranscript, handleAskAi, handleStartOver, handleShowHide, startListening, stopListening]);

   return (
      <div 
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
        className={`fixed inset-0 p-8 flex flex-col items-center gap-4 transition-opacity duration-300 ${isInterfaceVisible ? 'opacity-100' : 'opacity-0'}`}
      >
           <div className="draggable w-full max-w-xl bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl shadow-lg flex items-center justify-between p-2 text-white">
              <div className="flex items-center gap-2">
                  <button onClick={handleAskAi} className="control-btn non-draggable">Ask AI <KeyDisplay>{commandKey}</KeyDisplay> <KeyDisplay>↩</KeyDisplay></button>
                  <button onClick={handleStartOver} className="control-btn non-draggable">Start Over <KeyDisplay>{commandKey}</KeyDisplay> <KeyDisplay>R</KeyDisplay></button>
              </div>
              <div className="flex items-center gap-3 text-white/70">
                  {hasRecognitionSupport && (
                    <button 
                      onClick={() => {
                        console.log('Mic button clicked!'); // For debugging
                        isListening ? stopListening() : startListening();
                      }}
                      className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors non-draggable ${isListening ? 'bg-red-500/80 text-white animate-pulse' : 'bg-white/20 hover:bg-white/30'}`}
                    >
                          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>
                      </button>
                  )}
                  <span className="font-mono text-sm">{formatTime(timer)}</span>
              </div>
               <div className="flex items-center gap-2">
                   <button onClick={handleShowHide} className="control-btn non-draggable">Show/Hide <KeyDisplay>/</KeyDisplay></button>
              </div>
          </div>
          {isPromptVisible && (
              <div className="w-full max-w-xl bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl shadow-lg p-4">
                  <form ref={formRef} onSubmit={handleSubmit}>
                      <input
                          ref={promptInputRef}
                          type="text"
                          value={prompt}
                          onChange={(e) => setPrompt(e.target.value)}
                          placeholder="Type or click the mic to talk..."
                          className="non-draggable w-full bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg text-white placeholder-white/50 p-3 focus:outline-none focus:ring-2 focus:ring-blue-400/50 transition"
                          autoFocus
                      />
                  </form>
              </div>
          )}
          <div className={`hide-scrollbar response-scrollbar w-full max-w-xl flex-grow rounded-xl p-6 overflow-y-auto`}>
              {isLoading && <ThinkingState />}
              {responseData && <AnswerState data={responseData} />}
          </div>
      </div>
  );
};

export default SolverAssistant;