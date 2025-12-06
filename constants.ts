
// Models
export const MODEL_CHAT_FAST = 'gemini-2.5-flash';
export const MODEL_CHAT_REASONING = 'gemini-3-pro-preview';
export const MODEL_VIDEO = 'veo-3.1-fast-generate-preview';
export const MODEL_IMAGE = 'gemini-2.5-flash-image';
export const MODEL_LIVE = 'gemini-2.5-flash-native-audio-preview-09-2025';
export const MODEL_TTS = 'gemini-2.5-flash-preview-tts';

// Restrictions
export const RESTRICTED_PIN = '1984'; // Default PIN for demo

// Pre-think suggestions
export const PRE_THINK_TRIGGERS: Record<string, string[]> = {
  "why": ["is the sky blue?", "do cats purr?", "is quantum physics hard?"],
  "exp": ["explain relativity", "explain react hooks", "explore mars"],
  "writ": ["write a poem", "write code for", "write a story"],
  "cr": ["create a video", "create an image", "create a react app"],
};

export const AGENT_NAMES = [
  "FactCheck_Prime", 
  "Logic_Core_7", 
  "Creative_Synth_Alpha", 
  "Video_Renderer_X", 
  "Code_Interpreter_V8",
  "Semantic_Parser_V3",
  "Context_Weaver_9",
  "Nexus_Auditor",
  "Ethics_Protocol_4",
  "Quantum_Solver_Z",
  "Video_Architect_Prime",
  "Historical_Archive_Bot",
  "Code_Synthesizer_X",
  "Syntax_Validator_2",
  "Emotion_Emulator_B"
];

export const SUGGESTION_SETS = [
  [
    { text: "Plan a trip to Goa", icon: "plane", type: "Trip" },
    { text: "Code a Snake game", icon: "game", type: "Code" },
    { text: "Write an email to boss", icon: "mail", type: "Work" },
    { text: "Explain Quantum Physics", icon: "compass", type: "Learn" }
  ],
  [
    { text: "Create a workout plan", icon: "activity", type: "Health" },
    { text: "Debug this Python script", icon: "code", type: "Code" },
    { text: "Recipe for Butter Chicken", icon: "utensils", type: "Food" },
    { text: "Generate a logo for startup", icon: "image", type: "Art" }
  ],
  [
    { text: "Summarize this article", icon: "file-text", type: "Study" },
    { text: "Suggest a movie for tonight", icon: "film", type: "Fun" },
    { text: "How to fix a leaky tap", icon: "tool", type: "DIY" },
    { text: "Compose a romantic song", icon: "music", type: "Music" }
  ]
];
