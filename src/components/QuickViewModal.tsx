import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Heart, ShoppingCart, ExternalLink, BookOpen, Star, Sparkles, Check, Share2, Volume2, VolumeX } from 'lucide-react';
import { NoteDocument } from '../services/db';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';
import ShareModal from './ShareModal';

interface QuickViewModalProps {
  note: NoteDocument | null;
  isOpen: boolean;
  onClose: () => void;
  onOpenReader?: (note: NoteDocument) => void;
}

export default function QuickViewModal({ note, isOpen, onClose, onOpenReader }: QuickViewModalProps) {
  const { addToCart, isInCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<'highlights' | 'sample' | 'specs'>('highlights');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);

  if (!isOpen || !note) return null;

  const inWishlist = note.id ? isInWishlist(note.id) : false;
  const inCart = note.id ? isInCart(note.id) : false;

  const handleAddToCart = () => {
    addToCart(note);
    showToast({
      type: 'cart',
      title: 'Added to cart!',
      message: `${note.title} (₹${note.price}) has been added.`,
      action: { label: 'View Cart', link: '/cart' },
    });
  };

  const handleToggleWishlist = () => {
    toggleWishlist(note);
    showToast({
      type: 'wishlist',
      title: inWishlist ? 'Removed from Wishlist' : 'Saved to Wishlist!',
      message: note.title,
      action: { label: 'View Wishlist', link: '/wishlist' },
    });
  };

  const handleShare = () => {
    setIsShareOpen(true);
  };

  const toggleSpeech = () => {
    if ('speechSynthesis' in window) {
      if (isSpeaking) {
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
      } else {
        const utterance = new SpeechSynthesisUtterance(`${note.title}. Grade: ${note.class}. Subject: ${note.subject}. ${note.description}`);
        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => setIsSpeaking(false);
        window.speechSynthesis.speak(utterance);
        setIsSpeaking(true);
      }
    } else {
      showToast({
        type: 'info',
        title: 'Audio Preview',
        message: 'Speech synthesis is not supported on this browser.',
      });
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => {
            if (isSpeaking && 'speechSynthesis' in window) window.speechSynthesis.cancel();
            onClose();
          }}
          className="fixed inset-0 bg-zinc-900/60 backdrop-blur-md"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="relative bg-white w-full max-w-3xl rounded-3xl shadow-2xl border border-zinc-200 overflow-hidden z-10 my-8 max-h-[90vh] flex flex-col"
        >
          {/* Header Bar */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-100 bg-zinc-50/70">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-zinc-900 text-white">
                {note.class}
              </span>
              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-zinc-200 text-zinc-800">
                {note.subject}
              </span>
              {note.price === 0 && (
                <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 flex items-center gap-1">
                  <Sparkles className="h-3 w-3" /> Free OER
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={toggleSpeech}
                title={isSpeaking ? "Mute audio summary" : "Listen to audio overview"}
                className={`p-2 rounded-full border transition-colors ${
                  isSpeaking ? 'bg-indigo-50 border-indigo-200 text-indigo-600 animate-pulse' : 'border-zinc-200 text-zinc-600 hover:bg-zinc-100'
                }`}
              >
                {isSpeaking ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </button>
              <button
                onClick={handleShare}
                title="Copy share link"
                className="p-2 rounded-full border border-zinc-200 text-zinc-600 hover:bg-zinc-100 transition-colors"
              >
                <Share2 className="h-4 w-4" />
              </button>
              <button
                onClick={() => {
                  if (isSpeaking && 'speechSynthesis' in window) window.speechSynthesis.cancel();
                  onClose();
                }}
                className="p-2 rounded-full bg-zinc-100 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-200 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Modal Body */}
          <div className="p-6 overflow-y-auto space-y-6 flex-1">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
              {/* Cover Image & Quick Action */}
              <div className="md:col-span-5 flex flex-col gap-3">
                <div className="relative group overflow-hidden rounded-2xl border border-zinc-200 shadow-sm aspect-[3/4] bg-zinc-100">
                  <img
                    src={note.coverImage}
                    alt={note.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/60 via-transparent to-transparent opacity-80" />
                  
                  <div className="absolute bottom-3 left-3 right-3 flex justify-between items-center text-white">
                    <div className="flex items-center gap-1 text-xs font-semibold bg-black/40 backdrop-blur-sm px-2.5 py-1 rounded-full">
                      <Star className="h-3.5 w-3.5 text-amber-400 fill-amber-400" />
                      <span>{note.rating || 4.8}</span>
                      <span className="text-zinc-300 text-[10px]">({note.purchases || 120})</span>
                    </div>

                    <button
                      onClick={handleToggleWishlist}
                      className={`p-2 rounded-full backdrop-blur-md transition-all ${
                        inWishlist ? 'bg-red-500 text-white' : 'bg-white/80 text-zinc-900 hover:bg-white'
                      }`}
                      aria-label="Wishlist"
                    >
                      <Heart className={`h-4 w-4 ${inWishlist ? 'fill-white' : ''}`} />
                    </button>
                  </div>
                </div>

                {onOpenReader && (
                  <button
                    onClick={() => {
                      onClose();
                      onOpenReader(note);
                    }}
                    className="w-full py-2.5 px-4 rounded-xl font-bold text-xs bg-zinc-100 hover:bg-zinc-200 text-zinc-900 flex items-center justify-center gap-2 transition-colors border border-zinc-200"
                  >
                    <BookOpen className="h-4 w-4 text-zinc-700" /> Read Interactive Sampler
                  </button>
                )}
              </div>

              {/* Information Column */}
              <div className="md:col-span-7 space-y-4">
                <div>
                  <h2 className="text-2xl font-serif font-black text-zinc-900 tracking-tight leading-snug">
                    {note.title}
                  </h2>
                  <p className="text-xs font-bold text-zinc-500 mt-1 uppercase tracking-wider">
                    Published by <span className="text-zinc-900">{note.authorName}</span>
                  </p>
                </div>

                {/* Price Display */}
                <div className="flex items-baseline gap-3 pb-2 border-b border-zinc-100">
                  <span className="text-3xl font-black text-zinc-900 tracking-tight">
                    {note.price === 0 ? 'Free' : `₹${note.price}`}
                  </span>
                  {note.price > 0 && (
                    <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                      Instant Access
                    </span>
                  )}
                </div>

                {/* Interactive Tabs */}
                <div className="flex border-b border-zinc-200 text-xs font-bold gap-6">
                  <button
                    onClick={() => setActiveTab('highlights')}
                    className={`pb-2 transition-all relative ${
                      activeTab === 'highlights' ? 'text-zinc-900' : 'text-zinc-400 hover:text-zinc-700'
                    }`}
                  >
                    Key Highlights
                    {activeTab === 'highlights' && (
                      <motion.div layoutId="tab-underline" className="absolute bottom-0 left-0 right-0 h-0.5 bg-zinc-900" />
                    )}
                  </button>
                  <button
                    onClick={() => setActiveTab('sample')}
                    className={`pb-2 transition-all relative ${
                      activeTab === 'sample' ? 'text-zinc-900' : 'text-zinc-400 hover:text-zinc-700'
                    }`}
                  >
                    Sample Overview
                    {activeTab === 'sample' && (
                      <motion.div layoutId="tab-underline" className="absolute bottom-0 left-0 right-0 h-0.5 bg-zinc-900" />
                    )}
                  </button>
                  <button
                    onClick={() => setActiveTab('specs')}
                    className={`pb-2 transition-all relative ${
                      activeTab === 'specs' ? 'text-zinc-900' : 'text-zinc-400 hover:text-zinc-700'
                    }`}
                  >
                    Details & Specs
                    {activeTab === 'specs' && (
                      <motion.div layoutId="tab-underline" className="absolute bottom-0 left-0 right-0 h-0.5 bg-zinc-900" />
                    )}
                  </button>
                </div>

                {/* Tab Content */}
                <div className="text-sm text-zinc-600 min-h-[140px]">
                  {activeTab === 'highlights' && (
                    <div className="space-y-2.5">
                      <p className="leading-relaxed text-zinc-700">{note.description}</p>
                      <div className="grid grid-cols-2 gap-2 pt-2">
                        <div className="flex items-center gap-2 text-xs font-semibold text-zinc-700 bg-zinc-50 p-2 rounded-xl border border-zinc-100">
                          <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                          <span>100% CBSE & Board Aligned</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs font-semibold text-zinc-700 bg-zinc-50 p-2 rounded-xl border border-zinc-100">
                          <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                          <span>Quick Revision Formulas</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs font-semibold text-zinc-700 bg-zinc-50 p-2 rounded-xl border border-zinc-100">
                          <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                          <span>Solved Exemplar Qs</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs font-semibold text-zinc-700 bg-zinc-50 p-2 rounded-xl border border-zinc-100">
                          <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                          <span>Digital Multi-device PDF</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {activeTab === 'sample' && (
                    <div className="bg-zinc-50 p-4 rounded-2xl border border-zinc-200/80 space-y-2">
                      <p className="text-xs font-bold uppercase tracking-wider text-zinc-500">Curriculum Chapter Preview</p>
                      <ul className="text-xs space-y-1.5 text-zinc-700 list-disc list-inside">
                        <li>Chapter 1: Foundational Principles & Core Concepts</li>
                        <li>Chapter 2: Analytical Derivations & Diagrams</li>
                        <li>Chapter 3: Previous 10-Year Exam Question Bank</li>
                        <li>Chapter 4: Comprehensive Formula Quick Sheet</li>
                      </ul>
                    </div>
                  )}

                  {activeTab === 'specs' && (
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div className="bg-zinc-50 p-3 rounded-xl border border-zinc-100">
                        <span className="text-zinc-400 block mb-0.5">Format</span>
                        <span className="font-bold text-zinc-900">PDF & Web Reader</span>
                      </div>
                      <div className="bg-zinc-50 p-3 rounded-xl border border-zinc-100">
                        <span className="text-zinc-400 block mb-0.5">Verified By</span>
                        <span className="font-bold text-zinc-900">Academic Review Team</span>
                      </div>
                      <div className="bg-zinc-50 p-3 rounded-xl border border-zinc-100">
                        <span className="text-zinc-400 block mb-0.5">License</span>
                        <span className="font-bold text-zinc-900">{note.externalUrl ? 'Creative Commons / OER' : 'Standard Student License'}</span>
                      </div>
                      <div className="bg-zinc-50 p-3 rounded-xl border border-zinc-100">
                        <span className="text-zinc-400 block mb-0.5">Last Updated</span>
                        <span className="font-bold text-zinc-900">Current Academic Year</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Action Footer */}
          <div className="p-4 sm:p-6 border-t border-zinc-100 bg-zinc-50/50 flex items-center gap-3">
            {note.externalUrl ? (
              <a
                href={note.externalUrl}
                target="_blank"
                rel="noreferrer"
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 px-6 rounded-2xl flex items-center justify-center gap-2 transition-all shadow-sm"
              >
                <ExternalLink className="h-4 w-4" /> Open NCERT / Official Source
              </a>
            ) : (
              <button
                onClick={handleAddToCart}
                disabled={inCart}
                className={`flex-1 font-bold py-3.5 px-6 rounded-2xl flex items-center justify-center gap-2 transition-all shadow-sm ${
                  inCart
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                    : 'bg-zinc-900 text-white hover:bg-zinc-800'
                }`}
              >
                <ShoppingCart className="h-4 w-4" />
                {inCart ? 'Already In Cart' : `Add to Cart (₹${note.price})`}
              </button>
            )}

            <button
              onClick={() => {
                onClose();
                window.location.href = `/notes/${note.id}`;
              }}
              className="px-5 py-3.5 rounded-2xl font-bold text-sm bg-white border border-zinc-200 text-zinc-900 hover:bg-zinc-100 transition-colors"
            >
              Full Details
            </button>
          </div>
        </motion.div>

        {/* Share Modal */}
        <ShareModal
          note={note}
          isOpen={isShareOpen}
          onClose={() => setIsShareOpen(false)}
        />
      </div>
    </AnimatePresence>
  );
}
