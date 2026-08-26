import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, ExternalLink, Eye, BookOpen, Star, Sparkles, Share2 } from 'lucide-react';
import { NoteDocument } from '../services/db';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';
import ShareModal from './ShareModal';
import { motion } from 'motion/react';

export interface NoteCardProps {
  note: NoteDocument;
  index?: number;
  onQuickView?: (note: NoteDocument) => void;
  onOpenReader?: (note: NoteDocument) => void;
}

export default function NoteCard({ note, index = 0, onQuickView, onOpenReader }: NoteCardProps) {
  const { addToCart, isInCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { showToast } = useToast();
  const [isHovered, setIsHovered] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);

  const inWishlist = note.id ? isInWishlist(note.id) : false;
  const inCart = note.id ? isInCart(note.id) : false;

  const handleShareClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsShareOpen(true);
  };

  const handleWishlistClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(note);
    showToast({
      type: 'wishlist',
      title: inWishlist ? 'Removed from Wishlist' : 'Added to Wishlist! ❤️',
      message: note.title,
      action: { label: 'View Wishlist', link: '/wishlist' },
    });
  };

  const handleAddToCartClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(note);
    showToast({
      type: 'cart',
      title: 'Added to Cart! 🛒',
      message: `${note.title} (₹${note.price}) is in your cart.`,
      action: { label: 'Go to Cart', link: '/cart' },
    });
  };

  const handleQuickViewClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (onQuickView) {
      onQuickView(note);
    }
  };

  const handleReaderClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (onOpenReader) {
      onOpenReader(note);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -6 }}
      transition={{ duration: 0.3, delay: Math.min(index * 0.04, 0.4) }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="bg-white p-4 rounded-3xl shadow-sm hover:shadow-xl border border-zinc-200/80 group relative flex flex-col h-full transition-all duration-300"
    >
      {/* Top Floating Badges */}
      <div className="absolute top-6 left-6 z-10 flex flex-wrap items-center gap-1.5 pointer-events-none max-w-[65%]">
        <span className="px-2.5 py-1 rounded-full text-[10px] font-black bg-zinc-900/90 backdrop-blur-md text-white shadow-sm uppercase tracking-wider">
          {note.class}
        </span>
        {note.price === 0 && (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500 text-white shadow-sm flex items-center gap-0.5">
            <Sparkles className="h-2.5 w-2.5" /> FREE
          </span>
        )}
        {note.difficulty && (
          <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold shadow-xs border ${
            note.difficulty === 'Beginner' ? 'bg-emerald-100 text-emerald-800 border-emerald-300' :
            note.difficulty === 'Intermediate' ? 'bg-sky-100 text-sky-800 border-sky-300' :
            note.difficulty === 'Advanced' ? 'bg-indigo-100 text-indigo-800 border-indigo-300' :
            note.difficulty === 'Exam Ready' ? 'bg-amber-100 text-amber-900 border-amber-400 font-extrabold' :
            'bg-rose-100 text-rose-900 border-rose-400 font-extrabold'
          }`}>
            {note.difficulty}
          </span>
        )}
        {note.fileFormat && (
          <span className="px-2 py-0.5 rounded-full text-[9px] font-semibold bg-white/95 text-zinc-700 border border-zinc-200 shadow-xs">
            {note.fileFormat}
          </span>
        )}
      </div>

      {/* Action Buttons Top-Right */}
      <div className="absolute top-6 right-6 z-10 flex items-center gap-1.5">
        <button
          onClick={handleShareClick}
          className="p-2.5 rounded-full bg-white/90 backdrop-blur text-zinc-600 hover:bg-white hover:text-indigo-600 hover:scale-110 transition-all shadow-sm"
          aria-label="Share note"
          title="Share this note"
        >
          <Share2 className="h-4 w-4" />
        </button>
        <button
          onClick={handleWishlistClick}
          className={`p-2.5 rounded-full transition-all shadow-sm ${
            inWishlist
              ? 'bg-rose-50 text-rose-500 scale-110'
              : 'bg-white/90 backdrop-blur text-zinc-600 hover:bg-white hover:text-rose-500 hover:scale-110'
          }`}
          aria-label="Toggle Wishlist"
          title="Save to wishlist"
        >
          <Heart className={`h-4 w-4 ${inWishlist ? 'fill-rose-500 text-rose-500' : ''}`} />
        </button>
      </div>

      {/* Card Visual & Hover Quick-Action Overlay */}
      <div className="relative rounded-2xl overflow-hidden mb-4 aspect-[4/3] bg-zinc-100">
        <img
          src={note.coverImage}
          alt={note.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />

        {/* Hover Action Overlay */}
        <div
          className={`absolute inset-0 bg-zinc-950/40 backdrop-blur-[2px] flex items-center justify-center gap-2 transition-opacity duration-200 ${
            isHovered ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        >
          {onQuickView && (
            <button
              onClick={handleQuickViewClick}
              className="px-3.5 py-2 rounded-full bg-white text-zinc-900 text-xs font-bold flex items-center gap-1.5 shadow-lg hover:bg-zinc-100 hover:scale-105 transition-all"
            >
              <Eye className="h-3.5 w-3.5" /> Quick View
            </button>
          )}

          {onOpenReader && (
            <button
              onClick={handleReaderClick}
              className="px-3.5 py-2 rounded-full bg-zinc-900 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg hover:bg-zinc-800 hover:scale-105 transition-all"
            >
              <BookOpen className="h-3.5 w-3.5 text-indigo-300" /> Read Sample
            </button>
          )}
        </div>
      </div>

      {/* Main Metadata */}
      <Link to={`/notes/${note.id}`} className="flex-grow flex flex-col">
        <div className="flex items-center justify-between text-xs font-bold text-zinc-400 mb-1.5 uppercase tracking-wider">
          <span>{note.subject}</span>
          <div className="flex items-center gap-1 text-zinc-700 font-semibold lowercase">
            <Star className="h-3 w-3 text-amber-500 fill-amber-500" />
            <span>{note.rating || 4.8}</span>
            <span className="text-zinc-400 text-[10px]">({note.purchases || 100}+)</span>
          </div>
        </div>

        <h3 className="font-black text-base sm:text-lg text-zinc-900 group-hover:text-indigo-600 transition-colors leading-snug mb-2 line-clamp-2 tracking-tight">
          {note.title}
        </h3>

        <p className="text-xs text-zinc-500 line-clamp-2 mb-4 leading-relaxed font-normal">
          {note.description}
        </p>
      </Link>

      {/* Bottom Action Footer */}
      <div className="flex items-center justify-between mt-auto pt-3 border-t border-zinc-100">
        <div>
          <span className="text-xs font-bold text-zinc-400 block -mb-1 uppercase tracking-wider">Price</span>
          <span className="font-black text-zinc-900 text-xl tracking-tight">
            {note.price === 0 ? 'Free' : `₹${note.price}`}
          </span>
        </div>

        {note.externalUrl ? (
          <button
            onClick={() => window.open(note.externalUrl, '_blank')}
            className="px-4 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all bg-blue-50 text-blue-700 border border-blue-200/80 hover:bg-blue-100 hover:scale-105 active:scale-95 shadow-sm"
          >
            <ExternalLink className="h-3.5 w-3.5" /> NCERT Link
          </button>
        ) : (
          <button
            onClick={handleAddToCartClick}
            disabled={!note.id || inCart}
            className={`px-5 py-2.5 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm active:scale-95 ${
              inCart
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-300'
                : 'bg-zinc-900 text-white hover:bg-zinc-800 hover:scale-105'
            }`}
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            {inCart ? 'In Cart ✓' : 'Add to Cart'}
          </button>
        )}
      </div>

      {/* Share Modal */}
      <ShareModal
        note={note}
        isOpen={isShareOpen}
        onClose={() => setIsShareOpen(false)}
      />
    </motion.div>
  );
}
