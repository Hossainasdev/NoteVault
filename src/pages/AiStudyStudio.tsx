import React, { useState, useEffect } from 'react';
import { 
  Sparkles, Music, Image as ImageIcon, Video, Mic, 
  MapPin, Globe, MessageSquare, BookOpen, Wand2, Radio, CheckCircle, ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import MusicStudio from '../components/studio/MusicStudio';
import ImageDiagramStudio from '../components/studio/ImageDiagramStudio';
import VeoVideoStudio from '../components/studio/VeoVideoStudio';
import MapsStudyScout from '../components/studio/MapsStudyScout';
import AudioTranscriber from '../components/studio/AudioTranscriber';
import SearchGroundingStudio from '../components/studio/SearchGroundingStudio';
import GeminiStudyChatbot from '../components/GeminiStudyChatbot';

type StudioTab = 'chat' | 'music' | 'diagrams' | 'video' | 'transcribe' | 'maps' | 'search';

const TABS: Array<{ id: StudioTab; label: string; icon: any; model: string; tag: string; color: string }> = [
  { id: 'chat', label: 'AI Study Tutor & Voice', icon: MessageSquare, model: 'gemini-3.1-pro-preview / 3.5-flash / live', tag: 'Chat & Voice', color: 'indigo' },
  { id: 'music', label: 'Focus Beats & Music', icon: Music, model: 'lyria-3-clip-preview & pro', tag: 'Soundtracks', color: 'amber' },
  { id: 'diagrams', label: 'Diagrams & Cover Art', icon: ImageIcon, model: 'gemini-3.1-flash-image-preview', tag: 'Image Creator & Editor', color: 'purple' },
  { id: 'video', label: 'Veo Video Animations', icon: Video, model: 'veo-3.1-fast-generate-preview', tag: 'Text & Diagram to Video', color: 'rose' },
  { id: 'transcribe', label: 'Lecture Transcriber', icon: Mic, model: 'gemini-3.5-flash (Audio)', tag: 'Voice to Notes', color: 'cyan' },
  { id: 'maps', label: 'Campus & Study Spots', icon: MapPin, model: 'gemini-3.5-flash + googleMaps', tag: 'Maps Grounding', color: 'emerald' },
  { id: 'search', label: 'Syllabus Fact Checker', icon: Globe, model: 'gemini-3.5-flash + googleSearch', tag: 'Search Grounding', color: 'blue' },
];

export default function AiStudyStudio() {
  const [activeTab, setActiveTab] = useState<StudioTab>('chat');

  // Allow URL hash navigation if present
  useEffect(() => {
    const hash = window.location.hash.replace('#', '') as StudioTab;
    if (TABS.some(t => t.id === hash)) {
      setActiveTab(hash);
    }
  }, []);

  const handleSelectTab = (tabId: StudioTab) => {
    setActiveTab(tabId);
    window.location.hash = tabId;
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Studio Hero Header */}
        <div className="relative rounded-3xl bg-zinc-900 text-white p-8 sm:p-12 overflow-hidden shadow-xl border border-zinc-800">
          {/* Subtle Ambient Decorative Gradients */}
          <div className="absolute -top-32 -right-32 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 text-amber-300 text-xs font-black uppercase tracking-wider mb-4 border border-white/10 backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5" />
              NoteVault Next-Gen AI Study Lab
            </div>

            <h1 className="text-3xl sm:text-5xl font-serif font-black tracking-tight text-white leading-tight">
              Multimodal AI Studio for High-Performance Students
            </h1>

            <p className="text-sm sm:text-base text-zinc-300 mt-4 leading-relaxed">
              Supercharge your exam preparation with seven dedicated Gemini engines: live voice tutoring, Lyria focus tracks, diagram generation & editing, Veo video simulations, lecture transcription, and real-time Google Maps & Search grounding.
            </p>
          </div>
        </div>

        {/* Studio Navigation Pills */}
        <div className="bg-white rounded-3xl p-2.5 border border-zinc-200/90 shadow-sm overflow-x-auto">
          <div className="flex items-center gap-2 min-w-max">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => handleSelectTab(tab.id)}
                  className={`px-4 py-3 rounded-2xl font-bold text-xs flex items-center gap-2.5 transition-all ${
                    isActive
                      ? 'bg-zinc-900 text-white shadow-md'
                      : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-amber-300' : 'text-zinc-500'}`} />
                  <span>{tab.label}</span>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono ${
                    isActive ? 'bg-white/20 text-zinc-200' : 'bg-zinc-100 text-zinc-500'
                  }`}>
                    {tab.tag}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab Content Display */}
        <div>
          <AnimatePresence mode="wait">
            {activeTab === 'chat' && (
              <motion.div
                key="chat"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="bg-white rounded-3xl border border-zinc-200/90 p-6 lg:p-8 shadow-sm"
              >
                <div className="mb-6 pb-6 border-b border-zinc-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-black uppercase tracking-wider mb-2 border border-indigo-200/60">
                      <MessageSquare className="w-3.5 h-3.5 text-indigo-600" />
                      Gemini 3.1 Pro & Live Voice Engine
                    </div>
                    <h2 className="text-2xl lg:text-3xl font-black text-zinc-900 tracking-tight">
                      Conversational AI Study Coach & Voice Tutor
                    </h2>
                    <p className="text-sm text-zinc-600 mt-1">
                      Engage in multi-turn academic dialogues, solve complex formulas, or activate 2-way real-time voice mode with <code className="bg-zinc-100 px-1.5 py-0.5 rounded text-zinc-800 font-mono text-xs">gemini-3.1-flash-live-preview</code>.
                    </p>
                  </div>
                </div>

                <div className="max-w-4xl mx-auto">
                  <GeminiStudyChatbot isOpenDefault={true} />
                </div>
              </motion.div>
            )}

            {activeTab === 'music' && (
              <motion.div
                key="music"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <MusicStudio />
              </motion.div>
            )}

            {activeTab === 'diagrams' && (
              <motion.div
                key="diagrams"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <ImageDiagramStudio />
              </motion.div>
            )}

            {activeTab === 'video' && (
              <motion.div
                key="video"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <VeoVideoStudio />
              </motion.div>
            )}

            {activeTab === 'transcribe' && (
              <motion.div
                key="transcribe"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <AudioTranscriber />
              </motion.div>
            )}

            {activeTab === 'maps' && (
              <motion.div
                key="maps"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <MapsStudyScout />
              </motion.div>
            )}

            {activeTab === 'search' && (
              <motion.div
                key="search"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <SearchGroundingStudio />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>
    </div>
  );
}
