
import React from 'react';

interface Props {
  isVisible: boolean;
  complexityScore?: number;
}

const ThinkingVisualizer: React.FC<Props> = ({ isVisible }) => {
  if (!isVisible) return null;

  return (
    <div className="flex gap-4 items-start animate-fade-in mt-2 mb-6">
       {/* Doodle Avatar Placeholder for Thinking State */}
       <div className="w-8 h-8 rounded-full bg-[#1E1F20] flex items-center justify-center border border-white/5">
           <img 
              src="https://www.gstatic.com/lamda/images/gemini_sparkle_v002_d4735304ff6292a690345.svg" 
              alt="Thinking" 
              className="w-5 h-5 animate-pulse"
           />
       </div>
       
       <div className="flex flex-col gap-2">
           <div className="flex items-center gap-2">
               <span className="text-sm font-medium text-gray-400">Doodle</span>
               <span className="text-xs text-blue-400 bg-blue-500/10 px-1.5 py-0.5 rounded animate-pulse">Thinking...</span>
           </div>
           
           {/* Shimmering Skeleton Line */}
           <div className="w-64 h-8 rounded-lg thinking-shimmer animate-shimmer"></div>
       </div>
    </div>
  );
};

export default ThinkingVisualizer;
