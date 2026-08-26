import { useState, useEffect } from 'react';
import { BookOpen, Download, Search, Loader2 } from 'lucide-react';
import { dbService, NoteDocument } from '../services/db';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';

export default function MyLibrary() {
  const [ownedNotes, setOwnedNotes] = useState<NoteDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    async function loadLibrary() {
      if (!user) {
        setLoading(false);
        return;
      }
      try {
        const purchases = await dbService.getUserPurchases(user.uid);
        setOwnedNotes(purchases);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadLibrary();
  }, [user]);

  if (!user) {
    return (
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="max-w-7xl mx-auto px-4 py-12 text-center"
      >
        <h1 className="text-3xl font-bold mb-4">Please login</h1>
        <p className="text-zinc-500">You must be logged in to view your library.</p>
      </motion.div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6"
      >
        <div>
          <h1 className="text-4xl font-serif font-black text-zinc-900 tracking-tight mb-2">My Library</h1>
          <p className="text-zinc-600">Access all your purchased and downloaded notes.</p>
        </div>
        <div className="relative">
          <input 
            type="search" 
            placeholder="Search my notes..." 
            className="pl-10 pr-4 py-3 bg-white border border-zinc-200 rounded-full text-sm w-full md:w-72 focus:outline-none focus:ring-4 focus:ring-zinc-100 transition-all"
          />
          <Search className="absolute left-4 top-3 h-4 w-4 text-zinc-400" />
        </div>
      </motion.div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-zinc-400" />
        </div>
      ) : ownedNotes.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl shadow-sm border border-zinc-200">
          <div className="w-16 h-16 bg-zinc-100 text-zinc-400 rounded-full flex items-center justify-center mx-auto mb-4">
            <BookOpen className="h-8 w-8" />
          </div>
          <h2 className="text-2xl font-bold text-zinc-900 mb-2">Your library is empty</h2>
          <p className="text-zinc-500 mb-6 max-w-sm mx-auto">You haven't added any notes to your collection yet. Head over to the marketplace to start learning.</p>
          <Link to="/notes" className="inline-block bg-zinc-900 text-white px-6 py-3 rounded-xl font-bold hover:bg-zinc-800 transition-all">Explore Notes</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {ownedNotes.map((note, index) => (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              key={`${note.id}-${index}`} 
              className="bg-white p-5 rounded-3xl shadow-sm border border-zinc-200 flex flex-col h-full hover:shadow-md transition-shadow"
            >
              <div className="flex gap-4 mb-6">
                <img src={note.coverImage} alt={note.title} className="w-24 h-32 object-cover rounded-xl shadow-sm" />
                <div className="flex flex-col justify-center">
                  <h3 className="font-bold text-lg text-zinc-900 leading-tight mb-1">{note.title}</h3>
                  <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">{note.class} • {note.subject}</p>
                  <span className="inline-block px-2.5 py-1 bg-emerald-50 text-emerald-700 text-[10px] font-bold rounded-full w-max">
                    Purchased
                  </span>
                </div>
              </div>
              
              <div className="mt-auto grid grid-cols-2 gap-3">
                <button className="flex items-center justify-center gap-2 py-3 bg-zinc-900 text-white rounded-xl font-bold text-sm hover:bg-zinc-800 transition-colors">
                  <BookOpen className="h-4 w-4" /> Read Online
                </button>
                <button className="flex items-center justify-center gap-2 py-3 bg-zinc-100 text-zinc-900 rounded-xl font-bold text-sm hover:bg-zinc-200 transition-colors">
                  <Download className="h-4 w-4" /> Download PDF
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
