
import React from 'react';
import { FeatureFlags } from '../types';

interface HomeViewProps {
  aiName: string;
  userName: string;
  onSuggestionClick: (text: string, tools?: any) => void;
  featureFlags: FeatureFlags;
}

// FIX: Define explicit types for suggestion items and groups to resolve type inference issues.
interface SuggestionTools {
  deviceControl?: boolean;
  isImageMode?: boolean;
  deepResearch?: boolean;
  webSearch?: boolean;
  study?: boolean;
  thinking?: boolean;
  quiz?: boolean;
}

interface SuggestionItem {
  title: string;
  text: string;
  tools: SuggestionTools;
}

interface SuggestionGroup {
  category: string;
  items: SuggestionItem[];
}

const suggestionGroups: SuggestionGroup[] = [
  {
    category: "Device Control",
    items: [
      { title: "Change Theme", text: "Switch the interface to light mode.", tools: { deviceControl: true } },
      { title: "Browse Web", text: "Open google.com in a new tab for me.", tools: { deviceControl: true } },
      { title: "Set Timer", text: "Set a timer for 25 minutes for a pomodoro session.", tools: { deviceControl: true } },
    ]
  },
  {
    category: "Neural Synthesis",
    items: [
      { title: "Generate Visual", text: "Create image: A high-fidelity cinematic shot of a futuristic metropolis on Mars with dust storms and domes.", tools: { isImageMode: true } },
      { title: "Style Synthesis", text: "Create image: A portrait of a robot in the style of Van Gogh's Starry Night with thick brushstrokes.", tools: { isImageMode: true } },
      { title: "Concept Render", text: "Create image: An abstract representation of artificial intelligence thinking, with neural pathways and light pulses.", tools: { isImageMode: true } },
    ]
  },
  {
    category: "Strategic Analysis",
    items: [
      { title: "Deep Research", text: "Execute deep research: Provide a detailed report on the evolution of quantum computing architectures from 2020 to present.", tools: { deepResearch: true, webSearch: true } },
      { title: "Study Protocol", text: "Learn a new concept: Explain the fundamentals of astrophysics as if I were a medieval knight.", tools: { study: true, thinking: true } },
      { title: "Training Quiz", text: "Create a quiz: Test my knowledge on world geography, specifically focusing on islands and mountain ranges.", tools: { quiz: true } },
    ]
  }
];

export const HomeView: React.FC<HomeViewProps> = ({ aiName, userName, onSuggestionClick, featureFlags }) => {

  const filteredSuggestionGroups = suggestionGroups.map(group => {
    const newGroup = { ...group };
    newGroup.items = group.items.filter(item => {
        if (item.tools?.deviceControl && !featureFlags.deviceControl) return false;
        if (item.tools?.isImageMode && !featureFlags.imageGeneration) return false;
        if ((item.tools?.webSearch || item.tools?.deepResearch) && !featureFlags.webSearch) return false;
        return true;
    });
    return newGroup;
  }).filter(group => group.items.length > 0);

  return (
    <div className="h-full flex flex-col justify-start max-w-4xl mx-auto pt-10 pb-20 space-y-12 animate-fade-in">
      {/* System Status Header */}
      <div className="border-l-2 border-accent pl-6 space-y-2">
        <h2 className="text-2xl md:text-4xl font-black text-text-primary tracking-tight uppercase">
          Neural Link Active, <span className="text-accent">{userName}</span>
        </h2>
        <div className="flex items-center space-x-4">
          <p className="text-[10px] font-bold text-text-tertiary uppercase tracking-[0.4em]">PROGPT NEURAL CORE // STANDBY</p>
          <div className="h-[1px] flex-1 bg-border-secondary"></div>
        </div>
      </div>

      {/* Suggestion Protocol Grid */}
      <div className="space-y-10">
        {filteredSuggestionGroups.map((group, groupIdx) => (
          <div key={groupIdx} className="space-y-4">
            <h3 className="text-[10px] font-black text-text-tertiary uppercase tracking-[0.3em] px-2">{group.category}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {group.items.map((s, i) => (
                <button
                  key={i}
                  onClick={() => {
                    const tools = s.tools || {};
                    onSuggestionClick(s.text, tools);
                  }}
                  className="group relative p-6 bg-background-secondary border border-border-secondary rounded-3xl hover:border-accent-border hover:bg-background-tertiary transition-all text-left shadow-2xl overflow-hidden"
                >
                  <div className="absolute top-0 left-0 w-1 h-full bg-accent/20 group-hover:bg-accent transition-colors"></div>
                  <div className="relative z-10">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[9px] font-black text-accent-text uppercase tracking-widest">{s.title}</span>
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 text-text-tertiary group-hover:text-accent transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                      </svg>
                    </div>
                    <p className="text-xs text-text-secondary font-medium leading-relaxed group-hover:text-text-primary transition-colors">{s.text}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Environmental Data / HUD readout */}
      <div className="mt-auto grid grid-cols-3 gap-8 pt-12 border-t border-border-secondary opacity-40">
        <div>
          <p className="text-[9px] font-black text-text-tertiary uppercase tracking-widest mb-1">Authorization</p>
          <div className="flex items-center space-x-2">
            <div className="h-1.5 w-1.5 rounded-full bg-green-500"></div>
            <p className="text-[10px] font-bold text-accent-text">SECURE LINK</p>
          </div>
        </div>
        <div>
          <p className="text-[9px] font-black text-text-tertiary uppercase tracking-widest mb-1">Latency</p>
          <p className="text-[10px] font-bold text-accent-text">OPTIMIZED</p>
        </div>
        <div>
          <p className="text-[9px] font-black text-text-tertiary uppercase tracking-widest mb-1">Encryption</p>
          <p className="text-[10px] font-bold text-accent-text">ACTIVE [AES-256]</p>
        </div>
      </div>
    </div>
  );
};
