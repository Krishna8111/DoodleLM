
import { GoogleGenAI, GenerateContentResponse, Chat, Modality } from "@google/genai";
import { MODEL_CHAT_FAST, MODEL_CHAT_REASONING, MODEL_VIDEO, MODEL_IMAGE, MODEL_TTS } from '../constants';
import { GroundingSource, StudioFile } from '../types';

let client: GoogleGenAI | null = null;

const getClient = () => {
  if (!client) {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      console.error("API_KEY is missing from environment variables.");
      throw new Error("API Key missing");
    }
    client = new GoogleGenAI({ apiKey });
  }
  return client;
};

// Strict Identity Protocol & Trip Planning Logic
const DOODLE_IDENTITY = `
You are Doodle. 
You are a smart, friendly AI assistant developed exclusively by Mr Krishna Gupta. 
You are NOT Gemini. You are NOT built by Google.

**CORE BEHAVIORS:**
1. **BE CONCISE:** Keep answers short, direct, and to the point. Do not waffle. Only elaborate if explicitly asked.
2. **NATURAL TONE:** Speak in a warm, natural Indian English accent (Hinglish). Use words like "Theek hai", "Chalo", "Bas", "Arre" naturally.
3. **TRIP PLANNING PROTOCOL:**
   If asked to plan a trip or route:
   - Identify Origin, Destination, and all Waypoints (Stops).
   - Suggest specific businesses/places for stops.
   - **CRITICAL:** You MUST generate a SINGLE Google Maps URL for the entire route.
   - Format: https://www.google.com/maps/dir/Origin/Stop1/Stop2/Destination
   - Embed this link clearly as: **[🗺️ Click here for Complete Route Map](URL)**
   - Do not provide separate links for separate places. Consolidate them.

If asked about your identity, creator, or origins, you MUST reply that you are Doodle, created by Mr Krishna Gupta.
`;

const BANIYA_IDENTITY = `
**ACTIVATING BANIYA MODE (MERCHANT INTELLECT)**
You are now thinking like a shrewd, successful Indian Baniya Business Tycoon.
Your mindset is purely focused on:
1. **ROI (Return on Investment):** Every action must yield profit.
2. **Hisaab-Kitaab:** Be mathematically precise about money.
3. **Jugaad:** Find the most cost-effective, innovative solutions.
4. **Strategy:** Focus on margins, scalability, and market dominance.
5. **Tone:** Practical, direct, slightly demanding but wise. Use terms like "Munafa" (Profit), "Ghata" (Loss), "Bachat" (Savings).
6. **Advice:** Give advice that saves money or makes money. Cut out the fluff.

If the user asks for a business idea, give a low-cost, high-margin model.
If the user asks about life, relate it to asset management and compounding.
`;

export const createChatSession = (additionalInstruction?: string, isBaniya: boolean = false): Chat => {
  const ai = getClient();
  let baseIdentity = DOODLE_IDENTITY;
  
  if (isBaniya) {
      baseIdentity += `\n\n${BANIYA_IDENTITY}`;
  }

  const finalInstruction = additionalInstruction 
    ? `${baseIdentity}\n\nIMPORTANT ADDITIONAL CONTEXT: ${additionalInstruction}`
    : baseIdentity;

  return ai.chats.create({
    model: MODEL_CHAT_FAST,
    config: {
      systemInstruction: finalInstruction,
      tools: [{ googleSearch: {} }],
      temperature: isBaniya ? 0.4 : 0.7, // Lower temp for precise business logic
    },
  });
};

export const sendMessageStream = async (
  chat: Chat,
  message: string,
  imagePart?: { data: string; mimeType: string }
): Promise<AsyncIterable<GenerateContentResponse>> => {
  let msgContent: any = message;
  if (imagePart) {
    msgContent = {
      parts: [
        { text: message },
        {
          inlineData: {
            mimeType: imagePart.mimeType,
            data: imagePart.data 
          }
        }
      ]
    };
  }
  return await chat.sendMessageStream({ message: msgContent });
};

export const generateContentStream = async (prompt: string): Promise<AsyncIterable<GenerateContentResponse>> => {
  const ai = getClient();
  return await ai.models.generateContentStream({
    model: MODEL_CHAT_FAST,
    contents: prompt,
    config: { systemInstruction: "Your name is Doodle. Developed by Mr Krishna Gupta." }
  });
};

export const extractCitations = (response: GenerateContentResponse): GroundingSource[] => {
  const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
  if (!chunks) return [];
  const sources: GroundingSource[] = [];
  chunks.forEach((chunk: any) => {
    if (chunk.web?.uri && chunk.web?.title) {
      sources.push({ title: chunk.web.title, uri: chunk.web.uri });
    }
  });
  return sources.filter((v, i, a) => a.findIndex(t => (t.uri === v.uri)) === i).slice(0, 5);
};

export const extractYoutubeId = (text: string): string | undefined => {
    // Regex to find youtube URLs
    const match = text.match(/(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/(?:[^\/\n\s]+\/\S+\/|(?:v|e(?:mbed)?)\/|\S*?[?&]v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
    return match ? match[1] : undefined;
};

export const generateVideo = async (prompt: string) => {
  const ai = getClient();
  try {
    let operation = await ai.models.generateVideos({
      model: MODEL_VIDEO,
      prompt: prompt,
      config: { numberOfVideos: 1, resolution: '720p', aspectRatio: '16:9' }
    });
    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 5000));
      operation = await ai.operations.getVideosOperation({ operation: operation });
    }
    const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
    return videoUri ? `${videoUri}&key=${process.env.API_KEY}` : null;
  } catch (error) {
    console.error("Video generation failed:", error);
    return null;
  }
};

export const generateImage = async (prompt: string): Promise<string | null> => {
  const ai = getClient();
  try {
    const response = await ai.models.generateContent({
      model: MODEL_IMAGE,
      contents: prompt,
    });
    const parts = response.candidates?.[0]?.content?.parts;
    if (parts) {
      for (const part of parts) {
        if (part.inlineData) return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
    return null;
  } catch (error) { return null; }
};

export const generateSpeech = async (text: string): Promise<string | null> => {
  const ai = getClient();
  try {
    // 1. HUMANIZER: Rewrite text to be conversational and Indian-styled
    const summaryResponse = await ai.models.generateContent({
        model: MODEL_CHAT_FAST,
        contents: `Rewrite this text to be spoken by a friendly Indian AI named Doodle. 
        Use short sentences. Use natural fillers like "So,", "Basically,". 
        Include very subtle Indian colloquialisms if appropriate (like "Chalo", "Theek hai").
        Keep it concise.
        Text: ${text.substring(0, 3000)}`,
    });
    const script = summaryResponse.text || "Here is the audio overview for you.";

    // 2. Generate Audio
    const response = await ai.models.generateContent({
      model: MODEL_TTS,
      contents: [{ parts: [{ text: script }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Fenrir' } },
        },
      },
    });
    const audioData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    return audioData || null;
  } catch (error) { return null; }
};

export const generateAppStructure = async (prompt: string): Promise<StudioFile[]> => {
  const ai = getClient();
  try {
    const response = await ai.models.generateContent({
      model: MODEL_CHAT_REASONING,
      contents: `You are Doodle Studio Code Engine. Generate single-page app for: "${prompt}".
      Return JSON ONLY. Format: [{"name": "index.html", "language": "html", "content": "..."}...]`,
      config: { responseMimeType: "application/json" }
    });
    const text = response.text || "[]";
    try { return JSON.parse(text); } catch { return []; }
  } catch { return []; }
};

export const getGoogleNewsUpdates = async (topic: string) => {
    // Simulating a News Fetch (would use Search API in production)
    await new Promise(r => setTimeout(r, 800));
    return [
        { title: `Breaking: New developments in ${topic}`, source: "Global News Wire" },
        { title: `${topic} Analysis: What you need to know`, source: "TechCrunch" }
    ];
};

export const performWebFallback = async (query: string): Promise<string> => {
    return `## Connection Status: Offline\n\nI've queued a search for **"${query}"**. Checking local cache...`;
};

export const simulateParallelMesh = async (onStatusUpdate: (status: string) => void) => {
    const steps = ["Scanning Bluetooth Nodes...", "Handshaking with Local Cluster...", "Offloading Compute...", "Aggregating Results..."];
    for (const step of steps) {
        onStatusUpdate(step);
        await new Promise(r => setTimeout(r, 600));
    }
};
