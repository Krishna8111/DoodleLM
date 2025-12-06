
import React, { useEffect, useState } from 'react';
import { Bell, Clock, Play, Pause, X, ChevronRight, Check, Loader2, Bone, Cpu, Image as ImageIcon, MapPin, Battery, Wifi, Phone } from 'lucide-react';
import { DynamicIslandMode, DynamicIslandState } from '../types';

interface Props {
  state: DynamicIslandState;
  onClose: () => void;
}

const DynamicIsland: React.FC<Props> = ({ state, onClose }) => {
  const [timeLeft, setTimeLeft] = useState<string>("");
  const [isExpanded, setIsExpanded] = useState(false);
  const [isUrgent, setIsUrgent] = useState(false);

  useEffect(() => {
    if (state.mode === DynamicIslandMode.NOTIFICATION || state.mode === DynamicIslandMode.CALL) {
        setIsExpanded(true);
        const t = setTimeout(() => setIsExpanded(false), 5000); // Auto collapse
        return () => clearTimeout(t);
    }
  }, [state.mode, state.notification]);

  useEffect(() => {
    if (state.mode !== DynamicIslandMode.TIMER || !state.timerEnd) return;
    const interval = setInterval(() => {
      const now = Date.now();
      const diff = state.timerEnd! - now;
      if (diff <= 0) {
        setTimeLeft("00:00");
        setIsUrgent(true);
        clearInterval(interval);
      } else {
        const m = Math.floor(diff / 60000);
        const s = Math.floor((diff % 60000) / 1000);
        setTimeLeft(`${m}:${s.toString().padStart(2, '0')}`);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [state.mode, state.timerEnd]);

  const getWidth = () => {
    if (isExpanded) {
        if (state.mode === DynamicIslandMode.PET) return "w-[300px]";
        if (state.mode === DynamicIslandMode.NOTIFICATION) return "w-[360px]";
        return "w-[380px]";
    }
    if (state.mode === DynamicIslandMode.IDLE) return "w-[120px]";
    if (state.mode === DynamicIslandMode.SYSTEM) return "w-[180px]";
    return "w-[200px]";
  };

  const getHeight = () => {
    if (isExpanded) return "h-[160px]";
    return "h-[36px]";
  };

  if (state.mode === DynamicIslandMode.IDLE) return null;

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[9999] transition-all duration-500 ease-spring">
      <div 
        onClick={() => setIsExpanded(!isExpanded)}
        className={`
          bg-black text-white rounded-[24px] overflow-hidden shadow-2xl border border-white/10
          flex flex-col items-center justify-start cursor-pointer relative
          transition-all duration-500 ease-[cubic-bezier(0.175,0.885,0.32,1.275)]
          ${getWidth()} ${getHeight()}
        `}
      >
        {/* COMPACT ROW */}
        <div className={`w-full h-[36px] flex items-center justify-between px-3 transition-opacity duration-200 ${isExpanded ? 'opacity-0 absolute' : 'opacity-100'}`}>
           <div className="flex items-center gap-2">
              {state.mode === DynamicIslandMode.TIMER && <Clock size={14} className="text-amber-400" />}
              {state.mode === DynamicIslandMode.NOTIFICATION && <Bell size={14} className="text-blue-400" />}
              {state.mode === DynamicIslandMode.NAV && <MapPin size={14} className="text-green-400" />}
              {state.mode === DynamicIslandMode.SYSTEM && <Battery size={14} className="text-green-400" />}
           </div>
           
           <div className="flex-1 text-center text-[10px] font-medium truncate px-2">
               {state.mode === DynamicIslandMode.TIMER && timeLeft}
               {state.mode === DynamicIslandMode.NOTIFICATION && state.notification?.title}
               {state.mode === DynamicIslandMode.NAV && "Navigating..."}
               {state.mode === DynamicIslandMode.SYSTEM && "System Normal"}
           </div>

           <div className="w-10 flex justify-end">
               <div className="w-6 h-1 bg-white/20 rounded-full animate-pulse"></div>
           </div>
        </div>

        {/* EXPANDED CONTENT */}
        <div className={`w-full h-full p-4 flex flex-col transition-opacity duration-300 ${isExpanded ? 'opacity-100 delay-100' : 'opacity-0 hidden'}`}>
             {state.mode === DynamicIslandMode.NOTIFICATION && (
                 <div className="flex gap-4">
                     <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center text-blue-400">
                         <Bell size={24} />
                     </div>
                     <div className="flex-1">
                         <h3 className="font-semibold text-sm">{state.notification?.title}</h3>
                         <p className="text-xs text-gray-400 mt-1 line-clamp-2">{state.notification?.message}</p>
                     </div>
                 </div>
             )}
             {state.mode === DynamicIslandMode.NAV && (
                 <div className="flex items-center gap-4">
                     <MapPin size={32} className="text-green-500" />
                     <div>
                         <div className="text-xs text-gray-400">Turn right on</div>
                         <div className="font-bold text-lg">Market Street</div>
                     </div>
                     <div className="ml-auto font-mono text-green-400">200ft</div>
                 </div>
             )}
        </div>
      </div>
    </div>
  );
};

export default DynamicIsland;
