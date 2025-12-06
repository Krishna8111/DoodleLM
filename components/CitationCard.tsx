import React from 'react';
import { GroundingSource } from '../types';
import { Link2 } from 'lucide-react';

interface Props {
  citations: GroundingSource[];
}

const CitationCard: React.FC<Props> = ({ citations }) => {
  if (!citations || citations.length === 0) return null;

  return (
    <div className="mt-4">
      <div className="flex flex-wrap gap-2">
        {citations.map((source, index) => (
          <a
            key={index}
            href={source.uri}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center space-x-2 bg-gemini-surface hover:bg-gemini-surfaceHover border border-transparent rounded-full px-3 py-1.5 transition-colors max-w-full"
          >
            <div className="bg-white/10 p-1 rounded-full">
               <img 
                 src={`https://www.google.com/s2/favicons?domain=${new URL(source.uri).hostname}&sz=32`} 
                 alt="" 
                 className="w-3 h-3 opacity-70"
                 onError={(e) => {
                   (e.target as HTMLImageElement).style.display = 'none';
                 }}
               />
            </div>
            <span className="text-xs text-gemini-secondary truncate max-w-[180px]">
              {source.title}
            </span>
            <Link2 size={10} className="text-gemini-secondary" />
          </a>
        ))}
      </div>
    </div>
  );
};

export default CitationCard;