// This file makes TypeScript aware of the API you exposed in preload.ts
import { IpcRendererEvent } from 'electron';

declare global {
  interface Window {
    electronAPI: {
      // Functions from before
      startListening: () => void;
      stopListening: () => void;
      onTranscriptUpdate: (callback: (transcript: any) => void) => () => void;
      onShortcut: (callback: (action: string) => void) => () => void;
      
      // ✨ ADD THE DEFINITION FOR THE NEW FUNCTION HERE ✨
      setIgnoreMouseEvents: (ignore: boolean, options?: { forward: boolean }) => void;
    };
  }
}