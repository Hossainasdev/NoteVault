import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';
import { 
  Heart, ShoppingCart, Loader2, ExternalLink, BookOpen, 
  Star, Share2, Volume2, VolumeX, Sparkles, CheckCircle2, 
  Send, MessageSquare, ThumbsUp, ShieldAlert, Award
} from 'lucide-react';
import { dbService, NoteDocument } from '../services/db';
import { oerMockNotes } from '../data/oerMock';
import StudyReaderModal from '../components/StudyReaderModal';
import ShareModal from '../components/ShareModal';
import GeminiStudyChatbot from '../components/GeminiStudyChatbot';
import { motion, AnimatePresence } from 'motion/react';

interface ReviewItem {
  id: string;
  author: string;
  rating: number;
  date: string;
  comment: string;
  likes: number;
}

export default function NoteDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, isInCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { showToast, triggerConfetti } = useToast();

  const initialNote = id?.startsWith('oer-') ? oerMockNotes.find(n => n.id === id) || null : null;
  const [note, setNote] = useState<NoteDocument | null>(initialNote);
  const [loading, setLoading] = useState(!initialNote);

  // Tabs & Tool Modals
  const [activeTab, setActiveTab] = useState<'overview' | 'syllabus' | 'flashcards' | 'reviews'>('overview');
  const [isReaderOpen, setIsReaderOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Flashcards state
  const [activeCard, setActiveCard] = useState(0);
  const [isCardFlipped, setIsCardFlipped] = useState(false);

  // Reviews state
  const [reviews, setReviews] = useState<ReviewItem[]>([
    {
      id: '1',
      author: 'Kavita Sharma (CBSE Class 12 Topper)',
      rating: 5,
      date: '3 days ago',
      comment: 'The derivations for thermodynamic loops and electromagnetic equations are spot-on. Helped me score 96/100 in pre-boards!',
      likes: 24,
    },
    {
      id: '2',
      author: 'Rohit Mehta',
      rating: 5,
      date: '1 week ago',
      comment: 'Concise summary with zero fluff. Especially loved the step-marking tips at the end of each numerical section.',
      likes: 15,
    },
    {
      id: '3',
      author: 'Priya Iyer',
      rating: 4,
      date: '2 weeks ago',
      comment: 'Very clean handwritten diagrams and formulas. Highly recommend downloading the PDF before exam week.',
      likes: 9,
    },
  ]);
  const [newReviewText, setNewReviewText] = useState('');
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [newReviewAuthor, setNewReviewAuthor] = useState('');

  useEffect(() => {
    async function loadNote() {
      if (!id || id.startsWith('oer-')) return;
      try {
        const fetchedNote = await dbService.getNoteById(id);
        setNote(fetchedNote);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }
    loadNote();
  }, [id]);

  const handleShare = () => {
    setIsShareModalOpen(true);
  };

  const toggleSpeech = () => {
    if (!note) return;
    if ('speechSynthesis' in window) {
      if (isSpeaking) {
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
      } else {
        const utterance = new SpeechSynthesisUtterance(`${note.title}. Target standard: ${note.class}. Subject: ${note.subject}. ${note.description}`);
        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => setIsSpeaking(false);
        window.speechSynthesis.speak(utterance);
        setIsSpeaking(true);
      }
    }
  };

  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReviewText.trim()) return;

    const newRev: ReviewItem = {
      id: Math.random().toString(),
      author: newReviewAuthor.trim() || 'Verified Student',
      rating: newReviewRating,
      date: 'Just now',
      comment: newReviewText.trim(),
      likes: 1,
    };

    setReviews([newRev, ...reviews]);
    setNewReviewText('');
    setNewReviewAuthor('');
    triggerConfetti();
    showToast({
      type: 'success',
      title: 'Review Posted! ⭐',
      message: 'Thank you for helping fellow learners in the community.',
    });
  };

  const handleLikeReview = (reviewId: string) => {
    setReviews(prev => prev.map(r => r.id === reviewId ? { ...r, likes: r.likes + 1 } : r));
    showToast({
      type: 'info',
      title: 'Helpful feedback marked!',
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-zinc-400" />
      </div>
    );
  }

  if (!note) {
    return (
      <div className="text-center py-20 font-bold text-xl text-zinc-500">
        Note not found. <Link to="/notes" className="text-indigo-600 underline">Return to marketplace</Link>
      </div>
    );
  }

  const inWishlist = note.id ? isInWishlist(note.id) : false;
  const inCart = note.id ? isInCart(note.id) : false;

  const subjectFlashcards = [
    { front: `What is the core theorem in ${note.title}?`, back: `Conservation of states across isolated systems with step-marking emphasis.` },
    { front: `What is the dimensional formula required for ${note.subject}?`, back: `[M^1 L^2 T^-2] for Energy & Work calculations.` },
    { front: `What is the most frequent 5-mark board question in this chapter?`, back: `Analytical derivation with complete boundary graphs.` }
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-10">
      {/* Top Breadcrumb & Actions */}
      <div className="flex items-center justify-between text-xs font-semibold text-zinc-500">
        <div className="flex items-center gap-2">
          <Link to="/" className="hover:text-zinc-900">Home</Link>
          <span>/</span>
          <Link to="/notes" className="hover:text-zinc-900">Notes</Link>
          <span>/</span>
          <span className="text-zinc-900 font-bold truncate max-w-[200px] sm:max-w-none">{note.title}</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={toggleSpeech}
            className={`p-2 rounded-full border transition-all ${
              isSpeaking ? 'bg-indigo-50 border-indigo-200 text-indigo-600 animate-pulse' : 'border-zinc-200 text-zinc-600 hover:bg-zinc-100'
            }`}
            title="Listen to summary audio"
          >
            {isSpeaking ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
          <button
            onClick={handleShare}
            className="p-2 rounded-full border border-zinc-200 text-zinc-600 hover:bg-zinc-100 transition-colors"
            title="Share this note"
          >
            <Share2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Hero Product Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-sm border border-zinc-200 grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12">
        {/* Cover Preview & Badges */}
        <div className="md:col-span-5 flex flex-col gap-4">
          <div className="relative group rounded-2xl overflow-hidden aspect-[3/4] bg-zinc-100 border border-zinc-200 shadow-md">
            <img
              src={note.coverImage}
              alt={note.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute top-4 left-4 flex gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-black bg-zinc-900 text-white shadow-md">
                {note.class}
              </span>
              {note.price === 0 && (
                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500 text-white shadow-md flex items-center gap-1">
                  <Sparkles className="h-3 w-3" /> Free OER
                </span>
              )}
            </div>
          </div>

          <button
            onClick={() => setIsReaderOpen(true)}
            className="w-full py-3.5 px-6 rounded-2xl font-bold text-sm bg-zinc-100 hover:bg-zinc-200 text-zinc-900 flex items-center justify-center gap-2 transition-all border border-zinc-200 shadow-sm hover:scale-[1.02]"
          >
            <BookOpen className="h-4 w-4 text-indigo-600" /> Read Interactive Sampler & Flashcards
          </button>
        </div>

        {/* Note Metadata & Purchase Actions */}
        <div className="md:col-span-7 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-zinc-400">
              <span>{note.subject}</span>
              <span>•</span>
              <span>{note.class}</span>
              <span>•</span>
              <span className="text-emerald-600 font-bold">Verified NCERT & Board Syllabus</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-serif font-black text-zinc-900 tracking-tight leading-tight">
              {note.title}
            </h1>

            <p className="text-zinc-600 text-base leading-relaxed">
              {note.description}
            </p>

            {/* Author & Stats Metrics Bar */}
            <div className="grid grid-cols-3 gap-4 py-4 border-y border-zinc-100 my-4 text-center sm:text-left">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 block">Published By</span>
                <span className="text-sm font-bold text-zinc-800">{note.authorName}</span>
              </div>
              <div className="border-l border-zinc-100 pl-4">
                <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 block">Student Rating</span>
                <span className="text-sm font-bold text-zinc-800 flex items-center gap-1">
                  <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500" /> {note.rating || 4.9} / 5
                </span>
              </div>
              <div className="border-l border-zinc-100 pl-4">
                <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 block">Total Learners</span>
                <span className="text-sm font-bold text-zinc-800">{note.purchases || 150}+ Downloads</span>
              </div>
            </div>

            {/* Price Tag */}
            <div className="flex items-baseline gap-3">
              <span className="text-4xl font-black text-zinc-900 tracking-tight">
                {note.price === 0 ? 'Free' : `₹${note.price}`}
              </span>
              {note.price > 0 ? (
                <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
                  Zero commission • Instant digital access
                </span>
              ) : (
                <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full">
                  Open Educational Resource
                </span>
              )}
            </div>
          </div>

          {/* Action Button Bar */}
          <div className="flex flex-col sm:flex-row gap-3 pt-4">
            {note.externalUrl ? (
              <a
                href={note.externalUrl}
                target="_blank"
                rel="noreferrer"
                className="flex-1 py-4 px-6 rounded-2xl font-bold text-base bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center gap-2 transition-all shadow-md hover:scale-[1.02]"
              >
                <ExternalLink className="h-5 w-5" /> Open NCERT / Official Document
              </a>
            ) : (
              <button
                onClick={() => {
                  addToCart(note);
                  showToast({
                    type: 'cart',
                    title: 'Added to Cart! 🛒',
                    message: `${note.title} (₹${note.price}) has been added.`,
                    action: { label: 'Go to Cart', link: '/cart' },
                  });
                }}
                disabled={!note.id || inCart}
                className={`flex-1 py-4 px-6 rounded-2xl font-bold text-base flex items-center justify-center gap-2 transition-all shadow-md ${
                  inCart
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                    : 'bg-zinc-900 text-white hover:bg-zinc-800 hover:scale-[1.02]'
                }`}
              >
                <ShoppingCart className="h-5 w-5" />
                {inCart ? 'Already in Cart ✓' : `Add to Cart (₹${note.price})`}
              </button>
            )}

            <button
              id="hero-share-btn"
              onClick={handleShare}
              className="p-4 rounded-2xl border-2 border-zinc-200 bg-white text-zinc-600 hover:text-indigo-600 hover:bg-indigo-50/50 hover:border-indigo-200 flex items-center justify-center transition-all shadow-xs"
              aria-label="Share note"
              title="Share this note with classmates or social media"
            >
              <Share2 className="h-6 w-6" />
            </button>

            <button
              id="hero-wishlist-btn"
              onClick={() => {
                toggleWishlist(note);
                showToast({
                  type: 'wishlist',
                  title: inWishlist ? 'Removed from Wishlist' : 'Added to Wishlist! ❤️',
                  message: note.title,
                });
              }}
              className={`p-4 rounded-2xl border-2 flex items-center justify-center transition-all ${
                inWishlist
                  ? 'border-rose-200 bg-rose-50 text-rose-500 scale-105'
                  : 'border-zinc-200 bg-white text-zinc-400 hover:text-zinc-700 hover:bg-zinc-50'
              }`}
              aria-label="Wishlist"
            >
              <Heart className={`h-6 w-6 ${inWishlist ? 'fill-rose-500' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Tabs Section */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-zinc-200 space-y-6">
        <div className="flex border-b border-zinc-200 overflow-x-auto no-scrollbar gap-8 text-sm font-bold">
          <button
            onClick={() => setActiveTab('overview')}
            className={`pb-4 transition-all relative whitespace-nowrap ${
              activeTab === 'overview' ? 'text-zinc-900' : 'text-zinc-400 hover:text-zinc-700'
            }`}
          >
            Curriculum Highlights
            {activeTab === 'overview' && (
              <motion.div layoutId="detail-tab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-zinc-900" />
            )}
          </button>

          <button
            onClick={() => setActiveTab('syllabus')}
            className={`pb-4 transition-all relative whitespace-nowrap ${
              activeTab === 'syllabus' ? 'text-zinc-900' : 'text-zinc-400 hover:text-zinc-700'
            }`}
          >
            Chapter Index & Formulas
            {activeTab === 'syllabus' && (
              <motion.div layoutId="detail-tab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-zinc-900" />
            )}
          </button>

          <button
            onClick={() => setActiveTab('flashcards')}
            className={`pb-4 transition-all relative whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'flashcards' ? 'text-zinc-900' : 'text-zinc-400 hover:text-zinc-700'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-500" /> Interactive Flashcards
            {activeTab === 'flashcards' && (
              <motion.div layoutId="detail-tab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-zinc-900" />
            )}
          </button>

          <button
            onClick={() => setActiveTab('reviews')}
            className={`pb-4 transition-all relative whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'reviews' ? 'text-zinc-900' : 'text-zinc-400 hover:text-zinc-700'
            }`}
          >
            Student Feedback ({reviews.length})
            {activeTab === 'reviews' && (
              <motion.div layoutId="detail-tab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-zinc-900" />
            )}
          </button>
        </div>

        {/* Tab 1: Overview */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-100 flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-sm text-zinc-900">Exam-Focused Typography & Diagrams</h4>
                  <p className="text-xs text-zinc-500 mt-0.5">High-contrast equations formatted for easy reading on smartphones and tablets.</p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-100 flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-sm text-zinc-900">Step-Marking Marking Schemes</h4>
                  <p className="text-xs text-zinc-500 mt-0.5">Learn how CBSE and State board examiners award points for intermediate steps.</p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-100 flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-sm text-zinc-900">10-Year Question Frequency</h4>
                  <p className="text-xs text-zinc-500 mt-0.5">Highlighted concepts that repeatedly feature across standard board exams.</p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-100 flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-sm text-zinc-900">Direct Download & Online Mode</h4>
                  <p className="text-xs text-zinc-500 mt-0.5">Access via PDF export or our in-browser night-mode study viewer.</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Syllabus Breakdown */}
        {activeTab === 'syllabus' && (
          <div className="space-y-4">
            <div className="divide-y divide-zinc-100 border border-zinc-100 rounded-2xl overflow-hidden">
              {[
                { ch: 'Unit 1', title: 'Foundational Definitions & Terminology', items: '14 Core concepts • 2 Solved examples' },
                { ch: 'Unit 2', title: 'Core Equation Derivations & Diagrams', items: '5 Complete derivations • Free-body sketches' },
                { ch: 'Unit 3', title: 'Exemplar Numerical Problems', items: '12 Step-by-step solutions with marking breakdown' },
                { ch: 'Unit 4', title: 'Last-Minute Revision Summary & Formula Sheet', items: '1-page printable cheat sheet' },
              ].map((unit, idx) => (
                <div key={idx} className="p-4 bg-white hover:bg-zinc-50 transition-colors flex items-center justify-between">
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
                      {unit.ch}
                    </span>
                    <h5 className="font-bold text-sm text-zinc-900">{unit.title}</h5>
                    <p className="text-xs text-zinc-500">{unit.items}</p>
                  </div>
                  <button
                    onClick={() => setIsReaderOpen(true)}
                    className="text-xs font-bold text-zinc-700 hover:text-zinc-950 px-3 py-1.5 rounded-xl border border-zinc-200"
                  >
                    Preview Unit
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: Interactive Flashcards Drill */}
        {activeTab === 'flashcards' && (
          <div className="max-w-md mx-auto py-4 space-y-4 text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-zinc-400">Card {activeCard + 1} of {subjectFlashcards.length}</span>
            <div
              onClick={() => setIsCardFlipped(!isCardFlipped)}
              className="h-56 rounded-3xl p-8 border-2 border-indigo-100 bg-gradient-to-br from-indigo-50/50 to-purple-50/50 flex flex-col justify-between items-center cursor-pointer shadow-sm hover:shadow-md transition-all"
            >
              <span className="text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full bg-white text-indigo-700 shadow-xs">
                {isCardFlipped ? 'Answer' : 'Question (Click to flip)'}
              </span>
              <p className="font-bold text-base text-zinc-900 leading-snug">
                {isCardFlipped ? subjectFlashcards[activeCard].back : subjectFlashcards[activeCard].front}
              </p>
              <span className="text-[10px] text-zinc-400 font-bold uppercase">Tap to rotate ↺</span>
            </div>

            <div className="flex justify-center gap-3">
              <button
                onClick={() => { setIsCardFlipped(false); setActiveCard(c => Math.max(0, c - 1)); }}
                disabled={activeCard === 0}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-zinc-100 hover:bg-zinc-200 disabled:opacity-30"
              >
                Previous
              </button>
              <button
                onClick={() => { setIsCardFlipped(false); setActiveCard(c => Math.min(subjectFlashcards.length - 1, c + 1)); }}
                disabled={activeCard === subjectFlashcards.length - 1}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-zinc-900 text-white hover:bg-zinc-800 disabled:opacity-30"
              >
                Next Card
              </button>
            </div>
          </div>
        )}

        {/* Tab 4: Student Reviews & Submit Form */}
        {activeTab === 'reviews' && (
          <div className="space-y-8">
            {/* Submit Review Form */}
            <form onSubmit={handleAddReview} className="bg-zinc-50 p-6 rounded-2xl border border-zinc-200 space-y-4">
              <h4 className="font-bold text-sm text-zinc-900 flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-indigo-600" /> Leave a Student Feedback Note
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider block mb-1">Your Name / Grade</label>
                  <input
                    type="text"
                    value={newReviewAuthor}
                    onChange={(e) => setNewReviewAuthor(e.target.value)}
                    placeholder="e.g. Sanya M. (Class 12)"
                    className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-zinc-900 bg-white"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider block mb-1">Rating</label>
                  <div className="flex items-center gap-2 pt-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        type="button"
                        key={star}
                        onClick={() => setNewReviewRating(star)}
                        className="p-1 text-amber-400 hover:scale-125 transition-transform"
                      >
                        <Star className={`h-5 w-5 ${star <= newReviewRating ? 'fill-amber-400' : 'text-zinc-300'}`} />
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider block mb-1">Your Review / Tips for next students</label>
                <textarea
                  value={newReviewText}
                  onChange={(e) => setNewReviewText(e.target.value)}
                  placeholder="How did this note help you? Mention specific chapters, formula breakdowns, or tips..."
                  className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-zinc-900 bg-white min-h-[80px]"
                />
              </div>

              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-zinc-900 text-white font-bold text-xs hover:bg-zinc-800 transition-colors flex items-center gap-2"
              >
                <Send className="h-3.5 w-3.5" /> Submit Review
              </button>
            </form>

            {/* Existing Reviews List */}
            <div className="space-y-4">
              {reviews.map((rev) => (
                <div key={rev.id} className="p-5 rounded-2xl border border-zinc-100 bg-white shadow-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-bold text-sm text-zinc-900">{rev.author}</span>
                      <div className="flex items-center gap-1 mt-0.5">
                        {Array.from({ length: rev.rating }).map((_, i) => (
                          <Star key={i} className="h-3 w-3 text-amber-500 fill-amber-500" />
                        ))}
                      </div>
                    </div>
                    <span className="text-xs text-zinc-400">{rev.date}</span>
                  </div>

                  <p className="text-xs text-zinc-600 leading-relaxed">{rev.comment}</p>

                  <div className="pt-2 flex items-center gap-3 border-t border-zinc-50">
                    <button
                      onClick={() => handleLikeReview(rev.id)}
                      className="text-xs text-zinc-400 hover:text-zinc-800 flex items-center gap-1 font-semibold"
                    >
                      <ThumbsUp className="h-3 w-3" /> Helpful ({rev.likes})
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Peer Study & Social Share Card Banner */}
      <div 
        id="note-share-banner" 
        className="bg-gradient-to-r from-zinc-900 via-indigo-950 to-zinc-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-6 border border-zinc-800"
      >
        <div className="space-y-2 text-center md:text-left">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-bold border border-indigo-500/30">
            <Sparkles className="h-3.5 w-3.5" /> Peer Study Collaboration
          </div>
          <h3 className="text-xl sm:text-2xl font-serif font-black tracking-tight">
            Studying with friends or study group?
          </h3>
          <p className="text-xs sm:text-sm text-zinc-300 max-w-xl leading-relaxed">
            Send this chapter's revision notes, diagrams, and formula sheet directly to your classmates on WhatsApp, Telegram, or social media.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
          <button
            id="banner-open-share-modal-btn"
            onClick={() => setIsShareModalOpen(true)}
            className="px-6 py-3.5 rounded-2xl bg-white text-zinc-900 hover:bg-zinc-100 font-bold text-xs sm:text-sm flex items-center gap-2 transition-all shadow-lg hover:scale-105 active:scale-95"
          >
            <Share2 className="h-4 w-4 text-indigo-600" /> Share This Note
          </button>
          <button
            id="banner-copy-link-btn"
            onClick={() => {
              navigator.clipboard?.writeText(window.location.href);
              showToast({
                type: 'success',
                title: 'Link Copied! 📋',
                message: 'Note link copied to clipboard.',
              });
            }}
            className="px-5 py-3.5 rounded-2xl bg-zinc-800/90 hover:bg-zinc-800 text-zinc-200 font-bold text-xs sm:text-sm flex items-center gap-2 border border-zinc-700 transition-all hover:scale-105 active:scale-95"
          >
            Copy Quick Link
          </button>
        </div>
      </div>

      {/* Study Reader Modal */}
      <StudyReaderModal
        note={note}
        isOpen={isReaderOpen}
        onClose={() => setIsReaderOpen(false)}
      />

      {/* Social Media & Direct Link Share Modal */}
      <ShareModal
        note={note}
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
      />

      {/* Floating Gemini AI Study Tutor with Note Context */}
      <GeminiStudyChatbot
        initialSubject={note?.subject || 'Academic Studies'}
        initialTopic={note?.title || undefined}
      />
    </div>
  );
}
