import React, { useState, useEffect } from 'react';
import { BookOpen, Download, Search, Loader2, Sparkles, ArrowRight, ExternalLink } from 'lucide-react';
import { dbService, NoteDocument } from '../services/db';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Link } from 'react-router-dom';
import StudyReaderModal from '../components/StudyReaderModal';
import { motion, AnimatePresence } from 'motion/react';

export default function MyLibrary() {
  const [ownedNotes, setOwnedNotes] = useState<NoteDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeReaderNote, setActiveReaderNote] = useState<NoteDocument | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const { user, signInWithGoogle } = useAuth();
  const { showToast } = useToast();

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

  const handleDownload = (note: NoteDocument) => {
    if (note.fileUrl) {
      window.open(note.fileUrl, '_blank');
      return;
    }
    
    // Simulate interactive document generation
    if (note.id) setDownloadingId(note.id);
    setTimeout(() => {
      if (note.id) setDownloadingId(null);
      
      const blob = new Blob([
        `NoteVault Study Compendium\nTitle: ${note.title}\nClass: ${note.class}\nSubject: ${note.subject}\nAuthor: ${note.authorName}\n\nDescription:\n${note.description}\n\n=== VERIFIED SYLLABUS DOCUMENT ===`
      ], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${note.title.replace(/\s+/g, '_')}_NoteVault.txt`;
      a.click();

      showToast({
        type: 'success',
        title: 'PDF Download Started',
        message: `${note.title} saved to your device.`,
      });
    }, 800);
  };

  if (!user) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-6">
        <div className="w-16 h-16 bg-zinc-100 rounded-full flex items-center justify-center mx-auto text-zinc-400">
          <BookOpen className="h-8 w-8" />
        </div>
        <h1 className="text-3xl font-serif font-black text-zinc-900 tracking-tight">Access Your Digital Library</h1>
        <p className="text-sm text-zinc-500 max-w-md mx-auto leading-relaxed">
          Sign in to view your purchased notes, downloaded NCERT textbooks, and saved formula guides.
        </p>
        <button
          onClick={signInWithGoogle}
          className="bg-zinc-900 text-white px-8 py-3.5 rounded-full font-bold text-sm hover:bg-zinc-800 transition-all shadow-md"
        >
          Sign In with Google
        </button>
      </div>
    );
  }

  const filteredOwned = ownedNotes.filter((note) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      note.title.toLowerCase().includes(q) ||
      note.subject.toLowerCase().includes(q) ||
      note.class.toLowerCase().includes(q)
    );
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-8">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-zinc-200 pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-600 mb-1">
            <Sparkles className="h-3.5 w-3.5" /> Instant Lifetime Access
          </div>
          <h1 className="text-3xl sm:text-4xl font-serif font-black text-zinc-900 tracking-tight">
            My Study Library
          </h1>
          <p className="text-sm text-zinc-500 mt-1">
            You have <span className="font-bold text-zinc-900">{ownedNotes.length}</span> study document(s) in your vault.
          </p>
        </div>

        {/* Live Search inside Library */}
        <div className="relative">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search my library..."
            className="pl-10 pr-4 py-3 bg-white border border-zinc-200 rounded-full text-xs font-medium w-full md:w-72 focus:outline-none focus:ring-4 focus:ring-zinc-100 transition-all"
          />
          <Search className="absolute left-4 top-3.5 h-4 w-4 text-zinc-400" />
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-zinc-400" />
        </div>
      ) : ownedNotes.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl shadow-sm border border-zinc-200 p-8 space-y-4">
          <div className="w-16 h-16 bg-zinc-100 text-zinc-400 rounded-full flex items-center justify-center mx-auto">
            <BookOpen className="h-8 w-8" />
          </div>
          <h2 className="text-2xl font-bold text-zinc-900">Your library is currently empty</h2>
          <p className="text-xs text-zinc-500 max-w-sm mx-auto">
            You haven't acquired any study notes yet. Explore our open educational NCERTs and student notes!
          </p>
          <Link
            to="/notes"
            className="inline-flex items-center gap-2 bg-zinc-900 text-white px-6 py-3 rounded-full font-bold text-xs hover:bg-zinc-800 transition-all shadow-sm"
          >
            Explore Catalog <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      ) : filteredOwned.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-zinc-200 text-zinc-500">
          No notes in your library matched "{searchQuery}".
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredOwned.map((note, index) => (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.04 }}
              key={`${note.id}-${index}`}
              className="bg-white p-5 rounded-3xl shadow-sm border border-zinc-200 hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex gap-4 mb-4">
                  <img
                    src={note.coverImage}
                    alt={note.title}
                    className="w-20 h-28 object-cover rounded-xl border border-zinc-100 shadow-sm shrink-0"
                  />
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                      <span>{note.class}</span>
                      <span>•</span>
                      <span>{note.subject}</span>
                    </div>
                    <h3 className="font-bold text-base text-zinc-900 leading-snug line-clamp-2">
                      {note.title}
                    </h3>
                    <span className="inline-block px-2.5 py-0.5 bg-emerald-50 text-emerald-700 text-[10px] font-bold rounded-full">
                      Verified Access
                    </span>
                  </div>
                </div>
                <p className="text-xs text-zinc-500 line-clamp-2 mb-4 leading-relaxed">
                  {note.description}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-zinc-100">
                <button
                  onClick={() => setActiveReaderNote(note)}
                  className="flex items-center justify-center gap-1.5 py-2.5 bg-zinc-900 hover:bg-zinc-800 text-white rounded-xl font-bold text-xs transition-colors shadow-sm"
                >
                  <BookOpen className="h-3.5 w-3.5" /> Read Online
                </button>
                <button
                  onClick={() => handleDownload(note)}
                  disabled={downloadingId === note.id}
                  className="flex items-center justify-center gap-1.5 py-2.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-900 rounded-xl font-bold text-xs transition-colors"
                >
                  <Download className="h-3.5 w-3.5" />
                  {downloadingId === note.id ? 'Saving...' : 'PDF Export'}
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Study Reader Modal */}
      <StudyReaderModal
        note={activeReaderNote}
        isOpen={!!activeReaderNote}
        onClose={() => setActiveReaderNote(null)}
      />
    </div>
  );
}
