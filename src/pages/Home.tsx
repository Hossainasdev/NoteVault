import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import NoteCard from '../components/NoteCard';
import { dbService, NoteDocument } from '../services/db';
import { Loader2 } from 'lucide-react';
import { motion } from 'motion/react';
import { oerMockNotes } from '../data/oerMock';

export default function Home() {
  // Initialize synchronously with mock data for instant loading
  const [trending, setTrending] = useState<NoteDocument[]>(oerMockNotes.slice(0, 4));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadTrending() {
      try {
        const notes = await dbService.getTrendingNotes(4);
        // Replace mock with real + mock, keeping mock at the front
        setTrending([...oerMockNotes, ...notes].slice(0, 4));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadTrending();
  }, []);

  return (
    <div className="space-y-16 py-12 md:py-20 overflow-hidden">
      <motion.section 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="text-center space-y-6 px-4 max-w-4xl mx-auto"
      >
        <h1 className="text-5xl md:text-7xl font-serif font-black text-zinc-900 tracking-tighter leading-tight">
          Study smarter with notes made for you.
        </h1>
        <p className="text-xl text-zinc-600 max-w-2xl mx-auto">
          Discover clear, exam-focused notes for your class and subjects. Or donate your own to help others succeed.
        </p>
        <div className="flex justify-center gap-4 pt-4">
          <Link to="/notes" className="bg-zinc-900 text-white px-8 py-3.5 rounded-full font-bold text-lg hover:bg-zinc-800 hover:shadow-xl hover:-translate-y-0.5 transition-all">
            Explore Marketplace
          </Link>
          <Link to="/upload" className="bg-white border border-zinc-200 text-zinc-900 px-8 py-3.5 rounded-full font-bold text-lg hover:bg-zinc-50 hover:shadow-sm hover:-translate-y-0.5 transition-all">
            Upload Notes
          </Link>
        </div>
      </motion.section>

      <motion.section 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.2 }}
        className="max-w-7xl mx-auto px-4 pt-12"
      >
        <div className="flex items-end justify-between mb-8">
          <h2 className="text-3xl font-serif font-black text-zinc-900 tracking-tight">Trending Now</h2>
          <Link to="/notes" className="text-sm font-bold text-zinc-500 hover:text-zinc-900 transition-colors">View all →</Link>
        </div>
        
        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-zinc-400" />
          </div>
        ) : trending.length === 0 ? (
          <div className="text-center py-12 text-zinc-500">
            No trending notes found. Be the first to upload!
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {trending.map((note, idx) => (
              <NoteCard key={note.id} note={note} index={idx} />
            ))}
          </div>
        )}
      </motion.section>
    </div>
  );
}
