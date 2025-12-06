
import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, Loader2, Waves } from 'lucide-react';

interface Props {
  title: string;
  duration: string;
  audioData?: string | null;
}

const AudioPlayer: React.FC<Props> = ({ title, duration, audioData }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);
  const bufferRef = useRef<AudioBuffer | null>(null);

  useEffect(() => {
    if (audioData) {
        setIsLoading(true);
        const decode = async () => {
             const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
             audioContextRef.current = ctx;
             const bin = atob(audioData);
             const len = bin.length;
             const bytes = new Uint8Array(len);
             for(let i=0; i<len; i++) bytes[i] = bin.charCodeAt(i);
             const i16 = new Int16Array(bytes.buffer);
             const f32 = new Float32Array(i16.length);
             for(let i=0; i<i16.length; i++) f32[i] = i16[i]/32768.0;
             const buf = ctx.createBuffer(1, f32.length, 24000);
             buf.copyToChannel(f32, 0);
             bufferRef.current = buf;
             setIsLoading(false);
        }
        decode();
    }
  }, [audioData]);

  const toggle = () => {
      if(!bufferRef.current || !audioContextRef.current) return;
      if(isPlaying) {
          sourceNodeRef.current?.stop();
          setIsPlaying(false);
      } else {
          const src = audioContextRef.current.createBufferSource();
          src.buffer = bufferRef.current;
          src.connect(audioContextRef.current.destination);
          src.start();
          src.onended = () => setIsPlaying(false);
          sourceNodeRef.current = src;
          setIsPlaying(true);
      }
  };

  return (
    <div className="mt-4 mb-2">
      <div className="bg-[#1E1F20] rounded-full p-2 pr-6 flex items-center gap-4 border border-[#444746]/50 w-fit max-w-full">
         <button onClick={toggle} disabled={isLoading} className="w-10 h-10 rounded-full bg-white text-black flex items-center justify-center hover:bg-gray-200 transition-colors">
             {isLoading ? <Loader2 size={16} className="animate-spin"/> : isPlaying ? <Pause size={16} fill="black"/> : <Play size={16} fill="black"/>}
         </button>
         <div className="flex flex-col">
             <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-gray-300">Audio Overview</span>
                <span className="text-[10px] bg-white/10 px-1 rounded text-gray-400">EXPERIMENTAL</span>
             </div>
             <div className="text-[10px] text-gray-500">{duration} • {title}</div>
         </div>
         <div className="flex items-center gap-0.5 h-4 ml-4">
            {[...Array(5)].map((_,i) => <div key={i} className="w-1 bg-white/20 rounded-full" style={{height: 10 + Math.random()*10}}/>)}
         </div>
      </div>
    </div>
  );
};

export default AudioPlayer;
