import React from 'react';

interface AttachmentPreviewProps {
  file: File;
  onRemove: () => void;
}

export const AttachmentPreview: React.FC<AttachmentPreviewProps> = ({ file, onRemove }) => {
  return (
    <div className="mb-2 p-2 bg-gray-700/50 rounded-lg border border-gray-600 flex items-center justify-between animate-fade-in-up">
      <div className="flex items-center space-x-2 overflow-hidden">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
        </svg>
        <span className="text-sm text-gray-300 truncate" title={file.name}>
          {file.name}
        </span>
      </div>
      <button
        onClick={onRemove}
        className="p-1 rounded-full text-gray-400 hover:bg-gray-600 hover:text-white transition-colors"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
};
