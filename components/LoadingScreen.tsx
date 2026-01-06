
import React from 'react';

export const LoadingScreen: React.FC = () => {
  return (
    <div className="bg-[#050505] text-gray-100 min-h-screen flex flex-col items-center justify-center font-sans overflow-hidden">
      <div className="relative flex flex-col items-center">
        <div className="absolute -inset-20 bg-blue-500/5 blur-[80px] rounded-full animate-pulse"></div>
        <div className="relative mb-10">
          <h1 className="text-4xl font-black text-white tracking-[0.4em] uppercase">ProGPT</h1>
          <div className="h-1 w-full bg-blue-600/20 mt-2 relative overflow-hidden">
             <div className="absolute inset-0 bg-blue-500 w-1/2 animate-[loading_1.5s_ease-in-out_infinite]"></div>
          </div>
        </div>
        
        <div className="w-12 h-12 border-2 border-blue-500/10 border-t-blue-500 rounded-full animate-spin"></div>
        <div className="mt-8 space-y-1 text-center">
           <p className="text-[10px] font-black text-blue-500 uppercase tracking-[0.3em]">Neural Interface Booting</p>
           <p className="text-[10px] font-bold text-gray-600 uppercase tracking-widest animate-pulse">Establishing Secure Satellite Link...</p>
        </div>
      </div>

      <style>{`
        @keyframes loading {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(200%); }
        }
      `}</style>
    </div>
  );
};
