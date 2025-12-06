
import React from 'react';
import { X, Mic, PhoneOff } from 'lucide-react';

interface Props {
  isOpen: boolean;
  transcript: string;
  onClose: () => void;
  isActiveLive?: boolean;
  visualLevel?: number;
}

const ListeningOverlay: React.FC<Props> = ({ isOpen, transcript, onClose, isActiveLive, visualLevel = 0 }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#131314] flex flex-col items-center justify-between animate-fade-in text-white">
      
      <div className="w-full flex justify-between p-6">
          <button onClick={onClose}><X size={24} className="text-gray-400"/></button>
          <span className="text-sm font-medium text-gray-400">Doodle Live</span>
          <div className="w-6"></div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center w-full max-w-lg text-center px-6">
           <div className="mb-12 min-h-[100px] flex items-end justify-center">
               <p className="text-2xl font-medium text-white/90 leading-relaxed">
                   {transcript || (isActiveLive ? "Listening..." : "Connecting...")}
               </p>
           </div>

           {/* Gemini Blobs */}
           <div className="relative w-64 h-64 flex items-center justify-center">
               <div className="absolute w-48 h-48 bg-blue-500 rounded-full blur-[60px] opacity-40 mix-blend-screen animate-pulse" 
                    style={{ transform: `scale(${1 + visualLevel})` }}></div>
               <div className="absolute w-40 h-40 bg-red-500 rounded-full blur-[60px] opacity-30 mix-blend-screen ml-12 animate-pulse" 
                    style={{ transform: `scale(${0.8 + visualLevel})`, animationDelay: '0.5s' }}></div>
               
               <div className="relative z-10 w-full flex items-center justify-center gap-1 h-12">
                   {[1,2,3,4].map(i => (
                       <div key={i} className="w-2 bg-white rounded-full transition-all duration-75" 
                            style={{ height: 10 + (visualLevel * 40 * Math.random()) }} 
                       />
                   ))}
               </div>
           </div>
      </div>

      <div className="p-10 flex gap-8">
          <button className="p-4 rounded-full bg-[#28292A] text-white"><Mic size={24}/></button>
          <button onClick={onClose} className="p-4 rounded-full bg-red-500 text-white"><PhoneOff size={24}/></button>
      </div>
    </div>
  );
};

export default ListeningOverlay;
