import React from 'react';

interface VoiceAnimationProps {
  isVisible: boolean;
}

export const VoiceAnimation: React.FC<VoiceAnimationProps> = ({ isVisible }) => {
  if (!isVisible) {
    return null;
  }

  const ringStyle: React.CSSProperties = {
    animation: 'wave 4s cubic-bezier(0.36, 0.11, 0.89, 0.32) infinite',
    transformOrigin: 'center',
  };

  return (
    <div className="fixed inset-0 bg-[#050505]/95 z-[100] flex items-center justify-center backdrop-blur-md transition-all duration-500" aria-hidden="true">
      <div className="relative w-80 h-80 flex items-center justify-center">
        {/* Background glow for the entire HUD area */}
        <div className="absolute w-96 h-96 bg-cyan-500/5 blur-[120px] rounded-full animate-pulse"></div>
        
        {/* Central static glowing orb */}
        <div className="absolute w-20 h-20 bg-cyan-600 rounded-full shadow-[0_0_30px_theme(colors.cyan.500),0_0_60px_theme(colors.cyan.700/0.5)] z-20 flex items-center justify-center">
           <div className="w-16 h-16 bg-cyan-400/20 rounded-full animate-pulse border border-cyan-300/30"></div>
        </div>
        
        {/* Outward pulsing cyan waves - Staggered for more complexity */}
        <div 
          className="absolute w-full h-full rounded-full border border-cyan-500/60" 
          style={{ ...ringStyle, animationDelay: '0s' }}
        ></div>
        <div 
          className="absolute w-full h-full rounded-full border border-cyan-400/40" 
          style={{ ...ringStyle, animationDelay: '1s' }}
        ></div>
        <div 
          className="absolute w-full h-full rounded-full border border-cyan-300/30" 
          style={{ ...ringStyle, animationDelay: '2s' }}
        ></div>
        <div 
          className="absolute w-full h-full rounded-full border border-cyan-200/20" 
          style={{ ...ringStyle, animationDelay: '3s' }}
        ></div>

        {/* HUD UI Elements */}
        <div className="absolute w-[8rem] h-[8rem] border border-dashed border-cyan-500/20 rounded-full animate-[spin_20s_linear_infinite]"></div>
        <div className="absolute w-[9rem] h-[9rem] border-t border-b border-cyan-400/30 rounded-full animate-[spin_8s_linear_infinite_reverse]"></div>

        <div className="absolute bottom-[-40px] flex flex-col items-center space-y-2">
          <span className="font-black text-cyan-400 text-xs tracking-[0.5em] uppercase z-10 animate-pulse">
            Terminal Listening
          </span>
          <div className="flex space-x-1">
             {[0, 1, 2, 3].map(i => (
               <div key={i} className="w-1 h-3 bg-cyan-500/40 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.15}s` }}></div>
             ))}
          </div>
        </div>
      </div>
    </div>
  );
};