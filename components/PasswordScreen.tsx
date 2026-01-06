
import React, { useState, useEffect, useRef } from 'react';

interface PasswordScreenProps {
  onSuccess: () => void;
}

const UNIVERSAL_PASSWORD = 'genius2012';
const MAX_ATTEMPTS = 3;
const LOCKOUT_DURATION = 60000;

export const PasswordScreen: React.FC<PasswordScreenProps> = ({ onSuccess }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockoutEndTime, setLockoutEndTime] = useState<number | null>(null);
  const [remainingTime, setRemainingTime] = useState(0);
  
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    if (lockoutEndTime) {
      intervalRef.current = window.setInterval(() => {
        const timeLeft = Math.max(0, Math.round((lockoutEndTime - Date.now()) / 1000));
        setRemainingTime(timeLeft);
        if (timeLeft === 0) {
          clearInterval(intervalRef.current!);
          setLockoutEndTime(null);
          setFailedAttempts(0);
          setError('');
        }
      }, 1000);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [lockoutEndTime]);


  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (lockoutEndTime && Date.now() < lockoutEndTime) return;

    if (password === UNIVERSAL_PASSWORD) {
      onSuccess();
    } else {
      const newFailedAttempts = failedAttempts + 1;
      setFailedAttempts(newFailedAttempts);
      if (newFailedAttempts >= MAX_ATTEMPTS) {
        const endTime = Date.now() + LOCKOUT_DURATION;
        setLockoutEndTime(endTime);
        setRemainingTime(Math.round(LOCKOUT_DURATION / 1000));
        setError(`Access Denied. Terminal Locked.`);
      } else {
        setError('Incorrect authority code.');
      }
    }
  };
  
  const isLocked = lockoutEndTime !== null && Date.now() < lockoutEndTime;

  return (
    <div className="bg-[#050505] text-gray-100 min-h-screen flex flex-col items-center justify-center font-sans p-6 selection:bg-blue-500/30">
      <div className="w-full max-w-sm text-center">
        <div className="mb-12">
           <h1 className="text-3xl font-black text-white tracking-[0.4em] uppercase">ProGPT</h1>
           <div className="h-0.5 w-16 bg-blue-600 mx-auto mt-2"></div>
           <p className="text-[10px] text-gray-500 font-bold uppercase tracking-[0.2em] mt-4">Authorized Personnel Only</p>
        </div>

        <div className="bg-[#111] p-8 rounded-3xl shadow-[0_0_50px_rgba(0,0,0,0.5)] border border-white/5">
          <h2 className="text-xl font-bold text-white mb-6 uppercase tracking-wider">Interface Unlock</h2>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="relative">
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Authority Key..."
                className="w-full bg-[#0a0a0a] border border-white/10 rounded-xl p-4 text-white text-center font-mono placeholder-gray-700 focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/20 disabled:opacity-30 transition-all"
                disabled={isLocked}
              />
              {isLocked && <div className="absolute inset-0 bg-red-500/5 border border-red-500/20 rounded-xl animate-pulse"></div>}
            </div>

            {error && (
              <p className={`text-xs font-black uppercase tracking-widest ${isLocked ? 'text-red-500' : 'text-yellow-500'}`}>
                {isLocked ? `Locked: ${remainingTime}s` : error}
              </p>
            )}

            <button
              type="submit"
              disabled={isLocked}
              className="w-full bg-blue-600 text-white font-black py-4 rounded-xl hover:bg-blue-500 active:scale-95 transition-all shadow-xl shadow-blue-600/20 disabled:bg-gray-800 disabled:shadow-none disabled:text-gray-600 uppercase text-xs tracking-[0.2em]"
            >
              {isLocked ? 'Unauthorized' : 'Enter Neural Link'}
            </button>
          </form>
        </div>
        
        <p className="mt-12 text-[9px] text-gray-600 font-bold uppercase tracking-widest">Dev: Arnav Kumar // Secure Layer v2.0</p>
      </div>
    </div>
  );
};
