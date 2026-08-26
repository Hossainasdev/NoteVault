import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import NoteCard from '../components/NoteCard';
import QuickViewModal from '../components/QuickViewModal';
import StudyReaderModal from '../components/StudyReaderModal';
import GeminiStudyChatbot from '../components/GeminiStudyChatbot';
import { 
  Filter, SlidersHorizontal, Loader2, Check, Search, 
  LayoutGrid, List, Sparkles, X, RotateCcw, ArrowUpDown, Star, BookOpen,
  FileText, PenTool, Layers, Binary, ShieldCheck, Zap, Globe, Bot, ChevronDown, ChevronUp,
  ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Library
} from 'lucide-react';
import { dbService, NoteDocument, DifficultyLevel, FileFormat } from '../services/db';
import { motion, AnimatePresence } from 'motion/react';
import { oerMockNotes } from '../data/oerMock';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';

export default function Notes() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';

  const [allNotes, setAllNotes] = useState<NoteDocument[]>(oerMockNotes);
  const [loading, setLoading] = useState(true);

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);
  const [selectedDifficulties, setSelectedDifficulties] = useState<DifficultyLevel[]>([]);
  const [selectedFormats, setSelectedFormats] = useState<FileFormat[]>([]);
  const [selectedClasses, setSelectedClasses] = useState<string[]>([]);
  const [priceFilter, setPriceFilter] = useState<'any' | 'free' | 'under20' | 'under50' | 'premium'>('any');
  const [minRating, setMinRating] = useState<number>(0);
  const [sortBy, setSortBy] = useState('popular');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(24);

  // AI Filter Assistant state
  const [aiFilterQuery, setAiFilterQuery] = useState('');
  const [isAiFiltering, setIsAiFiltering] = useState(false);
  const [aiFilterExplanation, setAiFilterExplanation] = useState<string | null>(null);

  // Mobile Filter Drawer Toggle
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  // Modals
  const [quickViewNote, setQuickViewNote] = useState<NoteDocument | null>(null);
  const [readerNote, setReaderNote] = useState<NoteDocument | null>(null);

  const { addToCart, isInCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { showToast } = useToast();

  useEffect(() => {
    async function loadNotes() {
      try {
        const approved = await dbService.getApprovedNotes();
        const combined = [...oerMockNotes, ...approved];
        const unique = Array.from(new Map(combined.map(item => [item.id, item])).values());
        setAllNotes(unique);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadNotes();
  }, []);

  // Reset pagination when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedSubjects, selectedDifficulties, selectedFormats, selectedClasses, priceFilter, minRating, sortBy]);

  // Sync URL search params
  useEffect(() => {
    const q = searchParams.get('q');
    if (q !== null && q !== searchQuery) {
      setSearchQuery(q);
    }
    const sub = searchParams.get('subject');
    if (sub && !selectedSubjects.includes(sub)) {
      setSelectedSubjects([sub]);
    }
  }, [searchParams]);

  // Available Filter Options
  const subjectsList = [
    { name: 'Physics', icon: '⚡' },
    { name: 'Chemistry', icon: '🧪' },
    { name: 'Math', icon: '📐' },
    { name: 'Biology', icon: '🧬' },
    { name: 'Computer Science', icon: '💻' },
    { name: 'Economics', icon: '📊' },
    { name: 'History', icon: '📜' },
    { name: 'English', icon: '📖' },
  ];

  const difficultyLevels: Array<{ level: DifficultyLevel; label: string; desc: string; color: string; border: string }> = [
    { level: 'Beginner', label: 'Beginner', desc: 'Foundations & Core Basics', color: 'bg-emerald-50 text-emerald-700', border: 'border-emerald-200' },
    { level: 'Intermediate', label: 'Intermediate', desc: 'Standard School Curriculum', color: 'bg-sky-50 text-sky-700', border: 'border-sky-200' },
    { level: 'Advanced', label: 'Advanced', desc: 'Conceptual Rigor & Derivations', color: 'bg-indigo-50 text-indigo-700', border: 'border-indigo-200' },
    { level: 'Exam Ready', label: 'Exam Ready', desc: 'High-Yield Board & Scoring', color: 'bg-amber-50 text-amber-800', border: 'border-amber-300' },
    { level: 'Olympiad', label: 'Olympiad', desc: 'JEE Adv / NEET / Competitive', color: 'bg-rose-50 text-rose-800', border: 'border-rose-300' },
  ];

  const fileFormats: Array<{ format: FileFormat; label: string; icon: any }> = [
    { format: 'PDF', label: 'PDF Document', icon: FileText },
    { format: 'Handwritten Scan', label: 'Handwritten Topper Notes', icon: PenTool },
    { format: 'Interactive Notes', label: 'Interactive Modules', icon: Sparkles },
    { format: 'Formula Sheet', label: 'Formula & Cheat Sheet', icon: Binary },
    { format: 'Summary Sheet', label: 'Summary & Mind Map', icon: Layers },
    { format: 'ePub', label: 'ePub / Digital E-Book', icon: BookOpen },
  ];

  const classesList = ['Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10', 'Class 11', 'Class 12', 'University', 'Competitive Exam'];

  // Toggle helpers
  const toggleSubject = (sub: string) => {
    setSelectedSubjects(prev => prev.includes(sub) ? prev.filter(s => s !== sub) : [...prev, sub]);
  };

  const toggleDifficulty = (diff: DifficultyLevel) => {
    setSelectedDifficulties(prev => prev.includes(diff) ? prev.filter(d => d !== diff) : [...prev, diff]);
  };

  const toggleFormat = (fmt: FileFormat) => {
    setSelectedFormats(prev => prev.includes(fmt) ? prev.filter(f => f !== fmt) : [...prev, fmt]);
  };

  const toggleClass = (cls: string) => {
    setSelectedClasses(prev => prev.includes(cls) ? prev.filter(c => c !== cls) : [...prev, cls]);
  };

  const clearAllFilters = () => {
    setSelectedSubjects([]);
    setSelectedDifficulties([]);
    setSelectedFormats([]);
    setSelectedClasses([]);
    setPriceFilter('any');
    setMinRating(0);
    setSearchQuery('');
    setAiFilterExplanation(null);
    setSearchParams({});
  };

  const activeFiltersCount = 
    selectedSubjects.length + 
    selectedDifficulties.length + 
    selectedFormats.length + 
    selectedClasses.length + 
    (priceFilter !== 'any' ? 1 : 0) + 
    (minRating > 0 ? 1 : 0) + 
    (searchQuery ? 1 : 0);

  // AI Smart Filter Assistant Handler
  const handleAiSmartFilter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiFilterQuery.trim() || isAiFiltering) return;

    setIsAiFiltering(true);
    try {
      const res = await fetch('/api/ai/recommend-filters', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: aiFilterQuery.trim() })
      });

      const result = await res.json();
      
      if (result.subject) {
        setSelectedSubjects([result.subject]);
      }
      if (result.difficulty) {
        setSelectedDifficulties([result.difficulty as DifficultyLevel]);
      }
      if (result.fileFormat) {
        setSelectedFormats([result.fileFormat as FileFormat]);
      }
      if (result.class) {
        setSelectedClasses([result.class]);
      }
      if (result.searchKeywords) {
        setSearchQuery(result.searchKeywords);
      }

      setAiFilterExplanation(result.explanation || `Applied filters matching "${aiFilterQuery}"`);
      showToast({
        type: 'success',
        title: 'AI Smart Filter Applied ✨',
        message: result.explanation || 'Refined catalog using your natural prompt.'
      });
    } catch (err: any) {
      console.error(err);
      showToast({
        type: 'error',
        title: 'Filter Error',
        message: 'Could not auto-apply filters. Please select manually.'
      });
    } finally {
      setIsAiFiltering(false);
    }
  };

  // Filter and Sorting Memo
  const filteredAndSortedNotes = useMemo(() => {
    let result = [...allNotes];

    // Search Query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(n => 
        n.title.toLowerCase().includes(q) ||
        n.subject.toLowerCase().includes(q) ||
        n.class.toLowerCase().includes(q) ||
        n.description.toLowerCase().includes(q) ||
        n.authorName.toLowerCase().includes(q) ||
        (n.topicsCovered && n.topicsCovered.some(t => t.toLowerCase().includes(q))) ||
        (n.difficulty && n.difficulty.toLowerCase().includes(q)) ||
        (n.fileFormat && n.fileFormat.toLowerCase().includes(q))
      );
    }

    // Academic Subject Filter
    if (selectedSubjects.length > 0) {
      result = result.filter(n => selectedSubjects.includes(n.subject));
    }

    // Difficulty Level Filter
    if (selectedDifficulties.length > 0) {
      result = result.filter(n => n.difficulty && selectedDifficulties.includes(n.difficulty));
    }

    // File Format Filter
    if (selectedFormats.length > 0) {
      result = result.filter(n => n.fileFormat && selectedFormats.includes(n.fileFormat));
    }

    // Class Filter
    if (selectedClasses.length > 0) {
      result = result.filter(n => selectedClasses.includes(n.class));
    }

    // Price Filter
    if (priceFilter === 'free') {
      result = result.filter(n => n.price === 0);
    } else if (priceFilter === 'under20') {
      result = result.filter(n => n.price > 0 && n.price < 20);
    } else if (priceFilter === 'under50') {
      result = result.filter(n => n.price > 0 && n.price < 50);
    } else if (priceFilter === 'premium') {
      result = result.filter(n => n.price >= 50);
    }

    // Rating Filter
    if (minRating > 0) {
      result = result.filter(n => (n.rating || 4.5) >= minRating);
    }

    // Sorting Logic
    result.sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0);
        case 'price_asc':
          return a.price - b.price;
        case 'price_desc':
          return b.price - a.price;
        case 'rating':
          return (b.rating || 4.5) - (a.rating || 4.5);
        case 'pages':
          return (b.pages || 0) - (a.pages || 0);
        case 'popular':
        default:
          return (b.purchases || 0) - (a.purchases || 0);
      }
    });

    return result;
  }, [allNotes, searchQuery, selectedSubjects, selectedDifficulties, selectedFormats, selectedClasses, priceFilter, minRating, sortBy]);

  // Paginated Notes memo
  const totalPages = Math.max(1, Math.ceil(filteredAndSortedNotes.length / pageSize));
  const paginatedNotes = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredAndSortedNotes.slice(start, start + pageSize);
  }, [filteredAndSortedNotes, currentPage, pageSize]);

  // Counts helpers for badge numbers
  const getSubjectCount = (sub: string) => allNotes.filter(n => n.subject === sub).length;
  const getDifficultyCount = (diff: DifficultyLevel) => allNotes.filter(n => n.difficulty === diff).length;
  const getFormatCount = (fmt: FileFormat) => allNotes.filter(n => n.fileFormat === fmt).length;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      {/* Top Header & Search Hero */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-zinc-200 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold border border-indigo-200 mb-2">
              <Library className="h-3.5 w-3.5" /> 1,000+ Verified Books & Notes Repository
            </div>
            <h1 className="text-3xl sm:text-4xl font-serif font-black text-zinc-900 tracking-tight">
              Study Notes & Academic Books Library
            </h1>
            <p className="text-xs sm:text-sm text-zinc-500 mt-1">
              Curated by <span className="font-bold text-zinc-900">Ananya Nair</span> • Developed by <span className="font-bold text-zinc-900">Hossain Azmal</span>. Filter through <span className="font-bold text-indigo-600">{allNotes.length.toLocaleString()}+</span> textbook resources, NCERT editions, and student study guides.
            </p>
          </div>

          {/* Quick Presets */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setPriceFilter(priceFilter === 'free' ? 'any' : 'free')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                priceFilter === 'free'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" /> 100% Free NCERTs
            </button>
            <button
              onClick={() => toggleDifficulty('Exam Ready')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                selectedDifficulties.includes('Exam Ready')
                  ? 'bg-amber-500 text-white shadow-sm'
                  : 'bg-amber-50 text-amber-900 hover:bg-amber-100 border border-amber-300'
              }`}
            >
              <Zap className="h-3.5 w-3.5" /> Exam Ready Notes
            </button>
            <button
              onClick={() => toggleFormat('Handwritten Scan')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                selectedFormats.includes('Handwritten Scan')
                  ? 'bg-zinc-900 text-white shadow-sm'
                  : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200 border border-zinc-200'
              }`}
            >
              <PenTool className="h-3.5 w-3.5" /> Handwritten Toppers
            </button>
          </div>
        </div>

        {/* Live Search Bar */}
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setSearchParams(e.target.value ? { q: e.target.value } : {});
            }}
            placeholder="Search by topic, chapter title, formula, author, or keyword (e.g. Thermodynamics, Mendelian genetics, Calculus)..."
            className="w-full pl-12 pr-10 py-3.5 bg-zinc-50 border border-zinc-200 focus:border-indigo-600 focus:bg-white rounded-2xl text-xs sm:text-sm font-medium text-zinc-900 focus:outline-none focus:ring-4 focus:ring-indigo-100 transition-all shadow-inner"
          />
          <Search className="absolute left-4 top-4 h-4 w-4 text-zinc-400" />
          {searchQuery && (
            <button
              onClick={() => {
                setSearchQuery('');
                setSearchParams({});
              }}
              className="absolute right-4 top-3.5 p-1 text-zinc-400 hover:text-zinc-700 rounded-full"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* AI Natural Language Filter Assistant Input */}
        <form onSubmit={handleAiSmartFilter} className="bg-gradient-to-r from-indigo-50/70 via-indigo-50/40 to-purple-50/70 p-3.5 sm:p-4 rounded-2xl border border-indigo-100 flex flex-col sm:flex-row items-center gap-3">
          <div className="flex items-center gap-2 text-indigo-700 font-bold text-xs shrink-0">
            <Bot className="h-4 w-4" />
            <span>Ask AI Filter:</span>
          </div>
          <input
            type="text"
            value={aiFilterQuery}
            onChange={(e) => setAiFilterQuery(e.target.value)}
            placeholder="e.g. 'Show me advanced handwritten notes for Class 12 Chemistry' or 'Olympiad physics formula sheets'"
            className="flex-1 w-full bg-white px-3.5 py-2 rounded-xl text-xs text-zinc-800 border border-indigo-200/70 outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
          <button
            type="submit"
            disabled={!aiFilterQuery.trim() || isAiFiltering}
            className="w-full sm:w-auto px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 disabled:opacity-40 transition-all shrink-0 shadow-xs"
          >
            {isAiFiltering ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
            <span>Auto-Filter</span>
          </button>
        </form>

        {aiFilterExplanation && (
          <div className="flex items-center justify-between text-xs text-indigo-800 bg-indigo-50 px-3.5 py-2 rounded-xl border border-indigo-200">
            <span className="flex items-center gap-1.5 font-medium">
              <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
              {aiFilterExplanation}
            </span>
            <button onClick={() => setAiFilterExplanation(null)} className="text-indigo-400 hover:text-indigo-800">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Active Filter Chips Bar */}
        {activeFiltersCount > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-zinc-100">
            <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Active Filters ({activeFiltersCount}):</span>
            
            {searchQuery && (
              <span className="px-2.5 py-1 bg-zinc-100 text-zinc-800 rounded-full text-xs font-semibold flex items-center gap-1">
                "{searchQuery}"
                <button onClick={() => { setSearchQuery(''); setSearchParams({}); }}><X className="h-3 w-3 text-zinc-500" /></button>
              </span>
            )}

            {selectedSubjects.map(sub => (
              <span key={sub} className="px-2.5 py-1 bg-indigo-100 text-indigo-800 border border-indigo-200 rounded-full text-xs font-bold flex items-center gap-1">
                Subject: {sub}
                <button onClick={() => toggleSubject(sub)}><X className="h-3 w-3 text-indigo-500" /></button>
              </span>
            ))}

            {selectedDifficulties.map(diff => (
              <span key={diff} className="px-2.5 py-1 bg-amber-100 text-amber-900 border border-amber-300 rounded-full text-xs font-black flex items-center gap-1">
                Level: {diff}
                <button onClick={() => toggleDifficulty(diff)}><X className="h-3 w-3 text-amber-600" /></button>
              </span>
            ))}

            {selectedFormats.map(fmt => (
              <span key={fmt} className="px-2.5 py-1 bg-purple-100 text-purple-800 border border-purple-200 rounded-full text-xs font-bold flex items-center gap-1">
                Format: {fmt}
                <button onClick={() => toggleFormat(fmt)}><X className="h-3 w-3 text-purple-500" /></button>
              </span>
            ))}

            {selectedClasses.map(cls => (
              <span key={cls} className="px-2.5 py-1 bg-zinc-900 text-white rounded-full text-xs font-bold flex items-center gap-1">
                {cls}
                <button onClick={() => toggleClass(cls)}><X className="h-3 w-3 text-zinc-300" /></button>
              </span>
            ))}

            {priceFilter !== 'any' && (
              <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-full text-xs font-bold flex items-center gap-1">
                {priceFilter === 'free' ? 'Free Only' : priceFilter === 'under20' ? 'Under ₹20' : priceFilter === 'under50' ? 'Under ₹50' : 'Premium (₹50+)'}
                <button onClick={() => setPriceFilter('any')}><X className="h-3 w-3 text-emerald-500" /></button>
              </span>
            )}

            {minRating > 0 && (
              <span className="px-2.5 py-1 bg-amber-100 text-amber-800 border border-amber-200 rounded-full text-xs font-bold flex items-center gap-1">
                {minRating}+ Stars
                <button onClick={() => setMinRating(0)}><X className="h-3 w-3 text-amber-500" /></button>
              </span>
            )}

            <button
              onClick={clearAllFilters}
              className="text-xs font-bold text-rose-600 hover:text-rose-700 underline ml-2 flex items-center gap-1"
            >
              <RotateCcw className="h-3 w-3" /> Clear All
            </button>
          </div>
        )}
      </div>

      {/* Mobile Filter Toggle Button */}
      <div className="lg:hidden">
        <button
          onClick={() => setIsMobileFilterOpen(!isMobileFilterOpen)}
          className="w-full py-3 px-5 rounded-2xl bg-white border border-zinc-200 shadow-sm flex items-center justify-between font-bold text-xs text-zinc-800"
        >
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-indigo-600" />
            <span>Filter Catalog ({activeFiltersCount} active)</span>
          </div>
          {isMobileFilterOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>
      </div>

      {/* Main Filter & Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Filters Sidebar (Desktop + Collapsible on Mobile) */}
        <aside className={`col-span-1 space-y-6 ${isMobileFilterOpen ? 'block' : 'hidden lg:block'}`}>
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-zinc-200 space-y-7 sticky top-24">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-indigo-600" />
                <h2 className="font-black text-sm text-zinc-900 uppercase tracking-wider">Filter Filters</h2>
              </div>
              {activeFiltersCount > 0 && (
                <button 
                  onClick={clearAllFilters} 
                  className="text-xs font-bold text-rose-600 hover:text-rose-700"
                >
                  Reset All
                </button>
              )}
            </div>

            {/* 1. Academic Subject Filter */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-extrabold text-xs uppercase tracking-wider text-zinc-400">
                  1. Academic Subject
                </h3>
                {selectedSubjects.length > 0 && (
                  <button onClick={() => setSelectedSubjects([])} className="text-[10px] font-bold text-zinc-400 hover:text-zinc-600">
                    Clear
                  </button>
                )}
              </div>
              <div className="space-y-1.5">
                {subjectsList.map(sub => {
                  const count = getSubjectCount(sub.name);
                  const isChecked = selectedSubjects.includes(sub.name);
                  return (
                    <label 
                      key={sub.name} 
                      className={`flex items-center justify-between p-2 rounded-xl cursor-pointer transition-all ${
                        isChecked ? 'bg-indigo-50 text-indigo-900 font-bold border border-indigo-200' : 'hover:bg-zinc-50 text-zinc-700'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-sm">{sub.icon}</span>
                        <span className="text-xs">{sub.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold text-zinc-400">({count})</span>
                        <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                          isChecked ? 'bg-indigo-600 border-indigo-600' : 'border-zinc-300'
                        }`}>
                          {isChecked && <Check className="h-2.5 w-2.5 text-white" />}
                        </div>
                      </div>
                      <input 
                        type="checkbox" 
                        className="hidden" 
                        checked={isChecked} 
                        onChange={() => toggleSubject(sub.name)} 
                      />
                    </label>
                  );
                })}
              </div>
            </div>

            {/* 2. Difficulty Level Filter */}
            <div className="space-y-3 pt-2 border-t border-zinc-100">
              <div className="flex items-center justify-between">
                <h3 className="font-extrabold text-xs uppercase tracking-wider text-zinc-400">
                  2. Difficulty Level
                </h3>
                {selectedDifficulties.length > 0 && (
                  <button onClick={() => setSelectedDifficulties([])} className="text-[10px] font-bold text-zinc-400 hover:text-zinc-600">
                    Clear
                  </button>
                )}
              </div>
              <div className="space-y-2">
                {difficultyLevels.map(item => {
                  const count = getDifficultyCount(item.level);
                  const isChecked = selectedDifficulties.includes(item.level);
                  return (
                    <div
                      key={item.level}
                      onClick={() => toggleDifficulty(item.level)}
                      className={`p-2.5 rounded-xl border cursor-pointer transition-all ${
                        isChecked 
                          ? `${item.color} ${item.border} shadow-xs font-bold` 
                          : 'border-zinc-200 hover:border-zinc-300 bg-white text-zinc-700'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold flex items-center gap-1.5">
                          {isChecked ? '✓ ' : ''}{item.label}
                        </span>
                        <span className="text-[10px] font-bold opacity-75">({count})</span>
                      </div>
                      <p className="text-[10px] text-zinc-500 mt-0.5">{item.desc}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 3. File Format Filter */}
            <div className="space-y-3 pt-2 border-t border-zinc-100">
              <div className="flex items-center justify-between">
                <h3 className="font-extrabold text-xs uppercase tracking-wider text-zinc-400">
                  3. File Format
                </h3>
                {selectedFormats.length > 0 && (
                  <button onClick={() => setSelectedFormats([])} className="text-[10px] font-bold text-zinc-400 hover:text-zinc-600">
                    Clear
                  </button>
                )}
              </div>
              <div className="space-y-1.5">
                {fileFormats.map(fmt => {
                  const Icon = fmt.icon;
                  const count = getFormatCount(fmt.format);
                  const isChecked = selectedFormats.includes(fmt.format);
                  return (
                    <label 
                      key={fmt.format} 
                      className={`flex items-center justify-between p-2 rounded-xl cursor-pointer transition-all ${
                        isChecked ? 'bg-purple-50 text-purple-900 font-bold border border-purple-200' : 'hover:bg-zinc-50 text-zinc-700'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <Icon className="h-3.5 w-3.5 text-zinc-500" />
                        <span className="text-xs">{fmt.label}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold text-zinc-400">({count})</span>
                        <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                          isChecked ? 'bg-purple-600 border-purple-600' : 'border-zinc-300'
                        }`}>
                          {isChecked && <Check className="h-2.5 w-2.5 text-white" />}
                        </div>
                      </div>
                      <input 
                        type="checkbox" 
                        className="hidden" 
                        checked={isChecked} 
                        onChange={() => toggleFormat(fmt.format)} 
                      />
                    </label>
                  );
                })}
              </div>
            </div>

            {/* 4. Grade / Class Filter */}
            <div className="space-y-3 pt-2 border-t border-zinc-100">
              <h3 className="font-extrabold text-xs uppercase tracking-wider text-zinc-400">
                4. Grade / Standard
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {classesList.map(cls => {
                  const isChecked = selectedClasses.includes(cls);
                  return (
                    <button
                      key={cls}
                      onClick={() => toggleClass(cls)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                        isChecked
                          ? 'bg-zinc-900 border-zinc-900 text-white shadow-xs'
                          : 'border-zinc-200 bg-zinc-50 text-zinc-600 hover:border-zinc-300'
                      }`}
                    >
                      {cls}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 5. Pricing Tier Filter */}
            <div className="space-y-3 pt-2 border-t border-zinc-100">
              <h3 className="font-extrabold text-xs uppercase tracking-wider text-zinc-400">
                5. Price Tier
              </h3>
              <div className="space-y-1.5 text-xs font-semibold text-zinc-700">
                {[
                  { id: 'any', label: 'All Prices' },
                  { id: 'free', label: '100% Free / OER' },
                  { id: 'under20', label: 'Under ₹20' },
                  { id: 'under50', label: 'Under ₹50' },
                  { id: 'premium', label: 'Premium (₹50+)' },
                ].map((tier) => (
                  <label key={tier.id} className="flex items-center gap-2.5 cursor-pointer py-1">
                    <input 
                      type="radio" 
                      name="price" 
                      value={tier.id} 
                      checked={priceFilter === tier.id} 
                      onChange={(e) => setPriceFilter(e.target.value as any)} 
                      className="accent-indigo-600 w-3.5 h-3.5" 
                    />
                    <span>{tier.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* Content Area */}
        <div className="col-span-1 lg:col-span-3 space-y-4">
          {/* Top Bar: View Mode and Sort */}
          <div className="flex flex-col sm:flex-row items-center justify-between bg-white px-5 py-3.5 rounded-2xl border border-zinc-200 shadow-sm gap-3">
            <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-start">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">View:</span>
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded-xl transition-colors ${
                    viewMode === 'grid' ? 'bg-zinc-900 text-white shadow-xs' : 'text-zinc-400 hover:text-zinc-900 bg-zinc-100'
                  }`}
                  title="Grid View"
                >
                  <LayoutGrid className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded-xl transition-colors ${
                    viewMode === 'list' ? 'bg-zinc-900 text-white shadow-xs' : 'text-zinc-400 hover:text-zinc-900 bg-zinc-100'
                  }`}
                  title="Compact List View"
                >
                  <List className="h-4 w-4" />
                </button>
              </div>

              <span className="text-xs font-bold text-zinc-500">
                {filteredAndSortedNotes.length} results
              </span>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
              <ArrowUpDown className="h-3.5 w-3.5 text-zinc-400" />
              <span className="text-xs font-bold text-zinc-500">Sort By:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-zinc-50 border border-zinc-200 text-zinc-900 text-xs font-bold rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-600 cursor-pointer"
              >
                <option value="popular">Most Popular</option>
                <option value="rating">Top Rated</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="pages">Page Count (Largest First)</option>
                <option value="newest">Newest Additions</option>
              </select>
            </div>
          </div>

          {/* Results Grid or List */}
          {loading ? (
            <div className="flex flex-col items-center justify-center h-64 bg-white rounded-3xl border border-zinc-200 p-8 space-y-3">
              <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
              <p className="text-xs font-bold text-zinc-500">Loading verified notes catalog...</p>
            </div>
          ) : filteredAndSortedNotes.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-3xl shadow-sm border border-zinc-200 p-8 space-y-4">
              <BookOpen className="h-12 w-12 text-zinc-300 mx-auto" />
              <h2 className="text-xl font-bold text-zinc-900">No matching study notes found</h2>
              <p className="text-xs text-zinc-500 max-w-md mx-auto leading-relaxed">
                No notes matched your exact combination of Subject, Difficulty, and File Format filters. Try resetting some filters or using broader criteria.
              </p>
              <button 
                onClick={clearAllFilters}
                className="px-6 py-2.5 bg-indigo-600 text-white rounded-full font-bold text-xs hover:bg-indigo-700 transition-all shadow-sm"
              >
                Reset All Filters
              </button>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {paginatedNotes.map((note, idx) => (
                  <NoteCard
                    key={note.id}
                    note={note}
                    index={idx}
                    onQuickView={(n) => setQuickViewNote(n)}
                    onOpenReader={(n) => setReaderNote(n)}
                  />
                ))}
              </div>

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="bg-white p-4 sm:p-5 rounded-2xl border border-zinc-200/90 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-3 text-xs text-zinc-500 font-medium">
                    <span>
                      Showing <strong className="text-zinc-900">{((currentPage - 1) * pageSize) + 1}</strong> to{' '}
                      <strong className="text-zinc-900">{Math.min(currentPage * pageSize, filteredAndSortedNotes.length)}</strong> of{' '}
                      <strong className="text-indigo-600 font-bold">{filteredAndSortedNotes.length.toLocaleString()}</strong> titles
                    </span>
                    <div className="h-4 w-px bg-zinc-200" />
                    <div className="flex items-center gap-1.5">
                      <span>Per page:</span>
                      <select
                        value={pageSize}
                        onChange={(e) => {
                          setPageSize(Number(e.target.value));
                          setCurrentPage(1);
                        }}
                        className="bg-zinc-50 border border-zinc-200 text-xs font-bold rounded-lg px-2 py-1 text-zinc-800 focus:outline-none focus:ring-2 focus:ring-indigo-600 cursor-pointer"
                      >
                        <option value={12}>12</option>
                        <option value={24}>24</option>
                        <option value={48}>48</option>
                        <option value={96}>96</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setCurrentPage(1)}
                      disabled={currentPage === 1}
                      className="p-2 rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-600 hover:bg-zinc-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                      title="First Page"
                    >
                      <ChevronsLeft className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                      disabled={currentPage === 1}
                      className="px-3 py-2 rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-700 font-bold text-xs hover:bg-zinc-100 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 transition-all"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" /> Prev
                    </button>

                    {/* Compact Page Number Chips */}
                    <div className="flex items-center gap-1 px-1">
                      {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                        let pageNum = currentPage;
                        if (totalPages <= 5) {
                          pageNum = i + 1;
                        } else if (currentPage <= 3) {
                          pageNum = i + 1;
                        } else if (currentPage >= totalPages - 2) {
                          pageNum = totalPages - 4 + i;
                        } else {
                          pageNum = currentPage - 2 + i;
                        }

                        return (
                          <button
                            key={pageNum}
                            onClick={() => setCurrentPage(pageNum)}
                            className={`w-8 h-8 rounded-xl text-xs font-bold transition-all ${
                              currentPage === pageNum
                                ? 'bg-indigo-600 text-white shadow-sm'
                                : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                            }`}
                          >
                            {pageNum}
                          </button>
                        );
                      })}
                    </div>

                    <button
                      onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                      disabled={currentPage === totalPages}
                      className="px-3 py-2 rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-700 font-bold text-xs hover:bg-zinc-100 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 transition-all"
                    >
                      Next <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => setCurrentPage(totalPages)}
                      disabled={currentPage === totalPages}
                      className="p-2 rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-600 hover:bg-zinc-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                      title="Last Page"
                    >
                      <ChevronsRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* List View with Full Meta & Pagination */
            <div className="space-y-4">
              <div className="space-y-3">
                {paginatedNotes.map((note) => {
                  const inCart = note.id ? isInCart(note.id) : false;

                  return (
                    <div
                      key={note.id}
                      className="bg-white p-4 sm:p-5 rounded-2xl border border-zinc-200/80 shadow-sm hover:shadow-md transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
                    >
                      <div className="flex items-start gap-4 w-full md:w-auto">
                        <img
                          src={note.coverImage}
                          alt={note.title}
                          className="w-20 h-20 rounded-xl object-cover border border-zinc-100 shrink-0"
                        />
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-zinc-900 text-white">
                              {note.class}
                            </span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                              {note.subject}
                            </span>
                            {note.difficulty && (
                              <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                                {note.difficulty}
                              </span>
                            )}
                            {note.fileFormat && (
                              <span className="text-[9px] font-semibold px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-700">
                                {note.fileFormat}
                              </span>
                            )}
                            <span className="text-[10px] text-amber-600 font-bold ml-1">
                              ⭐ {note.rating || 4.8}
                            </span>
                          </div>

                          <h4 
                            className="font-bold text-sm sm:text-base text-zinc-900 hover:text-indigo-600 cursor-pointer line-clamp-1" 
                            onClick={() => setQuickViewNote(note)}
                          >
                            {note.title}
                          </h4>
                          <p className="text-xs text-zinc-500 line-clamp-1 max-w-xl">{note.description}</p>
                          
                          {note.topicsCovered && (
                            <div className="flex flex-wrap gap-1 pt-1">
                              {note.topicsCovered.slice(0, 3).map((topic, i) => (
                                <span key={i} className="text-[9px] px-1.5 py-0.5 rounded bg-zinc-100 text-zinc-600">
                                  #{topic}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between md:justify-end gap-3 w-full md:w-auto shrink-0 border-t md:border-t-0 pt-3 md:pt-0">
                        <div className="text-right">
                          <span className="text-[10px] font-bold text-zinc-400 block -mb-1 uppercase">Price</span>
                          <span className="text-lg font-black text-zinc-900">
                            {note.price === 0 ? 'Free' : `₹${note.price}`}
                          </span>
                        </div>

                        <button
                          onClick={() => setReaderNote(note)}
                          className="px-3 py-2 rounded-xl bg-zinc-100 text-zinc-700 hover:bg-zinc-200 text-xs font-bold flex items-center gap-1"
                          title="Read Sampler"
                        >
                          <BookOpen className="h-3.5 w-3.5 text-indigo-600" />
                          <span className="hidden sm:inline">Sampler</span>
                        </button>

                        <button
                          onClick={() => setQuickViewNote(note)}
                          className="px-4 py-2 rounded-xl bg-zinc-900 text-white text-xs font-bold hover:bg-zinc-800 transition-colors"
                        >
                          Quick View
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* List View Pagination */}
              {totalPages > 1 && (
                <div className="bg-white p-4 sm:p-5 rounded-2xl border border-zinc-200/90 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="text-xs text-zinc-500 font-medium">
                    Showing <strong className="text-zinc-900">{((currentPage - 1) * pageSize) + 1}</strong> to{' '}
                    <strong className="text-zinc-900">{Math.min(currentPage * pageSize, filteredAndSortedNotes.length)}</strong> of{' '}
                    <strong className="text-indigo-600 font-bold">{filteredAndSortedNotes.length.toLocaleString()}</strong> titles
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                      disabled={currentPage === 1}
                      className="px-3 py-1.5 rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-700 font-bold text-xs hover:bg-zinc-100 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      Prev
                    </button>
                    <span className="text-xs font-bold text-zinc-700 px-2">
                      Page {currentPage} of {totalPages}
                    </span>
                    <button
                      onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                      disabled={currentPage === totalPages}
                      className="px-3 py-1.5 rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-700 font-bold text-xs hover:bg-zinc-100 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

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

      {/* Floating Gemini AI Study Tutor Chatbot with Voice & Search Grounding */}
      <GeminiStudyChatbot 
        initialSubject={selectedSubjects[0] || 'General Studies'}
        initialTopic={searchQuery || undefined}
      />
    </div>
  );
}
