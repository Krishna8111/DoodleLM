
import React, { useState, useEffect } from 'react';
import { Layout, Play, Code, Layers, Download, Cpu, RefreshCw, Eye, FileCode, Check, Edit3, Files, Search, Settings, MoreHorizontal, Terminal, Zap, Send } from 'lucide-react';
import * as GeminiService from '../services/geminiService';
import { StudioFile } from '../types';

const DoodleStudio: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [files, setFiles] = useState<StudioFile[]>([]);
  const [activeTab, setActiveTab] = useState<string>('preview');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [showExplorer, setShowExplorer] = useState(true);

  // Generate preview URL whenever files change
  useEffect(() => {
    updatePreview();
  }, [files]);

  const updatePreview = () => {
    if (files.length === 0) return;
    const htmlFile = files.find(f => f.name === 'index.html');
    const cssFile = files.find(f => f.name === 'style.css');
    const jsFile = files.find(f => f.name === 'script.js');
    if (htmlFile) {
        let fullHtml = htmlFile.content;
        if (cssFile) fullHtml = fullHtml.replace('</head>', `<style>${cssFile.content}</style></head>`);
        if (jsFile) fullHtml = fullHtml.replace('</body>', `<script>${jsFile.content}</script></body>`);
        const blob = new Blob([fullHtml], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        setPreviewUrl(url);
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    const resultFiles = await GeminiService.generateAppStructure(prompt);
    setFiles(resultFiles);
    setIsGenerating(false);
    if (resultFiles.length > 0) setActiveTab('preview');
  };

  const handleFileChange = (fileName: string, newContent: string) => {
    setFiles(prev => prev.map(f => f.name === fileName ? { ...f, content: newContent } : f));
  };

  const handleExport = () => {
      if (files.length === 0) return;
      const element = document.createElement("a");
      const file = new Blob([JSON.stringify(files, null, 2)], {type: 'application/json'});
      element.href = URL.createObjectURL(file);
      element.download = "doodle-app-source.json";
      document.body.appendChild(element);
      element.click();
  };

  return (
    <div className="h-full w-full flex flex-col bg-[#1e1e1e] text-[#cccccc] overflow-hidden font-sans">
      
      {/* VS CODE TITLE BAR */}
      <div className="h-10 bg-[#3c3c3c] flex items-center justify-between px-4 select-none border-b border-black/20">
        <div className="flex items-center gap-4">
             <div className="flex gap-2">
                 <div className="w-3 h-3 rounded-full bg-[#ff5f56]"></div>
                 <div className="w-3 h-3 rounded-full bg-[#ffbd2e]"></div>
                 <div className="w-3 h-3 rounded-full bg-[#27c93f]"></div>
             </div>
             <span className="text-xs font-medium text-gray-300">DS Code - Doodle Studio</span>
        </div>
        
        <div className="flex bg-[#4b4b4b] rounded-md overflow-hidden text-xs">
             <button onClick={handleGenerate} disabled={isGenerating} className="px-3 py-1.5 hover:bg-[#5a5a5a] flex items-center gap-2 text-white transition-colors">
                  {isGenerating ? <RefreshCw size={12} className="animate-spin"/> : <Zap size={12} className="text-yellow-400"/>} 
                  {isGenerating ? 'Compiling...' : 'Build App'}
             </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        
        {/* ACTIVITY BAR */}
        <div className="w-12 bg-[#333333] flex flex-col items-center py-4 gap-6 border-r border-black/20">
            <Files size={24} className={`cursor-pointer transition-colors ${showExplorer ? 'text-white' : 'text-gray-500'}`} onClick={() => setShowExplorer(!showExplorer)} />
            <Search size={24} className="text-gray-500 hover:text-white cursor-pointer transition-colors" />
            <div className="flex-1"></div>
            <Settings size={24} className="text-gray-500 hover:text-white cursor-pointer transition-colors" />
        </div>

        {/* SIDEBAR EXPLORER */}
        {showExplorer && (
            <div className="w-64 bg-[#252526] flex flex-col border-r border-black/20">
                <div className="h-10 px-4 flex items-center text-xs font-bold tracking-wider text-gray-400 uppercase">Explorer</div>
                
                <div className="px-4 py-2 bg-[#37373d] text-xs font-bold text-white flex items-center justify-between">
                    <span>PROJECT FILES</span>
                    <MoreHorizontal size={14} />
                </div>
                
                <div className="flex-1 py-2">
                    {files.map(f => (
                        <div 
                            key={f.name} 
                            onClick={() => setActiveTab(f.name)}
                            className={`px-6 py-1 text-sm cursor-pointer flex items-center gap-2 hover:bg-[#2a2d2e] ${activeTab === f.name ? 'bg-[#37373d] text-white' : 'text-[#cccccc]'}`}
                        >
                            <FileCode size={14} className={f.name.endsWith('html') ? 'text-orange-400' : f.name.endsWith('css') ? 'text-blue-400' : 'text-yellow-400'} />
                            {f.name}
                        </div>
                    ))}
                    {files.length === 0 && (
                        <div className="px-6 py-4 text-xs text-gray-500 italic">No files generated yet. Use the prompt below.</div>
                    )}
                </div>

                <div className="p-4 bg-[#252526] border-t border-white/5">
                    <div className="text-xs font-bold text-gray-400 mb-2 uppercase">AI Prompt</div>
                    <div className="relative">
                        <textarea 
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            onKeyDown={(e) => { if(e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleGenerate(); }}}
                            className="w-full h-32 bg-[#3c3c3c] border border-transparent focus:border-[#007fd4] text-white text-xs p-2 rounded outline-none resize-none pr-8"
                            placeholder="Describe app logic..."
                        />
                        <button 
                            onClick={handleGenerate}
                            className="absolute bottom-2 right-2 p-1.5 bg-[#007fd4] text-white rounded hover:bg-[#006ab1] transition-colors"
                        >
                            <Send size={12} />
                        </button>
                    </div>
                </div>
            </div>
        )}

        {/* MAIN EDITOR AREA */}
        <div className="flex-1 flex flex-col bg-[#1e1e1e]">
            {/* TABS */}
            <div className="flex bg-[#252526] overflow-x-auto scrollbar-hide">
                <button 
                    onClick={() => setActiveTab('preview')}
                    className={`px-4 py-2.5 text-xs flex items-center gap-2 border-r border-white/5 min-w-fit ${activeTab === 'preview' ? 'bg-[#1e1e1e] text-white border-t-2 border-t-purple-500' : 'text-gray-400 hover:bg-[#2d2d2d]'}`}
                >
                    <Eye size={12} className="text-purple-400"/> Live Preview
                </button>
                {files.map(f => (
                    <button 
                        key={f.name} 
                        onClick={() => setActiveTab(f.name)}
                        className={`px-4 py-2.5 text-xs flex items-center gap-2 border-r border-white/5 min-w-fit ${activeTab === f.name ? 'bg-[#1e1e1e] text-white border-t-2 border-t-[#007fd4]' : 'text-gray-400 hover:bg-[#2d2d2d]'}`}
                    >
                        <span className={f.name.endsWith('html') ? 'text-orange-400' : f.name.endsWith('css') ? 'text-blue-400' : 'text-yellow-400'}>#</span>
                        {f.name}
                    </button>
                ))}
            </div>

            {/* CONTENT */}
            <div className="flex-1 relative">
                {activeTab === 'preview' ? (
                     <div className="w-full h-full bg-white relative">
                        {previewUrl ? (
                             <>
                                <iframe src={previewUrl} className="w-full h-full border-none" title="App Preview" />
                                <div className="absolute bottom-4 right-4 flex gap-2">
                                     <button onClick={updatePreview} title="Run / Update Code" className="bg-[#007fd4] hover:bg-[#006ab1] text-white p-2 rounded shadow-lg transition-colors flex items-center gap-2">
                                         <Play size={16} /> <span className="text-xs font-bold">Run</span>
                                     </button>
                                     <button onClick={handleExport} title="Download" className="bg-[#3c3c3c] hover:bg-[#4b4b4b] text-white p-2 rounded shadow-lg transition-colors">
                                         <Download size={16} />
                                     </button>
                                </div>
                             </>
                        ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center bg-[#1e1e1e] text-gray-500">
                                <Cpu size={48} className="mb-4 opacity-20" />
                                <p>Ready to compile.</p>
                            </div>
                        )}
                     </div>
                ) : (
                    files.map(f => activeTab === f.name && (
                        <div key={f.name} className="w-full h-full flex relative">
                            {/* Line Numbers */}
                            <div className="w-10 bg-[#1e1e1e] text-[#858585] text-xs text-right pr-3 pt-4 select-none leading-relaxed font-mono">
                                {[...Array(20)].map((_, i) => <div key={i}>{i+1}</div>)}
                            </div>
                            <textarea 
                                value={f.content}
                                onChange={(e) => handleFileChange(f.name, e.target.value)}
                                className="flex-1 w-full h-full bg-[#1e1e1e] text-[#d4d4d4] font-mono text-sm p-4 pt-4 outline-none resize-none border-none leading-relaxed custom-scrollbar"
                                spellCheck={false}
                            />
                        </div>
                    ))
                )}
            </div>

            {/* STATUS BAR */}
            <div className="h-6 bg-[#007fd4] flex items-center justify-between px-3 text-[11px] text-white select-none">
                <div className="flex gap-4">
                    <span className="flex items-center gap-1"><Terminal size={10} /> Ready</span>
                    <span>master*</span>
                </div>
                <div className="flex gap-4">
                    <span>Ln 12, Col 45</span>
                    <span>UTF-8</span>
                    <span>Prettier</span>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default DoodleStudio;
