import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { Heart, ShoppingCart, Loader2, ExternalLink } from 'lucide-react';
import { dbService, NoteDocument } from '../services/db';
import { oerMockNotes } from '../data/oerMock';

export default function NoteDetails() {
  const { id } = useParams();
  
  // Synchronous initialization for instant loading of mock items
  const initialNote = id?.startsWith('oer-') ? oerMockNotes.find(n => n.id === id) || null : null;
  const [note, setNote] = useState<NoteDocument | null>(initialNote);
  const [loading, setLoading] = useState(!initialNote);

  const { addToCart, isInCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();

  useEffect(() => {
    async function loadNote() {
      if (!id || id.startsWith('oer-')) return; // Already handled synchronously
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

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-zinc-400" />
      </div>
    );
  }

  if (!note) return <div className="text-center py-20 font-bold text-xl text-zinc-500">Note not found</div>;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 grid grid-cols-1 md:grid-cols-2 gap-12">
      <img src={note.coverImage} alt={note.title} className="w-full rounded-2xl shadow-sm object-cover h-96 md:h-auto" />
      <div className="space-y-6 flex flex-col justify-center">
        <div>
          <h1 className="text-4xl font-serif font-black tracking-tight mb-2 text-zinc-900">{note.title}</h1>
          <p className="text-xl text-zinc-500 font-semibold uppercase tracking-wider text-sm">{note.class} • {note.subject}</p>
        </div>
        
        <p className="text-lg text-zinc-600 leading-relaxed">{note.description}</p>
        
        <div className="flex items-center gap-4 text-zinc-500 border-y border-zinc-100 py-4 my-2">
          <div className="flex flex-col">
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">Author</span>
            <span className="text-base font-bold text-zinc-700">{note.authorName}</span>
          </div>
          <div className="h-10 w-px bg-zinc-200"></div>
          <div className="flex flex-col">
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">Rating</span>
            <span className="text-base font-bold text-zinc-700">⭐ {note.rating || 'New'}</span>
          </div>
          <div className="h-10 w-px bg-zinc-200"></div>
          <div className="flex flex-col">
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">Purchases</span>
            <span className="text-base font-bold text-zinc-700">{note.purchases || 0}</span>
          </div>
        </div>

        <div className="text-4xl font-black text-zinc-900">{note.price === 0 ? 'Free' : `₹${note.price}`}</div>
        
        <div className="flex gap-4 pt-4">
          {note.externalUrl ? (
            <button 
              onClick={() => window.open(note.externalUrl, '_blank')}
              className="flex-grow flex justify-center items-center gap-2 py-4 rounded-xl font-bold text-lg transition-all bg-blue-600 text-white hover:bg-blue-700 shadow-md hover:-translate-y-0.5"
            >
              <ExternalLink className="h-5 w-5" />
              Access Open Resource
            </button>
          ) : (
            <button 
              onClick={() => addToCart(note)}
              disabled={!note.id || isInCart(note.id)}
              className={`flex-grow flex justify-center items-center gap-2 py-4 rounded-xl font-bold text-lg transition-all ${
                note.id && isInCart(note.id)
                  ? 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                  : 'bg-zinc-900 text-white hover:bg-zinc-800 shadow-md hover:-translate-y-0.5'
              }`}
            >
              <ShoppingCart className="h-5 w-5" />
              {note.id && isInCart(note.id) ? 'Added to Cart' : `Add to Cart`}
            </button>
          )}
          <button 
            onClick={() => toggleWishlist(note)}
            className={`p-4 rounded-xl border-2 flex items-center justify-center transition-all ${
              note.id && isInWishlist(note.id)
                ? 'border-red-100 bg-red-50 text-red-500 hover:bg-red-100'
                : 'border-zinc-200 bg-white text-zinc-400 hover:bg-zinc-50 hover:text-zinc-600'
            }`}
            aria-label="Toggle Wishlist"
          >
            <Heart className={`h-6 w-6 ${note.id && isInWishlist(note.id) ? 'fill-red-500 text-red-500' : ''}`} />
          </button>
        </div>
      </div>
    </div>
  );
}
