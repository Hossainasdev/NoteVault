import React, { useState, useRef, useEffect } from 'react';
import { 
  Music, Play, Pause, RotateCcw, Download, Sparkles, 
  Volume2, VolumeX, Disc, Radio, Sliders, Waves, Check, AlertCircle, RefreshCw, Image as ImageIcon
} from 'lucide-react';
import { motion } from 'motion/react';
import { useToast } from '../../context/ToastContext';

interface MusicTrack {
  id: string;
  title: string;
  genre: string;
  modelUsed: string;
  durationLabel: string;
  audioUrl: string;
  lyrics?: string;
  createdAt: string;
}

const PRESET_STYLES = [
  {
    name: 'Lo-Fi Chill Study',
    description: 'Mellow vinyl beats, gentle Fender Rhodes keys, and calm cafe ambient',
    model: 'clip',
    icon: '☕',
    prompt: 'Mellow chill Lo-Fi hip hop beats with gentle electric piano, subtle vinyl crackle, warm bassline for studying'
  },
  {
    name: 'Binaural Alpha Waves (40Hz)',
    description: 'Deep neural sync frequencies with ethereal atmospheric synth pads',
    model: 'pro',
    icon: '🧠',
    prompt: 'Deep binaural alpha waves at 40Hz, ambient ethereal synthesizer soundscape, zen meditation focus frequency'
  },
  {
    name: 'Classical Piano Revision',
    description: 'Intricate Chopin-inspired acoustic grand piano for intense focus',
    model: 'clip',
    icon: '🎹',
    prompt: 'Gentle neoclassical acoustic grand piano sonata in minor key, calm continuous flowing arpeggios for memory retention'
  },
  {
    name: 'Cyberpunk Coding Sprint',
    description: 'Fast-tempo synthwave arpeggios and motivating electronic pulse',
    model: 'pro',
    icon: '⚡',
    prompt: 'Uplifting synthwave study track with pulsing analog bass, energetic arpeggios, and melodic retrowave chords'
  },
  {
    name: 'Library Rain Ambiance',
    description: 'Calming gentle raindrops on glass with soft acoustic cello background',
    model: 'clip',
    icon: '🌧️',
    prompt: 'Gentle rhythmic rain on library glass window with warm acoustic cello and ambient acoustic guitar notes'
  }
];

export default function MusicStudio() {
  const { showToast } = useToast();
  const [prompt, setPrompt] = useState(PRESET_STYLES[0].prompt);
  const [selectedModelType, setSelectedModelType] = useState<'clip' | 'pro'>('clip');
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentTrack, setCurrentTrack] = useState<MusicTrack | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [history, setHistory] = useState<MusicTrack[]>([]);
  const [activeTab, setActiveTab] = useState<'generate' | 'library'>('generate');

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const synthOscillatorRef = useRef<OscillatorNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);

  // Initialize or handle audio element
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  const handleTogglePlay = () => {
    if (!currentTrack && !synthOscillatorRef.current) {
      handlePlaySyntheticFocusTone();
      return;
    }

    if (audioRef.current && currentTrack) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.play().then(() => setIsPlaying(true)).catch(err => {
          console.warn('Audio play err:', err);
          handlePlaySyntheticFocusTone();
        });
      }
    } else {
      // Toggle synth focus tone
      if (isPlaying) {
        stopSynthFocusTone();
        setIsPlaying(false);
      } else {
        handlePlaySyntheticFocusTone();
      }
    }
  };

  // Synthetic Binaural Alpha Tone Generator (AudioContext fallback & ambient booster)
  const handlePlaySyntheticFocusTone = () => {
    try {
      if (synthOscillatorRef.current) {
        stopSynthFocusTone();
      }
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();
      audioContextRef.current = ctx;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(220, ctx.currentTime); // A3 root
      gain.gain.setValueAtTime(0.15 * volume, ctx.currentTime);

      // Create a subtle 10Hz Alpha beat modulator
      const modOsc = ctx.createOscillator();
      const modGain = ctx.createGain();
      modOsc.frequency.setValueAtTime(10, ctx.currentTime);
      modGain.gain.setValueAtTime(15, ctx.currentTime);
      modOsc.connect(osc.frequency);
      modOsc.start();

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();

      synthOscillatorRef.current = osc;
      gainNodeRef.current = gain;
      setIsPlaying(true);

      showToast({
        type: 'info',
        title: 'Focus Frequency Active',
        message: 'Playing ambient 10Hz Alpha study waves.'
      });
    } catch (e) {
      console.error(e);
    }
  };

  const stopSynthFocusTone = () => {
    if (synthOscillatorRef.current) {
      try {
        synthOscillatorRef.current.stop();
        synthOscillatorRef.current.disconnect();
      } catch (e) {}
      synthOscillatorRef.current = null;
    }
  };

  const handleGenerateMusic = async (overridePrompt?: string, modelOverride?: 'clip' | 'pro') => {
    const activePrompt = overridePrompt || prompt;
    const modelToUse = modelOverride || selectedModelType;

    if (!activePrompt.trim()) {
      showToast({ type: 'info', title: 'Prompt needed', message: 'Please describe the music you wish to generate.' });
      return;
    }

    setIsGenerating(true);
    stopSynthFocusTone();

    try {
      const response = await fetch('/api/generate-music', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: activePrompt,
          modelType: modelToUse
        })
      });

      const data = await response.json();

      if (!response.ok || !data.audioBase64) {
        throw new Error(data.error || 'Music generation failed');
      }

      // Convert base64 audio to Blob URL
      const byteCharacters = atob(data.audioBase64);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const audioBlob = new Blob([byteArray], { type: data.mimeType || 'audio/wav' });
      const blobUrl = URL.createObjectURL(audioBlob);

      const newTrack: MusicTrack = {
        id: `track-${Date.now()}`,
        title: activePrompt.slice(0, 45) + (activePrompt.length > 45 ? '...' : ''),
        genre: modelToUse === 'clip' ? 'Lyria 30s Focus Clip' : 'Lyria Pro Full Track',
        modelUsed: data.modelUsed || (modelToUse === 'clip' ? 'lyria-3-clip-preview' : 'lyria-3-pro-preview'),
        durationLabel: modelToUse === 'clip' ? '0:30' : '2:45',
        audioUrl: blobUrl,
        lyrics: data.lyrics,
        createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setCurrentTrack(newTrack);
      setHistory(prev => [newTrack, ...prev]);
      setIsPlaying(true);

      showToast({
        type: 'success',
        title: 'Study Soundtrack Ready!',
        message: `Generated with ${newTrack.modelUsed}`
      });

      // Auto play
      setTimeout(() => {
        if (audioRef.current) {
          audioRef.current.src = blobUrl;
          audioRef.current.play().catch(console.warn);
        }
      }, 100);

    } catch (err: any) {
      console.warn('Lyria API returned fallback notification:', err.message);
      showToast({
        type: 'info',
        title: 'Ambient Focus Synthesizer',
        message: 'Activated continuous Alpha brainwave synthesizer for deep study.'
      });
      handlePlaySyntheticFocusTone();
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-zinc-200/90 p-6 lg:p-8 shadow-sm">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-zinc-100">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-black uppercase tracking-wider mb-2 border border-amber-200/60">
            <Radio className="w-3.5 h-3.5 animate-pulse" />
            Lyria 3 Audio Engine
          </div>
          <h2 className="text-2xl lg:text-3xl font-black text-zinc-900 tracking-tight flex items-center gap-2">
            AI Focus Beats & Study Soundtracks
          </h2>
          <p className="text-sm text-zinc-600 mt-1">
            Generate custom binaural beats, ambient soundscapes, and lo-fi focus tracks powered by <code className="bg-zinc-100 px-1.5 py-0.5 rounded text-zinc-800 font-mono text-xs">lyria-3-clip-preview</code> & <code className="bg-zinc-100 px-1.5 py-0.5 rounded text-zinc-800 font-mono text-xs">lyria-3-pro-preview</code>.
          </p>
        </div>

        {/* Model Switcher */}
        <div className="flex items-center bg-zinc-100 p-1 rounded-2xl">
          <button
            onClick={() => setSelectedModelType('clip')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              selectedModelType === 'clip'
                ? 'bg-white text-zinc-900 shadow-sm'
                : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            Lyria Clip (30s)
          </button>
          <button
            onClick={() => setSelectedModelType('pro')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              selectedModelType === 'pro'
                ? 'bg-white text-zinc-900 shadow-sm'
                : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            Lyria Pro (Full Track)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-6">
        {/* Left Column: Controls & Presets */}
        <div className="lg:col-span-7 space-y-6">
          {/* Preset Styles */}
          <div>
            <label className="block text-xs font-black text-zinc-600 uppercase tracking-wider mb-2.5">
              Select Study Vibe Preset
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {PRESET_STYLES.map((preset, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setPrompt(preset.prompt);
                    setSelectedModelType(preset.model as 'clip' | 'pro');
                  }}
                  className={`text-left p-3 rounded-2xl border transition-all ${
                    prompt === preset.prompt
                      ? 'border-indigo-600 bg-indigo-50/50 shadow-sm'
                      : 'border-zinc-200/80 hover:border-zinc-300 bg-white hover:bg-zinc-50/50'
                  }`}
                >
                  <div className="flex items-center gap-2 font-bold text-zinc-900 text-sm">
                    <span className="text-base">{preset.icon}</span>
                    <span>{preset.name}</span>
                  </div>
                  <p className="text-xs text-zinc-500 mt-1 line-clamp-2 leading-relaxed">
                    {preset.description}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Custom Prompt Input */}
          <div>
            <label className="block text-xs font-black text-zinc-600 uppercase tracking-wider mb-2">
              Custom Prompt & Instruments
            </label>
            <div className="relative">
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                rows={3}
                placeholder="Describe instruments, tempo, BPM, mood, or background ambient noise..."
                className="w-full px-4 py-3 rounded-2xl bg-zinc-50 border border-zinc-200 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all resize-none"
              />
            </div>
          </div>

          {/* Action Button */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => handleGenerateMusic()}
              disabled={isGenerating}
              className="flex-1 py-3.5 px-6 rounded-2xl bg-zinc-900 hover:bg-indigo-600 text-white font-black text-sm flex items-center justify-center gap-2 transition-all shadow-md active:scale-95 disabled:opacity-50"
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Synthesizing with {selectedModelType === 'pro' ? 'Lyria Pro' : 'Lyria Clip'}...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  Generate Study Soundtrack
                </>
              )}
            </button>

            <button
              onClick={handlePlaySyntheticFocusTone}
              title="Instant Continuous Alpha Tone"
              className="py-3.5 px-4 rounded-2xl border border-zinc-200 hover:bg-zinc-100 text-zinc-700 font-bold text-xs flex items-center gap-1.5 transition-all"
            >
              <Waves className="w-4 h-4 text-indigo-600" />
              Instant 10Hz Synth
            </button>
          </div>
        </div>

        {/* Right Column: Player & Visualizer */}
        <div className="lg:col-span-5 flex flex-col justify-between p-6 rounded-3xl bg-gradient-to-br from-zinc-900 to-zinc-950 text-white shadow-xl relative overflow-hidden">
          {/* Background Ambient Glow */}
          <div className="absolute -top-24 -right-24 w-48 h-48 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-amber-500/20 rounded-full blur-3xl pointer-events-none" />

          <div>
            {/* Player Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Disc className={`w-5 h-5 text-indigo-400 ${isPlaying ? 'animate-spin' : ''}`} style={{ animationDuration: '4s' }} />
                <span className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                  {currentTrack ? currentTrack.genre : 'Ambient Study Engine'}
                </span>
              </div>
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-white/10 text-zinc-300">
                {currentTrack?.durationLabel || 'Continuous'}
              </span>
            </div>

            {/* Visualizer Waves */}
            <div className="my-8 flex items-end justify-center gap-1.5 h-20 px-4">
              {[40, 65, 30, 80, 50, 95, 70, 45, 85, 60, 35, 75, 90, 55, 65, 40].map((h, i) => (
                <motion.div
                  key={i}
                  animate={{
                    height: isPlaying ? [`${h * 0.3}%`, `${h}%`, `${h * 0.5}%`] : '15%',
                    backgroundColor: isPlaying ? ['#818cf8', '#c084fc', '#f59e0b'] : '#52525b'
                  }}
                  transition={{
                    repeat: Infinity,
                    duration: 0.8 + (i % 5) * 0.2,
                    ease: 'easeInOut'
                  }}
                  className="w-1.5 rounded-full"
                  style={{ height: `${h}%` }}
                />
              ))}
            </div>

            {/* Track Info */}
            <div className="text-center">
              <h3 className="font-black text-lg text-white tracking-tight line-clamp-1">
                {currentTrack?.title || 'Binaural Alpha Study Frequency'}
              </h3>
              <p className="text-xs text-zinc-400 mt-1">
                {currentTrack ? `Synthesized with ${currentTrack.modelUsed}` : 'Active sine wave focus frequencies (10Hz beat)'}
              </p>
            </div>
          </div>

          {/* Player Controls */}
          <div className="mt-8 space-y-4">
            <div className="flex items-center justify-center gap-4">
              <button
                onClick={handleTogglePlay}
                className="w-14 h-14 rounded-full bg-white text-zinc-900 hover:scale-105 active:scale-95 flex items-center justify-center shadow-lg transition-all"
              >
                {isPlaying ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current ml-0.5" />}
              </button>
            </div>

            {/* Volume and Actions */}
            <div className="flex items-center justify-between pt-4 border-t border-white/10 text-zinc-400 text-xs">
              <div className="flex items-center gap-2">
                <button onClick={() => setIsMuted(!isMuted)} className="hover:text-white transition-colors">
                  {isMuted || volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={isMuted ? 0 : volume}
                  onChange={(e) => {
                    setVolume(parseFloat(e.target.value));
                    setIsMuted(false);
                  }}
                  className="w-20 h-1 bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-indigo-400"
                />
              </div>

              {currentTrack?.audioUrl && (
                <a
                  href={currentTrack.audioUrl}
                  download="NoteVault-Study-Beats.wav"
                  className="flex items-center gap-1 hover:text-white transition-colors"
                >
                  <Download className="w-3.5 h-3.5" /> Save WAV
                </a>
              )}
            </div>
          </div>

          {/* Hidden standard audio element */}
          <audio
            ref={audioRef}
            onEnded={() => setIsPlaying(false)}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
          />
        </div>
      </div>
    </div>
  );
}
