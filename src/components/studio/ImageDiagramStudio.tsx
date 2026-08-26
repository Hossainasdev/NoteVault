import React, { useState, useRef } from 'react';
import { 
  Image as ImageIcon, Sparkles, Wand2, Download, Upload, 
  RotateCcw, Sliders, Layers, RefreshCw, ZoomIn, Check, Info, FileText, Share2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useToast } from '../../context/ToastContext';

const PRESET_DIAGRAMS = [
  {
    title: 'Photosynthesis Mechanism',
    subject: 'Biology',
    style: 'diagram',
    aspectRatio: '16:9',
    prompt: 'Detailed educational biology diagram showing the light reactions and Calvin cycle inside a chloroplast, labeled thylakoids, ATP/NADPH energy carrier arrows, clear typography, vector infographic.'
  },
  {
    title: 'Benzene Electrophilic Substitution',
    subject: 'Chemistry',
    style: 'diagram',
    aspectRatio: '4:3',
    prompt: 'Step-by-step organic chemistry reaction mechanism for electrophilic aromatic substitution of benzene with nitronium ion (NO2+), showing carbocation resonance structures and curly electron push arrows.'
  },
  {
    title: 'Calculus Derivatives & Integrals',
    subject: 'Mathematics',
    style: 'mindmap',
    aspectRatio: '16:9',
    prompt: 'Clean mathematical mind map connecting differential calculus rules (Product, Quotient, Chain Rule) to integral applications (Area under curve, solids of revolution), high-contrast study infographic.'
  },
  {
    title: 'Modern Quantum Mechanics Cover',
    subject: 'Physics',
    style: 'cover',
    aspectRatio: '3:4',
    prompt: 'Minimalist aesthetic textbook cover art for Quantum Mechanics and Wave Optics, abstract Schrödinger wave function interference pattern, sleek typography and gold accents on deep navy.'
  }
];

export default function ImageDiagramStudio() {
  const { showToast } = useToast();
  
  // Creation state
  const [prompt, setPrompt] = useState(PRESET_DIAGRAMS[0].prompt);
  const [style, setStyle] = useState<'diagram' | 'mindmap' | 'cover'>('diagram');
  const [aspectRatio, setAspectRatio] = useState<'1:1' | '16:9' | '9:16' | '4:3' | '3:4'>('16:9');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [explanation, setExplanation] = useState<string | null>(null);

  // Edit Mode state
  const [mode, setMode] = useState<'create' | 'edit'>('create');
  const [sourceImage, setSourceImage] = useState<string | null>(null);
  const [editPrompt, setEditPrompt] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleGenerate = async (customPrompt?: string) => {
    const textToUse = customPrompt || prompt;
    if (!textToUse.trim()) {
      showToast({ type: 'info', title: 'Prompt Required', message: 'Please describe the diagram or image you want to generate.' });
      return;
    }

    setIsGenerating(true);
    try {
      const response = await fetch('/api/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: textToUse,
          aspectRatio,
          style,
          imageSize: '1K'
        })
      });

      const data = await response.json();
      if (!response.ok || !data.imageUrl) {
        throw new Error(data.error || 'Image generation failed');
      }

      setGeneratedImage(data.imageUrl);
      setExplanation(data.explanation || null);
      showToast({
        type: 'success',
        title: 'Visual Generated!',
        message: 'Created using gemini-3.1-flash-image-preview'
      });
    } catch (err: any) {
      console.error(err);
      showToast({
        type: 'error',
        title: 'Generation Failed',
        message: err.message || 'Check your internet connection or Gemini API key.'
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result as string;
        setSourceImage(base64);
        setMode('edit');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEditImage = async () => {
    if (!sourceImage) {
      showToast({ type: 'info', title: 'Upload Image', message: 'Please upload an image first to edit.' });
      return;
    }
    if (!editPrompt.trim()) {
      showToast({ type: 'info', title: 'Edit Instructions Required', message: 'Describe the modification you want (e.g., "highlight the mitochondria in red").' });
      return;
    }

    setIsEditing(true);
    try {
      const response = await fetch('/api/edit-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: sourceImage,
          editPrompt
        })
      });

      const data = await response.json();
      if (!response.ok || !data.imageUrl) {
        throw new Error(data.error || 'Editing image failed');
      }

      setGeneratedImage(data.imageUrl);
      setExplanation(data.explanation || null);
      showToast({
        type: 'success',
        title: 'Diagram Updated!',
        message: 'Successfully edited with Gemini multimodal model.'
      });
    } catch (err: any) {
      console.error(err);
      showToast({
        type: 'error',
        title: 'Edit Failed',
        message: err.message || 'Failed to edit diagram.'
      });
    } finally {
      setIsEditing(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-zinc-200/90 p-6 lg:p-8 shadow-sm">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-zinc-100">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-black uppercase tracking-wider mb-2 border border-indigo-200/60">
            <Wand2 className="w-3.5 h-3.5 text-indigo-600" />
            Gemini 3.1 Flash Image Engine
          </div>
          <h2 className="text-2xl lg:text-3xl font-black text-zinc-900 tracking-tight flex items-center gap-2">
            AI Study Diagrams & Note Covers
          </h2>
          <p className="text-sm text-zinc-600 mt-1">
            Create high-yield science diagrams, revision mind maps, and note covers, or edit existing textbook sketches using natural language prompts.
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="flex items-center bg-zinc-100 p-1 rounded-2xl">
          <button
            onClick={() => setMode('create')}
            className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all ${
              mode === 'create'
                ? 'bg-white text-zinc-900 shadow-sm'
                : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            Create from Text
          </button>
          <button
            onClick={() => setMode('edit')}
            className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all ${
              mode === 'edit'
                ? 'bg-white text-zinc-900 shadow-sm'
                : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            Edit Existing Diagram
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-6">
        {/* Left Control Panel */}
        <div className="lg:col-span-6 space-y-6">
          {mode === 'create' ? (
            <>
              {/* Presets */}
              <div>
                <label className="block text-xs font-black text-zinc-600 uppercase tracking-wider mb-2.5">
                  Academic Inspiration Presets
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {PRESET_DIAGRAMS.map((p, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setPrompt(p.prompt);
                        setStyle(p.style as any);
                        setAspectRatio(p.aspectRatio as any);
                      }}
                      className={`text-left p-3 rounded-2xl border transition-all ${
                        prompt === p.prompt
                          ? 'border-indigo-600 bg-indigo-50/50 shadow-sm'
                          : 'border-zinc-200/80 hover:border-zinc-300 bg-white hover:bg-zinc-50/50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-indigo-600 uppercase">{p.subject}</span>
                        <span className="text-[10px] font-mono bg-zinc-100 px-1.5 py-0.5 rounded text-zinc-500">{p.aspectRatio}</span>
                      </div>
                      <h4 className="font-bold text-zinc-900 text-sm mt-1">{p.title}</h4>
                    </button>
                  ))}
                </div>
              </div>

              {/* Style & Aspect Ratio Selectors */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-black text-zinc-600 uppercase tracking-wider mb-2">
                    Visual Archetype
                  </label>
                  <select
                    value={style}
                    onChange={(e) => setStyle(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-200 text-sm font-bold text-zinc-800 focus:ring-2 focus:ring-indigo-500 focus:bg-white"
                  >
                    <option value="diagram">Scientific Diagram</option>
                    <option value="mindmap">Concept Mind Map</option>
                    <option value="cover">Textbook Cover Art</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-black text-zinc-600 uppercase tracking-wider mb-2">
                    Aspect Ratio
                  </label>
                  <div className="grid grid-cols-5 gap-1 bg-zinc-100 p-1 rounded-xl">
                    {(['1:1', '16:9', '9:16', '4:3', '3:4'] as const).map((ratio) => (
                      <button
                        key={ratio}
                        onClick={() => setAspectRatio(ratio)}
                        className={`py-1.5 rounded-lg text-xs font-bold transition-all ${
                          aspectRatio === ratio
                            ? 'bg-white text-zinc-900 shadow-sm'
                            : 'text-zinc-500 hover:text-zinc-900'
                        }`}
                      >
                        {ratio}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Prompt Box */}
              <div>
                <label className="block text-xs font-black text-zinc-600 uppercase tracking-wider mb-2">
                  Detailed Diagram Specification Prompt
                </label>
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  rows={4}
                  placeholder="e.g. Detailed vector illustration of the Human Heart showing 4 chambers, labeled arrows, oxygenated vs deoxygenated blood flow in blue and red..."
                  className="w-full px-4 py-3 rounded-2xl bg-zinc-50 border border-zinc-200 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all resize-none"
                />
              </div>

              <button
                onClick={() => handleGenerate()}
                disabled={isGenerating}
                className="w-full py-4 px-6 rounded-2xl bg-zinc-900 hover:bg-indigo-600 text-white font-black text-sm flex items-center justify-center gap-2 transition-all shadow-md active:scale-95 disabled:opacity-50"
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Generating with Gemini 3.1 Flash Image...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-amber-300" />
                    Generate Study Diagram
                  </>
                )}
              </button>
            </>
          ) : (
            /* Edit Existing Mode */
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-black text-zinc-600 uppercase tracking-wider mb-2">
                  1. Upload Base Diagram / Textbook Photo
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
                  className="w-full py-8 border-2 border-dashed border-zinc-300 hover:border-indigo-500 rounded-2xl bg-zinc-50 hover:bg-indigo-50/30 flex flex-col items-center justify-center gap-2 transition-all group"
                >
                  <Upload className="w-6 h-6 text-zinc-400 group-hover:text-indigo-600" />
                  <span className="text-sm font-bold text-zinc-700">
                    {sourceImage ? 'Replace Uploaded Diagram' : 'Click to Upload Diagram or Sketch'}
                  </span>
                  <span className="text-xs text-zinc-400">Supports PNG, JPG, WebP</span>
                </button>
              </div>

              {sourceImage && (
                <div className="p-3 bg-zinc-50 rounded-2xl border border-zinc-200 flex items-center gap-3">
                  <img src={sourceImage} alt="Source Preview" className="w-16 h-16 object-cover rounded-xl border border-zinc-300" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-zinc-800">Source Image Ready for Editing</p>
                    <p className="text-[11px] text-zinc-500">Provide instructions below to modify</p>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-black text-zinc-600 uppercase tracking-wider mb-2">
                  2. Describe Edits & Modifications
                </label>
                <textarea
                  value={editPrompt}
                  onChange={(e) => setEditPrompt(e.target.value)}
                  rows={3}
                  placeholder="e.g. Add bold red labels to the aorta, turn the background into a clean white blueprint, and highlight ATP molecules in neon yellow..."
                  className="w-full px-4 py-3 rounded-2xl bg-zinc-50 border border-zinc-200 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all resize-none"
                />
              </div>

              <button
                onClick={handleEditImage}
                disabled={isEditing || !sourceImage}
                className="w-full py-4 px-6 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-sm flex items-center justify-center gap-2 transition-all shadow-md active:scale-95 disabled:opacity-50"
              >
                {isEditing ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Applying AI Edits with Gemini 3.1...
                  </>
                ) : (
                  <>
                    <Wand2 className="w-4 h-4 text-amber-300" />
                    Apply Diagram Modifications
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        {/* Right Output Stage */}
        <div className="lg:col-span-6 flex flex-col items-center justify-center p-6 rounded-3xl bg-zinc-900 text-white min-h-[420px] relative overflow-hidden">
          {generatedImage ? (
            <div className="w-full flex flex-col items-center gap-4">
              <div className="relative group w-full rounded-2xl overflow-hidden shadow-2xl bg-zinc-950 flex items-center justify-center">
                <img
                  src={generatedImage}
                  alt="Generated Diagram"
                  className="max-h-[380px] w-auto object-contain rounded-xl"
                />
                <a
                  href={generatedImage}
                  download="NoteVault-Study-Diagram.png"
                  className="absolute bottom-4 right-4 px-3.5 py-2 rounded-xl bg-zinc-900/90 hover:bg-zinc-900 text-white text-xs font-bold flex items-center gap-1.5 backdrop-blur-md border border-white/20 shadow-lg transition-all"
                >
                  <Download className="w-4 h-4" /> Download 1K PNG
                </a>
              </div>

              {explanation && (
                <div className="w-full p-3.5 rounded-2xl bg-white/5 border border-white/10 text-xs text-zinc-300 leading-relaxed">
                  <p className="font-bold text-zinc-100 mb-1 flex items-center gap-1.5">
                    <Info className="w-3.5 h-3.5 text-indigo-400" /> Model Explanation:
                  </p>
                  {explanation}
                </div>
              )}
            </div>
          ) : (
            <div className="text-center p-8">
              <div className="w-16 h-16 rounded-2xl bg-zinc-800 text-zinc-500 flex items-center justify-center mx-auto mb-4 border border-zinc-700">
                <ImageIcon className="w-8 h-8" />
              </div>
              <h3 className="font-black text-lg text-white mb-1">Visual Diagram Preview Stage</h3>
              <p className="text-xs text-zinc-400 max-w-xs mx-auto leading-relaxed">
                Your generated high-resolution study diagrams, concept mind maps, and note covers will render here in crisp 1K clarity.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
