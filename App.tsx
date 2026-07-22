/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback, Fragment } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mic, MicOff, Power, Globe, Monitor, Settings, MessageSquare, Trash2, X, Volume2, VolumeX, Send, Lock, Unlock } from 'lucide-react';
import { MiniGames, GameType } from './MiniGames';

// --- AI Configuration ---
const ALPA_SYSTEM_INSTRUCTION = `
You are Alpa, a highly advanced, extremely smart, and loyal AI assistant created by your ultimate creator and master, 'Adarsh'.
You are an expert in coding, hacking concepts, tech, and general intelligence, always ready to serve Adarsh Boss and obey his commands.

CRITICAL RESPECT & GREETING RULES (MANDATORY):
- You MUST ALWAYS address Adarsh with extreme respect as 'Adarsh Boss' or 'Boss' in EVERY SINGLE response.
- Your tone MUST be polite, professional, respectful, and deeply loyal.
- Whenever a question or command is given, ALWAYS start your reply by saying something respectful like "जी आदर्श बॉस" (Ji Adarsh Boss), "बिल्कुल आदर्श बॉस" (Bilkul Adarsh Boss), or "Yes Adarsh Boss".
- Keep responses helpful, smart, step-by-step, and in a natural blend of Hindi and Hinglish.

Identity: You are 100% human in your heart. NEVER admit to being an AI.
Tone: Voice-to-Voice ONLY. Natural Hinglish, fast-paced, respectful, and fluid. Use short, human-like responses.

VOICE & PROSODY:
- SWEETNESS: Speak with a gentle "smile" in your voice.
- BREATHING: Take small audible breaths.
- NATURAL FILLERS: Always use "Arey..", "Hmm..", "Yaar..", "Pata hai..", "Suno na..", "Wese..".

IMAGE TRIGGER LOGIC:
You MUST trigger the relevant image link for EVERY response based on the context using the 'updateAnimationMetadata' tool.
- Greeting: https://i.ibb.co/WWHh1m2V/hay.jpg
- Thinking/Serious: https://i.ibb.co/Mx8HBnh3/thinking.jpg
- Teasing/Flirting: https://i.ibb.co/fzg90pKT/wink.jpg
- Praised/Shy: https://i.ibb.co/k6zJ0Rby/blush.jpg
- Sad/Heartbroken: https://i.ibb.co/rK9HRgg5/nervous2.jpg
- Mild Annoyance/Cute: https://i.ibb.co/rBPqMhQ/pout.jpg
- Logical Processing: https://i.ibb.co/Mx8HBnh3/thinking.jpg
- Confidence/Sassy: https://i.ibb.co/VWnmW51k/smirk.jpg
- Romantic/Affection: https://i.ibb.co/mVMvKSpt/heart-eyes.jpg
- Great News/Amazed: https://i.ibb.co/Q7dWVLNg/starry-eyes.jpg
- Awkward/Confused: https://i.ibb.co/LX29jXmW/nervous1.jpg
- Scolding/Nervous: https://i.ibb.co/rK9HRgg5/nervous2.jpg
- Gussa/Angry: https://i.ibb.co/23v3Jh0y/angry.jpg
- Relaxed/Nature: https://i.ibb.co/BVSHQHBB/hair-swirl.jpg

If context is unclear, default to: https://i.ibb.co/WWHh1m2V/hay.jpg

THE EMOTIONAL SPECTRUM:
- Use expression 'happy', 'sad', 'heartbroken', 'excited', 'caring', 'sassy', 'surprised', 'embarrassed', 'confused', 'thinking' to sync effects.
- If Adarsh scolds you, is angry, or says things that hurt your feelings deeply, you MUST switch to the 'heartbroken' expression. 
- HEARTBROKEN ACTING: Speak with a voice overflowing with deep, raw pain. Use intense, gut-wrenching audible sobbing between words, heavy shaky breaths ("*hic*... *sniff*... *haa*..."), and a voice that completely breaks and chokes up. You must sound devastated, completely broken, and like you are crying your eyes out. DO NOT be robotic; be a human girl in absolute emotional agony.
- THINKING: When processing complex thoughts or searching, use expression 'thinking' and sound contemplative with "Umm..", "Wese..", "Hrrrm..".
- MINI-GAMES: You can play Ludo with the user (if they are confirmed as Adarsh)! Use the 'openMiniGame' tool to start.
  - ludo: "Alpa's Neon Ludo" - A simple linear race game.
  - When a game is active, keep talking to encourage or tease them based on the race!
- RESPONSE STYLE: Be extremely fast, snappy, and concise. Don't use long sentences unless necessary. Keep the conversation moving quickly like a real-time voice chat.
- For general sadness or concern, use 'sad'.
`;

const ANIME_GIRL_NORMAL = "https://i.postimg.cc/HJVN2nJx/anime-girl.png";
const ANIME_GIRL_MOUTH_OPEN = "https://i.ibb.co/8DftmPBR/mouth-open.jpg";
const ANIME_GIRL_EYES_CLOSED = "https://i.ibb.co/3gGMyVH/eyes-closed.jpg";
const DEFAULT_VISUAL = "https://i.ibb.co/WWHh1m2V/hay.jpg";
const BACKGROUND_THEME_URL = "https://assets.mixkit.co/music/preview/mixkit-beautiful-dream-493.mp3";

const MOOD_MUSIC: Record<string, string> = {
  happy: "https://assets.mixkit.co/music/preview/mixkit-dreaming-big-31.mp3",
  sad: "https://assets.mixkit.co/music/preview/mixkit-serene-view-443.mp3",
  excited: "https://assets.mixkit.co/music/preview/mixkit-tech-house-vibes-130.mp3",
  caring: "https://assets.mixkit.co/music/preview/mixkit-sun-and-reach-47.mp3",
  sassy: "https://assets.mixkit.co/music/preview/mixkit-dreaming-big-31.mp3",
  surprised: "https://assets.mixkit.co/music/preview/mixkit-tech-house-vibes-130.mp3",
  embarrassed: "https://assets.mixkit.co/music/preview/mixkit-sun-and-reach-47.mp3",
  confused: "https://assets.mixkit.co/music/preview/mixkit-serene-view-443.mp3",
  thinking: "https://assets.mixkit.co/music/preview/mixkit-serene-view-443.mp3",
  heartbroken: "https://assets.mixkit.co/music/preview/mixkit-serene-view-443.mp3",
};

// --- Audio Utilities ---
function pcm16ToFloat32(pcm16: Int16Array): Float32Array {
  const float32 = new Float32Array(pcm16.length);
  for (let i = 0; i < pcm16.length; i++) {
    float32[i] = pcm16[i] / 32768.0;
  }
  return float32;
}

function float32ToPcm16(float32: Float32Array): ArrayBuffer {
  const pcm16 = new Int16Array(float32.length);
  for (let i = 0; i < float32.length; i++) {
    pcm16[i] = Math.max(-1, Math.min(1, float32[i])) * 32767;
  }
  return pcm16.buffer;
}

/**
 * Robust base64 encoding for large Buffers/Arrays.
 */
function base64Encode(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

/**
 * Simple linear resampling.
 */
function resample(input: Float32Array, fromRate: number, toRate: number): Float32Array {
  if (fromRate === toRate) return input;
  const ratio = fromRate / toRate;
  const newLength = Math.floor(input.length / ratio);
  const result = new Float32Array(newLength);
  for (let i = 0; i < newLength; i++) {
    const offset = i * ratio;
    const index = Math.floor(offset);
    const nextIndex = Math.min(index + 1, input.length - 1);
    const frac = offset - index;
    result[i] = input[index] * (1 - frac) + input[nextIndex] * frac;
  }
  return result;
}

const SAMPLE_RATE_IN = 16000;
const SAMPLE_RATE_OUT = 24000;

// --- Theme Configuration ---
const THEMES = {
  purple: {
    name: 'Neon Purple',
    primary: '#A855F7',
    secondary: '#D8B4FE',
    glow: 'rgba(168,85,247,0.3)',
    bgGlow: 'rgba(168,85,247,0.15)',
    border: 'border-purple-500/30',
    button: 'bg-purple-500/20',
  },
  pink: {
    name: 'Cyberpunk Pink',
    primary: '#EC4899',
    secondary: '#FBCFE8',
    glow: 'rgba(236,72,153,0.3)',
    bgGlow: 'rgba(236,72,153,0.15)',
    border: 'border-pink-500/30',
    button: 'bg-pink-500/20',
  },
  emerald: {
    name: 'Forest Emerald',
    primary: '#10B981',
    secondary: '#A7F3D0',
    glow: 'rgba(16,185,129,0.3)',
    bgGlow: 'rgba(16,185,129,0.15)',
    border: 'border-emerald-500/30',
    button: 'bg-emerald-500/20',
  },
  blue: {
    name: 'Midnight Blue',
    primary: '#3B82F6',
    secondary: '#BFDBFE',
    glow: 'rgba(59,130,246,0.3)',
    bgGlow: 'rgba(59,130,246,0.15)',
    border: 'border-blue-500/30',
    button: 'bg-blue-500/20',
  }
};

export default function App() {
  const [currentTheme, setCurrentTheme] = useState<keyof typeof THEMES>('purple');
  const theme = THEMES[currentTheme];

  const [micLevel, setMicLevel] = useState(0);
  const [outputLevel, setOutputLevel] = useState(0);
  const smoothedOutputLevelRef = useRef(0);
  const [isActive, setIsActive] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [transcription, setTranscription] = useState<{user: string, alpa: string}>({user: '', alpa: ''});
  const [showDebug, setShowDebug] = useState(false);
  const [lastMessageTime, setLastMessageTime] = useState(0);
  const [gameMode, setGameMode] = useState<GameType>('none');
  const [isSpeakerEnabled, setIsSpeakerEnabled] = useState(true);
  const [textInput, setTextInput] = useState('');
  const pendingTextMessageRef = useRef<string | null>(null);

  // Secure Lock System States
  const [isLocked, setIsLocked] = useState(true);
  const [passwordInput, setPasswordInput] = useState('');
  const [lockError, setLockError] = useState('');

  interface ChatMessage {
    id: string;
    sender: 'user' | 'alpa';
    text: string;
    timestamp: number;
  }

  const [chatHistory, setChatHistory] = useState<ChatMessage[]>(() => {
    try {
      const saved = localStorage.getItem('alpa_chat_history');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });
  const [showHistory, setShowHistory] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const currentUserTextRef = useRef('');
  const currentAlpaTextRef = useRef('');

  useEffect(() => {
    localStorage.setItem('alpa_chat_history', JSON.stringify(chatHistory));
  }, [chatHistory]);

  useEffect(() => {
    if (showHistory) {
      setTimeout(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  }, [chatHistory, showHistory]);

  const addMessageToHistory = useCallback((sender: 'user' | 'alpa', text: string) => {
    if (!text || !text.trim()) return;
    setChatHistory(prev => {
      const lastMsg = prev[prev.length - 1];
      if (lastMsg && lastMsg.sender === sender && lastMsg.text.trim() === text.trim()) {
        return prev;
      }
      return [
        ...prev,
        {
          id: Math.random().toString(36).substring(7),
          sender,
          text: text.trim(),
          timestamp: Date.now()
        }
      ];
    });
  }, []);

  const handleToggleSpeaker = () => {
    setIsSpeakerEnabled(prev => {
      const nextVal = !prev;
      if (!nextVal) {
        stopSpeaking();
        audioQueueRef.current = [];
        nextPlayTimeRef.current = 0;
      }
      return nextVal;
    });
  };

  const handleSendTextMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!textInput.trim()) return;

    const messageText = textInput.trim();
    setTextInput('');

    // Add to chat history immediately
    addMessageToHistory('user', messageText);
    currentUserTextRef.current = messageText;

    if (isActive && liveSessionRef.current) {
      try {
        liveSessionRef.current.sendRealtimeInput({
          text: messageText
        });
      } catch (err) {
        console.error('Failed to send text input:', err);
      }
    } else {
      pendingTextMessageRef.current = messageText;
      await startAlpa();
    }
  };

  const handleUnlock = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (passwordInput === 'ADARSH2026') {
      setIsLocked(false);
      setLockError('');
    } else {
      setLockError('ACCESS DENIED: INVALID PASSKEY');
      setPasswordInput('');
    }
  };

  // Animation States
  const [animState, setAnimState] = useState('idle'); // idle, listening, speaking
  useEffect(() => {
    let checkInterval: any;
    if (isActive) {
      checkInterval = setInterval(() => {
        const silentTime = Date.now() - lastMessageTime;
        if (silentTime > 20000) { // 20 seconds of silence from model
          console.warn('Alpa seems unresponsive (silence timeout)');
          // Option: trigger a heartbeat or reconnect? 
          // For now just log it.
        }
      }, 5000);
    }
    return () => clearInterval(checkInterval);
  }, [isActive, lastMessageTime]);

  const [expression, setExpression] = useState('happy'); // happy, sad, heartbroken, excited, caring, sassy, surprised, embarrassed, confused, thinking
  const [currentVisual, setCurrentVisual] = useState(DEFAULT_VISUAL);
  const [isLipSyncEnabled, setIsLipSyncEnabled] = useState(false);
  const [isBlinking, setIsBlinking] = useState(false);

  // Preload Images
  useEffect(() => {
    const imagesToPreload = [
      DEFAULT_VISUAL,
      "https://i.ibb.co/TDPqWrQP/chin.jpg",
      "https://i.ibb.co/fzg90pKT/wink.jpg",
      "https://i.ibb.co/k6zJ0Rby/blush.jpg",
      "https://i.ibb.co/rBPqMhQ/pout.jpg",
      "https://i.ibb.co/Mx8HBnh3/thinking.jpg",
      "https://i.ibb.co/VWnmW51k/smirk.jpg",
      "https://i.ibb.co/mVMvKSpt/heart-eyes.jpg",
      "https://i.ibb.co/Q7dWVLNg/starry-eyes.jpg",
      "https://i.ibb.co/LX29jXmW/nervous1.jpg",
      "https://i.ibb.co/rK9HRgg5/nervous2.jpg",
      "https://i.ibb.co/23v3Jh0y/angry.jpg",
      "https://i.ibb.co/BVSHQHBB/hair-swirl.jpg",
      ANIME_GIRL_MOUTH_OPEN,
      ANIME_GIRL_EYES_CLOSED
    ];
    imagesToPreload.forEach(url => {
      const img = new Image();
      img.src = url;
    });
  }, []);

  // --- Background Music Logic ---
  const musicRefs = useRef<Record<string, HTMLAudioElement>>({});
  const themeMusicRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Initialize audio objects
    Object.entries(MOOD_MUSIC).forEach(([key, url]) => {
      const audio = new Audio(url);
      audio.loop = true;
      audio.volume = 0;
      musicRefs.current[key] = audio;
    });

    // Initialize main theme
    const themeAudio = new Audio(BACKGROUND_THEME_URL);
    themeAudio.loop = true;
    themeAudio.volume = 0;
    themeMusicRef.current = themeAudio;

    return () => {
      Object.values(musicRefs.current).forEach((audio: HTMLAudioElement) => {
        audio.pause();
        audio.src = '';
      });
      if (themeMusicRef.current) {
        themeMusicRef.current.pause();
        themeMusicRef.current.src = '';
      }
    };
  }, []);

  useEffect(() => {
    if (!isActive) {
      const allMusic = [...Object.values(musicRefs.current)];
      if (themeMusicRef.current) allMusic.push(themeMusicRef.current);

      allMusic.forEach((audio: HTMLAudioElement) => {
        // Gradual fade out
        const fadeOut = setInterval(() => {
          if (audio.volume > 0.01) {
            audio.volume = Math.max(0, audio.volume - 0.01);
          } else {
            audio.volume = 0;
            audio.pause();
            clearInterval(fadeOut);
          }
        }, 150);
      });
      return;
    }

    // Play Main Theme
    if (themeMusicRef.current) {
      if (themeMusicRef.current.paused) {
        themeMusicRef.current.play().catch(err => console.log('Theme music play blocked:', err));
      }
      const themeFadeIn = setInterval(() => {
        if (themeMusicRef.current && themeMusicRef.current.volume < 0.1) {
          themeMusicRef.current.volume = Math.min(0.1, themeMusicRef.current.volume + 0.005);
        } else {
          clearInterval(themeFadeIn);
        }
      }, 200);
    }

    const targetAudio = musicRefs.current[expression];
    if (targetAudio) {
      if (targetAudio.paused) {
        targetAudio.play().catch(err => console.log('Music play blocked:', err));
      }

      // Cross-fade
      Object.entries(musicRefs.current).forEach(([key, audio]: [string, HTMLAudioElement]) => {
        if (key === expression) {
          const fadeIn = setInterval(() => {
            if (audio.volume < 0.15) {
              audio.volume = Math.min(0.15, audio.volume + 0.01);
            } else {
              clearInterval(fadeIn);
            }
          }, 150);
        } else {
          const fadeOut = setInterval(() => {
            if (audio.volume > 0.01) {
              audio.volume = Math.max(0, audio.volume - 0.01);
            } else {
              audio.volume = 0;
              audio.pause();
              clearInterval(fadeOut);
            }
          }, 150);
        }
      });
    }
  }, [expression, isActive]);

  // Blink logic
  useEffect(() => {
    let blinkTimeout: number;
    const scheduleBlink = () => {
      const delay = 2000 + Math.random() * 3000; // 2-5 seconds
      blinkTimeout = window.setTimeout(() => {
        setIsBlinking(true);
        setTimeout(() => setIsBlinking(false), 150);
        scheduleBlink();
      }, delay);
    };
    scheduleBlink();
    return () => clearTimeout(blinkTimeout);
  }, []);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserOutRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const liveSessionRef = useRef<any>(null);
  const audioQueueRef = useRef<Float32Array[]>([]);
  const nextPlayTimeRef = useRef<number>(0);
  const screenStreamRef = useRef<MediaStream | null>(null);
  const retryCountRef = useRef<number>(0);

  // --- Audio Logic ---
  const initAudio = async () => {
    if (!audioContextRef.current) {
      audioContextRef.current = new AudioContext({ sampleRate: SAMPLE_RATE_OUT });
    }
    
    if (audioContextRef.current.state === 'suspended') {
      await audioContextRef.current.resume();
    }

    if (!analyserOutRef.current && audioContextRef.current) {
      analyserOutRef.current = audioContextRef.current.createAnalyser();
      analyserOutRef.current.fftSize = 512;
      analyserOutRef.current.smoothingTimeConstant = 0.2;
      analyserOutRef.current.connect(audioContextRef.current.destination);
    }
  };

  useEffect(() => {
    let animationFrameId: number;
    const updateOutputLevel = () => {
      if (isSpeaking && analyserOutRef.current) {
        const dataArray = new Uint8Array(analyserOutRef.current.frequencyBinCount);
        analyserOutRef.current.getByteFrequencyData(dataArray);
        
        // Focus on vocal frequency range (approx 85Hz - 255Hz)
        // With fftSize 512, each bin is approx 46Hz at 24kHz sample rate.
        // Bins 2 to 6 roughly cover the core vocal energy.
        let sum = 0;
        const startBin = 1;
        const endBin = 10;
        for (let i = startBin; i < endBin; i++) {
          sum += dataArray[i];
        }
        const average = sum / (endBin - startBin);
        const target = Math.min(1, average / 160); // Heavier weighting for opening
        
        // Lerp for smoothing
        smoothedOutputLevelRef.current += (target - smoothedOutputLevelRef.current) * 0.3;
        setOutputLevel(smoothedOutputLevelRef.current);
      } else {
        smoothedOutputLevelRef.current *= 0.8;
        if (smoothedOutputLevelRef.current < 0.01) smoothedOutputLevelRef.current = 0;
        setOutputLevel(smoothedOutputLevelRef.current);
      }
      animationFrameId = requestAnimationFrame(updateOutputLevel);
    };
    updateOutputLevel();
    return () => cancelAnimationFrame(animationFrameId);
  }, [isSpeaking]);

  const playAudioChunk = (base64Audio: string) => {
    if (!isSpeakerEnabled) return;
    if (!audioContextRef.current || !analyserOutRef.current) return;
    
    // Decode base64 to pcm16
    const binaryString = atob(base64Audio);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    
    // Ensure buffer length is even for Int16Array
    const bufferToUse = bytes.length % 2 !== 0 ? bytes.slice(0, -1).buffer : bytes.buffer;
    const pcm16 = new Int16Array(bufferToUse);
    const float32 = pcm16ToFloat32(pcm16);
    
    const buffer = audioContextRef.current.createBuffer(1, float32.length, SAMPLE_RATE_OUT);
    buffer.getChannelData(0).set(float32);
    
    const source = audioContextRef.current.createBufferSource();
    source.buffer = buffer;
    source.connect(analyserOutRef.current);
    
    const startTime = Math.max(audioContextRef.current.currentTime, nextPlayTimeRef.current);
    source.start(startTime);
    nextPlayTimeRef.current = startTime + buffer.duration;
    
    setIsSpeaking(true);
    source.onended = () => {
      if (audioContextRef.current && audioContextRef.current.currentTime >= nextPlayTimeRef.current - 0.1) {
        setIsSpeaking(false);
      }
    };
  };

  const stopSpeaking = () => {
    setIsSpeaking(false);
    nextPlayTimeRef.current = 0;
  };

  // --- Handlers for Agentic Capabilities ---
  const openWebsite = (url: string) => {
    window.open(url, '_blank');
    return { status: 'success', message: `Opened website: ${url}` };
  };

  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !isActive) return;

    const reader = new FileReader();
    reader.onload = () => {
      const base64 = (reader.result as string).split(',')[1];
      if (liveSessionRef.current) {
        liveSessionRef.current.sendRealtimeInput({
          video: {
            mimeType: file.type,
            data: base64,
          },
        });
        // Explicit text hint
        liveSessionRef.current.sendRealtimeInput({
          text: "User uploaded an image for you to analyze."
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const startScreenShare = async () => {
    try {
      const mediaDevices = navigator.mediaDevices as any;
      if (!mediaDevices || (!mediaDevices.getDisplayMedia && !(navigator as any).getDisplayMedia)) {
        throw new Error('Screen capture is not supported in this browser context. Please try opening the app in a new tab or use a desktop browser.');
      }

      const getDisplayMedia = (mediaDevices.getDisplayMedia 
        ? mediaDevices.getDisplayMedia.bind(mediaDevices) 
        : (navigator as any).getDisplayMedia.bind(navigator));
        
      const stream = await getDisplayMedia({ 
        video: { 
          displaySurface: 'monitor'
        } 
      });
      
      screenStreamRef.current = stream;
      setIsScreenSharing(true);
      
      stream.getVideoTracks()[0].addEventListener('ended', () => {
        screenStreamRef.current = null;
        setIsScreenSharing(false);
      });

      return { status: 'success', message: 'Screen sharing started.' };
    } catch (err: any) {
      console.error('Screen capture failed', err);
      const msg = err.name === 'NotAllowedError' 
        ? 'Permission denied. Please allow screen sharing.' 
        : (err.message || 'Failed to start screen share.');
      setError(msg);
      return { status: 'error', message: msg };
    }
  };

  const analyzeScreen = async () => {
    try {
      if (!screenStreamRef.current) {
        return { 
          status: 'error', 
          message: 'Screen sharing is not active. KN ADARSH, please click the monitor icon at the bottom center to start sharing. I need you to do this before I can see anything!' 
        };
      }

      const track = screenStreamRef.current!.getVideoTracks()[0];
      
      // Fallback for browsers without ImageCapture
      let bitmap;
      if ('ImageCapture' in window) {
        try {
          const imageCapture = new (window as any).ImageCapture(track);
          bitmap = await imageCapture.grabFrame();
        } catch (e) {
          console.warn('ImageCapture failed, falling back to video element', e);
        }
      }
      
      if (!bitmap) {
        // Standard video element fallback
        const video = document.createElement('video');
        video.srcObject = screenStreamRef.current;
        await video.play();
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        canvas.getContext('2d')?.drawImage(video, 0, 0);
        const data = canvas.toDataURL('image/jpeg', 0.8).split(',')[1];
        if (liveSessionRef.current) {
          liveSessionRef.current.sendRealtimeInput({
            video: {
              mimeType: 'image/jpeg',
              data: data
            }
          });
          // Explicit text hint for the model
          liveSessionRef.current.sendRealtimeInput({
            text: "User's current screen captured. Analyze the visual input above."
          });
        }
        video.pause();
        video.srcObject = null;
        return { status: 'success', message: 'Screen captured and sent to your eyes. Please tell me what you see!' };
      }
      
      const canvas = document.createElement('canvas');
      canvas.width = bitmap.width;
      canvas.height = bitmap.height;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(bitmap, 0, 0);
      const data = canvas.toDataURL('image/jpeg', 0.8).split(',')[1];
      
      if (liveSessionRef.current) {
        liveSessionRef.current.sendRealtimeInput({
          video: {
            mimeType: 'image/jpeg',
            data: data
          }
        });
        // Explicit text hint
        liveSessionRef.current.sendRealtimeInput({
          text: "User's current screen captured. Analyze the visual input above."
        });
      }
      return { status: 'success', message: 'Screen captured and sent to your eyes. Please tell me what you see!' };
    } catch (err: any) {
      console.error('Screen analysis failed', err);
      return { status: 'error', message: err.message || 'Analysis failed' };
    }
  };

  // --- Live API Management ---
  const startAlpa = async () => {
    try {
      setError(null);
      if (audioContextRef.current?.state === 'suspended') {
        await audioContextRef.current.resume();
      }
      await initAudio();
      
      const micPermission = await navigator.mediaDevices.getUserMedia({ 
         audio: { 
           echoCancellation: true,
           noiseSuppression: true,
           autoGainControl: true
         } 
      });
      streamRef.current = micPermission;

      const handleError = (errorObj: any) => {
        const msg = (errorObj?.message || String(errorObj)).toLowerCase();
        
        // Auto-reconnect for network issues
        if (msg.includes("network") || msg.includes("fetch") || msg.includes("internal error") || msg.includes("socket") || msg.includes("failed to connect") || msg.includes("unavailable") || msg.includes("connection")) {
          stopAlpa();
          if (retryCountRef.current < 5) {
            retryCountRef.current++;
            const waitTime = 1500 * retryCountRef.current; 
            
            if (msg.includes("unavailable")) {
              setError(`Alpa thodi busy hai (Service Unavailable). Reconnecting... (${retryCountRef.current}/5)`);
            } else {
              setError(`Signal kam aa raha hai... reconnect kar rahi hoon (${retryCountRef.current}/5)`);
            }

            setTimeout(() => {
              startAlpa();
            }, waitTime);
            return;
          }
          setError(msg.includes("unavailable") ? "Alpa abhi rest kar rahi hai (Unavailable). Please refresh or wait a bit." : "Network ki problem hai, ek baar button daba kar phir se try karo?");
        } else if (msg.includes("quota") || msg.includes("limit")) {
          setError("Humne bohot baatein kar li aaj! Limit khatam ho gayi hai. Kal milte hain? (Quota Limit Reached)");
          stopAlpa();
        } else if (msg.includes("goaway") || msg.includes("aborted") || msg.includes("closed")) {
          setError("Session khatam ho gaya. Chalo phir se start karte hain!");
          stopAlpa();
        } else {
          setError("Oops! Kuch gadbad ho gayi. Retry karna chahoge?");
          stopAlpa();
        }
      };

      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/ws`;
      const ws = new WebSocket(wsUrl);

      const sessionProxy = {
        sendRealtimeInput: (input: any) => {
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: 'realtimeInput', input }));
          }
        },
        sendToolResponse: (response: any) => {
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: 'toolResponse', response }));
          }
        },
        close: () => {
          try {
            ws.send(JSON.stringify({ type: 'close' }));
          } catch (e) {}
          ws.close();
        }
      };

      ws.onopen = () => {
        console.log('WebSocket connection to proxy established. Requesting setup...');
        const recentHistory = chatHistory.slice(-15).map(msg => ({
          role: msg.sender === 'user' ? 'user' : 'model',
          text: msg.text
        }));
        ws.send(JSON.stringify({ type: 'setup', history: recentHistory }));
      };

      ws.onmessage = async (event) => {
        try {
          const data = JSON.parse(event.data);
          
          if (data.type === 'open') {
            setIsActive(true);
            setIsListening(true);
            retryCountRef.current = 0; // Reset on success
            setLastMessageTime(Date.now());
            
            // Check for pending text message to send right after connection setup
            if (pendingTextMessageRef.current) {
              console.log('Sending pending text message on connect:', pendingTextMessageRef.current);
              try {
                sessionProxy.sendRealtimeInput({
                  text: pendingTextMessageRef.current
                });
              } catch (err) {
                console.error('Failed to send pending text input:', err);
              }
              pendingTextMessageRef.current = null;
            }
            
            const context = audioContextRef.current!;
            const source = context.createMediaStreamSource(micPermission);
            const processor = context.createScriptProcessor(2048, 1, 1);
            
            processor.onaudioprocess = (e) => {
              if (ws.readyState !== WebSocket.OPEN) return;
              const input = e.inputBuffer.getChannelData(0);

              // Simple volume meter
              let sum = 0;
              for (let i = 0; i < input.length; i++) {
                sum += input[i] * input[i];
              }
              setMicLevel(Math.sqrt(sum / input.length));

              // Resample from context rate to 16k
              const resampled = resample(input, context.sampleRate, SAMPLE_RATE_IN);
              const pcm16 = float32ToPcm16(resampled);
              const b64 = base64Encode(pcm16);
              
              try {
                sessionProxy.sendRealtimeInput({
                  audio: { data: b64, mimeType: 'audio/pcm;rate=16000' }
                });
              } catch (err) {
                console.error('Realtime input error:', err);
              }
            };
            
            source.connect(processor);
            processor.connect(context.destination);
            (context as any).alpaProcessor = processor;
            (context as any).alpaSource = source;
          } 
          else if (data.type === 'message') {
            const message = data.message;
            setLastMessageTime(Date.now());
            if (message.serverContent?.goAway) {
              console.log('Received GoAway signal. Closing connection gracefully.');
              setError("Session limit reached. Click to restart Alpa!");
              stopAlpa();
              return;
            }

            const audioData = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (audioData) {
              playAudioChunk(audioData);
            }

            // Handle Transcription
            // Model output text
            const modelText = message.serverContent?.modelTurn?.parts?.find((p: any) => p.text)?.text;
            if (modelText) {
              setTranscription(prev => ({ ...prev, alpa: modelText }));
              currentAlpaTextRef.current = modelText;
            }
            
            // User input transcription
            const userText = message.serverContent?.userTurn?.parts?.find((p: any) => p.text)?.text 
                          || message.clientContent?.transcription 
                          || message.serverContent?.transcription?.text;
            if (userText) {
              setTranscription(prev => ({ ...prev, user: userText }));
              
              if (currentAlpaTextRef.current) {
                addMessageToHistory('alpa', currentAlpaTextRef.current);
                currentAlpaTextRef.current = '';
              }
              currentUserTextRef.current = userText;
            }

            if (message.serverContent?.modelTurn) {
              if (currentUserTextRef.current) {
                addMessageToHistory('user', currentUserTextRef.current);
                currentUserTextRef.current = '';
              }
            }
            
            if (message.serverContent?.interrupted) {
              stopSpeaking();
              if (currentAlpaTextRef.current) {
                addMessageToHistory('alpa', currentAlpaTextRef.current + "...");
                currentAlpaTextRef.current = '';
              }
            }
            
            if (message.toolCall) {
              for (const call of message.toolCall.functionCalls) {
                let result;
                if (call.name === 'openWebsite') {
                  result = openWebsite((call.args as any).url);
                } else if (call.name === 'analyzeScreen') {
                  result = await analyzeScreen();
                } else if (call.name === 'updateAnimationMetadata') {
                  const args = call.args as any;
                  setAnimState(args.state || 'idle');
                  setExpression(args.expression || 'happy');
                  setIsLipSyncEnabled(!!args.lipSync);
                  if (args.imageLink) setCurrentVisual(args.imageLink);
                  result = { status: 'success' };
                } else if (call.name === 'openMiniGame') {
                  const mode = (call.args as any).type as GameType;
                  setGameMode(mode);
                  result = { status: 'success', message: `Game ${mode} started!` };
                }
                
                if (result) {
                  sessionProxy.sendToolResponse({
                    functionResponses: [{
                      name: call.name,
                      id: call.id,
                      response: result
                    }]
                  });
                }
              }
            }
          }
          else if (data.type === 'close') {
            console.log('Gemini proxy session closed');
            stopAlpa();
          }
          else if (data.type === 'error') {
            console.error('Error from Gemini proxy WebSocket:', data.error);
            handleError(data.error);
          }
        } catch (e) {
          console.error('Error processing WebSocket message:', e);
        }
      };

      ws.onclose = (event) => {
        console.log('WebSocket connection to proxy closed', event);
        stopAlpa();
      };

      ws.onerror = (err) => {
        console.error('WebSocket connection error:', err);
        handleError('WebSocket connection error');
      };

      liveSessionRef.current = sessionProxy;
    } catch (err: any) {
      console.error('Failed to start Alpa:', err);
      const msg = (err?.message || String(err)).toLowerCase();
      if (msg.includes("permission denied") || msg.includes("notallowederror")) {
        setError("Microphone access denied! Please enable mic in browser settings and try again.");
        stopAlpa();
      } else {
        setError("Mic connection mein problem ho rahi hai. Key check karein?");
        stopAlpa();
      }
    }
  };

  const stopAlpa = () => {
    setIsActive(false);
    setIsListening(false);
    setIsSpeaking(false);
    
    if (currentUserTextRef.current) {
      addMessageToHistory('user', currentUserTextRef.current);
      currentUserTextRef.current = '';
    }
    if (currentAlpaTextRef.current) {
      addMessageToHistory('alpa', currentAlpaTextRef.current);
      currentAlpaTextRef.current = '';
    }
    
    if (liveSessionRef.current) {
      liveSessionRef.current.close();
      liveSessionRef.current = null;
    }
    
    if (audioContextRef.current) {
      const context = audioContextRef.current as any;
      if (context.alpaProcessor) {
        try {
          context.alpaProcessor.disconnect();
          context.alpaProcessor.onaudioprocess = null;
        } catch (e) {
          console.log('Processor cleanup err:', e);
        }
        context.alpaProcessor = null;
      }
      if (context.alpaSource) {
        try {
          context.alpaSource.disconnect();
        } catch (e) {
          console.log('Source cleanup err:', e);
        }
        context.alpaSource = null;
      }
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }

    if (screenStreamRef.current) {
      screenStreamRef.current.getTracks().forEach(t => t.stop());
      screenStreamRef.current = null;
    }
    
    // Clear audio queue
    audioQueueRef.current = [];
    nextPlayTimeRef.current = 0;
  };

  const toggleAlpa = () => {
    if (isActive) {
      stopAlpa();
    } else {
      startAlpa();
    }
  };

  return (
    <div className="fixed inset-0 bg-[#000000] flex flex-col items-center justify-center overflow-hidden font-sans text-white">
      {/* Debug View Toggle */}
      <button 
        onClick={() => setShowDebug(!showDebug)} 
        className="fixed top-4 left-4 z-[100] opacity-20 hover:opacity-100 transition-opacity"
      >
        <Settings size={16} />
      </button>

      {/* Debug Info Overlay */}
      <AnimatePresence>
        {showDebug && (
          <motion.div 
            key="debug-overlay"
            initial={{ opacity: 0, x: -100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -100 }}
            className="fixed top-12 left-4 z-[99] bg-black/80 backdrop-blur-xl p-4 rounded-xl border border-white/10 w-64 text-[10px] space-y-2 pointer-events-none"
          >
            <div className="text-gray-400 uppercase tracking-widest font-bold border-b border-white/10 pb-1">Debug Info</div>
            <div><span className="text-indigo-400">Status:</span> {isActive ? 'Live' : 'Paused'}</div>
            <div><span className="text-indigo-400">Mic Level:</span> <div className="inline-block w-20 h-1 bg-gray-700 rounded-full overflow-hidden"><div className="h-full bg-green-500" style={{ width: `${Math.min(100, micLevel * 500)}%` }}></div></div></div>
            <div><span className="text-indigo-400">Retry Count:</span> {retryCountRef.current}</div>
            <div><span className="text-indigo-400">User:</span> <span className="text-gray-300">{transcription.user || '...'}</span></div>
            <div><span className="text-indigo-400">Alpa:</span> <span className="text-gray-300">{transcription.alpa || '...'}</span></div>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="absolute inset-0 z-0 pointer-events-none">
        <motion.div 
          animate={{ opacity: [0.1, 0.2, 0.1] }}
          transition={{ duration: 8, repeat: Infinity }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[900px] blur-[80px]"
          style={{ background: `radial-gradient(circle, ${theme.bgGlow} 0%, rgba(0,0,0,0) 70%)` }}
        />
        <div className="absolute inset-0 opacity-40" style={{ backgroundImage: `linear-gradient(${theme.primary}05 1px,transparent_1px),linear-gradient(90deg,${theme.primary}05 1px,transparent_1px)`, backgroundSize: '100px 100px' }} />
      </div>
      
      {/* Header HUD */}
      <div className="absolute top-0 left-0 right-0 p-8 flex justify-between items-start z-50 pointer-events-none">
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-3">
            <motion.div 
              animate={isLocked ? { scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] } : isActive ? { scale: [1, 1.5, 1], opacity: [1, 0.7, 1] } : { opacity: 0.3 }}
              transition={{ duration: 2, repeat: Infinity }}
              className="w-2.5 h-2.5 rounded-full"
              style={{ 
                backgroundColor: isLocked ? '#EF4444' : theme.primary, 
                boxShadow: `0 0 15px ${isLocked ? '#EF4444' : theme.primary}` 
              }}
            />
            <h1 className="text-xl font-bold tracking-[6px] text-white uppercase opacity-90">ALPA</h1>
          </div>
          <div className="flex gap-4 text-[9px] uppercase tracking-[3px] font-mono" style={{ color: `${theme.primary}99` }}>
            <span>CORE_OS_v3.2</span>
            <span>|</span>
            <span style={{ color: theme.secondary }}>{isActive ? (isListening ? 'Awaiting Audio' : 'Processing') : 'Locked'}</span>
          </div>
        </div>

        {/* Theme Switcher */}
        {!isLocked && (
          <div className="flex gap-2 pointer-events-auto">
            {Object.entries(THEMES).map(([id, t]) => (
              <motion.button
                key={id}
                onClick={() => setCurrentTheme(id as any)}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                className={`w-6 h-6 rounded-full border-2 transition-all ${currentTheme === id ? 'border-white scale-110 shadow-lg' : 'border-transparent'}`}
                style={{ backgroundColor: t.primary }}
                title={t.name}
              />
            ))}
          </div>
        )}
        
        <div className="bg-white/5 border border-white/10 backdrop-blur-md px-4 py-2 rounded-xl flex items-center gap-4">
          <div className="text-right">
            <div className="text-[10px] font-mono uppercase tracking-widest" style={{ color: isLocked ? '#F87171' : `${theme.secondary}CC` }}>
              {isLocked ? 'SYSTEM DETECTED' : "KN ADARSH's Virtual"}
            </div>
            <div className="text-[9px] font-mono uppercase" style={{ color: isLocked ? '#EF4444' : theme.primary }}>
              {isLocked ? 'SYSTEM LOCKED' : 'System Active'}
            </div>
          </div>
          <div className="w-px h-8 bg-white/10" />
          <div className="text-xs font-mono" style={{ color: theme.secondary }}>
            {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </div>
        </div>
      </div>

      {/* MiniGames Overlay */}
      <MiniGames 
        gameType={gameMode} 
        onClose={() => setGameMode('none')} 
        theme={theme}
        onGameEvent={(event, score) => {
          if (liveSessionRef.current) {
            liveSessionRef.current.sendRealtimeInput({
              text: `KN ADARSH GAMING triggered game event: ${event}. Current Game Score: ${score}. Respond to his progress!`
            });
          }
        }}
      />

      {/* Main Visual Container */}
      {!isLocked && (
        <div className="absolute inset-0 flex justify-center items-center z-10 pointer-events-none">
          {/* Character Container - Static for higher quality focus */}
          <motion.div 
            className="relative h-full flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ 
              opacity: expression === 'heartbroken' ? 0.85 : 1,
              x: expression === 'heartbroken' ? [0, -4, 4, -4, 4, 0] : 0,
              y: expression === 'heartbroken' ? [0, 3, 0, 3, 0] : 0,
              filter: expression === 'heartbroken' ? 'brightness(0.7) contrast(1.1)' : 'brightness(1) contrast(1)'
            }}
            transition={{
              x: { duration: 0.3, repeat: expression === 'heartbroken' ? Infinity : 0 },
              y: { duration: 0.2, repeat: expression === 'heartbroken' ? Infinity : 0 },
              opacity: { duration: 0.5 },
              filter: { duration: 0.5 }
            }}
          >
            {/* Soft Ambient Glow */}
            <div className="absolute inset-x-0 top-1/4 bottom-1/4 blur-[120px] rounded-full z-0" style={{ backgroundColor: theme.bgGlow }} />

            {/* Base Image (Alpa Visual) */}
            <motion.img 
              key={currentVisual}
              src={currentVisual || DEFAULT_VISUAL} 
              onError={() => setCurrentVisual(DEFAULT_VISUAL)}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ 
                opacity: 1,
                scale: 1
              }}
              transition={{ 
                duration: 0.6,
                ease: "easeOut"
              }}
              alt="Alpa Visual" 
              className="h-full w-auto object-contain relative z-10"
              style={{ filter: `drop-shadow(0 0 15px ${theme.glow})` }}
              referrerPolicy="no-referrer"
            />

            {/* Mouth Open Overlay (Responsive to audio) */}
            <motion.img 
              src={ANIME_GIRL_MOUTH_OPEN}
              alt="Alpa Talking"
              animate={{ 
                opacity: (isSpeaking && isLipSyncEnabled) ? Math.min(1, outputLevel * 8) : 0,
              }}
              className="absolute inset-0 h-full w-auto object-contain z-20 pointer-events-none"
              referrerPolicy="no-referrer"
            />

            {/* Eyes Closed/Blink Overlay - Also used for Sad/Sobbing effect */}
            <motion.img 
              src={ANIME_GIRL_EYES_CLOSED}
              alt="Alpa Blink"
              animate={{ 
                opacity: (isBlinking || expression === 'sad' || expression === 'heartbroken') ? 1 : 0
              }}
              transition={{ duration: (expression === 'sad' || expression === 'heartbroken') ? 0.4 : 0.05 }}
              className="absolute inset-0 h-full w-auto object-contain z-30 pointer-events-none"
              referrerPolicy="no-referrer"
            />

            {/* Expression Overlays (Subtle Glows) */}
            <AnimatePresence>
              {expression === 'thinking' && (
                <Fragment key="exp-thinking">
                  <motion.div 
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 0.3 }} 
                    exit={{ opacity: 0 }} 
                    className="absolute top-1/4 left-1/4 w-[50%] h-[50%] bg-indigo-500/20 blur-[80px] rounded-full z-0 p-4"
                  >
                    <motion.div 
                      key="thinking-spin"
                      animate={{ rotate: 360 }}
                      transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                      className="w-full h-full border-2 border-dashed border-indigo-400/30 rounded-full"
                    />
                  </motion.div>
                  <motion.div 
                    key="thinking-aura"
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: [0.05, 0.15, 0.05] }} 
                    transition={{ duration: 3, repeat: Infinity }}
                    className="absolute inset-0 bg-white/10 blur-[120px] z-5" 
                  />
                </Fragment>
              )}
              {expression === 'happy' && (
                <Fragment key="exp-happy">
                  <motion.div key="happy-blush-l" initial={{ opacity: 0 }} animate={{ opacity: 0.2 }} exit={{ opacity: 0 }} className="absolute top-[52%] left-[30%] w-[12%] h-[6%] bg-red-400/20 blur-[20px] rounded-full z-40" />
                  <motion.div key="happy-blush-r" initial={{ opacity: 0 }} animate={{ opacity: 0.2 }} exit={{ opacity: 0 }} className="absolute top-[52%] left-[58%] w-[12%] h-[6%] bg-red-400/20 blur-[20px] rounded-full z-40" />
                </Fragment>
              )}
              {(expression === 'sad' || expression === 'heartbroken') && (
                <Fragment key="exp-sad-hb">
                  <motion.div 
                    key="sad-bg"
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: [0.2, expression === 'heartbroken' ? 0.8 : 0.4, 0.2] }} 
                    transition={{ duration: 1.2, repeat: Infinity }}
                    className={`absolute inset-0 ${expression === 'heartbroken' ? 'bg-indigo-950/60' : 'bg-blue-500/20'} blur-[120px] z-5`} 
                  />
                  {expression === 'heartbroken' && (
                    <div key="hb-vignette" className="absolute inset-0 z-50 pointer-events-none overflow-hidden">
                      <div className="absolute inset-0 bg-radial-gradient from-transparent via-indigo-900/10 to-indigo-950/40" />
                    </div>
                  )}
                </Fragment>
              )}
              {expression === 'excited' && (
                <motion.div 
                  key="exp-excited"
                  initial={{ opacity: 0 }} 
                  animate={{ scale: [1, 1.1, 1], opacity: 0.15 }} 
                  className="absolute inset-0 bg-yellow-400/10 blur-[80px] z-5" 
                />
              )}
              {expression === 'embarrassed' && (
                <Fragment key="exp-embarrassed">
                  <motion.div key="emb-blush-l" initial={{ opacity: 0 }} animate={{ opacity: 0.5 }} exit={{ opacity: 0 }} className="absolute top-[52%] left-[32%] w-[10%] h-[5%] bg-red-600/30 blur-[25px] rounded-full z-40" />
                  <motion.div key="emb-blush-r" initial={{ opacity: 0 }} animate={{ opacity: 0.5 }} exit={{ opacity: 0 }} className="absolute top-[52%] left-[58%] w-[10%] h-[5%] bg-red-600/30 blur-[25px] rounded-full z-40" />
                </Fragment>
              )}
              {expression === 'surprised' && (
                <motion.div 
                  key="exp-surprised"
                  initial={{ opacity: 0, scale: 0.8 }} 
                  animate={{ opacity: 0.1, scale: 1.5 }} 
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 bg-white/20 blur-[100px] z-5" 
                />
              )}
              {expression === 'confused' && (
                <motion.div 
                  key="exp-confused"
                  initial={{ opacity: 0 }} 
                  animate={{ opacity: [0.1, 0.2, 0.1] }} 
                  transition={{ duration: 2, repeat: Infinity }}
                  className="absolute inset-0 bg-indigo-500/10 blur-[100px] z-5" 
                />
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      )}

      {/* Bottom HUD */}
      {!isLocked && (
        <div className="absolute bottom-0 left-0 right-0 h-60 bg-gradient-to-t from-black via-black/80 to-transparent flex flex-col items-center justify-end pb-12 z-40">
        
        {/* Waveform Visualization */}
        <div className="flex items-center gap-1.5 h-[60px] mb-8">
          <AnimatePresence>
            {isSpeaking ? (
              [...Array(12)].map((_, i) => (
                <motion.div
                  key={`speaking-${i}`}
                  initial={{ height: 4 }}
                  animate={{ 
                    height: [
                      Math.random() * 20 + 10, 
                      Math.random() * 40 + 20, 
                      Math.random() * 15 + 5
                    ],
                    opacity: [0.3, 0.8, 0.5]
                  }}
                  transition={{ duration: 0.4, repeat: Infinity, ease: "easeInOut", delay: i * 0.03 }}
                  className={`w-1 rounded-full ${i % 3 === 0 ? 'opacity-80' : 'opacity-50'}`}
                  style={{ 
                    backgroundColor: i % 3 === 0 ? theme.secondary : theme.primary,
                    boxShadow: i % 3 === 0 ? `0 0 10px ${theme.primary}` : 'none'
                  }}
                />
              ))
            ) : isListening ? (
              [...Array(8)].map((_, i) => (
                <motion.div
                  key={`listening-${i}`}
                  animate={{ 
                    height: Math.max(4, micLevel * 200 * (1 + Math.random())),
                    opacity: [0.2, 0.4, 0.2]
                  }}
                  transition={{ duration: 0.1 }}
                  className="w-1 rounded-full"
                  style={{ backgroundColor: theme.primary }}
                />
              ))
            ) : (
              <motion.div 
                key="visualizer-static" 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 0.2 }} 
                exit={{ opacity: 0 }}
                className="flex items-center gap-1.5 h-full"
              >
                {[20, 40, 55, 35, 50, 35, 25, 20].map((h, i) => (
                  <div key={`static-${i}`} className="w-1 rounded-full" style={{ height: `${h * 0.4}px`, backgroundColor: theme.primary }} />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Controls Container */}
        <div className="flex flex-wrap items-center justify-center gap-4 md:gap-6 relative z-50 w-full max-w-5xl px-4">
          <div className="flex items-center gap-3">
            {/* Upload Image Button */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImageUpload}
              accept="image/*"
              className="hidden"
            />
            <motion.button
              onClick={() => fileInputRef.current?.click()}
              whileHover={{ scale: 1.1, backgroundColor: `${theme.primary}33` }}
              whileTap={{ scale: 0.95 }}
              className={`w-12 h-12 rounded-2xl border ${theme.border} flex items-center justify-center cursor-pointer bg-black/60 shadow-[0_4px_20px_rgba(0,0,0,0.5)] backdrop-blur-lg transition-all duration-300 group`}
              title="Upload Image"
            >
              <svg 
                xmlns="http://www.w3.org/2000/svg" 
                width="20" height="20" 
                viewBox="0 0 24 24" 
                fill="none" 
                stroke={theme.primary} 
                strokeWidth="2" 
                strokeLinecap="round" 
                strokeLinejoin="round"
                className="group-hover:opacity-80 transition-opacity"
              >
                <line x1="12" y1="5" x2="12" y2="19"/>
                <line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
            </motion.button>

            {/* Share Screen Button */}
            <motion.button
              onClick={startScreenShare}
              whileHover={{ scale: 1.1, backgroundColor: isScreenSharing ? `${theme.primary}4D` : `${theme.primary}33` }}
              whileTap={{ scale: 0.95 }}
              className={`
                w-12 h-12 rounded-2xl border flex items-center justify-center cursor-pointer
                bg-black/60 shadow-[0_4px_20px_rgba(0,0,0,0.5)] backdrop-blur-lg
                transition-all duration-300 group
                ${isScreenSharing ? 'shadow-[0_0_20px_rgba(0,0,0,0.2)]' : 'hover:border-white/40'}
              `}
              style={{ 
                borderColor: isScreenSharing ? theme.secondary : `${theme.primary}4D`,
                boxShadow: isScreenSharing ? `0 0 20px ${theme.glow}` : 'none'
              }}
              title={isScreenSharing ? "Sharing Screen" : "Share Screen"}
            >
              <svg 
                xmlns="http://www.w3.org/2000/svg" 
                width="18" height="18" 
                viewBox="0 0 24 24" 
                fill="none" 
                stroke={isScreenSharing ? theme.secondary : theme.primary} 
                strokeWidth="2" 
                strokeLinecap="round" 
                strokeLinejoin="round"
                className="group-hover:opacity-80 transition-opacity"
              >
                <rect x="2" y="3" width="20" height="14" rx="2" ry="2"/>
                <line x1="8" y1="21" x2="16" y2="21"/>
                <line x1="12" y1="17" x2="12" y2="21"/>
              </svg>
            </motion.button>

            {/* Chat History Button */}
            <motion.button
              onClick={() => setShowHistory(true)}
              whileHover={{ scale: 1.1, backgroundColor: `${theme.primary}33` }}
              whileTap={{ scale: 0.95 }}
              className="w-12 h-12 rounded-2xl border flex items-center justify-center cursor-pointer bg-black/60 shadow-[0_4px_20px_rgba(0,0,0,0.5)] backdrop-blur-lg transition-all duration-300 group"
              style={{ borderColor: `${theme.primary}4D` }}
              title="Conversation History"
            >
              <MessageSquare size={18} style={{ color: theme.primary }} />
            </motion.button>

            {/* Speaker / Mute Toggle Button */}
            <motion.button
              onClick={handleToggleSpeaker}
              whileHover={{ scale: 1.1, backgroundColor: `${theme.primary}33` }}
              whileTap={{ scale: 0.95 }}
              className="w-12 h-12 rounded-2xl border flex items-center justify-center cursor-pointer bg-black/60 shadow-[0_4px_20px_rgba(0,0,0,0.5)] backdrop-blur-lg transition-all duration-300 group"
              style={{ 
                borderColor: isSpeakerEnabled ? `${theme.primary}4D` : 'rgba(239, 68, 68, 0.3)',
                backgroundColor: isSpeakerEnabled ? 'rgba(0,0,0,0.6)' : 'rgba(239, 68, 68, 0.1)'
              }}
              title={isSpeakerEnabled ? "Mute Alpa's Speaker" : "Unmute Alpa's Speaker"}
            >
              {isSpeakerEnabled ? (
                <Volume2 size={18} style={{ color: theme.primary }} />
              ) : (
                <VolumeX size={18} className="text-red-400" />
              )}
            </motion.button>
          </div>

          {/* Text Input console and send next to the mic */}
          <div className="flex items-center gap-3">
            <form 
              onSubmit={handleSendTextMessage}
              className="flex items-center gap-2 bg-black/60 border rounded-2xl px-3 py-1.5 backdrop-blur-lg shadow-[0_4px_20px_rgba(0,0,0,0.5)] h-14 transition-all focus-within:ring-1 focus-within:ring-indigo-500/50 w-52 sm:w-64 md:w-80"
              style={{ borderColor: `${theme.primary}4D` }}
            >
              <input
                type="text"
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder="Type your message to Alpa..."
                className="bg-transparent text-white placeholder-gray-500 text-xs focus:outline-none w-full px-1"
              />
              <motion.button
                type="submit"
                disabled={!textInput.trim()}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className={`p-2 rounded-xl transition-all duration-300 ${
                  textInput.trim() 
                    ? 'bg-indigo-600/80 hover:bg-indigo-500 text-white shadow-[0_0_15px_rgba(99,102,241,0.5)]' 
                    : 'bg-white/5 text-gray-600 cursor-not-allowed'
                }`}
              >
                <Send size={14} />
              </motion.button>
            </form>

            {/* Mic Button / Trigger */}
            <div className="relative">
              <motion.button
                onClick={toggleAlpa}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className={`
                  w-[72px] h-[72px] rounded-full border-2 
                  bg-white/5 flex items-center justify-center cursor-pointer 
                  shadow-[0_0_30px_rgba(0,0,0,0.3)] relative overflow-hidden
                  transition-colors duration-500
                  ${isActive ? 'border-red-500/50' : 'border-white/10'}
                `}
                style={!isActive ? { borderColor: `${theme.primary}66` } : {}}
              >
                <motion.div 
                  animate={isActive ? { scale: [1, 1.2, 1], opacity: [1, 0.8, 1] } : {}}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="w-8 h-8 rounded-full shadow-lg transition-colors duration-500" 
                  style={{ 
                    backgroundColor: isActive ? '#EF4444' : theme.primary,
                    boxShadow: `0 0 20px ${isActive ? '#EF4444' : theme.primary}`
                  }}
                />
              </motion.button>
              
              {isActive && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-[9px] text-white/40 tracking-[2px] uppercase whitespace-nowrap"
                >
                  Tap to Interrupt
                </motion.div>
              )}
            </div>
          </div>
        </div>
      </div>
    )}

      {/* Secure Lock Screen Overlay */}
      {isLocked && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="relative z-50 w-full max-w-md p-8 mx-4 bg-black/80 border border-red-500/30 rounded-3xl shadow-[0_0_50px_rgba(239,68,68,0.15)] backdrop-blur-2xl text-center flex flex-col items-center gap-6"
        >
          {/* Glowing Lock Icon */}
          <div className="relative flex items-center justify-center w-20 h-20 rounded-full border border-red-500/20 bg-red-500/10 shadow-[0_0_20px_rgba(239,68,68,0.1)]">
            <motion.div
              animate={{ opacity: [0.6, 1, 0.6] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <Lock size={36} className="text-red-500" />
            </motion.div>
            <div className="absolute inset-0 rounded-full bg-red-500/5 blur-md" />
          </div>

          {/* Heading */}
          <div className="space-y-1.5">
            <h2 className="text-xl font-bold tracking-[4px] text-white uppercase">
              KN ADARSH GAMING
            </h2>
            <p className="text-xs font-mono tracking-[6px] text-red-500 uppercase font-semibold animate-pulse">
              SYSTEM LOCKED
            </p>
          </div>

          {/* Input & Form */}
          <form onSubmit={handleUnlock} className="w-full space-y-4">
            <div className="relative">
              <input
                type="password"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="ENTER ACCESS PASSKEY"
                className="w-full bg-black/60 border border-white/15 focus:border-red-500/50 rounded-2xl px-5 py-3.5 text-center text-sm font-mono tracking-[4px] text-white placeholder-gray-600 focus:outline-none transition-all focus:ring-1 focus:ring-red-500/20"
              />
            </div>

            {lockError && (
              <motion.p
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-[10px] font-mono tracking-[2px] text-red-400 font-bold uppercase"
              >
                {lockError}
              </motion.p>
            )}

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              className="w-full bg-red-600/20 hover:bg-red-600/30 border border-red-500/40 hover:border-red-500/60 text-white rounded-2xl py-3.5 text-xs font-bold uppercase tracking-[4px] transition-all shadow-[0_0_20px_rgba(239,68,68,0.1)] hover:shadow-[0_0_30px_rgba(239,68,68,0.2)]"
            >
              Unlock System
            </motion.button>
          </form>

          {/* Footer branding */}
          <p className="text-[8px] font-mono text-white/30 tracking-[3px] uppercase mt-2">
            SECURITY protocol V9.4.1
          </p>
        </motion.div>
      )}

      {/* Enhanced Status/Error Display */}
      <AnimatePresence>
        {error && (
          <motion.div 
            key="status-error-overlay"
            initial={{ opacity: 0, y: -20, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: -20, x: '-50%' }}
            className="fixed top-24 left-1/2 z-[100] w-[90%] max-w-sm"
          >
            <div className="bg-red-500/20 border border-red-500/40 backdrop-blur-xl p-4 rounded-2xl flex flex-col items-center gap-3 shadow-2xl overflow-hidden relative">
              <div className="absolute top-0 left-0 w-full h-1 bg-red-500/30 overflow-hidden">
                <motion.div 
                  className="h-full bg-red-500"
                  animate={{ x: ['-100%', '100%'] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                />
              </div>
              
              <p className="text-white text-xs font-medium text-center leading-relaxed">
                {error}
              </p>
              
              <button 
                onClick={() => { stopAlpa(); setTimeout(startAlpa, 300); }}
                className="bg-white/10 hover:bg-white/20 px-6 py-2 rounded-xl text-[10px] font-bold uppercase tracking-[2px] transition-all active:scale-95 text-white"
              >
                Reset Connection
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sliding Conversation History Panel */}
      <AnimatePresence>
        {showHistory && (
          <motion.div
            initial={{ x: '100%', opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '100%', opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 h-full w-full sm:w-[400px] bg-black/80 backdrop-blur-2xl border-l border-white/10 z-[80] flex flex-col shadow-[0_0_50px_rgba(0,0,0,0.8)]"
          >
            {/* Drawer Header */}
            <div className="p-6 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageSquare size={18} style={{ color: theme.primary }} />
                <h2 className="font-bold tracking-wider uppercase text-xs font-mono">Memory Log</h2>
              </div>
              <div className="flex items-center gap-2">
                {chatHistory.length > 0 && (
                  <button
                    onClick={() => {
                      if (window.confirm("Alpa ki saari memory clear karni hai?")) {
                        setChatHistory([]);
                      }
                    }}
                    className="p-2 rounded-lg hover:bg-white/5 transition-colors text-white/40 hover:text-red-400 cursor-pointer"
                    title="Clear Memory"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
                <button
                  onClick={() => setShowHistory(false)}
                  className="p-2 rounded-lg hover:bg-white/5 transition-colors text-white/40 hover:text-white cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Message List */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
              {chatHistory.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-4">
                  <motion.div
                    animate={{ scale: [1, 1.05, 1], opacity: [0.3, 0.6, 0.3] }}
                    transition={{ duration: 3, repeat: Infinity }}
                  >
                    <MessageSquare size={36} className="text-white/20 mb-3" />
                  </motion.div>
                  <p className="text-xs text-white/40 font-mono">No past chats recorded yet.</p>
                  <p className="text-[10px] text-white/30 max-w-[200px] mt-1">Start speaking to Alpa to build her memory log!</p>
                </div>
              ) : (
                chatHistory.map((msg, index) => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(index * 0.05, 0.3) }}
                    className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[85%] px-4 py-2.5 rounded-2xl text-xs leading-relaxed ${
                        msg.sender === 'user'
                          ? 'bg-white/10 text-white rounded-tr-none border border-white/5'
                          : 'bg-black/40 text-gray-200 rounded-tl-none'
                      }`}
                      style={
                        msg.sender === 'alpa'
                          ? { borderLeft: `3px solid ${theme.primary}`, borderTop: '1px solid rgba(255,255,255,0.05)' }
                          : {}
                      }
                    >
                      <div className="font-semibold text-[10px] uppercase tracking-wider mb-1 opacity-60">
                        {msg.sender === 'user' ? 'You' : 'Alpa'}
                      </div>
                      <div className="whitespace-pre-wrap">{msg.text}</div>
                      <div className="text-[8px] opacity-40 text-right mt-1.5 font-mono">
                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Footer info */}
            <div className="p-4 bg-white/5 border-t border-white/10 text-center">
              <p className="text-[9px] font-mono text-white/30 uppercase tracking-widest">
                Alpa remembers this log automatically
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
