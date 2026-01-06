
import React from 'react';

export interface Citation {
  uri: string;
  title: string;
}

export interface UserMemoryItem {
  id: string;
  key: string;
  value: string;
}

export interface Message {
  id: number;
  text: string;
  sender: 'user' | 'ai';
  citations?: Citation[];
  error?: boolean;
  feedback?: 'up' | 'down' | null;
  feedbackComment?: string;
  speak?: boolean;
  generatedImage?: string; // base64 data url
  attachment?: {
    url: string;
    type: string;
    base64: string;
  };
}

export interface Personality {
  id: string;
  name: string;
  engine: string;
  model: string;
  description: string;
  voiceName: string;
  icon: React.FC<{className?: string}>;
}

export interface VoiceOption {
  name: string;
  voice: SpeechSynthesisVoice;
}

export enum Status {
  Idle = 'Idle',
  Listening = 'Listening',
  Thinking = 'Thinking',
  Generating = 'Generating',
  Researching = 'Researching',
  Executing = 'Executing',
}

export type Verbosity = 'concise' | 'normal' | 'detailed';

export type AspectRatio = '1:1' | '16:9' | '9:16' | '4:3' | '3:4';

export type RecognitionStep = 'none' | 'asking_user_name' | 'asking_family_details';

export interface ActiveTools {
  webSearch: boolean;
  thinking: boolean;
  deepResearch: boolean;
  shopping: boolean;
  study: boolean;
  quiz: boolean;
  deviceControl: boolean;
}

export interface FeatureFlags {
  deviceControl: boolean;
  webSearch: boolean;
  imageGeneration: boolean;
  wakeWordDetection: boolean;
}

const JarvisIcon: React.FC<{className?: string}> = ({ className }) => (
  React.createElement('svg', { className, viewBox: "0 0 24 24", fill: "currentColor" },
    React.createElement('path', { d: "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z" }),
    React.createElement('circle', { cx: "12", cy: "12", r: "5" })
  )
);

const FridayIcon: React.FC<{className?: string}> = ({ className }) => (
  React.createElement('svg', { className, viewBox: "0 0 24 24", fill: "currentColor" },
    React.createElement('path', { d: "M21.99 4c0-1.1-.89-2-1.99-2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h14l4 4-.01-18zM18 14H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z" })
  )
);

const CustomIcon: React.FC<{className?: string}> = ({ className }) => (
  React.createElement('svg', { className, viewBox: "0 0 24 24", fill: "currentColor" },
    React.createElement('path', { d: "M12 6c1.1 0 2 .9 2 2s-.9 2-2 2-2-.9-2-2 .9-2 2-2m0 10c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2m0-5c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z" })
  )
);

export const PERSONALITIES: Personality[] = [
  {
    id: 'jarvis',
    name: 'ProGPT Ultra',
    engine: 'Jarvis Protocol',
    model: 'gemini-3-pro-preview',
    description: 'The most powerful core. Superior logic, coding, and complex analysis.',
    voiceName: 'Google UK English Male',
    icon: JarvisIcon,
  },
  {
    id: 'friday',
    name: 'ProGPT Turbo',
    engine: 'Friday Protocol',
    model: 'gemini-3-flash-preview',
    description: 'Maximum speed. Optimized for real-time conversation and fast data retrieval.',
    voiceName: 'Google UK English Female',
    icon: FridayIcon,
  },
  {
    id: 'custom',
    name: 'ProGPT Lite',
    engine: 'Oracle Protocol',
    model: 'gemini-flash-lite-latest',
    description: 'Ultra-efficient core. Direct, factual, and low-latency responses.',
    voiceName: 'Google US English',
    icon: CustomIcon,
  },
];
