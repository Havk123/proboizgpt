
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GoogleGenAI, LiveSession, LiveServerMessage, Modality, Blob } from '@google/genai';
import { encode, decode, decodeAudioData } from '../utils/audio';
import { blobToBase64 } from '../utils/file';

const INPUT_SAMPLE_RATE = 16000;
const OUTPUT_SAMPLE_RATE = 24000;
const AUDIO_BUFFER_SIZE = 4096;
const FRAME_RATE = 2; // 2 frames per second
const JPEG_QUALITY = 0.7;

interface LiveOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  ai: GoogleGenAI | null;
  systemInstruction: string;
  personalityName: string;
}

type LiveStatus = 'connecting' | 'active' | 'speaking' | 'error' | 'closed';

export const LiveOverlay: React.FC<LiveOverlayProps> = ({ isOpen, onClose, ai, systemInstruction, personalityName }) => {
  const [status, setStatus] = useState<LiveStatus>('connecting');
  const [error, setError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const sessionPromiseRef = useRef<Promise<LiveSession> | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const inputAudioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const frameIntervalRef = useRef<number | null>(null);

  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  const cleanup = useCallback(() => {
    if (frameIntervalRef.current) {
      clearInterval(frameIntervalRef.current);
      frameIntervalRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (scriptProcessorRef.current) {
      scriptProcessorRef.current.disconnect();
      scriptProcessorRef.current = null;
    }
    if (inputAudioContextRef.current && inputAudioContextRef.current.state !== 'closed') {
      inputAudioContextRef.current.close();
    }
    if (outputAudioContextRef.current && outputAudioContextRef.current.state !== 'closed') {
      outputAudioContextRef.current.close();
    }
    sessionPromiseRef.current?.then(session => session.close());
    sourcesRef.current.forEach(source => source.stop());
    sourcesRef.current.clear();
  }, []);

  const startSession = useCallback(async (currentFacingMode: 'user' | 'environment') => {
    // Clean up previous media stream before starting a new one
    if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
    }
    if(scriptProcessorRef.current) {
        scriptProcessorRef.current.disconnect();
    }
    if(frameIntervalRef.current) {
        clearInterval(frameIntervalRef.current);
    }

    if (!ai) {
      setError('AI not initialized.');
      setStatus('error');
      return;
    }

    if (!sessionPromiseRef.current) {
      setStatus('connecting');
    }
    setError(null);

    try {
      streamRef.current = await navigator.mediaDevices.getUserMedia({ 
        audio: true, 
        video: { facingMode: currentFacingMode, width: { ideal: 640 }, height: { ideal: 480 } }
      });

      if (videoRef.current) {
        videoRef.current.srcObject = streamRef.current;
        // Flip the video horizontally if it's the user-facing camera
        videoRef.current.style.transform = currentFacingMode === 'user' ? 'scaleX(-1)' : 'scaleX(1)';
      }
    
      if (!sessionPromiseRef.current) {
        sessionPromiseRef.current = ai.live.connect({
          model: 'gemini-2.5-flash-native-audio-preview-09-2025',
          callbacks: {
            onopen: () => {}, // onopen is a good place for one-time setup
            onmessage: async (message: LiveServerMessage) => {
              const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
              if (base64Audio) {
                if (!outputAudioContextRef.current || outputAudioContextRef.current.state === 'closed') {
                  outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: OUTPUT_SAMPLE_RATE });
                }
                const audioCtx = outputAudioContextRef.current;
                nextStartTimeRef.current = Math.max(nextStartTimeRef.current, audioCtx.currentTime);
                
                const audioBuffer = await decodeAudioData(decode(base64Audio), audioCtx, OUTPUT_SAMPLE_RATE, 1);
                const source = audioCtx.createBufferSource();
                source.buffer = audioBuffer;
                source.connect(audioCtx.destination);
                
                source.onended = () => {
                  sourcesRef.current.delete(source);
                  if (sourcesRef.current.size === 0) {
                    setStatus('active');
                  }
                };
                setStatus('speaking');
                source.start(nextStartTimeRef.current);
                nextStartTimeRef.current += audioBuffer.duration;
                sourcesRef.current.add(source);
              }
              if (message.serverContent?.interrupted) {
                sourcesRef.current.forEach(source => source.stop());
                sourcesRef.current.clear();
                nextStartTimeRef.current = 0;
                setStatus('active');
              }
            },
            onerror: (e) => {
              console.error('Live session error:', e);
              setError('Connection lost. Please try again.');
              setStatus('error');
              cleanup();
            },
            onclose: () => {
              setStatus('closed');
              cleanup();
            },
          },
          config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } } },
            systemInstruction,
          },
        });
      }

      setStatus('active');
      
      // --- Audio Input ---
      inputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: INPUT_SAMPLE_RATE });
      const source = inputAudioContextRef.current.createMediaStreamSource(streamRef.current!);
      scriptProcessorRef.current = inputAudioContextRef.current.createScriptProcessor(AUDIO_BUFFER_SIZE, 1, 1);
      
      scriptProcessorRef.current.onaudioprocess = (event) => {
        const inputData = event.inputBuffer.getChannelData(0);
        const l = inputData.length;
        const int16 = new Int16Array(l);
        for (let i = 0; i < l; i++) {
            int16[i] = inputData[i] * 32768;
        }
        const pcmBlob: Blob = {
            data: encode(new Uint8Array(int16.buffer)),
            mimeType: `audio/pcm;rate=${INPUT_SAMPLE_RATE}`,
        };
        sessionPromiseRef.current?.then((session) => {
          session.sendRealtimeInput({ media: pcmBlob });
        });
      };

      source.connect(scriptProcessorRef.current);
      scriptProcessorRef.current.connect(inputAudioContextRef.current.destination);

      // --- Video Input ---
      if (!canvasRef.current) canvasRef.current = document.createElement('canvas');
      const canvasEl = canvasRef.current;
      const ctx = canvasEl.getContext('2d');

      frameIntervalRef.current = window.setInterval(() => {
          if (!videoRef.current || !ctx) return;
          canvasEl.width = videoRef.current.videoWidth;
          canvasEl.height = videoRef.current.videoHeight;
          
          ctx.save();
          if (currentFacingMode === 'user') {
            ctx.scale(-1, 1);
            ctx.drawImage(videoRef.current, -videoRef.current.videoWidth, 0, videoRef.current.videoWidth, videoRef.current.videoHeight);
          } else {
            ctx.drawImage(videoRef.current, 0, 0, videoRef.current.videoWidth, videoRef.current.videoHeight);
          }
          ctx.restore();

          canvasEl.toBlob(async (blob) => {
              if (blob) {
                  const base64Data = await blobToBase64(blob);
                  sessionPromiseRef.current?.then((session) => {
                      session.sendRealtimeInput({ media: { data: base64Data, mimeType: 'image/jpeg' }});
                  });
              }
          }, 'image/jpeg', JPEG_QUALITY);
      }, 1000 / FRAME_RATE);

    } catch (err: any) {
      console.error("Media devices error:", err);
      setError("Failed to access camera/microphone. Check browser permissions.");
      setStatus('error');
    }
  }, [ai, systemInstruction, cleanup]);

  useEffect(() => {
    if (isOpen) {
      startSession(facingMode);
    } else {
      cleanup();
      sessionPromiseRef.current = null; // Reset session promise on close
    }
    
    // This cleanup runs when the component unmounts or when isOpen changes from true to false
    return () => {
      if(isOpen) {
        cleanup();
        sessionPromiseRef.current = null;
      }
    };
  }, [isOpen, facingMode, startSession, cleanup]);

  const toggleFacingMode = () => {
    setFacingMode(prev => prev === 'user' ? 'environment' : 'user');
  };

  if (!isOpen) return null;

  const getStatusIndicator = () => {
      switch (status) {
          case 'connecting': return { text: 'INITIALIZING LINK...', color: 'border-yellow-500' };
          case 'active': return { text: `LISTENING // ${personalityName}`, color: 'border-accent' };
          case 'speaking': return { text: 'TRANSMITTING RESPONSE...', color: 'border-cyan-400' };
          case 'error': return { text: `ERROR // ${error}`, color: 'border-red-500' };
          case 'closed': return { text: 'SESSION TERMINATED', color: 'border-gray-500' };
      }
  };
  const { text: statusText, color: statusColor } = getStatusIndicator();

  return (
    <div className="fixed inset-0 z-[200] bg-black flex flex-col items-center justify-center p-4 md:p-8 animate-fade-in">
      <video ref={videoRef} autoPlay playsInline muted className="absolute inset-0 w-full h-full object-cover blur-sm scale-110 opacity-30" />
      <div className="absolute inset-0 bg-black/60" />

      <div className="relative z-10 flex flex-col items-center justify-between h-full w-full">
        <div className="text-center">
            <h2 className="text-xl font-black text-white tracking-[0.3em] uppercase">ProGPT Live Protocol</h2>
            <div className={`mt-4 px-4 py-2 border-2 ${statusColor} rounded-full transition-colors`}>
              <p className="text-xs font-bold text-white uppercase tracking-widest animate-pulse">{statusText}</p>
            </div>
        </div>

        <div className={`relative h-32 w-32 rounded-full border border-accent-border flex items-center justify-center transition-all duration-500 ${status === 'speaking' ? 'animate-[live-pulse_2s_ease-in-out_infinite] scale-110' : ''}`}>
            <div className={`h-28 w-28 rounded-full border border-accent/50 flex items-center justify-center`}>
                <div className={`h-24 w-24 rounded-full bg-accent-subtle border border-accent-border shadow-xl`}></div>
            </div>
        </div>

        <div className="flex items-center space-x-6">
            <button
                onClick={toggleFacingMode}
                className="p-4 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-white hover:bg-white/20 transition-colors active:scale-95"
                title="Switch Camera"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
            </button>
            <button 
                onClick={onClose}
                className="px-8 py-4 bg-red-600/80 text-white font-bold uppercase tracking-widest rounded-xl border border-red-400/50 hover:bg-red-500 active:scale-95 transition-all shadow-2xl shadow-red-900/50"
                >
                End Session
            </button>
        </div>
      </div>
    </div>
  );
};
