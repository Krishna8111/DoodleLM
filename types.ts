
export enum Sender {
  USER = 'user',
  AI = 'ai',
  SYSTEM = 'system'
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface Message {
  id: string;
  sender: Sender;
  text: string;
  timestamp: number;
  isStreaming?: boolean;
  videoUrl?: string; // Veo video
  youtubeId?: string; // YouTube Embed ID
  imageUrl?: string;
  citations?: GroundingSource[];
  isRestricted?: boolean;
  isCodeCanvas?: boolean; 
  audioOverview?: {
    title: string;
    duration: string;
    audioData?: string;
  }; 
  multiverseStats?: {
    agentsUsed: number;
    predictionsCollapsed: number;
    timeTaken: string;
  };
}

export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number; // Added for sorting
}

export enum AppMode {
  NORMAL = 'NORMAL',
  RESTRICTED = 'RESTRICTED',
  STUDIO = 'STUDIO',
  BOOTH = 'BOOTH' // New Doodle Booth Mode
}

export interface UserSettings {
  autoVideo: boolean;
  autoCitations: boolean;
  preThinkVisuals: boolean;
  soundEnabled: boolean;
  isVoiceMode: boolean; 
  avatar?: string; 
  language: string;
  region: string;
}

export interface LiveSessionCallbacks {
  onOpen: () => void;
  onClose: () => void;
  onError: (error: any) => void;
  onTranscript: (sender: Sender, text: string, isFinal: boolean) => void;
  onAudioData: (visualLevel: number) => void;
}

export interface Attachment {
  id: string;
  type: 'image' | 'file';
  name: string;
  data: string;
  mimeType: string;
  previewUrl?: string;
}

export enum DynamicIslandMode {
  IDLE = 'IDLE',
  TIMER = 'TIMER',
  MEDIA = 'MEDIA',
  NOTIFICATION = 'NOTIFICATION',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  PET = 'PET',
  MESH = 'MESH',
  IMAGE_GEN = 'IMAGE_GEN',
  CALL = 'CALL',
  NAV = 'NAV',
  SYSTEM = 'SYSTEM'
}

export interface DynamicIslandState {
  mode: DynamicIslandMode;
  timerEnd?: number;
  notification?: {
    title: string;
    message: string;
    icon?: string; 
  };
  media?: {
    title: string;
    thumbnailUrl: string;
    videoUrl: string;
  };
  petData?: {
    mood: 'happy' | 'talking' | 'thinking' | 'sleeping';
    transcript: string;
  };
  meshStatus?: string;
  imageStatus?: string;
  systemInfo?: {
      label: string;
      value: string;
      icon: 'battery' | 'wifi' | 'bluetooth' | 'map';
  };
}

export interface StudioFile {
  name: string;
  language: string;
  content: string;
}

export interface GeneratedApp {
  files: StudioFile[];
  previewUrl?: string;
}
