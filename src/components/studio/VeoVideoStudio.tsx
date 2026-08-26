import React, { useState, useRef, useEffect } from 'react';
import { 
  Video, Play, Sparkles, Upload, Download, RefreshCw, 
  Clock, CheckCircle, AlertTriangle, Film, Layers, Monitor, Smartphone, Info
} from 'lucide-react';
import { motion } from 'motion/react';
import { useToast } from '../../context/ToastContext';

const PRESET_VIDEO_PROMPTS = [
  {
    title: 'DNA Replication & Polymerase Fork',
    aspectRatio: '16:9',
    category: 'Biology',
    prompt: '3D scientific animation of DNA double helix unwinding, helicase enzyme breaking hydrogen bonds, and DNA polymerase synthesizing the leading and lagging Okazaki fragments smoothly with vibrant molecular glow, 4k cinematic lighting.'
  },
  {
    title: 'Projectile Motion & Gravity Trajectory',
    aspectRatio: '16:9',
    category: 'Physics',
    prompt: 'High-speed physics simulation of a metallic sphere launched at 45 degrees angle, glowing parabolic path, velocity vector arrows decomposing into horizontal and vertical components, clear grid background.'
  },
  {
    title: 'Volcanic Eruption & Magma Chamber',
    aspectRatio: '9:16',
    category: 'Geography',
    prompt: 'Vertical portrait cross-section cutaway animation of a stratovolcano showing magma chamber pressure buildup, volcanic ash plume rising into atmosphere, and pyroclastic flow cascading down slopes.'
  },
  {
    title: 'Electrolysis of Water (H2O Decomposition)',
    aspectRatio: '16:9',
    category: 'Chemistry',
    prompt: 'Laboratory beaker with water and two platinum electrodes connected to DC battery, hydrogen gas bubbles evolving at cathode at double the rate of oxygen bubbles at anode, glowing molecular reaction.'
  }
];

const LOADING_STEPS = [
  'Initializing Veo neural video generative engine...',
  'Parsing spatial camera movement & physics trajectory...',
  'Rendering fluid molecular & lighting simulations...',
  'Compiling high-definition video frames...',
  'Finalizing MP4 stream & optimizing study playback...'
];

export default function VeoVideoStudio() {
  const { showToast } = useToast();

  const [prompt, setPrompt] = useState(PRESET_VIDEO_PROMPTS[0].prompt);
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16'>('16:9');
  const [resolution, setResolution] = useState<'720p' | '1080p'>('720p');
  const [mode, setMode] = useState<'text' | 'image'>('text');
  const [startingImage, setStartingImage] = useState<string | null>(null);
  
  // Generation & Polling State
  const [isGenerating, setIsGenerating] = useState(false);
  const [operationName, setOperationName] = useState<string | null>(null);
  const [loadingStepIndex, setLoadingStepIndex] = useState(0);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [pollAttempts, setPollAttempts] = useState(0);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const pollIntervalRef = useRef<any>(null);

  // Rotate loading step messages for reassuring UX
  useEffect(() => {
    let interval: any;
    if (isGenerating) {
      interval = setInterval(() => {
        setLoadingStepIndex(prev => (prev + 1) % LOADING_STEPS.length);
      }, 4000);
    }
    return () => clearInterval(interval);
  }, [isGenerating]);

  // Clean up poll interval on unmount
  useEffect(() => {
    return () => {
      if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
    };
  }, []);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setStartingImage(event.target?.result as string);
        setMode('image');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleStartGeneration = async () => {
    if (!prompt.trim() && !startingImage) {
      showToast({ type: 'info', title: 'Input required', message: 'Please provide a prompt or diagram image to animate.' });
      return;
    }

    setIsGenerating(true);
    setVideoUrl(null);
    setPollAttempts(0);
    setLoadingStepIndex(0);

    try {
      const response = await fetch('/api/generate-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          base64Image: mode === 'image' ? startingImage : undefined,
          aspectRatio,
          resolution,
          mode: mode === 'image' ? 'image_to_video' : 'text_to_video'
        })
      });

      const data = await response.json();
      if (!response.ok || !data.operationName) {
        throw new Error(data.error || 'Failed to initialize video generation');
      }

      setOperationName(data.operationName);
      showToast({
        type: 'info',
        title: 'Video Generation Initiated',
        message: 'Veo is synthesizing your educational animation...'
      });

      // Start Polling loop
      startPolling(data.operationName);

    } catch (err: any) {
      console.error('Veo video error:', err);
      setIsGenerating(false);
      showToast({
        type: 'error',
        title: 'Generation Notice',
        message: err.message || 'Veo video requires active API access. Check settings if needed.'
      });
    }
  };

  const startPolling = (opName: string) => {
    if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);

    let attempts = 0;
    const maxAttempts = 45; // ~3.5 minutes

    pollIntervalRef.current = setInterval(async () => {
      attempts++;
      setPollAttempts(attempts);

      try {
        const statusRes = await fetch('/api/video-status', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ operationName: opName })
        });

        const statusData = await statusRes.json();

        if (statusData.done) {
          clearInterval(pollIntervalRef.current);
          
          if (statusData.error) {
            throw new Error(statusData.error.message || 'Video generation failed in backend');
          }

          // Fetch downloaded video blob
          const downloadRes = await fetch('/api/video-download', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ operationName: opName })
          });

          if (!downloadRes.ok) throw new Error('Failed to retrieve video stream');

          const blob = await downloadRes.blob();
          const localUrl = URL.createObjectURL(blob);
          setVideoUrl(localUrl);
          setIsGenerating(false);

          showToast({
            type: 'success',
            title: 'Veo Video Ready!',
            message: 'Your high-definition study animation has finished rendering.'
          });
        } else if (attempts >= maxAttempts) {
          clearInterval(pollIntervalRef.current);
          setIsGenerating(false);
          showToast({
            type: 'info',
            title: 'Generation Timeout',
            message: 'Video took longer than expected. Please try a simpler prompt.'
          });
        }
      } catch (err: any) {
        console.error('Polling error:', err);
        clearInterval(pollIntervalRef.current);
        setIsGenerating(false);
        showToast({
          type: 'error',
          title: 'Render Error',
          message: err.message || 'Could not complete video generation.'
        });
      }
    }, 5000);
  };

  return (
    <div className="bg-white rounded-3xl border border-zinc-200/90 p-6 lg:p-8 shadow-sm">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-zinc-100">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-50 text-rose-700 text-xs font-black uppercase tracking-wider mb-2 border border-rose-200/60">
            <Film className="w-3.5 h-3.5 text-rose-600" />
            Veo 3.1 Fast Video Engine
          </div>
          <h2 className="text-2xl lg:text-3xl font-black text-zinc-900 tracking-tight flex items-center gap-2">
            AI Video Simulations & Diagram Animator
          </h2>
          <p className="text-sm text-zinc-600 mt-1">
            Transform scientific concepts and static textbook diagrams into high-definition animated videos using <code className="bg-zinc-100 px-1.5 py-0.5 rounded text-zinc-800 font-mono text-xs">veo-3.1-fast-generate-preview</code>.
          </p>
        </div>

        {/* Mode Switch */}
        <div className="flex items-center bg-zinc-100 p-1 rounded-2xl">
          <button
            onClick={() => setMode('text')}
            className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all ${
              mode === 'text'
                ? 'bg-white text-zinc-900 shadow-sm'
                : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            Text to Video
          </button>
          <button
            onClick={() => setMode('image')}
            className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all ${
              mode === 'image'
                ? 'bg-white text-zinc-900 shadow-sm'
                : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            Animate Diagram Photo
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-6">
        {/* Left Control Panel */}
        <div className="lg:col-span-6 space-y-6">
          {/* Preset Prompts */}
          <div>
            <label className="block text-xs font-black text-zinc-600 uppercase tracking-wider mb-2.5">
              Curated Academic Simulation Prompts
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {PRESET_VIDEO_PROMPTS.map((p, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setPrompt(p.prompt);
                    setAspectRatio(p.aspectRatio as '16:9' | '9:16');
                    setMode('text');
                  }}
                  className={`text-left p-3 rounded-2xl border transition-all ${
                    prompt === p.prompt && mode === 'text'
                      ? 'border-rose-600 bg-rose-50/50 shadow-sm'
                      : 'border-zinc-200/80 hover:border-zinc-300 bg-white hover:bg-zinc-50/50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-rose-600 uppercase">{p.category}</span>
                    <span className="text-[10px] font-mono bg-zinc-100 px-1.5 py-0.5 rounded text-zinc-500">{p.aspectRatio}</span>
                  </div>
                  <h4 className="font-bold text-zinc-900 text-sm mt-1">{p.title}</h4>
                </button>
              ))}
            </div>
          </div>

          {/* Aspect Ratio & Resolution */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-black text-zinc-600 uppercase tracking-wider mb-2">
                Aspect Ratio
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setAspectRatio('16:9')}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border transition-all ${
                    aspectRatio === '16:9'
                      ? 'border-zinc-900 bg-zinc-900 text-white shadow-sm'
                      : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100'
                  }`}
                >
                  <Monitor className="w-3.5 h-3.5" /> 16:9 Landscape
                </button>
                <button
                  onClick={() => setAspectRatio('9:16')}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border transition-all ${
                    aspectRatio === '9:16'
                      ? 'border-zinc-900 bg-zinc-900 text-white shadow-sm'
                      : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" /> 9:16 Portrait
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-black text-zinc-600 uppercase tracking-wider mb-2">
                Render Quality
              </label>
              <select
                value={resolution}
                onChange={(e) => setResolution(e.target.value as any)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-200 text-sm font-bold text-zinc-800 focus:ring-2 focus:ring-rose-500 focus:bg-white"
              >
                <option value="720p">720p HD (Faster Render)</option>
                <option value="1080p">1080p Full HD (Crisp Details)</option>
              </select>
            </div>
          </div>

          {/* If Image Animation Mode */}
          {mode === 'image' && (
            <div>
              <label className="block text-xs font-black text-zinc-600 uppercase tracking-wider mb-2">
                Upload Starting Diagram / Note Photo
              </label>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileUpload}
                accept="image/*"
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-6 border-2 border-dashed border-zinc-300 hover:border-rose-500 rounded-2xl bg-zinc-50 hover:bg-rose-50/20 flex flex-col items-center justify-center gap-2 transition-all"
              >
                <Upload className="w-5 h-5 text-zinc-400" />
                <span className="text-xs font-bold text-zinc-700">
                  {startingImage ? 'Replace Starting Diagram' : 'Upload Science Diagram to Animate'}
                </span>
              </button>

              {startingImage && (
                <div className="mt-2 p-2.5 bg-zinc-50 rounded-xl border border-zinc-200 flex items-center gap-3">
                  <img src={startingImage} alt="Starting Frame" className="w-12 h-12 object-cover rounded-lg border border-zinc-300" />
                  <span className="text-xs font-bold text-zinc-700">Starting Frame Loaded</span>
                </div>
              )}
            </div>
          )}

          {/* Prompt Area */}
          <div>
            <label className="block text-xs font-black text-zinc-600 uppercase tracking-wider mb-2">
              Animation & Movement Directions Prompt
            </label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              rows={3}
              placeholder="Describe camera movement, flow of particles, trajectory, or physical reactions in detail..."
              className="w-full px-4 py-3 rounded-2xl bg-zinc-50 border border-zinc-200 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:bg-white transition-all resize-none"
            />
          </div>

          <button
            onClick={handleStartGeneration}
            disabled={isGenerating}
            className="w-full py-4 px-6 rounded-2xl bg-zinc-900 hover:bg-rose-600 text-white font-black text-sm flex items-center justify-center gap-2 transition-all shadow-md active:scale-95 disabled:opacity-50"
          >
            {isGenerating ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                Rendering Video with Veo ({pollAttempts > 0 ? `${pollAttempts * 5}s` : 'Starting'})...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-amber-300" />
                {mode === 'image' ? 'Animate Diagram with Veo' : 'Generate Video from Prompt'}
              </>
            )}
          </button>
        </div>

        {/* Right Output Stage */}
        <div className="lg:col-span-6 flex flex-col items-center justify-center p-6 rounded-3xl bg-zinc-950 text-white min-h-[420px] relative overflow-hidden">
          {isGenerating ? (
            <div className="text-center p-8 max-w-sm">
              <div className="w-16 h-16 rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/40 flex items-center justify-center mx-auto mb-5 animate-pulse">
                <Film className="w-8 h-8 animate-spin" style={{ animationDuration: '6s' }} />
              </div>
              <h3 className="font-black text-lg text-white mb-2">Veo 3.1 Neural Synthesizer</h3>
              
              <div className="p-3.5 bg-white/5 rounded-2xl border border-white/10 my-4 text-xs font-mono text-rose-300 text-left flex items-start gap-2">
                <Clock className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
                <span>{LOADING_STEPS[loadingStepIndex]}</span>
              </div>

              <p className="text-xs text-zinc-400 leading-relaxed">
                Video generation takes 30-90 seconds. You can leave this tab or keep studying while Veo compiles the stream.
              </p>
            </div>
          ) : videoUrl ? (
            <div className="w-full flex flex-col items-center gap-4">
              <div className={`relative rounded-2xl overflow-hidden shadow-2xl bg-black ${aspectRatio === '9:16' ? 'max-w-[280px]' : 'w-full'}`}>
                <video
                  src={videoUrl}
                  controls
                  autoPlay
                  loop
                  playsInline
                  className="w-full h-auto rounded-xl object-contain max-h-[380px]"
                />
              </div>

              <div className="flex items-center gap-3">
                <a
                  href={videoUrl}
                  download="NoteVault-Veo-Simulation.mp4"
                  className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-2 shadow-lg transition-all"
                >
                  <Download className="w-4 h-4" /> Download MP4 Video
                </a>
              </div>
            </div>
          ) : (
            <div className="text-center p-8">
              <div className="w-16 h-16 rounded-2xl bg-zinc-900 text-zinc-600 flex items-center justify-center mx-auto mb-4 border border-zinc-800">
                <Video className="w-8 h-8" />
              </div>
              <h3 className="font-black text-lg text-white mb-1">Veo Video Playback Screen</h3>
              <p className="text-xs text-zinc-400 max-w-xs mx-auto leading-relaxed">
                Rendered physics simulations, biology animations, and diagram motion clips will stream here in 16:9 or 9:16.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
