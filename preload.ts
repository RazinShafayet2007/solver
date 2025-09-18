import { contextBridge, ipcRenderer, IpcRendererEvent } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  setIgnoreMouseEvents: (ignore: boolean, options?: { forward: boolean }) => {
    // This log will appear in the FRONTEND console
    console.log(`[Preload] Sending IPC message: set-ignore-mouse-events, ignore=${ignore}`);
    ipcRenderer.send('set-ignore-mouse-events', ignore, options);
  },

  // --- Other functions remain the same ---
  startListening: () => ipcRenderer.send('start-listening'),
  stopListening: () => ipcRenderer.send('stop-listening'),
  
  onShortcut: (callback: (action: string) => void) => {
    const listener = (_event: IpcRendererEvent, action: string) => callback(action);
    ipcRenderer.on('shortcut-triggered', listener);
    return () => {
      ipcRenderer.removeListener('shortcut-triggered', listener);
    };
  },
  
  onTranscriptUpdate: (callback: (transcript: any) => void) => {
    const listener = (_event: IpcRendererEvent, transcript: any) => callback(transcript);
    ipcRenderer.on('transcript-update', listener);
    return () => {
      ipcRenderer.removeListener('transcript-update', listener);
    };
  }
});