
import React, { useState, useRef, useCallback } from 'react';
import { Image as ImageIcon, Sparkles, Brush, Edit2, Upload, Eraser, Wand2, Download, Share2, X, RefreshCw } from 'lucide-react';
import { Attachment } from '../types';

const DoodleBooth: React.FC = () => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [activeTool, setActiveTool] = useState<string>('magic-eraser');
  const [prompt, setPrompt] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const processFile = (file: File) => {
    if (!file.type.startsWith('image/')) return;
    
    const reader = new FileReader();
    reader.onload = (e) => {
      setSelectedImage(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  }, []);

  const handleGenerate = () => {
      if (!prompt || !selectedImage) return;
      setIsProcessing(true);
      // Simulation of AI processing
      setTimeout(() => {
          setIsProcessing(false);
      }, 3000);
  };

  const clearImage = () => {
      setSelectedImage(null);
      setPrompt('');
  };

  return (
    <div 
        className="h-full w-full bg-[#131314] flex flex-col p-6 items-center justify-center font-sans"
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
    >
        {/* Main Editor Container */}
        <div className="max-w-6xl w-full h-[85vh] bg-[#1E1F20] rounded-[32px] border border-white/10 flex overflow-hidden shadow-2xl relative transition-all duration-300">
            
            {/* Canvas Area */}
            <div className={`flex-1 relative transition-colors duration-300 flex items-center justify-center overflow-hidden
                ${isDragging ? 'bg-blue-500/10 border-4 border-dashed border-blue-500 m-2 rounded-2xl' : 'bg-[#131314]'}`}
            >
                {/* Background Pattern */}
                <div className="absolute inset-0 opacity-10 pointer-events-none" 
                     style={{ backgroundImage: `url('https://www.transparenttextures.com/patterns/cubes.png')` }}>
                </div>

                {selectedImage ? (
                    <div className="relative max-w-full max-h-full p-8 animate-fade-in group">
                        <img 
                            src={selectedImage} 
                            alt="Workspace" 
                            className={`max-w-full max-h-[70vh] object-contain rounded-lg shadow-2xl ${isProcessing ? 'blur-sm animate-pulse' : ''}`} 
                        />
                        {isProcessing && (
                            <div className="absolute inset-0 flex items-center justify-center">
                                <div className="bg-black/50 backdrop-blur-md px-6 py-3 rounded-full flex items-center gap-3 text-white font-medium border border-white/10">
                                    <Sparkles className="animate-spin text-purple-400" size={20} />
                                    Processing...
                                </div>
                            </div>
                        )}
                        <button 
                            onClick={clearImage}
                            className="absolute top-4 right-4 p-2 bg-black/60 hover:bg-red-500/80 text-white rounded-full opacity-0 group-hover:opacity-100 transition-all backdrop-blur-sm"
                        >
                            <X size={20} />
                        </button>
                    </div>
                ) : (
                    <div className={`text-center space-y-6 transition-transform duration-300 ${isDragging ? 'scale-110' : 'scale-100'}`}>
                        <div className="w-24 h-24 bg-[#28292A] rounded-[28px] flex items-center justify-center mx-auto border border-white/5 shadow-lg group">
                            <ImageIcon size={40} className="text-gray-500 group-hover:text-blue-400 transition-colors" />
                        </div>
                        <div className="space-y-2">
                            <h3 className="text-2xl font-medium text-white">
                                {isDragging ? 'Drop image here' : 'Drag & drop to start'}
                            </h3>
                            <p className="text-gray-400 text-sm">Or select from your device</p>
                        </div>
                        <button 
                            onClick={() => fileInputRef.current?.click()}
                            className="px-8 py-3 bg-blue-500 hover:bg-blue-600 rounded-full text-white font-medium transition-all shadow-lg shadow-blue-500/20 active:scale-95"
                        >
                            Select Image
                        </button>
                    </div>
                )}
                
                {/* Hidden Input */}
                <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="image/*" 
                    onChange={handleFileSelect} 
                />
            </div>
            
            {/* Sidebar Toolbar */}
            <div className="w-72 bg-[#1E1F20] border-l border-white/5 flex flex-col">
                <div className="p-6 border-b border-white/5">
                    <div className="flex items-center gap-2 text-white font-medium text-lg">
                        <Brush size={20} className="text-purple-400"/> 
                        <span className="bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent font-bold">Doodle Booth</span>
                    </div>
                </div>
                
                <div className="flex-1 p-6 space-y-8 overflow-y-auto custom-scrollbar">
                    {/* Tools Section */}
                    <div className="space-y-3">
                        <div className="text-xs text-gray-500 font-bold uppercase tracking-wider">Tools</div>
                        
                        <button 
                            onClick={() => setActiveTool('magic-eraser')}
                            className={`w-full text-left p-3 rounded-xl flex items-center gap-3 text-sm transition-all duration-200 border ${activeTool === 'magic-eraser' ? 'bg-[#28292A] text-white border-white/10 shadow-sm' : 'text-gray-400 border-transparent hover:bg-white/5'}`}
                        >
                            <Eraser size={18} className={activeTool === 'magic-eraser' ? 'text-pink-400' : ''}/> Magic Eraser
                        </button>
                        
                        <button 
                            onClick={() => setActiveTool('gen-fill')}
                            className={`w-full text-left p-3 rounded-xl flex items-center gap-3 text-sm transition-all duration-200 border ${activeTool === 'gen-fill' ? 'bg-[#28292A] text-white border-white/10 shadow-sm' : 'text-gray-400 border-transparent hover:bg-white/5'}`}
                        >
                            <Wand2 size={18} className={activeTool === 'gen-fill' ? 'text-blue-400' : ''}/> Generative Fill
                        </button>
                        
                        <button 
                            onClick={() => setActiveTool('sketch')}
                            className={`w-full text-left p-3 rounded-xl flex items-center gap-3 text-sm transition-all duration-200 border ${activeTool === 'sketch' ? 'bg-[#28292A] text-white border-white/10 shadow-sm' : 'text-gray-400 border-transparent hover:bg-white/5'}`}
                        >
                            <Edit2 size={18} className={activeTool === 'sketch' ? 'text-green-400' : ''}/> Sketch to Real
                        </button>
                    </div>

                    {/* Prompt Section */}
                    <div className="space-y-3">
                         <div className="text-xs text-gray-500 font-bold uppercase tracking-wider">Prompt</div>
                         <div className="relative">
                             <textarea 
                                value={prompt}
                                onChange={(e) => setPrompt(e.target.value)}
                                className="w-full h-32 bg-[#131314] rounded-xl p-3 text-sm text-white resize-none border border-white/10 focus:border-purple-500/50 outline-none transition-colors" 
                                placeholder="Describe what you want to change or generate..."
                             ></textarea>
                             <div className="absolute bottom-2 right-2 flex gap-1">
                                 <div className="w-2 h-2 rounded-full bg-purple-500 animate-pulse"></div>
                             </div>
                         </div>
                    </div>
                </div>
                
                {/* Actions Footer */}
                <div className="p-6 border-t border-white/5 bg-[#1E1F20] space-y-3">
                     <button 
                        onClick={handleGenerate}
                        disabled={!selectedImage || isProcessing}
                        className="w-full py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 rounded-xl text-white text-sm font-bold shadow-lg shadow-purple-500/20 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                     >
                        <Sparkles size={16} />
                        {isProcessing ? 'Generating...' : 'Generate'}
                     </button>
                     
                     <div className="flex gap-2">
                         <button className="flex-1 py-2.5 bg-[#28292A] hover:bg-[#333435] rounded-xl text-gray-300 text-sm font-medium transition-colors flex items-center justify-center gap-2">
                             <Download size={16} /> Save
                         </button>
                         <button className="flex-1 py-2.5 bg-[#28292A] hover:bg-[#333435] rounded-xl text-gray-300 text-sm font-medium transition-colors flex items-center justify-center gap-2">
                             <Share2 size={16} /> Share
                         </button>
                     </div>
                </div>
            </div>
        </div>
    </div>
  );
};

export default DoodleBooth;
