
import React, { useState } from 'react';
import { Personality, VoiceOption, Verbosity, FeatureFlags, UserMemoryItem } from '../types';

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  personalities: Personality[];
  currentPersonality: Personality;
  onPersonalityChange: (personality: Personality) => void;
  voices: VoiceOption[];
  currentVoice: VoiceOption | null;
  onVoiceChange: (voice: VoiceOption) => void;
  verbosity: Verbosity;
  onVerbosityChange: (verbosity: Verbosity) => void;
  userName: string;
  onUserNameChange: (name: string) => void;
  aiName: string;
  onAiNameChange: (name: string) => void;
  voiceGender: 'any' | 'male' | 'female';
  onVoiceGenderChange: (gender: 'any' | 'male' | 'female') => void;
  userImage: string | null;
  onUserImageChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  isAnimationEnabled: boolean;
  onAnimationToggle: () => void;
  featureFlags: FeatureFlags;
  onFeatureFlagsChange: (flags: Partial<FeatureFlags>) => void;
  userMemory: UserMemoryItem[];
  onAddMemory: () => void;
  onUpdateMemory: (id: string, key: string, value: string) => void;
  onDeleteMemory: (id: string) => void;
  onStartRecognition: () => void;
}

type SettingsTab = 'core' | 'features' | 'memory' | 'interface';

const ControlGroup: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div className="space-y-2">
    <label className="text-xs font-bold uppercase tracking-widest text-accent-text/80 px-1">{label}</label>
    <div className="bg-background-secondary border border-border-secondary rounded-xl overflow-hidden">
      {children}
    </div>
  </div>
);

const VerbosityToggle: React.FC<{
  current: Verbosity;
  onChange: (v: Verbosity) => void;
}> = ({ current, onChange }) => {
  const options: { id: Verbosity; label: string }[] = [
    { id: 'concise', label: 'Brief' },
    { id: 'normal', label: 'Auto' },
    { id: 'detailed', label: 'Full' },
  ];
  return (
    <div className="flex p-1 space-x-1">
      {options.map(opt => (
        <button
          key={opt.id}
          onClick={() => onChange(opt.id)}
          className={`flex-1 text-center py-2 rounded-lg text-xs font-semibold transition-all duration-200 ${
            current === opt.id
              ? 'bg-accent text-white shadow-lg shadow-accent/20'
              : 'text-text-secondary hover:text-text-primary hover:bg-border-primary'
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
};

const ToggleSwitch: React.FC<{ 
  label: string; 
  description: string; 
  enabled: boolean; 
  onToggle: () => void; 
}> = ({ label, description, enabled, onToggle }) => (
    <div className="flex items-center justify-between p-4">
        <div>
            <p className="text-sm font-bold text-text-primary">{label}</p>
            <p className="text-xs text-text-secondary">{description}</p>
        </div>
        <button
            onClick={onToggle}
            className={`relative h-5 w-10 rounded-full transition-colors ${enabled ? 'bg-accent' : 'bg-background-tertiary'}`}
        >
            <div className={`absolute top-1 h-3 w-3 rounded-full bg-white transition-all ${enabled ? 'left-6' : 'left-1'}`} />
        </button>
    </div>
);

const TabButton: React.FC<{
    label: string;
    isActive: boolean;
    onClick: () => void;
}> = ({ label, isActive, onClick }) => (
    <button
        onClick={onClick}
        className={`flex-1 pb-2 text-xs font-black uppercase tracking-widest border-b-2 transition-all ${
            isActive ? 'border-accent text-accent-text' : 'border-transparent text-text-tertiary hover:text-text-secondary'
        }`}
    >
        {label}
    </button>
);


export const SettingsPanel: React.FC<SettingsPanelProps> = ({
  isOpen, onClose, personalities, currentPersonality, onPersonalityChange,
  voices, currentVoice, onVoiceChange, verbosity, onVerbosityChange,
  userName, onUserNameChange, aiName, onAiNameChange,
  voiceGender, onVoiceGenderChange,
  userImage, onUserImageChange, isAnimationEnabled, onAnimationToggle,
  featureFlags, onFeatureFlagsChange,
  userMemory, onAddMemory, onUpdateMemory, onDeleteMemory,
  onStartRecognition,
}) => {
  const [activeTab, setActiveTab] = useState<SettingsTab>('core');

  if (!isOpen) return null;

  const renderContent = () => {
    switch (activeTab) {
      case 'core':
        return (
          <div className="space-y-8">
            <ControlGroup label="Identity">
              <div className="p-4 space-y-4">
                <div className="flex items-center space-x-4">
                  <div className="relative group">
                    <div className="h-16 w-16 rounded-2xl bg-accent-subtle border border-accent-border flex items-center justify-center overflow-hidden">
                      {userImage ? (
                        <img src={userImage} alt="User" className="h-full w-full object-cover" />
                      ) : (
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-accent-text" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                        </svg>
                      )}
                    </div>
                    <label className="absolute -bottom-1 -right-1 bg-accent rounded-lg p-1.5 cursor-pointer hover:scale-110 transition-transform shadow-lg border border-background">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                      <input type="file" accept="image/*" className="hidden" onChange={onUserImageChange} />
                    </label>
                  </div>
                  <div className="flex-1 space-y-3">
                    <div>
                      <span className="text-[10px] text-text-tertiary font-bold uppercase">Authorized Master</span>
                      <input
                        type="text"
                        value={userName}
                        onChange={(e) => onUserNameChange(e.target.value)}
                        className="w-full bg-transparent border-b border-border-primary py-1 text-sm font-medium focus:border-accent focus:outline-none text-text-primary"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-text-tertiary font-bold uppercase">AI Designation</span>
                      <input
                        type="text"
                        value={aiName}
                        placeholder={currentPersonality.name}
                        onChange={(e) => onAiNameChange(e.target.value)}
                        className="w-full bg-transparent border-b border-border-primary py-1 text-sm font-medium focus:border-accent focus:outline-none text-text-primary"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </ControlGroup>

            <ControlGroup label="Assistant Protocols">
              <div className="divide-y divide-border-secondary">
                {personalities.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => onPersonalityChange(p)}
                    className={`w-full text-left p-4 transition-all flex items-center space-x-4 ${
                      currentPersonality.id === p.id ? 'bg-accent-subtle border-l-2 border-accent' : 'hover:bg-border-primary border-l-2 border-transparent'
                    }`}
                  >
                    <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${currentPersonality.id === p.id ? 'bg-accent text-white' : 'bg-background-tertiary text-text-tertiary'}`}>
                      <p.icon className="h-5 w-5" />
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-start">
                        <p className="text-sm font-bold text-text-primary">{p.name}</p>
                        <span className="text-[8px] bg-accent-subtle text-accent-text px-1.5 py-0.5 rounded border border-accent-border uppercase font-black">
                          {p.model.includes('pro') ? 'Ultra' : p.model.includes('lite') ? 'Lite' : 'Turbo'}
                        </span>
                      </div>
                      <p className="text-[10px] text-text-secondary leading-tight mt-1">{p.description}</p>
                    </div>
                  </button>
                ))}
              </div>
            </ControlGroup>
             <ControlGroup label="Neural Output">
             <div className="p-4 space-y-4">
                <div>
                  <span className="text-[10px] text-text-tertiary font-bold uppercase mb-2 block">Voice Matrix</span>
                  <div className="flex p-1 bg-border-secondary rounded-lg">
                    {(['any', 'male', 'female'] as const).map(g => (
                      <button
                        key={g}
                        onClick={() => onVoiceGenderChange(g)}
                        className={`flex-1 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-wider transition-all ${
                          voiceGender === g ? 'bg-accent text-white' : 'text-text-tertiary hover:text-text-secondary'
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <span className="text-[10px] text-text-tertiary font-bold uppercase mb-2 block">Voice Selection</span>
                  <select
                    value={currentVoice?.name || ''}
                    onChange={(e) => {
                      const selected = voices.find((v) => v.name === e.target.value);
                      if (selected) onVoiceChange(selected);
                    }}
                    className="w-full bg-background-tertiary border border-border-primary rounded-lg p-2 text-xs font-medium text-text-primary focus:outline-none focus:ring-1 focus:ring-accent"
                  >
                    {voices.map((v) => <option key={v.name} value={v.name}>{v.name}</option>)}
                  </select>
                </div>
                <VerbosityToggle current={verbosity} onChange={onVerbosityChange} />
             </div>
          </ControlGroup>
          </div>
        );
      case 'features':
         return (
             <ControlGroup label="Advanced Features">
              <div className="divide-y divide-border-secondary">
                  <ToggleSwitch 
                      label="Device Control"
                      description="Allow AI to control apps, timers, and themes."
                      enabled={featureFlags.deviceControl}
                      onToggle={() => onFeatureFlagsChange({ deviceControl: !featureFlags.deviceControl })}
                  />
                  <ToggleSwitch 
                      label="Web Search & Research"
                      description="Allow AI to access live web data."
                      enabled={featureFlags.webSearch}
                      onToggle={() => onFeatureFlagsChange({ webSearch: !featureFlags.webSearch })}
                  />
                  <ToggleSwitch 
                      label="Image Generation"
                      description="Enable AI visual synthesis capabilities."
                      enabled={featureFlags.imageGeneration}
                      onToggle={() => onFeatureFlagsChange({ imageGeneration: !featureFlags.imageGeneration })}
                  />
              </div>
          </ControlGroup>
         );
      case 'memory':
        return (
            <ControlGroup label="User Memory Bank">
                <div className="p-4 space-y-3">
                    <p className="text-xs text-text-secondary px-1 pb-2">Store key facts for the AI to remember about you and your preferences.</p>
                    {userMemory.map(item => (
                        <div key={item.id} className="flex items-center space-x-2 bg-background-tertiary p-2 rounded-lg">
                            <input
                                type="text"
                                placeholder="Key (e.g., 'Coffee')"
                                value={item.key}
                                onChange={(e) => onUpdateMemory(item.id, e.target.value, item.value)}
                                className="flex-1 bg-background text-xs p-2 rounded-md border border-border-primary focus:outline-none focus:border-accent"
                            />
                             <input
                                type="text"
                                placeholder="Value (e.g., 'Black, no sugar')"
                                value={item.value}
                                onChange={(e) => onUpdateMemory(item.id, item.key, e.target.value)}
                                className="flex-1 bg-background text-xs p-2 rounded-md border border-border-primary focus:outline-none focus:border-accent"
                            />
                            <button onClick={() => onDeleteMemory(item.id)} className="p-2 text-text-tertiary hover:text-red-500">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                            </button>
                        </div>
                    ))}
                    <button
                        onClick={onAddMemory}
                        className="w-full mt-2 py-2 text-xs font-bold text-accent-text bg-accent-subtle hover:bg-accent-subtle/50 border border-accent-border rounded-lg transition-colors"
                    >
                        + Add Memory Item
                    </button>
                    <button
                        onClick={onStartRecognition}
                        className="w-full mt-2 py-2 text-xs font-bold text-accent-text bg-accent-subtle hover:bg-accent-subtle/50 border border-accent-border rounded-lg transition-colors"
                    >
                        🚀 Initiate Family Recognition
                    </button>
                </div>
            </ControlGroup>
        );
      case 'interface':
        return (
          <div className="space-y-8">
            <ControlGroup label="Interface">
                <div className="divide-y divide-border-secondary">
                  <ToggleSwitch 
                      label="Neural HUD"
                      description="Enable wave visualization during listening."
                      enabled={isAnimationEnabled}
                      onToggle={onAnimationToggle}
                  />
                  <ToggleSwitch 
                      label="Wake Word Detection"
                      description="Say 'ProGPT' to activate voice input."
                      enabled={featureFlags.wakeWordDetection}
                      onToggle={() => onFeatureFlagsChange({ wakeWordDetection: !featureFlags.wakeWordDetection })}
                  />
                </div>
            </ControlGroup>
          </div>
        );
      default:
        return null;
    }
  }

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100] flex justify-end" onClick={onClose}>
      <div
        className="h-full w-full max-w-md bg-background border-l border-border-primary shadow-2xl p-8 flex flex-col animate-slide-in-right"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-black text-text-primary tracking-tight">PROGPT CONFIG</h2>
            <div className="h-1 w-8 bg-accent mt-1"></div>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-border-primary text-text-secondary transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex border-b border-border-primary mb-8">
            <TabButton label="Core" isActive={activeTab === 'core'} onClick={() => setActiveTab('core')} />
            <TabButton label="Memory" isActive={activeTab === 'memory'} onClick={() => setActiveTab('memory')} />
            <TabButton label="Features" isActive={activeTab === 'features'} onClick={() => setActiveTab('features')} />
            <TabButton label="Interface" isActive={activeTab === 'interface'} onClick={() => setActiveTab('interface')} />
        </div>

        <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
            {renderContent()}
        </div>

        <div className="mt-auto pt-8 border-t border-border-secondary">
          <p className="text-[10px] text-center text-text-tertiary font-bold tracking-[0.2em] uppercase">ProGPT Neural Systems // SECURE LINK</p>
        </div>
      </div>
    </div>
  );
};
