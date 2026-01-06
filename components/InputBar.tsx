
import React, { useRef, useState } from 'react';
import { Status, ActiveTools, AspectRatio, FeatureFlags } from '../types';
import { AttachmentPreview } from './AttachmentPreview';

interface InputBarProps {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  onSend: () => void;
  onStop: () => void;
  onMicClick: () => void;
  onCameraClick: () => void;
  onLiveClick: () => void;
  cameraFacingMode: 'user' | 'environment';
  onToggleCameraMode: () => void;
  status: Status;
  isOnline: boolean;
  attachedFile: File | null;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRemoveFile: () => void;
  isImageMode: boolean;
  onToggleImageMode: () => void;
  activeTools: ActiveTools;
  onToggleTool: (tool: keyof ActiveTools) => void;
  aspectRatio: AspectRatio;
  onAspectRatioChange: (ratio: AspectRatio) => void;
  featureFlags: FeatureFlags;
}

export const InputBar: React.FC<InputBarProps> = ({ 
  value, onChange, onSend, onStop, onMicClick, onCameraClick, onLiveClick,
  status, isOnline, attachedFile, onFileChange, onRemoveFile,
  isImageMode, onToggleImageMode, activeTools, onToggleTool,
  aspectRatio, onAspectRatioChange, featureFlags
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [isToolsMenuOpen, setIsToolsMenuOpen] = useState(false);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSend();
    }
  };

  const isMicActive = status === Status.Listening;
  const isWorking = status === Status.Thinking || status === Status.Generating || status === Status.Researching || status === Status.Executing;
  const isDisabled = !isOnline;

  const baseToolOptions = [
    { id: 'webSearch' as keyof ActiveTools, label: 'Web Search', icon: '🌐', sub: 'Real-time news & info', flag: 'webSearch' },
    { id: 'thinking' as keyof ActiveTools, label: 'Thinking', icon: '🧠', sub: 'Think longer for better answers' },
    { id: 'deepResearch' as keyof ActiveTools, label: 'Deep Research', icon: '🔬', sub: 'Detailed reports', flag: 'webSearch' },
    { id: 'shopping' as keyof ActiveTools, label: 'Shopping', icon: '🛒', sub: 'In-depth price guide', flag: 'webSearch' },
    { id: 'study' as keyof ActiveTools, label: 'Study & Learn', icon: '📖', sub: 'Breakdown concepts' },
    { id: 'quiz' as keyof ActiveTools, label: 'Quizzes', icon: '📝', sub: 'Test your knowledge' },
  ];
  
  const baseSingleActionTools = [
      { id: 'deviceControl' as keyof ActiveTools, label: 'Device Control', icon: '⚙️', sub: 'Control device functions', flag: 'deviceControl' },
  ];

  const toolOptions = baseToolOptions.filter(opt => !opt.flag || featureFlags[opt.flag as keyof FeatureFlags]);
  const singleActionTools = baseSingleActionTools.filter(opt => !opt.flag || featureFlags[opt.flag as keyof FeatureFlags]);


  // FIX: Changed JSX.Element to React.ReactNode to resolve "Cannot find namespace 'JSX'" error.
  const aspectRatios: { id: AspectRatio; label: string; icon: React.ReactNode }[] = [
    { id: '1:1', label: 'Square', icon: <svg viewBox="0 0 20 20"><rect x="3" y="3" width="14" height="14" rx="1" /></svg> },
    { id: '16:9', label: 'Widescreen', icon: <svg viewBox="0 0 20 20"><rect x="1" y="5" width="18" height="10" rx="1" /></svg> },
    { id: '9:16', label: 'Portrait', icon: <svg viewBox="0 0 20 20"><rect x="5" y="1" width="10" height="18" rx="1" /></svg> },
    { id: '4:3', label: 'Landscape', icon: <svg viewBox="0 0 20 20"><rect x="2" y="4" width="16" height="12" rx="1" /></svg> },
    { id: '3:4', label: 'Tall', icon: <svg viewBox="0 0 20 20"><rect x="4" y="2" width="12" height="16" rx="1" /></svg> },
  ];

  return (
    <div className="max-w-4xl mx-auto w-full space-y-3">
      {/* Active Tool Badges */}
      <div className="flex flex-wrap gap-2 px-2 items-center">
        {[...toolOptions, ...singleActionTools].map(tool => activeTools[tool.id] && (
          <button 
            key={tool.id}
            onClick={() => onToggleTool(tool.id)}
            className="flex items-center space-x-1 bg-blue-500/10 border border-blue-500/20 px-2 py-1 rounded-full text-[10px] font-bold text-blue-400 hover:bg-blue-500/20 transition-all animate-fade-in"
          >
            <span>{tool.icon}</span>
            <span>{tool.label}</span>
            <span className="text-blue-500/50 ml-1">×</span>
          </button>
        ))}
        {isImageMode && (
          <button 
            onClick={onToggleImageMode}
            className="flex items-center space-x-1 bg-cyan-500/20 border border-cyan-500/40 px-2 py-1 rounded-full text-[10px] font-black text-cyan-400 hover:bg-cyan-500/30 transition-all animate-fade-in shadow-[0_0_10px_rgba(6,182,212,0.2)]"
          >
            <span className="animate-pulse">🎨</span>
            <span>IMAGE GEN ACTIVE</span>
            <span className="text-cyan-500/50 ml-1">×</span>
          </button>
        )}
      </div>

      {attachedFile && <AttachmentPreview file={attachedFile} onRemove={onRemoveFile} />}
      
      <div className={`relative transition-all duration-500 rounded-3xl p-1.5 bg-background-secondary border ${isImageMode ? 'border-cyan-500/50 shadow-[0_0_40px_rgba(6,182,212,0.15)]' : 'border-border-primary shadow-[0_0_30px_rgba(0,0,0,0.8)]'} ${isDisabled ? 'opacity-60' : 'focus-within:border-accent-border'}`}>
        <div className="flex items-end">
          
          <div className="flex flex-col space-y-0.5">
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isWorking || isDisabled}
              className={`p-3 rounded-2xl transition-all disabled:opacity-30 ${isImageMode ? 'text-cyan-500 hover:bg-cyan-500/10' : 'text-text-tertiary hover:text-text-primary hover:bg-border-primary'}`}
              title="Photos & Files"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              <input type="file" ref={fileInputRef} onChange={onFileChange} className="hidden" />
            </button>
            <button
              onClick={onCameraClick}
              disabled={isWorking || isDisabled}
              className={`p-3 rounded-2xl transition-all disabled:opacity-30 ${isImageMode ? 'text-cyan-500 hover:bg-cyan-500/10' : 'text-text-tertiary hover:text-text-primary hover:bg-border-primary'}`}
              title="Capture Frame"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </button>
          </div>

          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => {
              onChange(e);
              e.target.style.height = 'auto';
              e.target.style.height = Math.min(e.target.scrollHeight, 200) + 'px';
            }}
            onKeyDown={handleKeyDown}
            placeholder={
              !isOnline ? "System Offline" : 
              status === Status.Executing ? "Executing command..." :
              status === Status.Thinking ? "Neural processing active..." : 
              status === Status.Generating ? "Synthesizing neural visual..." :
              status === Status.Researching ? "Accessing global data arrays..." :
              isImageMode ? "Describe image to generate..." : 
              "Enter command or question..."
            }
            rows={1}
            className="flex-1 bg-transparent text-text-primary placeholder-text-tertiary resize-none outline-none py-3.5 px-2 text-sm md:text-base scroll-hidden max-h-[200px]"
            disabled={isWorking || isDisabled}
          />

          <div className="flex items-center p-1.5 space-x-1 relative">
            {!isWorking && (
              <>
                <button
                  onClick={onLiveClick}
                  disabled={isDisabled}
                  className={`p-3 rounded-2xl transition-all duration-300 bg-red-500/10 text-red-400 hover:bg-red-500/20 hover:text-red-300 shadow-[0_0_15px_rgba(239,68,68,0.2)] disabled:opacity-30`}
                  title="Start Live Session"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 animate-pulse" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M10 18a8 8 0 100-16 8 8 0 000 16zM5 10a5 5 0 1110 0 5 5 0 01-10 0z" />
                  </svg>
                </button>
                {featureFlags.imageGeneration && (
                  <button
                    onClick={onToggleImageMode}
                    className={`p-3 rounded-2xl transition-all duration-300 ${isImageMode ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-600/30' : 'text-text-tertiary hover:text-cyan-400 hover:bg-cyan-500/5'}`}
                    title="Image Generation Mode"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </button>
                )}
                
                {(toolOptions.length > 0 || singleActionTools.length > 0) && (
                  <div className="relative">
                    <button 
                      onClick={() => setIsToolsMenuOpen(!isToolsMenuOpen)}
                      className={`p-3 rounded-2xl transition-all duration-300 ${isToolsMenuOpen ? 'bg-accent text-white shadow-lg shadow-accent/20' : 'text-text-tertiary hover:text-accent-text hover:bg-accent-subtle'}`}
                      title="Assistant Modules"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 4a2 2 0 114 0v1a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-1a2 2 0 100 4h1a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-1a2 2 0 10-4 0v1a1 1 0 01-1 1H7a1 1 0 01-1-1v-3a1 1 0 00-1-1H4a2 2 0 110-4h1a1 1 0 001-1V7a1 1 0 011-1h3a1 1 0 001-1V4z" />
                      </svg>
                    </button>
                    
                    {isToolsMenuOpen && (
                      <div className="absolute bottom-full right-0 mb-2 w-64 bg-background-tertiary border border-border-primary rounded-2xl shadow-2xl p-2 z-50 animate-slide-in-up">
                        <div className="px-3 py-2 mb-1 border-b border-border-secondary">
                          <p className="text-[10px] font-black text-text-tertiary uppercase tracking-widest">Neural Sub-Systems</p>
                        </div>
                        <div className="max-h-80 overflow-y-auto custom-scrollbar divide-y divide-border-secondary">
                          {toolOptions.length > 0 && (
                            <div className="py-1">
                              {toolOptions.map(opt => (
                                <button key={opt.id} onClick={() => onToggleTool(opt.id)}
                                  className={`w-full text-left p-3 rounded-xl transition-all flex items-start space-x-3 ${activeTools[opt.id] ? 'bg-accent text-white' : 'text-text-secondary hover:bg-border-primary'}`}>
                                  <span className="text-lg mt-0.5">{opt.icon}</span>
                                  <div>
                                      <p className="text-xs font-bold">{opt.label}</p>
                                      <p className={`text-[9px] ${activeTools[opt.id] ? 'text-blue-200' : 'text-text-tertiary'}`}>{opt.sub}</p>
                                  </div>
                                </button>
                              ))}
                            </div>
                          )}
                           {singleActionTools.length > 0 && (
                            <div className="py-1">
                              {singleActionTools.map(opt => (
                                <button key={opt.id} onClick={() => onToggleTool(opt.id)}
                                  className={`w-full text-left p-3 rounded-xl transition-all flex items-start space-x-3 ${activeTools[opt.id] ? 'bg-accent text-white' : 'text-text-secondary hover:bg-border-primary'}`}>
                                  <span className="text-lg mt-0.5">{opt.icon}</span>
                                  <div>
                                    <p className="text-xs font-bold">{opt.label}</p>
                                    <p className={`text-[9px] ${activeTools[opt.id] ? 'text-blue-200' : 'text-text-tertiary'}`}>{opt.sub}</p>
                                  </div>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <button 
                  onClick={onMicClick}
                  disabled={isDisabled}
                  className={`p-3 rounded-2xl transition-all duration-300 ${isMicActive ? 'bg-red-500 text-white shadow-[0_0_15px_rgba(239,68,68,0.4)] scale-105' : 'text-text-tertiary hover:text-text-primary hover:bg-border-primary'} disabled:opacity-30`}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-14 0m7 10v-10m-7 4h14m-7-14a2 2 0 100-4 2 2 0 000 4z" />
                  </svg>
                </button>
              </>
            )}

            {isWorking ? (
              <button 
                onClick={onStop}
                className="p-3 rounded-2xl bg-red-600/20 text-red-500 border border-red-500/30 hover:bg-red-600 hover:text-white transition-all shadow-lg shadow-red-600/10"
                title="Abort Protocol"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                  <rect x="6" y="6" width="12" height="12" rx="2" />
                </svg>
              </button>
            ) : (
              <button 
                onClick={onSend}
                disabled={isDisabled || (!value.trim() && !attachedFile)}
                className={`ml-1 p-3 rounded-2xl text-white shadow-lg transition-all active:scale-95 disabled:bg-background-tertiary disabled:text-text-tertiary disabled:shadow-none ${isImageMode ? 'bg-cyan-600 shadow-cyan-600/20 hover:bg-cyan-500' : 'bg-accent shadow-accent/20 hover:bg-accent-hover'}`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </button>
            )}
          </div>
        </div>
        
        {isImageMode && featureFlags.imageGeneration && (
          <div className="pt-2 px-2 transition-all duration-300 animate-fade-in">
            <div className="border-t border-cyan-500/20 pt-2 flex justify-center items-center gap-2">
              <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-widest mr-2">Aspect Ratio</span>
              {aspectRatios.map(ratio => (
                <button
                  key={ratio.id}
                  onClick={() => onAspectRatioChange(ratio.id)}
                  title={ratio.label}
                  className={`p-2 rounded-lg transition-all ${
                    aspectRatio === ratio.id 
                      ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-600/20' 
                      : 'bg-cyan-500/5 text-cyan-500 hover:bg-cyan-500/10 hover:text-cyan-300'
                  }`}
                >
                  <div className="w-5 h-5 fill-current">
                    {ratio.icon}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
      
      <div className="flex justify-between mt-3 px-2 opacity-30">
         <div className="flex items-center space-x-1">
            <div className={`h-1 w-1 rounded-full ${isImageMode && featureFlags.imageGeneration ? 'bg-cyan-500 animate-pulse' : 'bg-accent'}`}></div>
            <span className="text-[7px] font-black text-text-tertiary uppercase tracking-[0.2em]">{isImageMode && featureFlags.imageGeneration ? 'SIGHT PROTOCOL: STANDBY' : 'NEURAL LINK: ENCRYPTED'}</span>
         </div>
         <span className="text-[7px] font-black text-text-tertiary uppercase tracking-[0.2em]">
           {isWorking ? 'PROCESSING DATA STREAM...' : 'SYSTEM READY'}
         </span>
      </div>
    </div>
  );
};