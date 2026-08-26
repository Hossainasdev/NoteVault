import React, { useState, useRef } from 'react';
import { 
  Mic, MicOff, Upload, Sparkles, FileText, Check, 
  Copy, Download, RefreshCw, Volume2, HelpCircle, BookOpen, AlertCircle
} from 'lucide-react';
import Markdown from 'react-markdown';
import { motion } from 'motion/react';
import { useToast } from '../../context/ToastContext';

export default function AudioTranscriber() {
  const { showToast } = useToast();

  const [isRecording, setIsRecording] = useState(false);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);
  const [base64Audio, setBase64Audio] = useState<string | null>(null);
  const [audioMimeType, setAudioMimeType] = useState('audio/webm');
  const [subjectContext, setSubjectContext] = useState('');
  const [instructionMode, setInstructionMode] = useState<'transcribe_and_summarize' | 'verbatim_only' | 'formulas_only'>('transcribe_and_summarize');
  
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [transcriptionResult, setTranscriptionResult] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Start Mic Recording
  const handleStartRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunksRef.current = [];

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(audioBlob);
        setRecordedAudioUrl(url);
        setAudioMimeType('audio/webm');

        // Convert blob to base64
        const reader = new FileReader();
        reader.onloadend = (e) => {
          setBase64Audio(e.target?.result as string);
        };
        reader.readAsDataURL(audioBlob);
      };

      mediaRecorder.start();
      setIsRecording(true);
      setTranscriptionResult(null);

      showToast({
        type: 'info',
        title: 'Microphone Active',
        message: 'Speak clearly into your microphone to record your lecture doubt or note.'
      });
    } catch (err) {
      console.error(err);
      showToast({
        type: 'error',
        title: 'Microphone Access Denied',
        message: 'Please allow microphone access in your browser.'
      });
    }
  };

  // Stop Mic Recording
  const handleStopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
      setIsRecording(false);
    }
  };

  // Upload Audio File
  const handleAudioFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const mime = file.type || 'audio/mp3';
      setAudioMimeType(mime);
      setRecordedAudioUrl(URL.createObjectURL(file));

      const reader = new FileReader();
      reader.onloadend = (ev) => {
        setBase64Audio(ev.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Transcribe with Gemini 3.5 Flash
  const handleTranscribe = async () => {
    if (!base64Audio) {
      showToast({ type: 'info', title: 'Audio Needed', message: 'Please record or upload an audio file first.' });
      return;
    }

    setIsTranscribing(true);
    try {
      const response = await fetch('/api/transcribe-audio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          audioData: base64Audio,
          mimeType: audioMimeType,
          subjectContext,
          instruction: instructionMode
        })
      });

      const data = await response.json();
      if (!response.ok || !data.transcription) {
        throw new Error(data.error || 'Failed to transcribe audio');
      }

      setTranscriptionResult(data.transcription);
      showToast({
        type: 'success',
        title: 'Audio Transcribed!',
        message: 'Synthesized with Gemini 3.5 Flash into structured study notes.'
      });
    } catch (err: any) {
      console.error(err);
      showToast({
        type: 'error',
        title: 'Transcription Failed',
        message: err.message || 'Could not transcribe audio.'
      });
    } finally {
      setIsTranscribing(false);
    }
  };

  const handleCopyNotes = () => {
    if (transcriptionResult) {
      navigator.clipboard.writeText(transcriptionResult);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
      showToast({ type: 'success', title: 'Copied', message: 'Notes copied to clipboard.' });
    }
  };

  const handleDownloadMarkdown = () => {
    if (transcriptionResult) {
      const blob = new Blob([transcriptionResult], { type: 'text/markdown' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `NoteVault-Lecture-Notes-${Date.now()}.md`;
      a.click();
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-zinc-200/90 p-6 lg:p-8 shadow-sm">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-zinc-100">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-50 text-cyan-700 text-xs font-black uppercase tracking-wider mb-2 border border-cyan-200/60">
            <Mic className="w-3.5 h-3.5 text-cyan-600" />
            Gemini 3.5 Flash Audio Transcriber
          </div>
          <h2 className="text-2xl lg:text-3xl font-black text-zinc-900 tracking-tight flex items-center gap-2">
            Lecture Audio & Voice Notes Transcriber
          </h2>
          <p className="text-sm text-zinc-600 mt-1">
            Convert recorded classroom lectures, oral doubts, and professor voice memos into clean, structured Markdown study notes and test flashcards.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-6">
        {/* Left Side: Recording & Upload Controls */}
        <div className="lg:col-span-5 space-y-6">
          {/* Recording Box */}
          <div className="p-6 rounded-3xl bg-zinc-50 border border-zinc-200/80 flex flex-col items-center justify-center text-center">
            {isRecording ? (
              <div className="space-y-4">
                <div className="relative">
                  <div className="w-20 h-20 rounded-full bg-rose-500 text-white flex items-center justify-center mx-auto shadow-lg animate-pulse">
                    <Mic className="w-8 h-8" />
                  </div>
                  <div className="absolute inset-0 rounded-full border-4 border-rose-400 animate-ping pointer-events-none" />
                </div>

                <div>
                  <h4 className="font-black text-zinc-900 text-base">Listening & Recording Lecture...</h4>
                  <p className="text-xs text-rose-600 font-bold mt-1">Live Audio Wave Captured</p>
                </div>

                <button
                  onClick={handleStopRecording}
                  className="px-6 py-2.5 rounded-full bg-zinc-900 hover:bg-zinc-800 text-white font-bold text-xs transition-all shadow-md active:scale-95"
                >
                  Stop Recording
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <button
                  onClick={handleStartRecording}
                  className="w-20 h-20 rounded-full bg-zinc-900 hover:bg-cyan-600 text-white flex items-center justify-center mx-auto shadow-lg active:scale-95 transition-all group"
                >
                  <Mic className="w-8 h-8 group-hover:scale-110 transition-transform" />
                </button>

                <div>
                  <h4 className="font-black text-zinc-900 text-base">Record Oral Note / Doubt</h4>
                  <p className="text-xs text-zinc-500 mt-1">Tap microphone to begin live capture</p>
                </div>
              </div>
            )}
          </div>

          {/* Or Upload Audio File */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-black text-zinc-400 uppercase tracking-wider">Or Upload Audio File</span>
              <div className="flex-1 h-px bg-zinc-200" />
            </div>

            <input
              type="file"
              ref={fileInputRef}
              onChange={handleAudioFileUpload}
              accept="audio/*"
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-4 px-4 border border-zinc-200 hover:border-cyan-500 rounded-2xl bg-zinc-50 hover:bg-cyan-50/20 flex items-center justify-center gap-2 transition-all font-bold text-xs text-zinc-700"
            >
              <Upload className="w-4 h-4 text-zinc-400" />
              Upload Audio (MP3, WAV, M4A, WebM)
            </button>
          </div>

          {/* Audio Player Preview */}
          {recordedAudioUrl && (
            <div className="p-4 bg-zinc-100 rounded-2xl border border-zinc-200">
              <div className="flex items-center justify-between text-xs font-bold text-zinc-700 mb-2">
                <span>Loaded Audio Preview</span>
                <span className="font-mono text-zinc-500">{audioMimeType}</span>
              </div>
              <audio src={recordedAudioUrl} controls className="w-full h-10 rounded-lg" />
            </div>
          )}

          {/* Context & Mode Options */}
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-black text-zinc-600 uppercase tracking-wider mb-1.5">
                Subject Context (Optional)
              </label>
              <input
                type="text"
                value={subjectContext}
                onChange={(e) => setSubjectContext(e.target.value)}
                placeholder="e.g. Organic Chemistry - Aldehydes & Ketones"
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-200 text-xs font-bold text-zinc-900 focus:ring-2 focus:ring-cyan-500 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-black text-zinc-600 uppercase tracking-wider mb-1.5">
                Output Format Mode
              </label>
              <select
                value={instructionMode}
                onChange={(e) => setInstructionMode(e.target.value as any)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-200 text-xs font-bold text-zinc-900 focus:ring-2 focus:ring-cyan-500 focus:bg-white"
              >
                <option value="transcribe_and_summarize">Full Notes: Transcript + Key Takeaways + Quiz</option>
                <option value="verbatim_only">Accurate Verbatim Speech-to-Text Only</option>
                <option value="formulas_only">Extract Formulas & Theorems Only</option>
              </select>
            </div>

            <button
              onClick={handleTranscribe}
              disabled={isTranscribing || !base64Audio}
              className="w-full py-4 px-6 rounded-2xl bg-zinc-900 hover:bg-cyan-600 text-white font-black text-sm flex items-center justify-center gap-2 transition-all shadow-md active:scale-95 disabled:opacity-50"
            >
              {isTranscribing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Transcribing Lecture with Gemini 3.5...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  Transcribe & Generate Study Notes
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Side: Structured Notes Display */}
        <div className="lg:col-span-7 flex flex-col p-6 rounded-3xl bg-zinc-900 text-white min-h-[480px]">
          <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4">
            <span className="text-xs font-black uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
              <FileText className="w-4 h-4" /> Synthesized Study Notes
            </span>

            {transcriptionResult && (
              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopyNotes}
                  className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center gap-1 transition-all"
                >
                  {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {isCopied ? 'Copied' : 'Copy'}
                </button>
                <button
                  onClick={handleDownloadMarkdown}
                  className="px-3 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold flex items-center gap-1 transition-all"
                >
                  <Download className="w-3.5 h-3.5" /> Save .md
                </button>
              </div>
            )}
          </div>

          {transcriptionResult ? (
            <div className="prose prose-invert prose-sm max-w-none text-zinc-200 text-xs leading-relaxed max-h-[500px] overflow-y-auto pr-2">
              <Markdown>{transcriptionResult}</Markdown>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
              <Mic className="w-12 h-12 text-zinc-700 mb-3" />
              <h4 className="font-black text-white text-base">No Lecture Transcribed Yet</h4>
              <p className="text-xs text-zinc-400 max-w-xs mt-1">
                Record your voice doubt or upload a classroom audio clip to generate comprehensive study notes.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
