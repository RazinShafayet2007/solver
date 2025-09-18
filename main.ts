import { app, BrowserWindow, ipcMain, globalShortcut } from 'electron';
import path from 'path';
import { AssemblyAI, RealtimeTranscriber } from 'assemblyai';
import Record from 'node-record-lpcm16';
import dotenv from 'dotenv';

dotenv.config();
const isDev = process.env.NODE_ENV !== 'production';
let win: BrowserWindow | null = null;
let recorder: any | null = null;
let assembly: RealtimeTranscriber | null = null;
const apiKey = process.env.ASSEMBLYAI_API_KEY;
if (!apiKey) { throw new Error("ASSEMBLYAI_API_KEY is not defined."); }
const assemblyai = new AssemblyAI({ apiKey });

function createWindow(): void {
  win = new BrowserWindow({
    width: 700,
    height: 500,
    frame: false,
    transparent: true,
    resizable: false,
    hasShadow: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  win.setAlwaysOnTop(true);
  
  // ✨ THIS LINE IS NOW DISABLED ✨
  // win.setContentProtection(true); 
  
  win.setIgnoreMouseEvents(true, { forward: true });

  const appUrl = isDev
    ? 'http://localhost:5173'
    : `file://${path.join(__dirname, '../frontend/dist/index.html')}`;
  win.loadURL(appUrl);

  if (isDev) {
    // win.webContents.openDevTools({ mode: 'detach' });
  }
}

// --- App Lifecycle ---
app.whenReady().then(() => {
  createWindow();

  // Global shortcuts
  globalShortcut.register('CommandOrControl+Enter', () => { win?.webContents.send('shortcut-triggered', 'ask-ai'); });
  globalShortcut.register('CommandOrControl+R', () => { win?.webContents.send('shortcut-triggered', 'start-over'); });
  globalShortcut.register('CommandOrControl+M', () => { win?.webContents.send('shortcut-triggered', 'mic-toggle'); });
  globalShortcut.register('/', () => { win?.webContents.send('shortcut-triggered', 'show-hide'); });
}).catch(console.error);

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
});

// --- Audio IPC Handlers ---
ipcMain.on('start-listening', async () => {
  if (assembly) { await assembly.close(); }
  try {
    assembly = assemblyai.realtime.transcriber({ sampleRate: 16000 });
    await assembly.connect();
    assembly.on('transcript', (transcript: any) => { if (win && transcript.text) { win.webContents.send('transcript-update', transcript); } });
    assembly.on('error', (error: any) => { console.error('AssemblyAI Service Error:', error); });
    recorder = new Record({ sampleRate: 16000, verbose: false, threshold: 0 });
    recorder.stream().on('data', (data: Buffer) => { if (assembly) { assembly.sendAudio(data as any); } });
  } catch (error) { console.error('Failed to connect to AssemblyAI:', error); }
});

ipcMain.on('stop-listening', async () => {
  recorder?.stop(); recorder = null;
  if (assembly) { await assembly.close(); assembly = null; }
});

// --- Standard Window Events ---
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });