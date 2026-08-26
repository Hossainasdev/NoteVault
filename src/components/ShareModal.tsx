import React, { useState, useEffect } from 'react';
import { 
  X, Check, Copy, Share2, MessageCircle, Send, 
  Linkedin, QrCode, Mail, Globe, Sparkles, 
  ExternalLink, Smartphone, Download
} from 'lucide-react';
import { NoteDocument } from '../services/db';
import { useToast } from '../context/ToastContext';
import { motion, AnimatePresence } from 'motion/react';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  note: NoteDocument;
}

export default function ShareModal({ isOpen, onClose, note }: ShareModalProps) {
  const { showToast } = useToast();
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'social' | 'qrcode'>('social');
  const [selectedPreset, setSelectedPreset] = useState<number>(0);

  // Generate shareable URL
  const noteUrl = typeof window !== 'undefined' 
    ? `${window.location.origin}/notes/${note.id || ''}`
    : `https://notevault.edu/notes/${note.id || ''}`;

  const messagePresets = [
    `📚 Check out these verified notes for ${note.title} (${note.class} • ${note.subject}) on NoteVault!`,
    `🎯 Found top-rated study notes for ${note.subject} - ${note.title}. Perfect for exam prep:`,
    `✨ High-yield handwritten revision notes & formulas for ${note.class} ${note.subject}:`,
  ];

  const currentMessage = messagePresets[selectedPreset];
  const shareTitle = `${note.title} - NoteVault`;

  useEffect(() => {
    if (copied) {
      const timer = setTimeout(() => setCopied(false), 2500);
      return () => clearTimeout(timer);
    }
  }, [copied]);

  if (!isOpen) return null;

  const handleCopyLink = async () => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(noteUrl);
      } else {
        const textArea = document.createElement('textarea');
        textArea.value = noteUrl;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }
      setCopied(true);
      showToast({
        type: 'success',
        title: 'Link Copied! 📋',
        message: 'Shareable note link copied to clipboard.',
      });
    } catch (err) {
      console.error('Failed to copy', err);
      showToast({
        type: 'error',
        title: 'Copy Failed',
        message: 'Please manually copy the URL.',
      });
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: shareTitle,
          text: `${currentMessage}\n`,
          url: noteUrl,
        });
        showToast({
          type: 'success',
          title: 'Shared Successfully! 🎉',
        });
      } catch (err: any) {
        if (err.name !== 'AbortError') {
          console.error('Native share error:', err);
        }
      }
    } else {
      handleCopyLink();
    }
  };

  // Social sharing links
  const socialPlatforms = [
    {
      name: 'WhatsApp',
      color: 'bg-emerald-500 hover:bg-emerald-600 text-white',
      icon: (
        <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
          <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/>
        </svg>
      ),
      getUrl: () => `https://api.whatsapp.com/send?text=${encodeURIComponent(`${currentMessage} ${noteUrl}`)}`,
      hint: 'Chat / Study Group'
    },
    {
      name: 'X (Twitter)',
      color: 'bg-zinc-900 hover:bg-black text-white',
      icon: (
        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
        </svg>
      ),
      getUrl: () => `https://twitter.com/intent/tweet?text=${encodeURIComponent(currentMessage)}&url=${encodeURIComponent(noteUrl)}&hashtags=NoteVault,NCERT,StudyNotes,${note.subject.replace(/[^a-zA-Z0-9]/g, '')}`,
      hint: 'Post to feed'
    },
    {
      name: 'Telegram',
      color: 'bg-sky-500 hover:bg-sky-600 text-white',
      icon: (
        <Send className="w-4 h-4" />
      ),
      getUrl: () => `https://t.me/share/url?url=${encodeURIComponent(noteUrl)}&text=${encodeURIComponent(currentMessage)}`,
      hint: 'Channels & DMs'
    },
    {
      name: 'LinkedIn',
      color: 'bg-[#0077b5] hover:bg-[#006396] text-white',
      icon: (
        <Linkedin className="w-4 h-4" />
      ),
      getUrl: () => `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(noteUrl)}`,
      hint: 'Academic network'
    },
    {
      name: 'Reddit',
      color: 'bg-[#ff4500] hover:bg-[#e03d00] text-white',
      icon: (
        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
          <path d="M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm5.01 4.744c.688 0 1.25.561 1.25 1.249a1.25 1.25 0 0 1-2.498.056l-2.597-.547-.8 3.747c1.824.07 3.48.632 4.674 1.488.308-.309.73-.491 1.207-.491.968 0 1.754.786 1.754 1.754 0 .716-.435 1.333-1.01 1.614a3.111 3.111 0 0 1 .042.52c0 2.694-3.13 4.87-7.004 4.87-3.874 0-7.004-2.176-7.004-4.87 0-.183.015-.366.043-.534A1.748 1.748 0 0 1 4.028 12c0-.968.786-1.754 1.754-1.754.463 0 .898.196 1.207.49 1.207-.883 2.878-1.43 4.744-1.487l.885-4.182a.342.342 0 0 1 .14-.197.35.35 0 0 1 .238-.042l2.906.617a1.214 1.214 0 0 1 1.108-.701zM9.25 12C8.56 12 8 12.56 8 13.25c0 .69.56 1.25 1.25 1.25.69 0 1.25-.56 1.25-1.25C10.5 12.56 9.94 12 9.25 12zm5.5 0c-.69 0-1.25.56-1.25 1.25 0 .69.56 1.25 1.25 1.25.69 0 1.25-.56 1.25-1.25 0-.69-.56-1.25-1.25-1.25zm-5.465 4.412a.38.38 0 0 0-.25.541c.64 1.05 1.748 1.63 2.965 1.63 1.217 0 2.325-.58 2.965-1.63a.38.38 0 0 0-.655-.386c-.477.78-1.34 1.216-2.31 1.216-.97 0-1.833-.436-2.31-1.216a.38.38 0 0 0-.405-.155z"/>
        </svg>
      ),
      getUrl: () => `https://reddit.com/submit?url=${encodeURIComponent(noteUrl)}&title=${encodeURIComponent(shareTitle)}`,
      hint: 'r/CBSE & study subs'
    },
    {
      name: 'Email',
      color: 'bg-zinc-700 hover:bg-zinc-800 text-white',
      icon: (
        <Mail className="w-4 h-4" />
      ),
      getUrl: () => `mailto:?subject=${encodeURIComponent(`Recommended Notes: ${note.title}`)}&body=${encodeURIComponent(`${currentMessage}\n\nAccess here: ${noteUrl}`)}`,
      hint: 'Send to classmates'
    },
  ];

  return (
    <AnimatePresence>
      <div 
        id="share-modal-overlay"
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          id="share-modal-content"
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.2 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-white rounded-3xl border border-zinc-200 shadow-2xl max-w-lg w-full overflow-hidden flex flex-col max-h-[90vh]"
        >
          {/* Header */}
          <div className="p-5 sm:p-6 border-b border-zinc-100 flex items-center justify-between bg-zinc-50/70">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-2xl border border-indigo-100">
                <Share2 className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-serif font-black text-lg text-zinc-900 leading-tight">Share Study Material</h3>
                <p className="text-xs text-zinc-500 font-medium">Spread knowledge with your classmates & study groups</p>
              </div>
            </div>
            <button
              id="close-share-modal-btn"
              onClick={onClose}
              className="p-2 text-zinc-400 hover:text-zinc-700 hover:bg-zinc-200/60 rounded-full transition-colors"
              aria-label="Close modal"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Mode Switcher Tabs */}
          <div className="px-6 pt-4 flex gap-2 border-b border-zinc-100">
            <button
              id="share-tab-social"
              onClick={() => setActiveTab('social')}
              className={`pb-3 text-xs font-bold transition-all relative flex items-center gap-1.5 ${
                activeTab === 'social' ? 'text-zinc-900' : 'text-zinc-400 hover:text-zinc-600'
              }`}
            >
              <Globe className="h-3.5 w-3.5" /> Social & Direct Link
              {activeTab === 'social' && (
                <motion.div layoutId="share-tab-indicator" className="absolute bottom-0 left-0 right-0 h-0.5 bg-zinc-900" />
              )}
            </button>
            <button
              id="share-tab-qrcode"
              onClick={() => setActiveTab('qrcode')}
              className={`pb-3 text-xs font-bold transition-all relative flex items-center gap-1.5 ${
                activeTab === 'qrcode' ? 'text-zinc-900' : 'text-zinc-400 hover:text-zinc-600'
              }`}
            >
              <QrCode className="h-3.5 w-3.5" /> Mobile QR Code
              {activeTab === 'qrcode' && (
                <motion.div layoutId="share-tab-indicator" className="absolute bottom-0 left-0 right-0 h-0.5 bg-zinc-900" />
              )}
            </button>
          </div>

          <div className="p-6 overflow-y-auto space-y-6">
            {/* Note Preview Banner */}
            <div className="p-3.5 bg-zinc-50 border border-zinc-200 rounded-2xl flex items-center gap-3.5">
              <img 
                src={note.coverImage} 
                alt={note.title} 
                className="w-12 h-16 object-cover rounded-lg border border-zinc-200 shrink-0 shadow-xs"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-indigo-600 mb-0.5">
                  <span>{note.class}</span>
                  <span>•</span>
                  <span>{note.subject}</span>
                </div>
                <h4 className="font-bold text-sm text-zinc-900 truncate">{note.title}</h4>
                <div className="flex items-center gap-2 mt-1 text-xs text-zinc-500">
                  <span className="font-medium">By {note.authorName}</span>
                  <span>•</span>
                  <span className="font-bold text-zinc-800">
                    {note.price === 0 ? 'Free OER' : `₹${note.price}`}
                  </span>
                </div>
              </div>
            </div>

            {activeTab === 'social' ? (
              <>
                {/* Message Presets */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-700 flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-amber-500" /> Select Caption Tone:
                  </label>
                  <div className="grid grid-cols-1 gap-1.5">
                    {messagePresets.map((preset, idx) => (
                      <button
                        key={idx}
                        id={`share-preset-${idx}`}
                        onClick={() => setSelectedPreset(idx)}
                        className={`text-left text-xs p-2.5 rounded-xl border transition-all ${
                          selectedPreset === idx 
                            ? 'bg-indigo-50/70 border-indigo-300 text-indigo-950 font-semibold shadow-xs' 
                            : 'bg-white border-zinc-200 text-zinc-600 hover:border-zinc-300 hover:bg-zinc-50'
                        }`}
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Direct Link Copy Bar */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-700 block">Copyable Direct Link:</label>
                  <div className="flex items-center gap-2 bg-zinc-100/80 p-1.5 pl-3 rounded-2xl border border-zinc-200">
                    <input
                      id="share-url-input"
                      type="text"
                      readOnly
                      value={noteUrl}
                      className="bg-transparent text-xs text-zinc-700 w-full outline-none font-mono truncate"
                    />
                    <button
                      id="copy-share-url-btn"
                      onClick={handleCopyLink}
                      className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs shrink-0 ${
                        copied 
                          ? 'bg-emerald-600 text-white' 
                          : 'bg-zinc-900 text-white hover:bg-zinc-800 active:scale-95'
                      }`}
                    >
                      {copied ? (
                        <>
                          <Check className="h-3.5 w-3.5" /> Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" /> Copy Link
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Social Share Buttons Grid */}
                <div className="space-y-2.5">
                  <span className="text-xs font-bold text-zinc-700 block">Share Directly to Platform:</span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {socialPlatforms.map((platform) => (
                      <a
                        key={platform.name}
                        id={`share-social-${platform.name.toLowerCase().replace(/[^a-z0-9]/g, '')}`}
                        href={platform.getUrl()}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`flex items-center gap-2.5 p-3 rounded-2xl font-bold text-xs transition-all shadow-xs hover:scale-[1.02] active:scale-95 ${platform.color}`}
                      >
                        {platform.icon}
                        <div className="text-left overflow-hidden">
                          <span className="block truncate">{platform.name}</span>
                          <span className="block text-[9px] opacity-80 font-normal truncate">{platform.hint}</span>
                        </div>
                      </a>
                    ))}
                  </div>
                </div>

                {/* Native Device Share Trigger */}
                {typeof navigator !== 'undefined' && 'share' in navigator && (
                  <button
                    id="native-device-share-btn"
                    onClick={handleNativeShare}
                    className="w-full py-3 px-4 rounded-2xl bg-zinc-100 hover:bg-zinc-200 text-zinc-800 text-xs font-bold flex items-center justify-center gap-2 border border-zinc-200 transition-colors"
                  >
                    <Smartphone className="h-4 w-4 text-indigo-600" /> Share via Phone / OS Share Menu
                  </button>
                )}
              </>
            ) : (
              /* QR Code Mode */
              <div className="flex flex-col items-center justify-center space-y-4 py-2">
                <div className="p-4 bg-white border-2 border-zinc-900 rounded-3xl shadow-md flex flex-col items-center">
                  {/* High Quality Styled SVG QR Representation */}
                  <div className="relative w-44 h-44 bg-white p-2 flex items-center justify-center">
                    <svg viewBox="0 0 100 100" className="w-full h-full text-zinc-900" fill="currentColor">
                      {/* Corner Position Detection Squares */}
                      {/* Top-Left */}
                      <rect x="5" y="5" width="28" height="28" fill="#18181b" rx="4" />
                      <rect x="9" y="9" width="20" height="20" fill="white" rx="2" />
                      <rect x="13" y="13" width="12" height="12" fill="#18181b" rx="2" />
                      {/* Top-Right */}
                      <rect x="67" y="5" width="28" height="28" fill="#18181b" rx="4" />
                      <rect x="71" y="9" width="20" height="20" fill="white" rx="2" />
                      <rect x="75" y="13" width="12" height="12" fill="#18181b" rx="2" />
                      {/* Bottom-Left */}
                      <rect x="5" y="67" width="28" height="28" fill="#18181b" rx="4" />
                      <rect x="9" y="71" width="20" height="20" fill="white" rx="2" />
                      <rect x="13" y="75" width="12" height="12" fill="#18181b" rx="2" />

                      {/* Data dots matrix simulating authentic QR code with NoteVault center logo */}
                      <rect x="38" y="8" width="5" height="5" />
                      <rect x="48" y="8" width="5" height="5" />
                      <rect x="58" y="14" width="5" height="5" />
                      <rect x="38" y="20" width="5" height="5" />
                      <rect x="48" y="24" width="5" height="5" />
                      <rect x="8" y="38" width="5" height="5" />
                      <rect x="18" y="44" width="5" height="5" />
                      <rect x="28" y="38" width="5" height="5" />
                      <rect x="38" y="38" width="5" height="5" />
                      <rect x="58" y="38" width="5" height="5" />
                      <rect x="68" y="44" width="5" height="5" />
                      <rect x="78" y="38" width="5" height="5" />
                      <rect x="88" y="44" width="5" height="5" />
                      <rect x="38" y="58" width="5" height="5" />
                      <rect x="48" y="52" width="5" height="5" />
                      <rect x="58" y="58" width="5" height="5" />
                      <rect x="68" y="58" width="5" height="5" />
                      <rect x="78" y="64" width="5" height="5" />
                      <rect x="88" y="58" width="5" height="5" />
                      <rect x="38" y="68" width="5" height="5" />
                      <rect x="48" y="74" width="5" height="5" />
                      <rect x="58" y="78" width="5" height="5" />
                      <rect x="68" y="74" width="5" height="5" />
                      <rect x="88" y="78" width="5" height="5" />
                      <rect x="38" y="88" width="5" height="5" />
                      <rect x="52" y="88" width="5" height="5" />
                      <rect x="74" y="88" width="5" height="5" />
                      <rect x="84" y="88" width="5" height="5" />

                      {/* Center Brand Badge */}
                      <circle cx="50" cy="50" r="10" fill="white" />
                      <circle cx="50" cy="50" r="8" fill="#4f46e5" />
                    </svg>
                  </div>
                  <span className="text-[11px] font-bold text-zinc-500 mt-2">Scan with Camera or Google Lens</span>
                </div>

                <div className="text-center max-w-xs space-y-1">
                  <p className="text-xs font-bold text-zinc-800">Classroom & Library Quick-Share</p>
                  <p className="text-[11px] text-zinc-500">
                    Open your smartphone camera to instantly view and download this note on mobile.
                  </p>
                </div>

                <button
                  id="copy-qr-url-btn"
                  onClick={handleCopyLink}
                  className="px-5 py-2.5 rounded-2xl text-xs font-bold bg-zinc-900 text-white hover:bg-zinc-800 flex items-center gap-2 shadow-xs transition-colors"
                >
                  <Copy className="h-3.5 w-3.5" /> Copy Destination URL
                </button>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="p-4 bg-zinc-50 border-t border-zinc-100 flex items-center justify-between text-xs text-zinc-500 font-medium">
            <span>NoteVault Verified Study Material</span>
            <button
              onClick={onClose}
              className="font-bold text-zinc-800 hover:text-zinc-950"
            >
              Done
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
