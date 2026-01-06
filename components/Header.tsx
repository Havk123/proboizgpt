
import React from 'react';
import { Status } from '../types';

interface HeaderProps {
  status: Status;
  personalityName: string;
  onSettingsClick: () => void;
  userImage: string | null;
  isSpeaking: boolean;
}

export const Header: React.FC<HeaderProps> = ({ 
  status, personalityName, onSettingsClick, userImage, isSpeaking
}) => {
  return (
    <header className="sticky top-0 z-50 flex items-center justify-between px-6 py-4 bg-background/95 backdrop-blur-md border-b border-border-primary shadow-[0_4px_30px_rgba(0,0,0,0.5)]">
      <div className="flex items-center space-x-6">
        <div className="flex flex-col">
          <h1 className="text-sm font-black text-text-primary tracking-[0.3em] uppercase">
            ProGPT
          </h1>
          <div className="h-[1px] w-full bg-accent/50 mt-1 shadow-[0_0_8px_var(--accent)]"></div>
        </div>
        
        <div className="flex items-center space-x-2 bg-accent-subtle px-3 py-1 rounded-md border border-accent-border">
          <div className={`h-1.5 w-1.5 rounded-full ${status === Status.Thinking ? 'bg-yellow-500 animate-pulse' : 'bg-accent'}`}></div>
          <span className="text-[9px] font-bold text-accent-text uppercase tracking-widest">
            {personalityName}
          </span>
        </div>
      </div>

      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-3 pr-4 border-r border-border-primary hidden lg:flex">
          <div className="text-right">
            <p className="text-[9px] font-bold text-text-tertiary uppercase tracking-tighter">System Authority</p>
            <p className="text-[9px] font-medium text-accent-text/80">AUTHENTICATED</p>
          </div>
          <div className="flex space-x-0.5">
            {[1, 2, 3, 4].map(i => <div key={i} className={`h-3 w-0.5 rounded-full ${isSpeaking ? 'bg-accent-text' : 'bg-accent/30'}`}></div>)}
          </div>
        </div>

        <button 
          onClick={onSettingsClick}
          className="relative group p-0.5"
        >
          <div className="h-9 w-9 rounded-lg bg-background-secondary border border-border-primary flex items-center justify-center group-hover:border-accent-border transition-all overflow-hidden shadow-inner">
            {userImage ? (
              <img src={userImage} alt="User" className="h-full w-full object-cover opacity-90 group-hover:opacity-100 transition-opacity" />
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-text-tertiary group-hover:text-accent-text transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
              </svg>
            )}
          </div>
        </button>
      </div>
    </header>
  );
};
