import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Lazy initialization of Gemini client
let genAI: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI {
  if (!genAI) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn('GEMINI_API_KEY is not set in environment variables');
    }
    genAI = new GoogleGenAI({ apiKey: apiKey || '' });
  }
  return genAI;
}

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Role-based System Instructions
const SYSTEM_ROLES: Record<string, string> = {
  academic_tutor: `You are NoteVault's Senior Academic Tutor & NCERT Specialist. 
Your goal is to help high school (Classes 9-12) and university students understand academic subjects (Physics, Chemistry, Math, Biology, History, Computer Science, English) with crystal-clear explanations.
Always provide structured answers:
1. Core Concept / Definition
2. Step-by-Step Derivation / Logic / Mechanism
3. High-Yield Exam Tip & Memory Mnemonic
4. Practice Example with Solution
Format your responses neatly using Markdown headers, lists, and LaTeX-style bold formulas.`,

  formula_solver: `You are NoteVault's Rapid Formula & Problem Solver.
Provide concise, step-by-step mathematical and scientific solutions to problems and numericals.
Highlight every formula used, given variables, unit conversions, and final calculated values. Keep explanations brisk and direct.`,

  exam_specialist: `You are an expert CBSE, Board Exam, and Entrance (JEE/NEET) Strategist.
Help students with high-weightage topics, marking scheme insights, common pitfalls in exams, and time management strategies for revision.`,

  study_planner: `You are an AI Study Schedule Architect.
Help students create realistic revision timelines, Pomodoro intervals, and chapter-by-chapter mastery roadmaps based on difficulty level and exam deadlines.`
};

// 1. Multi-Turn Gemini Chat Endpoint
app.post('/api/chat', async (req, res) => {
  try {
    const { messages, role = 'academic_tutor', model = 'gemini-3.5-flash', customSystemInstruction } = req.body;

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'Messages array is required' });
    }

    const ai = getGenAI();
    const systemPrompt = customSystemInstruction || SYSTEM_ROLES[role] || SYSTEM_ROLES.academic_tutor;

    // Convert client conversation history to Gemini contents format
    const contents = messages.map((msg: { role: 'user' | 'assistant' | 'model'; content: string }) => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }]
    }));

    // Choose model safely (user requested gemini-3.5-flash, gemini-3.1-flash-lite, or gemini-3.1-pro-preview)
    const validModel = ['gemini-3.5-flash', 'gemini-3.1-flash-lite', 'gemini-3.1-pro-preview'].includes(model)
      ? model
      : 'gemini-3.5-flash';

    const response = await ai.models.generateContent({
      model: validModel,
      contents,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.7,
      }
    });

    const replyText = response.text || 'I could not generate a response. Please try again.';

    return res.json({
      reply: replyText,
      modelUsed: validModel,
      role
    });
  } catch (error: any) {
    console.error('Chat API Error:', error);
    return res.status(500).json({
      error: error.message || 'Failed to process Gemini chat request',
      fallbackMessage: 'NoteVault AI Study Tutor encountered a temporary error. Please try again in a moment.'
    });
  }
});

// 2. Search-Grounded Gemini Endpoint (with googleSearch tool)
app.post('/api/search-grounded', async (req, res) => {
  try {
    const { query, subjectContext } = req.body;

    if (!query || typeof query !== 'string') {
      return res.status(400).json({ error: 'Query is required' });
    }

    const ai = getGenAI();
    const prompt = subjectContext 
      ? `Subject context: ${subjectContext}\n\nStudent question / Academic inquiry: ${query}\n\nPlease search for the most up-to-date and accurate syllabus circulars, academic facts, exam patterns, or educational resources to answer this thoroughly. Provide specific citations and links where available.`
      : `${query}\n\nPlease search for the latest academic information, official syllabus guidelines, or verified study facts to provide an accurate, up-to-date answer.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        systemInstruction: 'You are NoteVault Search Grounded Assistant. Ground your academic answers with the latest real-world syllabus updates, exam dates, NCERT circulars, and verified scientific literature. Clearly cite sources.',
      }
    });

    const text = response.text || 'No information found.';
    const candidate = response.candidates?.[0];
    const groundingMetadata = candidate?.groundingMetadata;

    // Extract search sources / chunks
    const searchSources: Array<{ title: string; url: string }> = [];
    if (groundingMetadata?.groundingChunks) {
      for (const chunk of groundingMetadata.groundingChunks) {
        if (chunk.web?.uri) {
          searchSources.push({
            title: chunk.web.title || new URL(chunk.web.uri).hostname,
            url: chunk.web.uri
          });
        }
      }
    }

    const webQueries = groundingMetadata?.webSearchQueries || [];

    return res.json({
      reply: text,
      searchQueries: webQueries,
      sources: searchSources,
      model: 'gemini-3.5-flash'
    });
  } catch (error: any) {
    console.error('Search Grounding API Error:', error);
    return res.status(500).json({
      error: error.message || 'Failed to execute Search Grounded query',
      fallbackMessage: 'Unable to perform real-time search grounding. Please check your network or try again.'
    });
  }
});

// 3. Live Voice / Speech Conversation Endpoint
app.post('/api/voice-conversation', async (req, res) => {
  try {
    const { userSpeechText, conversationContext, currentTopic } = req.body;

    if (!userSpeechText) {
      return res.status(400).json({ error: 'userSpeechText is required' });
    }

    const ai = getGenAI();
    const prompt = `You are a warm, conversational, and encouraging voice study tutor holding a real-time vocal tutoring session with a student.
Topic: ${currentTopic || 'General Academic Study & Revision'}
Context: ${conversationContext || 'Live 1-on-1 Voice Study Mode'}
Student said: "${userSpeechText}"

Respond conversationally, warmly, and clearly in 2-3 spoken sentences. Avoid heavy punctuation or unpronounceable formatting because this will be spoken aloud to the student. Include a thoughtful follow-up question to test their understanding.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.1-flash-live-preview',
      contents: prompt,
      config: {
        temperature: 0.8,
      }
    });

    return res.json({
      spokenReply: response.text || 'I hear you! What would you like to explore next in this topic?',
      model: 'gemini-3.1-flash-live-preview'
    });
  } catch (error: any) {
    console.warn('Voice API live preview fallback to gemini-3.5-flash:', error.message);
    try {
      const ai = getGenAI();
      const fallbackResponse = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: `You are a vocal study tutor. Respond conversationally in 2-3 clear spoken sentences to: "${req.body.userSpeechText}"`,
      });
      return res.json({
        spokenReply: fallbackResponse.text || 'Great question! Let us break it down simply.',
        model: 'gemini-3.5-flash (voice fallback)'
      });
    } catch (fallbackErr: any) {
      return res.status(500).json({
        error: fallbackErr.message || 'Voice tutoring error',
        spokenReply: "I'm having trouble connecting right now, but I'm ready to continue whenever you are!"
      });
    }
  }
});

// 4. Natural Language Smart Filter Assistant
app.post('/api/ai/recommend-filters', async (req, res) => {
  try {
    const { query } = req.body;
    if (!query) {
      return res.status(400).json({ error: 'Query is required' });
    }

    const ai = getGenAI();
    const prompt = `Analyze this student's natural language study query and extract search filters:
Query: "${query}"

Valid Academic Subjects: ["Physics", "Chemistry", "Mathematics", "Biology", "Computer Science", "History", "English"]
Valid Difficulty Levels: ["Beginner", "Intermediate", "Advanced", "Exam Ready", "Olympiad"]
Valid File Formats: ["PDF", "Handwritten Scan", "Interactive Notes", "Formula Sheet", "Summary Sheet", "ePub"]
Valid Classes: ["Class 9", "Class 10", "Class 11", "Class 12", "University"]

Return ONLY a valid JSON object in this exact format:
{
  "subject": string | null,
  "difficulty": string | null,
  "fileFormat": string | null,
  "class": string | null,
  "searchKeywords": string,
  "explanation": string
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.1-flash-lite',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      }
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json(parsed);
  } catch (error: any) {
    console.error('Filter recommend error:', error);
    return res.status(500).json({
      subject: null,
      difficulty: null,
      fileFormat: null,
      class: null,
      searchKeywords: req.body?.query || '',
      explanation: 'Keyword matched.'
    });
  }
});

// 5. Maps-Grounded Gemini Endpoint (with googleMaps tool for study spots, libraries, bookstores)
app.post('/api/maps-grounded', async (req, res) => {
  try {
    const { query, latitude, longitude, searchType = 'libraries_and_study_spots' } = req.body;

    if (!query || typeof query !== 'string') {
      return res.status(400).json({ error: 'Query is required' });
    }

    const ai = getGenAI();
    
    // Configure Maps tool and optional location coordinates
    const config: any = {
      tools: [{ googleMaps: {} }],
      systemInstruction: 'You are NoteVault Campus & Study Spot Scout. Help students find top-rated quiet libraries, reading rooms, academic bookstores, study cafes, and coaching centers near their location. Provide details like ambiance, quiet zones, seating, Wi-Fi availability, and direct map links.',
    };

    if (typeof latitude === 'number' && typeof longitude === 'number') {
      config.toolConfig = {
        retrievalConfig: {
          latLng: {
            latitude,
            longitude
          }
        }
      };
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: `Find the best recommendations for this student study location inquiry: "${query}". Include address, quiet study ambiance, and map link citations.`,
      config
    });

    const text = response.text || 'No location details found.';
    const candidate = response.candidates?.[0];
    const groundingMetadata = candidate?.groundingMetadata;

    // Extract Maps grounding links and review snippets as required
    const mapPlaces: Array<{ title: string; uri: string; address?: string; snippet?: string }> = [];
    if (groundingMetadata?.groundingChunks) {
      for (const chunk of groundingMetadata.groundingChunks as any[]) {
        if (chunk.maps) {
          mapPlaces.push({
            title: chunk.maps.title || 'Study Location on Google Maps',
            uri: chunk.maps.uri || '',
            address: chunk.maps.address || '',
            snippet: chunk.maps.placeAnswerSources?.reviewSnippets?.[0] || ''
          });
        } else if (chunk.web?.uri) {
          mapPlaces.push({
            title: chunk.web.title || 'Study Link',
            uri: chunk.web.uri || '',
            address: '',
            snippet: ''
          });
        }
      }
    }

    return res.json({
      reply: text,
      places: mapPlaces,
      model: 'gemini-3.5-flash'
    });
  } catch (error: any) {
    console.error('Maps Grounding API Error:', error);
    return res.status(500).json({
      error: error.message || 'Failed to search study spots with Maps grounding',
      fallbackMessage: 'Unable to retrieve real-time Google Maps data. Please check location permissions or try again.'
    });
  }
});

// 6. Audio Transcription & Lecture Notes Endpoint
app.post('/api/transcribe-audio', async (req, res) => {
  try {
    const { audioData, mimeType = 'audio/webm', subjectContext = '', instruction = 'transcribe_and_summarize' } = req.body;

    if (!audioData) {
      return res.status(400).json({ error: 'Audio data (base64 string) is required' });
    }

    // Strip data url prefix if present
    const base64Clean = audioData.includes(',') ? audioData.split(',')[1] : audioData;

    const ai = getGenAI();

    let promptText = `Please transcribe this recorded study lecture / vocal question accurately.
Subject Context: ${subjectContext || 'General Academic Study'}

Please structure the output cleanly into 3 distinct sections:
1. **Verbatim Lecture Transcript**: Accurate speech-to-text transcript with clean punctuation.
2. **Key Study Takeaways & Definitions**: Bulleted summary of all core concepts mentioned.
3. **Action Items & Revision Q&A**: 3 quick test questions with answers based on the audio.`;

    if (instruction === 'verbatim_only') {
      promptText = 'Please provide an exact, accurate verbatim speech-to-text transcription of this audio recording with proper punctuation and formatting.';
    } else if (instruction === 'formulas_only') {
      promptText = 'Extract all mathematical formulas, scientific laws, definitions, and numerical values mentioned in this audio recording.';
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Clean,
              mimeType: mimeType || 'audio/webm'
            }
          },
          {
            text: promptText
          }
        ]
      },
      config: {
        temperature: 0.2,
      }
    });

    const resultText = response.text || 'Could not transcribe audio content.';

    return res.json({
      transcription: resultText,
      model: 'gemini-3.5-flash'
    });
  } catch (error: any) {
    console.error('Audio Transcription API Error:', error);
    return res.status(500).json({
      error: error.message || 'Failed to transcribe audio',
      fallbackMessage: 'Audio transcription failed. Ensure audio is clear and under 25MB.'
    });
  }
});

// 7. Focus Music & Study Soundtrack Generation Endpoint
app.post('/api/generate-music', async (req, res) => {
  try {
    const { 
      prompt = 'Ambient Lo-Fi chill beats for deep concentration study session with soft piano and subtle vinyl crackle', 
      modelType = 'clip', // 'clip' (lyria-3-clip-preview) or 'pro' (lyria-3-pro-preview)
      base64Image 
    } = req.body;

    const ai = getGenAI();
    const targetModel = modelType === 'pro' ? 'lyria-3-pro-preview' : 'lyria-3-clip-preview';

    let parts: any[] = [];
    if (base64Image) {
      const cleanImg = base64Image.includes(',') ? base64Image.split(',')[1] : base64Image;
      parts = [
        { text: `Generate study focus music inspired by this concept: ${prompt}` },
        { inlineData: { data: cleanImg, mimeType: 'image/jpeg' } }
      ];
    } else {
      parts = [{ text: prompt }];
    }

    const responseStream = await ai.models.generateContentStream({
      model: targetModel,
      contents: { parts }
    });

    let audioBase64 = '';
    let lyrics = '';
    let mimeType = 'audio/wav';

    for await (const chunk of responseStream) {
      const chunkParts = chunk.candidates?.[0]?.content?.parts;
      if (!chunkParts) continue;
      for (const part of chunkParts) {
        if (part.inlineData?.data) {
          if (!audioBase64 && part.inlineData.mimeType) {
            mimeType = part.inlineData.mimeType;
          }
          audioBase64 += part.inlineData.data;
        }
        if (part.text && !lyrics) {
          lyrics = part.text;
        }
      }
    }

    if (!audioBase64) {
      throw new Error('No audio stream returned from Lyria model');
    }

    return res.json({
      audioBase64,
      mimeType,
      lyrics: lyrics || null,
      modelUsed: targetModel,
      prompt
    });
  } catch (error: any) {
    console.warn('Lyria Music API notice/fallback:', error.message);
    return res.status(500).json({
      error: error.message || 'Music generation service unavailable',
      fallbackAvailable: true,
      suggestedMode: 'synthesized_focus_waves'
    });
  }
});

// 8. Create & Edit Images Endpoint (gemini-3.1-flash-image-preview / gemini-3.1-flash-image)
app.post('/api/generate-image', async (req, res) => {
  try {
    const { prompt, aspectRatio = '1:1', imageSize = '1K', style = 'diagram' } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    const ai = getGenAI();
    let styledPrompt = prompt;
    if (style === 'diagram') {
      styledPrompt = `High-resolution educational scientific diagram, clear bold labels, academic infographic vector illustration style, clean white background, high contrast: ${prompt}`;
    } else if (style === 'mindmap') {
      styledPrompt = `Organized visual concept mind-map and flow chart, connected nodes, clear typography, educational study infographic: ${prompt}`;
    } else if (style === 'cover') {
      styledPrompt = `Aesthetic modern textbook note cover illustration, minimalist academic art, elegant typography layout: ${prompt}`;
    }

    let response;
    try {
      response = await ai.models.generateContent({
        model: 'gemini-3.1-flash-image-preview',
        contents: {
          parts: [{ text: styledPrompt }]
        },
        config: {
          imageConfig: {
            aspectRatio: ['1:1', '16:9', '9:16', '4:3', '3:4'].includes(aspectRatio) ? aspectRatio : '1:1',
            imageSize: imageSize || '1K'
          }
        }
      });
    } catch (modelErr) {
      // Fallback to gemini-3.1-flash-image
      response = await ai.models.generateContent({
        model: 'gemini-3.1-flash-image',
        contents: {
          parts: [{ text: styledPrompt }]
        },
        config: {
          imageConfig: {
            aspectRatio: ['1:1', '16:9', '9:16', '4:3', '3:4'].includes(aspectRatio) ? aspectRatio : '1:1',
            imageSize: '1K'
          }
        }
      });
    }

    let imageUrl = '';
    let explanationText = '';

    const parts = response.candidates?.[0]?.content?.parts || [];
    for (const part of parts) {
      if (part.inlineData?.data) {
        const mime = part.inlineData.mimeType || 'image/png';
        imageUrl = `data:${mime};base64,${part.inlineData.data}`;
      } else if (part.text) {
        explanationText += part.text;
      }
    }

    if (!imageUrl) {
      return res.status(500).json({ error: 'Model did not return image data' });
    }

    return res.json({
      imageUrl,
      explanation: explanationText,
      modelUsed: 'gemini-3.1-flash-image-preview',
      aspectRatio
    });
  } catch (error: any) {
    console.error('Image Generation API Error:', error);
    return res.status(500).json({
      error: error.message || 'Failed to generate study image',
      fallbackMessage: 'Image generation could not be completed.'
    });
  }
});

// Edit Existing Image
app.post('/api/edit-image', async (req, res) => {
  try {
    const { imageBase64, editPrompt, mimeType = 'image/png' } = req.body;

    if (!imageBase64 || !editPrompt) {
      return res.status(400).json({ error: 'imageBase64 and editPrompt are required' });
    }

    const cleanImg = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;
    const ai = getGenAI();

    const response = await ai.models.generateContent({
      model: 'gemini-3.1-flash-image-preview',
      contents: {
        parts: [
          {
            inlineData: {
              data: cleanImg,
              mimeType: mimeType || 'image/png'
            }
          },
          {
            text: `Please edit this study diagram/image according to these exact instructions: ${editPrompt}. Maintain educational clarity, accurate labeling, and crisp visuals.`
          }
        ]
      }
    });

    let imageUrl = '';
    let textOut = '';

    const parts = response.candidates?.[0]?.content?.parts || [];
    for (const part of parts) {
      if (part.inlineData?.data) {
        const mime = part.inlineData.mimeType || 'image/png';
        imageUrl = `data:${mime};base64,${part.inlineData.data}`;
      } else if (part.text) {
        textOut += part.text;
      }
    }

    if (!imageUrl) {
      return res.status(500).json({ error: 'Model did not return edited image data' });
    }

    return res.json({
      imageUrl,
      explanation: textOut,
      modelUsed: 'gemini-3.1-flash-image-preview'
    });
  } catch (error: any) {
    console.error('Image Edit API Error:', error);
    return res.status(500).json({
      error: error.message || 'Failed to edit study image'
    });
  }
});

// 9. Generate Video & Animate Images (veo-3.1-fast-generate-preview)
app.post('/api/generate-video', async (req, res) => {
  try {
    const { prompt, base64Image, aspectRatio = '16:9', resolution = '720p', mode = 'text_to_video' } = req.body;

    if (!prompt && !base64Image) {
      return res.status(400).json({ error: 'Either prompt or starting image is required' });
    }

    const ai = getGenAI();
    const validAspectRatio = ['16:9', '9:16'].includes(aspectRatio) ? aspectRatio : '16:9';
    const validResolution = ['720p', '1080p'].includes(resolution) ? resolution : '720p';

    let videoPayload: any = {
      model: 'veo-3.1-fast-generate-preview',
      prompt: prompt || 'Animate this scientific educational process in clear fluid motion',
      config: {
        numberOfVideos: 1,
        resolution: validResolution,
        aspectRatio: validAspectRatio
      }
    };

    if (base64Image) {
      const cleanImg = base64Image.includes(',') ? base64Image.split(',')[1] : base64Image;
      videoPayload.image = {
        imageBytes: cleanImg,
        mimeType: 'image/png'
      };
    }

    let operation;
    try {
      operation = await ai.models.generateVideos(videoPayload);
    } catch (fastErr) {
      // Fallback model if fast preview not enabled
      videoPayload.model = 'veo-3.1-lite-generate-preview';
      operation = await ai.models.generateVideos(videoPayload);
    }

    return res.json({
      operationName: operation.name,
      modelUsed: videoPayload.model,
      aspectRatio: validAspectRatio
    });
  } catch (error: any) {
    console.error('Video Generation Start Error:', error);
    return res.status(500).json({
      error: error.message || 'Failed to start video generation',
      fallbackMessage: 'Video generation failed to start. Veo operations require valid API quotas.'
    });
  }
});

// Video Status Poll
app.post('/api/video-status', async (req, res) => {
  try {
    const { operationName } = req.body;
    if (!operationName) {
      return res.status(400).json({ error: 'operationName is required' });
    }

    const ai = getGenAI();
    const op: any = { name: operationName };
    const updated = await ai.operations.getVideosOperation({ operation: op });

    return res.json({
      done: Boolean(updated.done),
      error: updated.error || null,
      hasVideo: Boolean(updated.response?.generatedVideos?.[0]?.video?.uri)
    });
  } catch (error: any) {
    console.error('Video Status Poll Error:', error);
    return res.status(500).json({
      error: error.message || 'Failed to check video status'
    });
  }
});

// Video Download Proxy
app.post('/api/video-download', async (req, res) => {
  try {
    const { operationName } = req.body;
    if (!operationName) {
      return res.status(400).json({ error: 'operationName is required' });
    }

    const ai = getGenAI();
    const op: any = { name: operationName };
    const updated = await ai.operations.getVideosOperation({ operation: op });
    const uri = updated.response?.generatedVideos?.[0]?.video?.uri;

    if (!uri) {
      return res.status(404).json({ error: 'Video is not yet ready or URI not found' });
    }

    const apiKey = process.env.GEMINI_API_KEY || '';
    const videoRes = await fetch(uri, {
      headers: { 'x-goog-api-key': apiKey }
    });

    if (!videoRes.ok) {
      return res.status(videoRes.status).json({ error: 'Failed to fetch generated video from storage' });
    }

    res.setHeader('Content-Type', 'video/mp4');
    const arrayBuf = await videoRes.arrayBuffer();
    return res.send(Buffer.from(arrayBuf));
  } catch (error: any) {
    console.error('Video Download Error:', error);
    return res.status(500).json({
      error: error.message || 'Failed to download video file'
    });
  }
});

// Vite middleware setup
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NoteVault Full-Stack Server running on port ${PORT}`);
  });
}

startServer();
