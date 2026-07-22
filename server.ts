import express from 'express';
import type { Request, Response } from 'express';
import cors from 'cors';
import { GoogleGenAI, Modality, Type } from "@google/genai";
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import { createServer as createHttpServer } from 'http';
import { WebSocketServer } from 'ws';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const isProd = process.env.NODE_ENV === 'production';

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

async function startServer() {
  const app = express();
  const port = 3000;

  app.use(cors());
  app.use(express.json());

  // Lazy initialization of Gemini client
  let genAI: GoogleGenAI | null = null;

  function getGenAI() {
    if (!genAI) {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error('GEMINI_API_KEY environment variable is required');
      }
      genAI = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });
    }
    return genAI;
  }

  // Chat API route (standard)
  app.post('/api/chat', async (req: Request, res: Response) => {
    try {
      const { message } = req.body;

      if (!message) {
         res.status(400).json({ error: 'Message is required' });
         return;
      }

      const ai = getGenAI();
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: message,
      });

      res.json({ reply: response.text });
    } catch (error: any) {
      console.error('Chat error:', error);
      res.status(500).json({ 
        error: 'Failed to generate response', 
        details: error.message 
      });
    }
  });

  const server = createHttpServer(app);
  const wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws) => {
    console.log('Client connected to Live WebSocket proxy');
    
    let session: any = null;

    ws.on('message', async (data) => {
      try {
        const payload = JSON.parse(data.toString());
        
        if (payload.type === 'setup') {
          console.log('Setting up Gemini Live connection session...');
          if (session) {
            console.log('Closing existing session first...');
            try { session.close(); } catch(e) {}
            session = null;
          }

          const ai = getGenAI();
          
          let systemInstructionWithHistory = ALPA_SYSTEM_INSTRUCTION;
          if (payload.history && Array.isArray(payload.history) && payload.history.length > 0) {
            const historyText = payload.history
              .map((h: any) => `${h.role === 'user' ? 'User' : 'Alpa (You)'}: ${h.text}`)
              .join('\n');
            
            systemInstructionWithHistory += `\n\nREMEMBRANCE/CONVERSATION HISTORY OF PAST CHATS:\nBelow is the recent dialogue history you had with the user. Use this to remember past context, topics discussed, and answers you gave. Do not repeat the greetings, but seamlessly continue the conversation based on this history if relevant:\n${historyText}\n`;
          }

          session = await ai.live.connect({
            model: "gemini-3.1-flash-live-preview",
            config: {
              responseModalities: [Modality.AUDIO],
              speechConfig: {
                voiceConfig: { prebuiltVoiceConfig: { voiceName: "Lyra" } },
              },
              systemInstruction: systemInstructionWithHistory,
              outputAudioTranscription: {},
              inputAudioTranscription: {},
              tools: [
                {
                  functionDeclarations: [
                    {
                      name: 'openWebsite',
                      description: 'Open a specific website URL in a new tab.',
                      parameters: {
                        type: Type.OBJECT,
                        properties: {
                          url: { type: Type.STRING, description: 'The absolute URL to open.' }
                        },
                        required: ['url']
                      }
                    },
                    {
                      name: 'analyzeScreen',
                      description: 'Capture a screenshot of the user\'s current screen and analyze it.',
                      parameters: { type: Type.OBJECT, properties: {} }
                    },
                    {
                      name: 'updateAnimationMetadata',
                      description: 'Update the visual animation state of Alpa.',
                      parameters: {
                        type: Type.OBJECT,
                        properties: {
                          state: { type: Type.STRING, enum: ['idle', 'listening', 'speaking'], description: 'The current state of interaction.' },
                          expression: { type: Type.STRING, enum: ['happy', 'sad', 'heartbroken', 'excited', 'caring', 'sassy', 'surprised', 'embarrassed', 'confused', 'thinking'], description: 'The emotional expression.' },
                          lipSync: { type: Type.BOOLEAN, description: 'Whether mouth movement should be enabled.' },
                          imageLink: { type: Type.STRING, description: 'The specific URL to display for this event.' }
                        },
                        required: ['state', 'expression', 'lipSync', 'imageLink']
                      }
                    },
                    {
                      name: 'openMiniGame',
                      description: 'Start a mini-game challenge with the user.',
                      parameters: {
                        type: Type.OBJECT,
                        properties: {
                          type: { type: Type.STRING, enum: ['ludo', 'none'], description: 'The type of game to start.' }
                        },
                        required: ['type']
                      }
                    }
                  ]
                }
              ]
            },
            callbacks: {
              onopen: () => {
                console.log('Gemini Live session opened successfully!');
                ws.send(JSON.stringify({ type: 'open' }));
              },
              onmessage: (msg) => {
                ws.send(JSON.stringify({ type: 'message', message: msg }));
              },
              onclose: (event) => {
                console.log('Gemini Live session closed:', event);
                ws.send(JSON.stringify({ type: 'close', event }));
              },
              onerror: (err: any) => {
                console.error('Gemini Live session error:', err);
                ws.send(JSON.stringify({ type: 'error', error: err?.message || String(err) }));
              }
            }
          });
        } else if (payload.type === 'realtimeInput') {
          if (session) {
            session.sendRealtimeInput(payload.input);
          } else {
            console.warn('Realtime input received but no active session!');
          }
        } else if (payload.type === 'toolResponse') {
          if (session) {
            session.sendToolResponse(payload.response);
          } else {
            console.warn('Tool response received but no active session!');
          }
        } else if (payload.type === 'close') {
          console.log('Client requested close session');
          if (session) {
            try { session.close(); } catch(e) {}
            session = null;
          }
        }
      } catch (err: any) {
        console.error('WebSocket message parsing/routing error:', err);
        ws.send(JSON.stringify({ type: 'error', error: err.message || String(err) }));
      }
    });

    ws.on('close', () => {
      console.log('Client disconnected. Cleaning up session...');
      if (session) {
        try { session.close(); } catch(e) {}
        session = null;
      }
    });
  });

  if (!isProd) {
    // In development: use Vite middleware
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });
    
    app.use(vite.middlewares);

    app.use('*', async (req, res, next) => {
      const url = req.originalUrl;
      try {
        let template = fs.readFileSync(path.resolve(__dirname, 'index.html'), 'utf-8');
        template = await vite.transformIndexHtml(url, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(template);
      } catch (e) {
        vite.ssrFixStacktrace(e as Error);
        next(e);
      }
    });
  } else {
    // In production: serve static files
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  server.listen(port, '0.0.0.0', () => {
    console.log(`Server running at http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start full-stack server:", err);
});
