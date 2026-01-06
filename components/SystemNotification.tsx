
import React, { useEffect, useState } from 'react';

interface SystemNotificationProps {
  id: number;
  message: string;
  icon: string;
  onDismiss: (id: number) => void;
}

export const SystemNotification: React.FC<SystemNotificationProps> = ({ id, message, icon, onDismiss }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Animate in
    const inTimer = setTimeout(() => setIsVisible(true), 10);
    
    // Animate out and dismiss
    const outTimer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(() => onDismiss(id), 300); // Wait for animation to finish
    }, 4000);

    return () => {
      clearTimeout(inTimer);
      clearTimeout(outTimer);
    };
  }, [id, onDismiss]);

  return (
    <div 
      className={`w-full max-w-sm bg-[#1a1a1a]/80 backdrop-blur-md border border-white/10 rounded-xl shadow-2xl flex items-center p-4 transition-all duration-300 ease-in-out ${isVisible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'}`}
    >
      <div className="text-2xl mr-4">{icon}</div>
      <div className="flex-1">
        <p className="text-sm font-bold text-white">System Command</p>
        <p className="text-xs text-gray-400">{message}</p>
      </div>
    </div>
  );
};
