
import React from 'react';

interface EdgeLightingProps {
  isVisible: boolean;
}

export const EdgeLighting: React.FC<EdgeLightingProps> = ({ isVisible }) => {
  if (!isVisible) return null;

  return (
    <div 
      className="pointer-events-none fixed inset-0 z-[999]"
      style={{
        animation: 'edge-lighting-fade 3s ease-in-out forwards'
      }}
      aria-hidden="true"
    />
  );
};
