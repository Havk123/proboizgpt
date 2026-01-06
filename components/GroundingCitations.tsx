
import React from 'react';
import { Citation } from '../types';

interface GroundingCitationsProps {
  citations: Citation[];
}

export const GroundingCitations: React.FC<GroundingCitationsProps> = ({ citations }) => {
  return (
    <div className="mt-2 max-w-lg lg:max-w-2xl">
      <h4 className="text-xs font-semibold text-gray-400 mb-1">Sources:</h4>
      <ol className="list-decimal list-inside space-y-1">
        {citations.map((citation, index) => (
          <li key={citation.uri + index} className="text-xs text-blue-400 truncate">
            <a
              href={citation.uri}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline"
              title={citation.title}
            >
              {citation.title || new URL(citation.uri).hostname}
            </a>
          </li>
        ))}
      </ol>
    </div>
  );
};
