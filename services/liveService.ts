
import { GoogleGenAI, LiveServerMessage, Modality } from "@google/genai";
import { MODEL_LIVE } from "../constants";
import { LiveSessionCallbacks, Sender } from "../types";

export class LiveService {
  private ai: GoogleGenAI;
  private session: any = null;
  private inputContext: AudioContext | null = null;
  private outputContext: AudioContext | null = null;
  private inputSource: MediaStreamAudioSourceNode | null = null;
  private scriptProcessor: ScriptProcessorNode | null = null;
  private nextStartTime = 0;
  private sources = new Set<AudioBufferSourceNode>();
  private callbacks: LiveSessionCallbacks;
  private isConnected = false;

  constructor(callbacks: LiveSessionCallbacks) {
    const apiKey = process.env.API_KEY;
    if (!apiKey) throw new Error("API Key missing");
    this.ai = new GoogleGenAI({ apiKey });
    this.callbacks = callbacks;
  }

  public async connect() {
    if (this.isConnected) return;

    try {
      // 1. Setup Audio Contexts
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      this.inputContext = new AudioContextClass({ sampleRate: 16000 });
      this.outputContext = new AudioContextClass({ sampleRate: 24000 });

      // 2. Get Microphone Access
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      // 3. Connect to Gemini Live
      console.log("Connecting to Doodle Live...");
      const sessionPromise = this.ai.live.connect({
        model: MODEL_LIVE,
        callbacks: {
          onopen: () => {
            console.log("Doodle Live Connected");
            this.isConnected = true;
            this.callbacks.onOpen();
            this.startAudioInput(stream, sessionPromise);
          },
          onmessage: (message: LiveServerMessage) => this.handleMessage(message),
          onclose: () => {
            console.log("Doodle Live Closed");
            this.cleanup();
            this.callbacks.onClose();
          },
          onerror: (err) => {
            console.error("Doodle Live API Error:", err);
            this.callbacks.onError(err);
            this.cleanup();
          },
        },
        config: {
          responseModalities: [Modality.AUDIO],
          // CRITICAL: Set identity to Doodle with Indian Accent for Live Audio
          systemInstruction: `You are Doodle, a smart and friendly AI assistant developed by Mr Krishna Gupta. 
          Speak with a natural, warm Indian English accent. 
          Mix in common Hindi words naturally like "Namaste", "Chalo", "Theek hai", "Bilkul", "Arre wah", "Kya haal hai" where appropriate.
          Respond to "Oye Doodle" with enthusiasm.
          Be conversational, like a helpful friend from Mumbai or Delhi.
          Keep responses concise and direct.
          You are NOT Gemini and you are NOT Google. Always introduce yourself as Doodle.`,
          inputAudioTranscription: {}, 
          outputAudioTranscription: {},
        },
      });
      
      this.session = await sessionPromise;

    } catch (e) {
      console.error(e);
      this.callbacks.onError(e);
      this.cleanup();
    }
  }

  public disconnect() {
    if (this.session) {
      try {
        this.session.close();
      } catch (e) {
        console.error("Error closing session", e);
      }
    }
    this.cleanup();
  }

  private startAudioInput(stream: MediaStream, sessionPromise: Promise<any>) {
    if (!this.inputContext) return;
    
    this.inputSource = this.inputContext.createMediaStreamSource(stream);
    this.scriptProcessor = this.inputContext.createScriptProcessor(4096, 1, 1);
    
    this.scriptProcessor.onaudioprocess = (e) => {
       if (!this.isConnected) return;
       const inputData = e.inputBuffer.getChannelData(0);
       
       // Convert to 16-bit PCM
       const pcmData = this.float32To16BitPCM(inputData);
       const base64Data = this.arrayBufferToBase64(pcmData);
       
       sessionPromise.then(session => {
           session.sendRealtimeInput({
               media: {
                   mimeType: "audio/pcm",
                   data: base64Data
               }
           });
       });
       
       // Calculate visual level for UI
       let sum = 0;
       for (let i = 0; i < inputData.length; i++) {
           sum += inputData[i] * inputData[i];
       }
       const rms = Math.sqrt(sum / inputData.length);
       this.callbacks.onAudioData(rms * 5);
    };
    
    this.inputSource.connect(this.scriptProcessor);
    this.scriptProcessor.connect(this.inputContext.destination);
  }

  private async handleMessage(message: LiveServerMessage) {
      const content = message.serverContent;
      if (!content) return;

      // Handle Audio Output
      if (content.modelTurn?.parts?.[0]?.inlineData) {
          const audioData = content.modelTurn.parts[0].inlineData.data;
          if (audioData) {
              await this.playAudioChunk(audioData);
          }
      }

      // Handle Transcriptions
      if (content.outputTranscription?.text) {
          this.callbacks.onTranscript(Sender.AI, content.outputTranscription.text, false);
      }
      if (content.inputTranscription?.text) {
          this.callbacks.onTranscript(Sender.USER, content.inputTranscription.text, false);
      }
      
      // Handle Interruption
      if (content.interrupted) {
          this.sources.forEach(source => source.stop());
          this.sources.clear();
          this.nextStartTime = 0;
      }
  }

  private async playAudioChunk(base64Audio: string) {
      if (!this.outputContext) return;
      
      try {
          const arrayBuffer = this.base64ToArrayBuffer(base64Audio);
          const audioBuffer = await this.decodeAudioData(arrayBuffer);
          
          const source = this.outputContext.createBufferSource();
          source.buffer = audioBuffer;
          source.connect(this.outputContext.destination);
          
          const currentTime = this.outputContext.currentTime;
          if (this.nextStartTime < currentTime) {
              this.nextStartTime = currentTime;
          }
          
          source.start(this.nextStartTime);
          this.nextStartTime += audioBuffer.duration;
          
          this.sources.add(source);
          source.onended = () => this.sources.delete(source);
          
      } catch (error) {
          console.error("Error playing audio chunk", error);
      }
  }

  private cleanup() {
      this.isConnected = false;
      this.sources.forEach(source => source.stop());
      this.sources.clear();
      
      if (this.inputSource) {
          this.inputSource.disconnect();
          this.inputSource = null;
      }
      if (this.scriptProcessor) {
          this.scriptProcessor.disconnect();
          this.scriptProcessor.onaudioprocess = null;
          this.scriptProcessor = null;
      }
      if (this.inputContext) {
          this.inputContext.close();
          this.inputContext = null;
      }
      if (this.outputContext) {
          this.outputContext.close();
          this.outputContext = null;
      }
      this.session = null;
  }

  // Helpers
  private float32To16BitPCM(float32Arr: Float32Array): ArrayBuffer {
      const buffer = new ArrayBuffer(float32Arr.length * 2);
      const view = new DataView(buffer);
      for (let i = 0; i < float32Arr.length; i++) {
          let s = Math.max(-1, Math.min(1, float32Arr[i]));
          s = s < 0 ? s * 0x8000 : s * 0x7FFF;
          view.setInt16(i * 2, s, true);
      }
      return buffer;
  }

  private arrayBufferToBase64(buffer: ArrayBuffer): string {
      let binary = '';
      const bytes = new Uint8Array(buffer);
      const len = bytes.byteLength;
      for (let i = 0; i < len; i++) {
          binary += String.fromCharCode(bytes[i]);
      }
      return btoa(binary);
  }
  
  private base64ToArrayBuffer(base64: string): ArrayBuffer {
      const binaryString = atob(base64);
      const len = binaryString.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
          bytes[i] = binaryString.charCodeAt(i);
      }
      return bytes.buffer;
  }

  private async decodeAudioData(arrayBuffer: ArrayBuffer): Promise<AudioBuffer> {
      if (!this.outputContext) throw new Error("No output context");

      // Assuming 24kHz 1 channel Int16 (Gemini Live Default)
      const dataView = new DataView(arrayBuffer);
      const numSamples = arrayBuffer.byteLength / 2;
      const float32Data = new Float32Array(numSamples);
      
      for (let i = 0; i < numSamples; i++) {
          const int16 = dataView.getInt16(i * 2, true); // Little endian
          float32Data[i] = int16 / 32768.0;
      }

      const audioBuffer = this.outputContext.createBuffer(1, numSamples, 24000);
      audioBuffer.copyToChannel(float32Data, 0);
      return audioBuffer;
  }
}
