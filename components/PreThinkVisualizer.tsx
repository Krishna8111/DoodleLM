import React, { useEffect, useState } from 'react';
import { GitBranch, Sparkles, BrainCircuit } from 'lucide-react';

interface Props {
  suggestions: string[];
  isVisible: boolean;
}

const PreThinkVisualizer: React.FC<Props> = ({ suggestions, isVisible }) => {
  const [nodes, setNodes] = useState<{id: number, text: string, x: number, y: number}[]>([]);

  useEffect(() => {
    if (suggestions.length > 0) {
      // Simulate node positions for "branching" effect
      const newNodes = suggestions.slice(0, 3).map((s, i) => ({
        id: i,
        text: s,
        x: 20 + (i * 30), // Simple staggered layout
        y: 0
      }));
      setNodes(newNodes);
    }
  }, [suggestions]);

  if (!isVisible || suggestions.length === 0) return null;

  return (
    <div className="absolute bottom-full left-0 w-full mb-4 px-8 pointer-events-none z-10">
      <div className="glass-material rounded-xl p-3 border border-blue-500/20 shadow-[0_0_20px_rgba(59,130,246,0.15)] animate-fadeIn">
         <div className="flex items-center gap-2 mb-2 border-b border-white/5 pb-1">
             <BrainCircuit size={14} className="text-blue-400" />
             <span className="text-[10px] font-mono text-blue-300 uppercase tracking-wider">Neural Prediction Active</span>
         </div>
         
         <div className="flex flex-col gap-2 relative">
             {/* Connector Line */}
             <div className="absolute left-[7px] top-2 bottom-2 w-[1px] bg-gradient-to-b from-blue-500/50 to-transparent"></div>

             {nodes.map((node, i) => (
               <div key={i} className="flex items-center gap-3 animate-slideUp" style={{ animationDelay: `${i * 0.1}s` }}>
                  <div className="relative z-10 w-3.5 h-3.5 rounded-full bg-[#0e0e0e] border border-blue-500/50 flex items-center justify-center">
                     <div className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse"></div>
                  </div>
                  <div className="flex-1 bg-white/5 rounded-md px-3 py-1.5 text-xs text-gray-300 border border-white/5 flex justify-between items-center">
                      <span className="truncate max-w-[200px]">{node.text}</span>
                      <span className="text-[9px] text-gray-600 font-mono">{(0.98 - (i * 0.12)).toFixed(2)}</span>
                  </div>
               </div>
             ))}
         </div>
      </div>
    </div>
  );
};

export default PreThinkVisualizer;