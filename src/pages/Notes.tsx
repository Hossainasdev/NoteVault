import { useState, useEffect, useMemo } from 'react';
import NoteCard from '../components/NoteCard';
import { Filter, SlidersHorizontal, Loader2, Check } from 'lucide-react';
import { dbService, NoteDocument } from '../services/db';
import { motion } from 'motion/react';
import { oerMockNotes } from '../data/oerMock';

export default function Notes() {
  const [allNotes, setAllNotes] = useState<NoteDocument[]>(oerMockNotes);
  const [loading, setLoading] = useState(true);

  const [selectedClasses, setSelectedClasses] = useState<string[]>([]);
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);
  const [priceFilter, setPriceFilter] = useState<'any' | 'free' | 'under20' | 'under50'>('any');
  const [sortBy, setSortBy] = useState('popular');

  useEffect(() => {
    async function loadNotes() {
      try {
        const approved = await dbService.getApprovedNotes();
        // Remove duplicates if any
        const combined = [...oerMockNotes, ...approved];
        setAllNotes(combined);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadNotes();
  }, []);

  const toggleClass = (cls: string) => {
    setSelectedClasses(prev => prev.includes(cls) ? prev.filter(c => c !== cls) : [...prev, cls]);
  };

  const toggleSubject = (sub: string) => {
    setSelectedSubjects(prev => prev.includes(sub) ? prev.filter(s => s !== sub) : [...prev, sub]);
  };

  const filteredAndSortedNotes = useMemo(() => {
    let result = allNotes;

    // Filters
    if (selectedClasses.length > 0) {
      result = result.filter(n => selectedClasses.includes(n.class));
    }
    if (selectedSubjects.length > 0) {
      result = result.filter(n => selectedSubjects.includes(n.subject));
    }
    if (priceFilter === 'free') {
      result = result.filter(n => n.price === 0);
    } else if (priceFilter === 'under20') {
      result = result.filter(n => n.price > 0 && n.price < 20);
    } else if (priceFilter === 'under50') {
      result = result.filter(n => n.price > 0 && n.price < 50);
    }

    // Sorting
    result.sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0);
        case 'price_asc':
          return a.price - b.price;
        case 'price_desc':
          return b.price - a.price;
        case 'rating':
          return b.rating - a.rating;
        case 'popular':
        default:
          return (b.purchases || 0) - (a.purchases || 0);
      }
    });

    return result;
  }, [allNotes, selectedClasses, selectedSubjects, priceFilter, sortBy]);

  const classes = ['Class 9', 'Class 10', 'Class 11', 'Class 12', 'University'];
  const subjects = ['Physics', 'Chemistry', 'Math', 'Biology', 'English', 'History', 'Computer Science'];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="max-w-7xl mx-auto px-4 py-8"
    >
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-4xl font-serif font-black text-zinc-900 tracking-tight mb-2">Explore Notes</h1>
          <p className="text-zinc-600">Find the perfect study materials for your next exam.</p>
        </div>
        <div className="hidden md:flex items-center gap-3">
          <span className="text-sm font-semibold text-zinc-500">Sort by:</span>
          <select 
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-white border border-zinc-200 text-zinc-900 text-sm rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-zinc-900"
          >
            <option value="popular">Most Popular</option>
            <option value="newest">Newest Arrivals</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Filters Sidebar */}
        <aside className="col-span-1 space-y-6">
          <div className="flex items-center gap-2 mb-4">
            <SlidersHorizontal className="h-5 w-5 text-zinc-900" />
            <h2 className="font-bold text-lg text-zinc-900">Filters</h2>
          </div>
          
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-zinc-200 space-y-8">
            {/* Class Filter */}
            <div className="space-y-4">
              <h3 className="font-bold text-sm uppercase tracking-wider text-zinc-500">Class / Grade</h3>
              <div className="space-y-3">
                {classes.map(cls => (
                  <label key={cls} className="flex items-center gap-3 cursor-pointer group">
                    <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${selectedClasses.includes(cls) ? 'bg-zinc-900 border-zinc-900' : 'border-zinc-300 group-hover:border-zinc-900'}`}>
                      {selectedClasses.includes(cls) && <Check className="h-3 w-3 text-white" />}
                    </div>
                    <input type="checkbox" className="hidden" checked={selectedClasses.includes(cls)} onChange={() => toggleClass(cls)} />
                    <span className="text-sm font-medium text-zinc-700 group-hover:text-zinc-900 transition-colors">{cls}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Subject Filter */}
            <div className="space-y-4">
              <h3 className="font-bold text-sm uppercase tracking-wider text-zinc-500">Subject</h3>
              <div className="flex flex-wrap gap-2">
                {subjects.map(sub => (
                  <button 
                    key={sub} 
                    onClick={() => toggleSubject(sub)}
                    className={`px-3 py-1.5 rounded-full border text-xs font-semibold transition-colors ${selectedSubjects.includes(sub) ? 'bg-zinc-900 border-zinc-900 text-white' : 'border-zinc-200 text-zinc-600 hover:border-zinc-900 hover:text-zinc-900'}`}
                  >
                    {sub}
                  </button>
                ))}
              </div>
            </div>

            {/* Price Filter */}
            <div className="space-y-4">
              <h3 className="font-bold text-sm uppercase tracking-wider text-zinc-500">Price</h3>
              <div className="space-y-3">
                <label className="flex items-center gap-3 cursor-pointer group">
                  <input type="radio" name="price" value="free" checked={priceFilter === 'free'} onChange={(e) => setPriceFilter(e.target.value as any)} className="accent-zinc-900 w-4 h-4" />
                  <span className="text-sm font-medium text-zinc-700">Free Only</span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer group">
                  <input type="radio" name="price" value="under20" checked={priceFilter === 'under20'} onChange={(e) => setPriceFilter(e.target.value as any)} className="accent-zinc-900 w-4 h-4" />
                  <span className="text-sm font-medium text-zinc-700">Under ₹20</span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer group">
                  <input type="radio" name="price" value="under50" checked={priceFilter === 'under50'} onChange={(e) => setPriceFilter(e.target.value as any)} className="accent-zinc-900 w-4 h-4" />
                  <span className="text-sm font-medium text-zinc-700">Under ₹50</span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer group">
                  <input type="radio" name="price" value="any" checked={priceFilter === 'any'} onChange={(e) => setPriceFilter(e.target.value as any)} className="accent-zinc-900 w-4 h-4" />
                  <span className="text-sm font-medium text-zinc-700">Any Price</span>
                </label>
              </div>
            </div>
          </div>
        </aside>
        
        {/* Notes Grid */}
        <div className="col-span-1 md:col-span-3">
          {filteredAndSortedNotes.length === 0 && loading ? (
            <div className="flex items-center justify-center h-64">
              <Loader2 className="h-8 w-8 animate-spin text-zinc-400" />
            </div>
          ) : filteredAndSortedNotes.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-3xl shadow-sm border border-zinc-200">
              <h2 className="text-2xl font-bold text-zinc-900 mb-2">No notes found</h2>
              <p className="text-zinc-500">Try adjusting your filters to see more results!</p>
              <button 
                onClick={() => { setSelectedClasses([]); setSelectedSubjects([]); setPriceFilter('any'); }}
                className="mt-6 px-6 py-2 bg-zinc-100 text-zinc-900 rounded-full font-bold text-sm hover:bg-zinc-200"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredAndSortedNotes.map((note, idx) => (
                <NoteCard key={note.id} note={note as any} index={idx} />
              ))}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
