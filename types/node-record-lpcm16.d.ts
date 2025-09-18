declare module 'node-record-lpcm16' {
  import { EventEmitter } from 'events';

  interface RecordOptions {
    sampleRate?: number;
    threshold?: number;
    verbose?: boolean;
    recordProgram?: 'rec' | 'sox' | 'arecord' | 'ecasound';
    silence?: string;
  }

  class Record extends EventEmitter {
    constructor(options?: RecordOptions);
    start(): void;
    stop(): void;
    stream(): EventEmitter;
  }

  export = Record;
}
