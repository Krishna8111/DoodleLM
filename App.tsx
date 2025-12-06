
import React, { useState, useEffect, useRef } from 'react';
import { Send, Plus, Image as ImageIcon, Sparkles, Menu, Layout, X, Youtube, Compass, History, Settings, Bot, Mic, MonitorPlay, FileText, Gamepad2, Plane, Code2, Mail, CloudSun, Clock as ClockIcon, Power, BadgeCheck, Upload, User as UserIcon, Calendar, CheckSquare, Activity, Music, Utensils, Image as ArtIcon, Film, Wrench, Coins, DollarSign, Brush, Trash2, Edit2, Share2, Video } from 'lucide-react';
import { AppMode, Message, Sender, UserSettings, DynamicIslandState, DynamicIslandMode, Attachment, ChatSession } from './types';
import * as GeminiService from './services/geminiService';
import { LiveService } from './services/liveService';
import * as ChatHistoryService from './services/chatHistoryService';
import ListeningOverlay from './components/ListeningOverlay';
import CodeBlock from './components/CodeBlock';
import AudioPlayer from './components/AudioPlayer';
import DoodleStudio from './components/DoodleStudio';
import DoodleBooth from './components/DoodleBooth';
import DynamicIsland from './components/DynamicIsland';
import ThemeToggle from './components/ThemeToggle';
import CitationCard from './components/CitationCard';
import ThinkingVisualizer from './components/ThinkingVisualizer';
import PreThinkVisualizer from './components/PreThinkVisualizer';
import { MODEL_CHAT_FAST, PRE_THINK_TRIGGERS, SUGGESTION_SETS } from './constants';

const FormattedText: React.FC<{ text: string }> = ({ text }) => {
  const parts = text.split(/(```[\s\S]*?```)/g);
  return (
    <div className="space-y-4">
      {parts.map((part, index) => {
        if (part.startsWith('```')) {
          const match = part.match(/```(\w*)\n([\s\S]*?)```/);
          return <CodeBlock key={index} code={match ? match[2].trim() : part.slice(3, -3)} language={match ? match[1] : 'code'} />;
        }
        return part.split('\n').map((line, i) => {
          if (!line.trim()) return <div key={`${index}-${i}`} className="h-2"></div>;
          if (line.startsWith('# ')) return <h1 key={i} className="text-2xl font-medium mt-6 mb-3 text-gemini-primary tracking-tight">{line.replace('# ', '')}</h1>;
          if (line.startsWith('## ')) return <h2 key={i} className="text-lg font-medium mt-4 mb-2 text-gemini-primary tracking-tight">{line.replace('## ', '')}</h2>;
          
          // Custom Link Button Parsing
          if (line.match(/\[.*?\]\(.*?\)/)) {
             const linkMatch = line.match(/\[(.*?)\]\((.*?)\)/);
             if (linkMatch) {
                 const [_, label, url] = linkMatch;
                 return (
                     <a key={i} href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-4 py-2 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 rounded-lg border border-blue-500/20 transition-all my-2 font-medium">
                         <img src={`https://www.google.com/s2/favicons?domain=${new URL(url).hostname}`} alt="" className="w-4 h-4"/>
                         {label}
                     </a>
                 )
             }
          }

          const parsedLine = line
            .replace(/\*\*(.*?)\*\*/g, '<strong class="text-gemini-primary font-semibold">$1</strong>')
            .replace(/`(.*?)`/g, '<code class="bg-gray-700/30 px-1.5 py-0.5 rounded text-sm font-mono text-gemini-secondary">$1</code>');
          return <div key={`${index}-${i}`} className="text-[15px] leading-7 text-gemini-primary/90 font-sans"><span dangerouslySetInnerHTML={{ __html: parsedLine }} /></div>;
        });
      })}
    </div>
  );
};

// --- Creative Widgets for Home Screen ---
const HomeWidgets: React.FC = () => {
    const [time, setTime] = useState(new Date());
    useEffect(() => { const t = setInterval(() => setTime(new Date()), 1000); return () => clearInterval(t); }, []);
    
    return (
        <div className="flex gap-4 w-full max-w-3xl overflow-x-auto pb-4 scrollbar-hide mb-6 justify-center">
            {/* Clock Widget */}
            <div className="bg-[#1E1F20] rounded-[24px] p-5 flex flex-col items-center justify-center w-[160px] h-[160px] border border-white/5 shadow-lg group relative overflow-hidden transition-all hover:scale-105">
                 <div className="absolute inset-0 bg-blue-500/5 group-hover:bg-blue-500/10 transition-colors"></div>
                 <ClockIcon size={28} className="text-blue-400 mb-3 z-10" />
                 <span className="text-3xl font-light text-white z-10">{time.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                 <span className="text-xs text-gray-400 z-10 font-medium tracking-wide mt-1">{time.toLocaleDateString()}</span>
            </div>

            {/* Weather Widget */}
            <div className="bg-[#1E1F20] rounded-[24px] p-5 flex flex-col items-center justify-center w-[160px] h-[160px] border border-white/5 relative overflow-hidden group shadow-lg transition-all hover:scale-105">
                <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/10 to-transparent opacity-50 group-hover:opacity-80 transition-opacity"></div>
                <CloudSun size={36} className="text-yellow-400 mb-3 z-10 animate-pulse-slow" />
                <span className="text-2xl font-medium text-white z-10">28°C</span>
                <span className="text-xs text-gray-400 z-10 font-medium">Mumbai, IN</span>
            </div>

            {/* Tasks Widget */}
            <div className="bg-[#1E1F20] rounded-[24px] p-5 flex flex-col justify-between w-[160px] h-[160px] border border-white/5 relative overflow-hidden shadow-lg transition-all hover:scale-105">
                <div className="flex items-center gap-2 text-green-400">
                    <CheckSquare size={18} />
                    <span className="text-xs font-bold uppercase tracking-wider">Tasks</span>
                </div>
                <div className="space-y-2 mt-2">
                    <div className="flex items-center gap-2 text-xs text-gray-300 truncate opacity-80"><div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>Buy Groceries</div>
                    <div className="flex items-center gap-2 text-xs text-gray-300 truncate opacity-80"><div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>Call Mom</div>
                    <div className="flex items-center gap-2 text-xs text-gray-300 truncate opacity-80"><div className="w-1.5 h-1.5 rounded-full bg-purple-500"></div>Code AI App</div>
                </div>
            </div>

            {/* Calendar Widget */}
            <div className="bg-[#1E1F20] rounded-[24px] p-5 flex flex-col items-center justify-center w-[160px] h-[160px] border border-white/5 shadow-lg transition-all hover:scale-105">
                <Calendar size={28} className="text-red-400 mb-3" />
                <span className="text-4xl font-bold text-white tracking-tighter">{time.getDate()}</span>
                <span className="text-xs text-red-300 uppercase font-bold tracking-widest mt-1">{time.toLocaleString('default', { month: 'short' })}</span>
            </div>
        </div>
    );
};

const App: React.FC = () => {
  const [mode, setMode] = useState<AppMode>(AppMode.NORMAL);
  const [input, setInput] = useState('');
  
  // Chat History State
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [chats, setChats] = useState<ChatSession[]>([]);

  const [isThinking, setIsThinking] = useState(false);
  const [showSidebar, setShowSidebar] = useState(window.innerWidth > 1024);
  const [showPlusMenu, setShowPlusMenu] = useState(false);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [islandState, setIslandState] = useState<DynamicIslandState>({ mode: DynamicIslandMode.IDLE });
  const [isListeningOverlay, setIsListeningOverlay] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [visualLevel, setVisualLevel] = useState(0);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isBaniyaMode, setIsBaniyaMode] = useState(false);
  
  // User Settings
  const [userAvatar, setUserAvatar] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);

  // Rotating Suggestions State
  const [suggestionSetIndex, setSuggestionSetIndex] = useState(0);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [chatSession, setChatSession] = useState<any>(null);
  const liveServiceRef = useRef<LiveService | null>(null);
  const liveTranscriptBuffer = useRef<string>('');

  useEffect(() => {
    const handleResize = () => setShowSidebar(window.innerWidth > 1024);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Initialize Chats
  useEffect(() => {
    const loadedChats = ChatHistoryService.loadChats();
    setChats(loadedChats);
    if (loadedChats.length > 0 && !activeSessionId) {
       // Start New Chat by default or load last? Let's start new chat.
       handleNewChat();
    } else if (!activeSessionId) {
       handleNewChat();
    }
  }, []);

  useEffect(() => {
    if (activeSessionId) {
        const currentChat = chats.find(c => c.id === activeSessionId);
        if (currentChat) setMessages(currentChat.messages);
    }
  }, [activeSessionId, chats]);

  // Suggestions rotation
  useEffect(() => {
    const interval = setInterval(() => {
        setSuggestionSetIndex(prev => (prev + 1) % SUGGESTION_SETS.length);
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    try {
      // Re-initialize gemini chat when persona changes
      const session = GeminiService.createChatSession(undefined, isBaniyaMode);
      setChatSession(session);
    } catch (e) {
      console.error("Failed to init chat:", e);
    }
  }, [isBaniyaMode]);

  useEffect(() => {
    // Apply Baniya theme to body
    if (isBaniyaMode) document.body.setAttribute('data-baniya', 'true');
    else document.body.removeAttribute('data-baniya');
  }, [isBaniyaMode]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isThinking]);

  // Chat History Helper
  const handleNewChat = () => {
      const newSession = ChatHistoryService.createNewSession();
      setChats(prev => [newSession, ...prev]);
      setActiveSessionId(newSession.id);
      setMessages([]);
      setIslandState({ mode: DynamicIslandMode.IDLE });
      // Reset Chat SDK Session
      const session = GeminiService.createChatSession(undefined, isBaniyaMode);
      setChatSession(session);
  };

  const handleSelectChat = (id: string) => {
      setActiveSessionId(id);
      if (window.innerWidth < 1024) setShowSidebar(false);
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          const reader = new FileReader();
          reader.onload = (ev) => setUserAvatar(ev.target?.result as string);
          reader.readAsDataURL(file);
      }
  };

  const startLiveSession = (autoStart = false) => {
    liveTranscriptBuffer.current = '';
    liveServiceRef.current = new LiveService({
      onOpen: () => {
        setIsListeningOverlay(true);
        setIslandState({ mode: DynamicIslandMode.CALL });
      },
      onClose: () => {
        setIsListeningOverlay(false);
        setIslandState({ mode: DynamicIslandMode.IDLE });
        if (liveTranscriptBuffer.current.trim()) {
           const newMessage: Message = {
            id: Date.now().toString(),
            sender: Sender.AI,
            text: `📝 **Doodle Talk Transcript**\n\n${liveTranscriptBuffer.current}`,
            timestamp: Date.now(),
          };
          updateCurrentSession(newMessage);
        }
        setLiveTranscript('');
      },
      onError: (err) => {
        console.error(err);
        setIslandState({ mode: DynamicIslandMode.IDLE });
        setIsListeningOverlay(false);
      },
      onTranscript: (sender, text, isFinal) => {
         const prefix = sender === Sender.USER ? "You: " : "Doodle: ";
         const line = `${prefix}${text}\n`;
         setLiveTranscript(prev => {
             const lines = (prev + line).split('\n');
             return lines.slice(-3).join('\n');
         });
         liveTranscriptBuffer.current += line;
      },
      onAudioData: (level) => {
        setVisualLevel(level);
      }
    });
    liveServiceRef.current.connect();
  };

  const stopLiveSession = () => {
    if (liveServiceRef.current) {
      liveServiceRef.current.disconnect();
    }
  };

  const updateCurrentSession = (newMsg: Message) => {
      if (!activeSessionId) return;
      setMessages(prev => {
          const updated = [...prev, newMsg];
          // Save to local storage
          const currentChat = chats.find(c => c.id === activeSessionId);
          if (currentChat) {
              ChatHistoryService.saveChat({
                  ...currentChat,
                  messages: updated
              });
          }
          return updated;
      });
      // Refresh chats list to update titles/dates
      setChats(ChatHistoryService.loadChats());
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'image' | 'file') => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = ev.target?.result as string;
      const newAttachment: Attachment = {
        id: Date.now().toString(),
        type,
        name: file.name,
        data: type === 'image' ? result.split(',')[1] : result,
        mimeType: file.type,
        previewUrl: type === 'image' ? result : undefined
      };
      setAttachments(prev => [...prev, newAttachment]);
      setIslandState({ mode: DynamicIslandMode.SUCCESS });
      setTimeout(() => setIslandState({ mode: DynamicIslandMode.IDLE }), 2000);
    };
    if (type === 'image') reader.readAsDataURL(file);
    else reader.readAsText(file);
    setIslandState({ mode: DynamicIslandMode.LOADING });
    setShowPlusMenu(false);
  };

  const handleSend = async () => {
    if ((!input.trim() && attachments.length === 0) || !chatSession) return;

    const userMsgId = Date.now().toString();
    const userMessage: Message = {
      id: userMsgId,
      sender: Sender.USER,
      text: input,
      timestamp: Date.now(),
      imageUrl: attachments.find(a => a.type === 'image')?.previewUrl
    };

    updateCurrentSession(userMessage);
    setInput('');
    setAttachments([]);
    setIsThinking(true);
    setSuggestions([]);

    const lowerInput = userMessage.text.toLowerCase();
    
    // Feature redirection logic
    if (lowerInput.includes("create app") || lowerInput.includes("code app")) {
        setMode(AppMode.STUDIO);
        setIsThinking(false);
        return;
    }

    if (lowerInput.includes("edit image") || lowerInput.includes("doodle booth")) {
        setMode(AppMode.BOOTH);
        setIsThinking(false);
        return;
    }

     if (lowerInput.includes("create image") || lowerInput.includes("generate an image") || lowerInput.includes("draw")) {
        setIslandState({ mode: DynamicIslandMode.IMAGE_GEN, imageStatus: "Initializing..." });
        setTimeout(() => setIslandState(s => ({...s, imageStatus: "Rendering..."})), 1500);
        setTimeout(() => setIslandState(s => ({...s, imageStatus: "Polishing..."})), 3000);
        
        const imageUrl = await GeminiService.generateImage(userMessage.text);
        setIsThinking(false);
        setIslandState({ mode: DynamicIslandMode.IDLE });
        if (imageUrl) {
            const aiMsg: Message = {
                id: (Date.now() + 1).toString(),
                sender: Sender.AI,
                text: "Here is your image:",
                timestamp: Date.now(),
                imageUrl: imageUrl
            };
            updateCurrentSession(aiMsg);
        }
        return;
    }

    try {
      let fullPrompt = userMessage.text;
      const textAttachment = attachments.find(a => a.type === 'file');
      if (textAttachment) fullPrompt += `\n\n[Attached File: ${textAttachment.name}]\n${textAttachment.data}`;

      const imageAttachment = attachments.find(a => a.type === 'image');
      const imagePart = imageAttachment ? { data: imageAttachment.data, mimeType: imageAttachment.mimeType } : undefined;

      const stream = await GeminiService.sendMessageStream(chatSession, fullPrompt, imagePart);
      
      let fullResponse = '';
      const aiMsgId = (Date.now() + 1).toString();
      
      // Temporary state for streaming
      setMessages(prev => [...prev, {
        id: aiMsgId,
        sender: Sender.AI,
        text: '',
        timestamp: Date.now(),
        isStreaming: true
      }]);

      for await (const chunk of stream) {
        const chunkText = chunk.text || "";
        fullResponse += chunkText;
        setMessages(prev => prev.map(msg => 
          msg.id === aiMsgId ? { ...msg, text: fullResponse } : msg
        ));
      }

      const youtubeId = GeminiService.extractYoutubeId(fullResponse);
      const citations = GeminiService.extractCitations({ candidates: [{ groundingMetadata: { groundingChunks: [] } }] } as any);

      let audioOverview = undefined;
      if (fullResponse.length > 500 || lowerInput.includes("explain")) {
          const audioData = await GeminiService.generateSpeech(fullResponse);
          if (audioData) {
              audioOverview = {
                  title: "Audio Overview",
                  duration: "1 min",
                  audioData: audioData
              };
          }
      }

      // Finalize message and save to history
      const finalAiMsg: Message = {
          id: aiMsgId,
          sender: Sender.AI,
          text: fullResponse,
          timestamp: Date.now(),
          isStreaming: false,
          youtubeId,
          audioOverview,
          citations
      };

      // Replace the temporary streaming message with the final one in state + storage
      if (activeSessionId) {
          const currentChat = chats.find(c => c.id === activeSessionId);
          if (currentChat) {
              // We need to remove the temp streaming message first (it's not in storage yet)
              // effectively we just append the final message to the persisted list
              // Note: setMessages update above was local only
             
              // We need to sync correctly.
              setMessages(prev => prev.map(m => m.id === aiMsgId ? finalAiMsg : m));
              ChatHistoryService.saveChat({
                  ...currentChat,
                  messages: [...currentChat.messages, userMessage, finalAiMsg]
              });
              setChats(ChatHistoryService.loadChats());
          }
      }

    } catch (error) {
      console.error("Chat Error:", error);
      const fallbackText = await GeminiService.performWebFallback(userMessage.text);
      updateCurrentSession({
        id: Date.now().toString(),
        sender: Sender.AI,
        text: fallbackText,
        timestamp: Date.now()
      });
    } finally {
      setIsThinking(false);
    }
  };

  // --- MODE RENDERERS ---

  if (mode === AppMode.STUDIO) {
    return (
        <div className="h-screen w-screen flex flex-col bg-gemini-bg text-gemini-primary font-mono">
             <div className="h-14 border-b border-white/10 flex items-center px-4 gap-4 bg-gemini-surface">
                 <button onClick={() => setMode(AppMode.NORMAL)} className="p-2 hover:bg-white/10 rounded-full">
                     <Layout size={20} />
                 </button>
                 <span className="font-medium">Return to Chat</span>
             </div>
             <DoodleStudio />
        </div>
    );
  }

  if (mode === AppMode.BOOTH) {
      return (
          <div className="h-screen w-screen flex flex-col bg-gemini-bg">
              <div className="h-14 border-b border-white/10 flex items-center px-4 gap-4 bg-gemini-surface">
                 <button onClick={() => setMode(AppMode.NORMAL)} className="p-2 hover:bg-white/10 rounded-full text-white">
                     <Layout size={20} />
                 </button>
                 <span className="font-medium text-white">Back to Chat</span>
             </div>
             <DoodleBooth />
          </div>
      )
  }

  const getIconForSuggestion = (type: string) => {
      switch(type) {
          case 'Trip': return <Plane size={20} className="text-blue-400" />;
          case 'Code': return <Code2 size={20} className="text-green-400" />;
          case 'Game': return <Gamepad2 size={20} className="text-purple-400" />;
          case 'Work': return <Mail size={20} className="text-yellow-400" />;
          case 'Health': return <Activity size={20} className="text-red-400" />;
          case 'Music': return <Music size={20} className="text-pink-400" />;
          case 'Food': return <Utensils size={20} className="text-orange-400" />;
          case 'Art': return <ArtIcon size={20} className="text-cyan-400" />;
          case 'Fun': return <Film size={20} className="text-indigo-400" />;
          case 'DIY': return <Wrench size={20} className="text-gray-400" />;
          default: return <Compass size={20} className="text-gray-400" />;
      }
  };

  const groupedChats = ChatHistoryService.groupChatsByDate(chats);

  return (
    <div className="relative h-screen w-screen overflow-hidden flex flex-col md:flex-row text-sm transition-colors duration-300">
      
      <DynamicIsland state={islandState} onClose={() => setIslandState({ mode: DynamicIslandMode.IDLE })} />
      <ListeningOverlay 
         isOpen={isListeningOverlay} 
         onClose={stopLiveSession} 
         transcript={liveTranscript}
         isActiveLive={true}
         visualLevel={visualLevel}
      />

      {/* SIDEBAR */}
      <div className={`
        fixed inset-y-0 left-0 z-40 w-[280px] bg-gemini-surface border-r border-white/5 transform transition-transform duration-300 ease-in-out
        ${showSidebar ? 'translate-x-0' : '-translate-x-full'}
        md:relative md:translate-x-0 flex flex-col
      `}>
        <div className="p-4 flex items-center justify-between mt-2">
           <button onClick={() => setShowSidebar(false)} className="md:hidden p-2 text-gray-400"><X size={20}/></button>
           
           {/* APP LOGO */}
           <div className="px-2">
               <img src="https://i.postimg.cc/BZmTK4TN/doodle-logo-removebg-preview.png" alt="Doodle" className="h-8 object-contain" onError={(e) => {
                   (e.target as HTMLImageElement).style.display = 'none';
                   (e.target as HTMLImageElement).parentElement!.innerHTML = '<span class="font-sans font-black text-2xl tracking-tighter gemini-gradient-text px-2 select-none">DOODLE</span>';
               }}/>
           </div>
        </div>

        <button 
          onClick={handleNewChat}
          className="mx-4 mt-4 flex items-center gap-3 px-4 py-3 bg-[#28292A] hover:bg-[#38393A] rounded-full text-gemini-secondary transition-colors"
        >
          <Plus size={18} />
          <span className="font-medium text-gemini-primary">New chat</span>
        </button>

        <div className="flex-1 overflow-y-auto px-2 py-6 space-y-4 custom-scrollbar">
           {/* HISTORY LIST */}
           {Object.entries(groupedChats).map(([label, group]) => group.length > 0 && (
               <div key={label}>
                   <div className="px-4 py-2 text-xs font-medium text-gray-500 sticky top-0 bg-gemini-surface">{label}</div>
                   {group.map(chat => (
                       <div key={chat.id} className="group relative">
                           <button 
                               onClick={() => handleSelectChat(chat.id)}
                               className={`w-full text-left px-4 py-2 rounded-full text-gray-300 truncate text-sm flex items-center justify-between ${activeSessionId === chat.id ? 'bg-[#37393b] text-white' : 'hover:bg-white/5'}`}
                           >
                               <span className="truncate">{chat.title}</span>
                           </button>
                           {/* Simple delete button simulation (not wired for safety in demo) */}
                       </div>
                   ))}
               </div>
           ))}
           
           <div className="px-4 py-2 mt-4 text-xs font-medium text-gray-500">Tools</div>
           <button onClick={() => setMode(AppMode.STUDIO)} className="w-full text-left px-4 py-2 rounded-full hover:bg-white/5 text-gray-300 flex items-center gap-2 text-sm">
               <MonitorPlay size={16} /> DS Code (Studio)
           </button>
           <button onClick={() => setMode(AppMode.BOOTH)} className="w-full text-left px-4 py-2 rounded-full hover:bg-white/5 text-gray-300 flex items-center gap-2 text-sm">
               <Brush size={16} /> Doodle Booth
           </button>
        </div>

        <div className="p-4 space-y-2 border-t border-white/5">
           <ThemeToggle />
           <div 
             className="flex items-center gap-3 px-3 py-2 text-xs text-gray-500 hover:bg-white/5 rounded-full cursor-pointer"
             onClick={() => setShowSettings(!showSettings)}
           >
              <Settings size={14} />
              <span>Settings</span>
           </div>
           
           {showSettings && (
               <div className="px-4 py-2 space-y-2 animate-slide-up bg-black/20 rounded-xl mb-2">
                   <div className="text-xs text-gray-400">User Avatar</div>
                   <div className="flex items-center gap-3">
                       <div className="w-8 h-8 rounded-full bg-gray-700 overflow-hidden relative">
                           {userAvatar ? (
                               <img src={userAvatar} alt="User" className="w-full h-full object-cover" />
                           ) : (
                               <UserIcon className="p-1 text-gray-400" />
                           )}
                       </div>
                       <button onClick={() => avatarInputRef.current?.click()} className="text-xs text-blue-400 hover:underline">Change</button>
                       <input type="file" ref={avatarInputRef} className="hidden" accept="image/*" onChange={handleAvatarUpload} />
                   </div>
               </div>
           )}
        </div>
      </div>

      {/* MAIN CHAT */}
      <div className="flex-1 flex flex-col h-full relative z-0 bg-gemini-bg transition-colors duration-300">
        
        {/* Mobile Header */}
        <div className="md:hidden h-14 flex items-center px-4 justify-between bg-gemini-bg">
           <img src="https://i.postimg.cc/BZmTK4TN/doodle-logo-removebg-preview.png" alt="Doodle" className="h-6 object-contain" onError={(e) => {
                   (e.target as HTMLImageElement).style.display = 'none';
                   (e.target as HTMLImageElement).parentElement!.innerHTML = '<span class="font-black text-lg gemini-gradient-text">DOODLE</span>';
               }}/>
           <button onClick={() => setShowSidebar(true)}><Menu className="text-gray-300" /></button>
        </div>

        {/* MESSAGES AREA */}
        <div className="flex-1 overflow-y-auto p-4 md:p-0">
          <div className="max-w-3xl mx-auto w-full pb-32 md:pt-10">
            {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center min-h-[65vh] text-center space-y-10 animate-fade-in px-4">
                 
                 {/* HEADING GROUP */}
                 <div className="text-left w-full max-w-3xl pl-2">
                    <h1 className={`text-[56px] leading-tight font-medium bg-clip-text text-transparent tracking-tight ${isBaniyaMode ? 'bg-gradient-to-r from-yellow-400 to-green-500' : 'bg-gradient-to-r from-[#4285F4] via-[#9B72CB] to-[#D96570]'}`}>
                        {isBaniyaMode ? 'Baniya Mode Active' : 'Hello, Human'}
                    </h1>
                    <h2 className="text-[56px] leading-tight font-medium text-[#444746] tracking-tight">
                        {isBaniyaMode ? 'Let\'s talk Business.' : 'How can I help today?'}
                    </h2>
                 </div>
                 
                 {/* CREATIVE WIDGETS ROW */}
                 <div className="w-full max-w-3xl">
                    <HomeWidgets />
                 </div>

                 {/* ROTATING SUGGESTIONS */}
                 <div className="grid grid-cols-1 md:grid-cols-4 gap-4 w-full max-w-3xl transition-all duration-500 ease-in-out">
                     {SUGGESTION_SETS[suggestionSetIndex].map((t, idx) => (
                         <button key={`${suggestionSetIndex}-${idx}`} onClick={() => setInput(t.text)} className="h-44 p-5 bg-[#1E1F20] hover:bg-[#28292A] rounded-[24px] text-left transition-all relative flex flex-col justify-between group border border-transparent hover:border-white/5 animate-fade-in shadow-sm hover:shadow-md">
                            <div className="bg-white/5 w-10 h-10 rounded-[12px] flex items-center justify-center mb-2">
                                {getIconForSuggestion(t.type)}
                            </div>
                            <span className="text-gray-300 group-hover:text-white font-medium text-[15px] leading-snug">{t.text}</span>
                            <div className="absolute top-5 right-5 opacity-0 group-hover:opacity-100 transition-opacity">
                                <Compass size={18} className="text-gray-500"/>
                            </div>
                         </button>
                     ))}
                 </div>
              </div>
            ) : (
              <div className="space-y-8 px-4 md:px-0 mt-6">
                {messages.map((msg) => (
                  <div key={msg.id} className={`flex gap-5 ${msg.sender === Sender.USER ? 'flex-row-reverse' : 'flex-row'} animate-slide-up items-start`}>
                     
                     {/* AVATAR */}
                     <div className="w-8 h-8 rounded-full bg-gemini-bg flex-shrink-0 mt-1 flex items-center justify-center overflow-hidden border border-white/10 shadow-sm">
                        {msg.sender === Sender.AI ? (
                             <img src="https://i.postimg.cc/bNx06kb3/unnamed.jpg" alt="Doodle" className="w-full h-full object-cover" />
                        ) : (
                             userAvatar ? <img src={userAvatar} alt="User" className="w-full h-full object-cover"/> : <UserIcon className="p-1 text-gray-400"/>
                        )}
                     </div>

                     <div className={`max-w-[85%] md:max-w-[80%] flex flex-col ${msg.sender === Sender.USER ? 'items-end' : 'items-start'}`}>
                        
                        {/* HEADER NAME & BADGE */}
                        <div className="flex items-center gap-1.5 mb-1.5 px-1">
                            <span className="text-sm font-medium text-gray-300">{msg.sender === Sender.AI ? 'Doodle' : 'You'}</span>
                            {msg.sender === Sender.AI && (
                                <BadgeCheck size={14} className="text-blue-400 fill-blue-400/10" />
                            )}
                        </div>

                        {/* CONTENT BUBBLE */}
                        <div className={`${msg.sender === Sender.USER ? 'msg-user px-6 py-4' : 'msg-ai px-4 py-4'}`}>
                            {msg.imageUrl && <img src={msg.imageUrl} alt="Generated" className="rounded-xl mb-4 border border-white/10 shadow-md" />}
                            {msg.videoUrl && <video src={msg.videoUrl} controls className="rounded-xl mb-4 w-full border border-white/10 shadow-md" />}
                            {msg.youtubeId && (
                                <div className="rounded-xl overflow-hidden mb-5 border border-white/10 shadow-md">
                                    <iframe width="100%" height="315" src={`https://www.youtube.com/embed/${msg.youtubeId}`} title="YouTube" className="border-none" allowFullScreen></iframe>
                                </div>
                            )}
                            {msg.audioOverview && (
                                <AudioPlayer title={msg.audioOverview.title} duration={msg.audioOverview.duration} audioData={msg.audioOverview.audioData} />
                            )}
                            
                            <div className={msg.sender === Sender.AI ? "pl-1" : ""}>
                                <FormattedText text={msg.text} />
                            </div>
                        </div>

                        {/* CITATIONS & SOURCES */}
                        {msg.citations && msg.citations.length > 0 && (
                            <div className="mt-4 w-full">
                                <CitationCard citations={msg.citations} />
                            </div>
                        )}
                     </div>
                  </div>
                ))}
                {isThinking && <ThinkingVisualizer isVisible={true} />}
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>
        </div>

        {/* INPUT AREA */}
        <div className="p-4 bg-gemini-bg sticky bottom-0 z-20">
           <div className="max-w-3xl mx-auto relative">
              <PreThinkVisualizer suggestions={suggestions} isVisible={suggestions.length > 0} />
              
              {attachments.length > 0 && (
                  <div className="flex gap-2 mb-3">
                      {attachments.map(a => (
                          <div key={a.id} className="bg-gemini-surface rounded-full px-3 py-1 flex items-center gap-2 text-xs text-gray-300 border border-white/10 shadow-sm">
                              <span>{a.name}</span>
                              <button onClick={() => setAttachments(prev => prev.filter(p => p.id !== a.id))}><X size={12}/></button>
                          </div>
                      ))}
                  </div>
              )}

              <div className={`bg-gemini-surface rounded-[28px] flex items-center p-2 pr-4 shadow-lg border border-transparent focus-within:border-gray-600 transition-all ${isBaniyaMode ? 'border-amber-500/30 shadow-amber-500/10' : ''}`}>
                  <div className="relative flex items-center">
                      <button onClick={() => setShowPlusMenu(!showPlusMenu)} className="p-3 rounded-full hover:bg-white/10 text-gray-400 transition-colors">
                         <Plus size={20} />
                      </button>

                      {/* BANIYA MODE TOGGLE */}
                      <button 
                         onClick={() => { 
                             const newMode = !isBaniyaMode;
                             setIsBaniyaMode(newMode);
                             // Visual feedback is reactive, but session reset handled in useEffect
                             if(newMode) {
                                 setMessages([]);
                                 handleNewChat(); // Start fresh chat context
                             }
                         }} 
                         title="Toggle Baniya Mode (Business Strategy)"
                         className={`p-3 rounded-full transition-all ml-1 ${isBaniyaMode ? 'bg-amber-500/20 text-amber-400' : 'hover:bg-white/10 text-gray-400'}`}
                      >
                         {isBaniyaMode ? <DollarSign size={20} /> : <Coins size={20} />}
                      </button>

                      {showPlusMenu && (
                          <div className="absolute bottom-16 left-0 bg-[#28292A] rounded-2xl shadow-2xl border border-white/5 w-52 overflow-hidden py-2 animate-slide-up z-30">
                              <button onClick={() => fileInputRef.current?.click()} className="w-full text-left px-4 py-3 hover:bg-white/5 flex items-center gap-3 text-sm text-gray-300 transition-colors">
                                  <FileText size={18} className="text-blue-400"/> Upload File
                              </button>
                              <button onClick={() => imageInputRef.current?.click()} className="w-full text-left px-4 py-3 hover:bg-white/5 flex items-center gap-3 text-sm text-gray-300 transition-colors">
                                  <ImageIcon size={18} className="text-purple-400"/> Upload Photos
                              </button>
                          </div>
                      )}
                  </div>
                  
                  <input type="file" ref={fileInputRef} className="hidden" onChange={(e) => handleFileUpload(e, 'file')} />
                  <input type="file" ref={imageInputRef} className="hidden" accept="image/*" onChange={(e) => handleFileUpload(e, 'image')} />

                  <textarea
                    ref={textareaRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }}}
                    placeholder={isBaniyaMode ? "Ask for business strategy, ROI, or 'Jugaad'..." : "Enter a prompt here"}
                    className="flex-1 bg-transparent border-none focus:ring-0 text-white placeholder-gray-400 resize-none py-3.5 px-3 h-[52px] leading-tight"
                  />

                  {input.length > 0 || attachments.length > 0 ? (
                      <button onClick={handleSend} className="p-2.5 bg-white text-black rounded-full hover:opacity-90 transition-opacity">
                         <Send size={18} />
                      </button>
                  ) : (
                      <button onClick={() => startLiveSession(false)} className={`p-2.5 transition-colors ${isListeningOverlay ? 'text-red-400 animate-pulse' : 'text-white/70 hover:text-white'}`}>
                         {isListeningOverlay ? <Mic size={22} fill="currentColor" /> : <Mic size={22} />}
                      </button>
                  )}
              </div>
           </div>
           <p className="text-center text-[11px] text-gray-500 mt-3 font-medium">
              Doodle can make mistakes, so double-check it.
           </p>
        </div>

      </div>
    </div>
  );
};

export default App;
