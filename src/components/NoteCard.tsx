import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, ExternalLink } from 'lucide-react';
import { NoteDocument } from '../services/db';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { motion } from 'motion/react';

interface NoteCardProps {
  note: NoteDocument;
  index?: number;
}

export default function NoteCard({ note, index = 0 }: NoteCardProps) {
  const { addToCart, isInCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      className="bg-white p-4 rounded-3xl shadow-sm hover:shadow-md border border-zinc-200 group relative flex flex-col h-full transition-all"
    >
      <button 
        onClick={() => toggleWishlist(note)}
        className="absolute top-6 right-6 p-2.5 bg-white/90 backdrop-blur rounded-full hover:bg-white hover:scale-105 transition-all z-10 shadow-sm"
        aria-label="Toggle Wishlist"
      >
        <Heart className={`h-4 w-4 ${note.id && isInWishlist(note.id) ? 'fill-red-500 text-red-500' : 'text-zinc-600'}`} />
      </button>
      
      <Link to={`/notes/${note.id}`} className="flex-grow">
        <img src={note.coverImage} alt={note.title} className="w-full h-44 object-cover rounded-2xl mb-5" />
        <h3 className="font-bold text-lg text-zinc-900 hover:text-zinc-600 transition-colors leading-tight mb-2 tracking-tight">{note.title}</h3>
        <p className="text-xs font-semibold text-zinc-500 mb-3 uppercase tracking-wider">{note.class} • {note.subject}</p>
        <div className="flex items-center text-xs font-medium text-zinc-500 gap-2">
          <span>⭐ {note.rating}</span>
          <span>({note.purchases})</span>
        </div>
      </Link>
      
      <div className="flex justify-between items-center mt-5 pt-5 border-t border-zinc-100">
        <span className="font-black text-zinc-900 text-xl tracking-tight">{note.price === 0 ? 'Free' : `₹${note.price}`}</span>
        {note.externalUrl ? (
          <button 
            onClick={() => window.open(note.externalUrl, '_blank')}
            className="px-4 py-2.5 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all bg-blue-50 text-blue-600 border border-blue-200 hover:bg-blue-100 shadow-sm"
          >
            <ExternalLink className="h-3.5 w-3.5" /> Source
          </button>
        ) : (
          <button 
            onClick={() => addToCart(note)}
            disabled={!note.id || isInCart(note.id)}
            className={`px-5 py-2.5 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all ${
              note.id && isInCart(note.id) 
                ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' 
                : 'bg-zinc-900 text-white hover:bg-zinc-800 shadow-sm'
            }`}
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            {note.id && isInCart(note.id) ? 'Added' : 'Cart'}
          </button>
        )}
      </div>
    </motion.div>
  );
}
