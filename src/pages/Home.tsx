import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import NoteCard from '../components/NoteCard';
import QuickViewModal from '../components/QuickViewModal';
import StudyReaderModal from '../components/StudyReaderModal';
import { dbService, NoteDocument } from '../services/db';
import { 
  Loader2, Sparkles, BookOpen, Search, ArrowRight, 
  TrendingUp, Award, Users, CheckCircle, Calculator, ShieldCheck, Flame
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { oerMockNotes } from '../data/oerMock';
import { useToast } from '../context/ToastContext';

export default function Home() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [trending, setTrending] = useState<NoteDocument[]>(oerMockNotes);
  const [loading, setLoading] = useState(true);
  const [selectedClass, setSelectedClass] = useState<string>('All');
  const [selectedSubject, setSelectedSubject] = useState<string>('All');

  // Interactive Quick View & Reader state
  const [quickViewNote, setQuickViewNote] = useState<NoteDocument | null>(null);
  const [readerNote, setReaderNote] = useState<NoteDocument | null>(null);

  // Search input state on Hero
  const [heroSearch, setHeroSearch] = useState('');

  // Interactive Savings Calculator State
  const [numSubjects, setNumSubjects] = useState(5);
  const [booksPerSubject, setBooksPerSubject] = useState(2);
  const physicalBookCost = 450; // Average cost in INR of physical guide book

  // Live Activity Stream
  const [activityIndex, setActivityIndex] = useState(0);
  const liveActivities = [
    { name: 'Arjun K. from Bangalore', action: 'downloaded Class 12 Physics Formulas', time: '2 mins ago', icon: '⚡' },
    { name: 'Pooja S. from Delhi', action: 'added Class 10 Chemistry NCERT to library', time: 'Just now', icon: '🧪' },
    { name: 'Rahul V. from Pune', action: 'accessed Class 11 Calculus Cheat Sheet', time: '4 mins ago', icon: '📐' },
    { name: 'Ananya M. from Chennai', action: 'reviewed Class 12 Biology Diagrams', time: '6 mins ago', icon: '🧬' },
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setActivityIndex((prev) => (prev + 1) % liveActivities.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    async function loadTrending() {
      try {
        const notes = await dbService.getTrendingNotes(12);
        const combined = [...oerMockNotes, ...notes];
        // Deduplicate
        const unique = Array.from(new Map(combined.map(item => [item.id, item])).values());
        setTrending(unique);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadTrending();
  }, []);

  const subjects = ['All', 'Physics', 'Chemistry', 'Math', 'Biology', 'English', 'Computer Science'];
  const classes = ['All', 'Class 9', 'Class 10', 'Class 11', 'Class 12', 'University'];

  const filteredTrending = trending.filter((note) => {
    const matchClass = selectedClass === 'All' || note.class === selectedClass;
    const matchSubject = selectedSubject === 'All' || note.subject.toLowerCase() === selectedSubject.toLowerCase();
    return matchClass && matchSubject;
  }).slice(0, 8);

  const estimatedPhysicalSpend = numSubjects * booksPerSubject * physicalBookCost;
  const noteVaultCost = numSubjects * 29; // Assuming nominal digital cost or free
  const totalSavings = estimatedPhysicalSpend - noteVaultCost;

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (heroSearch.trim()) {
      navigate(`/notes?q=${encodeURIComponent(heroSearch.trim())}`);
    } else {
      navigate('/notes');
    }
  };

  return (
    <div className="space-y-16 pb-20 overflow-hidden">
      {/* Live Activity Ticker */}
      <div className="bg-zinc-900 text-zinc-200 text-xs py-2.5 px-4 overflow-hidden border-b border-zinc-800">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="font-bold text-emerald-400 uppercase tracking-wider text-[10px]">Live Student Activity:</span>
          </div>

          <div className="flex items-center gap-2 overflow-hidden text-zinc-300">
            <motion.div
              key={activityIndex}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex items-center gap-1.5"
            >
              <span>{liveActivities[activityIndex].icon}</span>
              <span className="font-bold text-white">{liveActivities[activityIndex].name}</span>
              <span>{liveActivities[activityIndex].action}</span>
              <span className="text-zinc-500 text-[10px] hidden sm:inline">({liveActivities[activityIndex].time})</span>
            </motion.div>
          </div>

          <Link to="/notes" className="text-emerald-400 hover:text-emerald-300 font-bold hidden md:flex items-center gap-1">
            Browse All <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </div>

      {/* Hero Section with Interactive Search */}
      <motion.section 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="text-center space-y-6 px-4 max-w-4xl mx-auto pt-8 md:pt-12"
      >
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-800 text-xs font-bold shadow-sm">
          <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
          Verified NCERTs & High-Scorer Student Notes
        </div>

        <h1 className="text-5xl md:text-7xl font-serif font-black text-zinc-900 tracking-tighter leading-tight">
          Study smarter with notes crafted for top scores.
        </h1>
        
        <p className="text-lg md:text-xl text-zinc-600 max-w-2xl mx-auto leading-relaxed">
          Access high-yield exam summaries, verified formula cheat sheets, and open educational textbooks. Upload your notes to earn and empower students across the country.
        </p>

        {/* Hero Interactive Search Form */}
        <form onSubmit={handleHeroSearch} className="max-w-2xl mx-auto pt-2">
          <div className="relative flex items-center bg-white p-2 rounded-3xl shadow-xl border border-zinc-200/90 focus-within:ring-4 focus-within:ring-indigo-100 transition-all">
            <Search className="h-5 w-5 text-zinc-400 ml-3 shrink-0" />
            <input
              type="text"
              value={heroSearch}
              onChange={(e) => setHeroSearch(e.target.value)}
              placeholder="Search by topic, chapter (e.g. Thermodynamics, Calculus, Class 12)..."
              className="w-full px-3 py-2 text-sm sm:text-base text-zinc-900 bg-transparent focus:outline-none placeholder-zinc-400 font-medium"
            />
            <button
              type="submit"
              className="bg-zinc-900 hover:bg-zinc-800 text-white px-6 py-3 rounded-2xl font-bold text-sm transition-all hover:scale-105 shrink-0 shadow-md flex items-center gap-1.5"
            >
              Search <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {/* Quick preset suggestions */}
          <div className="flex flex-wrap justify-center items-center gap-2 pt-4 text-xs">
            <span className="text-zinc-400 font-bold uppercase tracking-wider text-[11px]">Popular:</span>
            {['Class 12 Physics', 'Class 10 Math', 'Chemistry NCERT', 'Biology Diagrams'].map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => navigate(`/notes?q=${encodeURIComponent(tag)}`)}
                className="bg-zinc-100/80 hover:bg-zinc-200/80 text-zinc-700 font-semibold px-3 py-1 rounded-full transition-colors border border-zinc-200"
              >
                {tag}
              </button>
            ))}
          </div>
        </form>

        <div className="flex justify-center gap-4 pt-4">
          <Link to="/notes" className="bg-zinc-900 text-white px-8 py-3.5 rounded-full font-bold text-sm hover:bg-zinc-800 hover:shadow-xl hover:-translate-y-0.5 transition-all flex items-center gap-2">
            <BookOpen className="h-4 w-4" /> Explore Marketplace
          </Link>
          <Link to="/upload" className="bg-white border border-zinc-200 text-zinc-900 px-8 py-3.5 rounded-full font-bold text-sm hover:bg-zinc-50 hover:shadow-sm hover:-translate-y-0.5 transition-all">
            Share / Sell Notes
          </Link>
        </div>
      </motion.section>

      {/* Interactive Subject & Class Filter Dashboard */}
      <section className="max-w-7xl mx-auto px-4 pt-6">
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-zinc-200 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-100 pb-6">
            <div>
              <h2 className="text-2xl sm:text-3xl font-serif font-black text-zinc-900 tracking-tight flex items-center gap-2">
                <Flame className="h-6 w-6 text-amber-500 fill-amber-500" /> Trending Study Materials
              </h2>
              <p className="text-xs sm:text-sm text-zinc-500 mt-1">
                Filter instantly by class grade or academic subject.
              </p>
            </div>

            {/* Class Pill Selectors */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
              {classes.map((cls) => (
                <button
                  key={cls}
                  onClick={() => setSelectedClass(cls)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                    selectedClass === cls
                      ? 'bg-zinc-900 text-white shadow-sm'
                      : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                  }`}
                >
                  {cls}
                </button>
              ))}
            </div>
          </div>

          {/* Subject Filter Carousel */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2">
            {subjects.map((sub) => (
              <button
                key={sub}
                onClick={() => setSelectedSubject(sub)}
                className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap border transition-all flex items-center gap-1.5 ${
                  selectedSubject === sub
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700 shadow-sm'
                    : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-400'
                }`}
              >
                <span>{sub}</span>
              </button>
            ))}
          </div>

          {/* Active Results Grid */}
          {loading ? (
            <div className="flex justify-center py-20">
              <Loader2 className="h-8 w-8 animate-spin text-zinc-400" />
            </div>
          ) : filteredTrending.length === 0 ? (
            <div className="text-center py-16 text-zinc-500 bg-zinc-50 rounded-2xl border border-dashed border-zinc-200">
              <BookOpen className="h-8 w-8 mx-auto mb-2 text-zinc-400" />
              <p className="font-bold">No notes found for {selectedClass} - {selectedSubject}.</p>
              <button
                onClick={() => { setSelectedClass('All'); setSelectedSubject('All'); }}
                className="mt-3 text-xs font-bold text-indigo-600 underline"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 pt-2">
              {filteredTrending.map((note, idx) => (
                <NoteCard
                  key={note.id}
                  note={note}
                  index={idx}
                  onQuickView={(n) => setQuickViewNote(n)}
                  onOpenReader={(n) => setReaderNote(n)}
                />
              ))}
            </div>
          )}

          <div className="flex justify-center pt-4">
            <Link
              to="/notes"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-zinc-100 hover:bg-zinc-200 text-zinc-900 font-bold text-xs transition-colors"
            >
              View all 20+ verified syllabus notes <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Multimodal AI Study Studio Feature Showcase */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="bg-zinc-950 text-white rounded-3xl p-8 sm:p-12 border border-zinc-800 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-black uppercase tracking-wider mb-3 border border-indigo-500/30">
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  Multimodal Gemini AI Engine
                </div>
                <h2 className="text-3xl sm:text-4xl font-serif font-black tracking-tight text-white leading-tight">
                  Seven Next-Gen AI Study Tools Built For You
                </h2>
                <p className="text-zinc-400 text-sm sm:text-base mt-2 max-w-2xl leading-relaxed">
                  From generating custom focus lo-fi beats with Lyria to animating complex biology mechanisms with Veo and scouting nearby quiet study libraries on Google Maps.
                </p>
              </div>

              <Link
                to="/ai-studio"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-black text-sm transition-all shadow-lg active:scale-95 whitespace-nowrap self-start md:self-auto"
              >
                Open AI Study Studio <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Link
                to="/ai-studio#music"
                className="p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-amber-400/50 hover:bg-white/10 transition-all group block"
              >
                <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center mb-3 font-bold">
                  🎵
                </div>
                <h4 className="font-bold text-white text-sm group-hover:text-amber-300 transition-colors">Lyria Focus Music</h4>
                <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                  Binaural 10Hz alpha waves and ambient lo-fi beats for deep study focus.
                </p>
              </Link>

              <Link
                to="/ai-studio#diagrams"
                className="p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-purple-400/50 hover:bg-white/10 transition-all group block"
              >
                <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center mb-3 font-bold">
                  🎨
                </div>
                <h4 className="font-bold text-white text-sm group-hover:text-purple-300 transition-colors">Diagram Creator & Editor</h4>
                <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                  Generate 1K science flowcharts and edit diagrams with natural language.
                </p>
              </Link>

              <Link
                to="/ai-studio#video"
                className="p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-rose-400/50 hover:bg-white/10 transition-all group block"
              >
                <div className="w-10 h-10 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center mb-3 font-bold">
                  🎬
                </div>
                <h4 className="font-bold text-white text-sm group-hover:text-rose-300 transition-colors">Veo Video Animator</h4>
                <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                  Transform static textbook diagrams into fluid 3D physics and chemistry animations.
                </p>
              </Link>

              <Link
                to="/ai-studio#maps"
                className="p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-emerald-400/50 hover:bg-white/10 transition-all group block"
              >
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center mb-3 font-bold">
                  🗺️
                </div>
                <h4 className="font-bold text-white text-sm group-hover:text-emerald-300 transition-colors">Maps Study Scout</h4>
                <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                  Scout quiet public reading rooms, study cafes, and bookshops grounded with Google Maps.
                </p>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Savings & Preparation Calculator */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="bg-gradient-to-br from-indigo-900 via-zinc-900 to-zinc-950 text-white rounded-3xl p-8 sm:p-12 shadow-2xl border border-indigo-500/20 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
            <div className="lg:col-span-6 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-bold border border-indigo-400/30">
                <Calculator className="h-3.5 w-3.5" /> Interactive Study Savings Calculator
              </div>

              <h2 className="text-3xl sm:text-4xl font-serif font-black tracking-tight leading-tight">
                Calculate how much you save with NoteVault
              </h2>

              <p className="text-zinc-300 text-sm sm:text-base leading-relaxed">
                Traditional commercial guidebooks and physical reference digests cost hundreds per subject. With verified open educational NCERTs and student-shared summaries, you get higher quality for a fraction of the cost.
              </p>

              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
                  <span className="text-xs text-zinc-400 block font-bold">NCERT Accuracy</span>
                  <span className="text-xl font-black text-emerald-400">100% Board Match</span>
                </div>
                <div className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
                  <span className="text-xs text-zinc-400 block font-bold">Study Anywhere</span>
                  <span className="text-xl font-black text-indigo-400">Mobile + Web</span>
                </div>
              </div>
            </div>

            {/* Interactive Calculator Slider Card */}
            <div className="lg:col-span-6 bg-white/10 backdrop-blur-md p-6 sm:p-8 rounded-3xl border border-white/15 space-y-6">
              <div>
                <div className="flex justify-between text-xs font-bold mb-2">
                  <span className="text-zinc-300">Number of Academic Subjects</span>
                  <span className="text-emerald-400 font-mono text-sm">{numSubjects} Subjects</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="8"
                  value={numSubjects}
                  onChange={(e) => setNumSubjects(Number(e.target.value))}
                  className="w-full accent-emerald-400 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold mb-2">
                  <span className="text-zinc-300">Reference Guides Per Subject</span>
                  <span className="text-emerald-400 font-mono text-sm">{booksPerSubject} Guides / Question Banks</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="4"
                  value={booksPerSubject}
                  onChange={(e) => setBooksPerSubject(Number(e.target.value))}
                  className="w-full accent-emerald-400 cursor-pointer"
                />
              </div>

              <div className="pt-4 border-t border-white/10 flex items-baseline justify-between">
                <div>
                  <span className="text-xs text-zinc-400 block font-bold uppercase tracking-wider">Estimated Semester Savings</span>
                  <div className="text-3xl sm:text-4xl font-black text-emerald-400 tracking-tight">
                    ₹{totalSavings.toLocaleString()}
                  </div>
                </div>
                <Link
                  to="/notes"
                  className="px-5 py-3 rounded-2xl bg-white text-zinc-950 font-bold text-xs hover:bg-zinc-100 hover:scale-105 transition-all shadow-lg"
                >
                  Start Learning Free
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust & Verification Badges */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-3xl border border-zinc-200 shadow-sm flex items-start gap-4">
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl shrink-0">
              <CheckCircle className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-bold text-zinc-900 text-base mb-1">Academic Peer-Reviewed</h3>
              <p className="text-xs text-zinc-500 leading-relaxed">
                Every uploaded formula sheet and revision document is checked for factual correctness and syllabus alignment.
              </p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-zinc-200 shadow-sm flex items-start gap-4">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl shrink-0">
              <Sparkles className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-bold text-zinc-900 text-base mb-1">Free OER & NCERTs</h3>
              <p className="text-xs text-zinc-500 leading-relaxed">
                Official NCERT textbooks and open educational resources remain 100% free with direct official links.
              </p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-zinc-200 shadow-sm flex items-start gap-4">
            <div className="p-3 bg-purple-50 text-purple-600 rounded-2xl shrink-0">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-bold text-zinc-900 text-base mb-1">Instant Cloud Access</h3>
              <p className="text-xs text-zinc-500 leading-relaxed">
                Read in your browser with night mode, interactive flashcards, self-test quizzes, and downloadable PDFs.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Quick View Modal */}
      <QuickViewModal
        note={quickViewNote}
        isOpen={!!quickViewNote}
        onClose={() => setQuickViewNote(null)}
        onOpenReader={(note) => setReaderNote(note)}
      />

      {/* Study Reader Modal */}
      <StudyReaderModal
        note={readerNote}
        isOpen={!!readerNote}
        onClose={() => setReaderNote(null)}
      />
    </div>
  );
}
