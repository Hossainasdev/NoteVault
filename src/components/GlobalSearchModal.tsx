import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, X, BookOpen, ArrowRight, Sparkles, Tag, ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { oerMockNotes } from '../data/oerMock';
import { NoteDocument } from '../services/db';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectNote?: (note: NoteDocument) => void;
}

export default function GlobalSearchModal({ isOpen, onClose, onSelectNote }: GlobalSearchModalProps) {
  const [query, setQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery('');
      setSelectedTag(null);
    }
  }, [isOpen]);

  // Handle ESC key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const quickTags = ['Physics', 'Math', 'Chemistry', 'Biology', 'Class 12', 'Class 10', 'Free NCERT'];

  const filteredNotes = oerMockNotes.filter((note) => {
    const matchesTag = !selectedTag || 
      (selectedTag === 'Free NCERT' ? note.price === 0 : note.subject.toLowerCase() === selectedTag.toLowerCase() || note.class.toLowerCase() === selectedTag.toLowerCase());

    if (!matchesTag) return false;

    if (!query.trim()) return true;

    const q = query.toLowerCase();
    return (
      note.title.toLowerCase().includes(q) ||
      note.subject.toLowerCase().includes(q) ||
      note.class.toLowerCase().includes(q) ||
      note.authorName.toLowerCase().includes(q) ||
      note.description.toLowerCase().includes(q)
    );
  }).slice(0, 8);

  const handleItemClick = (note: NoteDocument) => {
    onClose();
    if (onSelectNote) {
      onSelectNote(note);
    } else {
      navigate(`/notes/${note.id}`);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-zinc-950/60 backdrop-blur-md"
        />

        {/* Dialog Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: -20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: -20 }}
          transition={{ duration: 0.2 }}
          className="relative bg-white w-full max-w-2xl rounded-3xl shadow-2xl border border-zinc-200 overflow-hidden z-10 flex flex-col max-h-[80vh]"
        >
          {/* Search Input Bar */}
          <div className="flex items-center px-6 py-4 border-b border-zinc-100 gap-3">
            <Search className="h-5 w-5 text-zinc-400 shrink-0" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by topic, subject (e.g. Physics), class, or keyword..."
              className="w-full text-base font-medium text-zinc-900 bg-transparent focus:outline-none placeholder-zinc-400"
            />
            {query && (
              <button onClick={() => setQuery('')} className="p-1 text-zinc-400 hover:text-zinc-700">
                <X className="h-4 w-4" />
              </button>
            )}
            <button
              onClick={onClose}
              className="text-xs font-bold px-2 py-1 bg-zinc-100 text-zinc-500 rounded-lg hover:bg-zinc-200 transition-colors"
            >
              ESC
            </button>
          </div>

          {/* Quick Tags Filter Pills */}
          <div className="px-6 py-2.5 bg-zinc-50/70 border-b border-zinc-100 flex items-center gap-2 overflow-x-auto no-scrollbar">
            <Tag className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
            <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider shrink-0">Tags:</span>
            {quickTags.map((tag) => (
              <button
                key={tag}
                onClick={() => setSelectedTag(selectedTag === tag ? null : tag)}
                className={`text-xs font-semibold px-2.5 py-1 rounded-full whitespace-nowrap transition-all ${
                  selectedTag === tag
                    ? 'bg-zinc-900 text-white shadow-sm'
                    : 'bg-white border border-zinc-200 text-zinc-600 hover:border-zinc-300'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>

          {/* Results List */}
          <div className="p-3 overflow-y-auto flex-1 space-y-1">
            {filteredNotes.length === 0 ? (
              <div className="py-12 text-center text-zinc-400 space-y-2">
                <BookOpen className="h-8 w-8 mx-auto text-zinc-300" />
                <p className="text-sm font-semibold">No study resources found for "{query}"</p>
                <p className="text-xs text-zinc-400">Try searching for Physics, Class 12, Chemistry, or NCERT</p>
              </div>
            ) : (
              filteredNotes.map((note) => (
                <div
                  key={note.id}
                  onClick={() => handleItemClick(note)}
                  className="group flex items-center justify-between p-3 rounded-2xl hover:bg-zinc-100/80 cursor-pointer transition-all border border-transparent hover:border-zinc-200"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={note.coverImage}
                      alt={note.title}
                      className="w-12 h-12 rounded-xl object-cover border border-zinc-200 shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-zinc-200 text-zinc-800">
                          {note.class}
                        </span>
                        <span className="text-[10px] font-semibold text-zinc-500">{note.subject}</span>
                        {note.price === 0 && (
                          <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
                            Free
                          </span>
                        )}
                      </div>
                      <p className="text-sm font-bold text-zinc-900 truncate group-hover:text-indigo-600 transition-colors">
                        {note.title}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0 ml-4">
                    <span className="text-sm font-black text-zinc-900">
                      {note.price === 0 ? 'Free' : `₹${note.price}`}
                    </span>
                    <div className="w-8 h-8 rounded-full bg-zinc-50 group-hover:bg-zinc-900 group-hover:text-white flex items-center justify-center text-zinc-400 transition-all">
                      <ArrowRight className="h-4 w-4" />
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer Bar */}
          <div className="px-6 py-3 bg-zinc-50 border-t border-zinc-100 flex justify-between items-center text-xs text-zinc-500 font-medium">
            <span>Found {filteredNotes.length} matching resources</span>
            <button
              onClick={() => {
                onClose();
                navigate('/notes');
              }}
              className="font-bold text-zinc-900 hover:underline flex items-center gap-1"
            >
              Explore Full Catalog <ArrowRight className="h-3 w-3" />
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
