import React, { useState } from 'react';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Trash2, ArrowRight, Eye, Sparkles } from 'lucide-react';
import QuickViewModal from '../components/QuickViewModal';
import StudyReaderModal from '../components/StudyReaderModal';
import { NoteDocument } from '../services/db';
import { motion } from 'motion/react';

export default function Wishlist() {
  const { wishlist, removeFromWishlist, clearWishlist } = useWishlist();
  const { addToCart, isInCart } = useCart();
  const { showToast, triggerConfetti } = useToast();

  const [quickViewNote, setQuickViewNote] = useState<NoteDocument | null>(null);
  const [readerNote, setReaderNote] = useState<NoteDocument | null>(null);

  const handleMoveAllToCart = () => {
    if (wishlist.length === 0) return;
    wishlist.forEach((note) => {
      addToCart(note);
    });
    triggerConfetti();
    showToast({
      type: 'success',
      title: 'Moved to Cart! 🛒',
      message: `Added all ${wishlist.length} saved note(s) into your shopping cart.`,
      action: { label: 'Go to Cart', link: '/cart' },
    });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-zinc-200 pb-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-serif font-black text-zinc-900 tracking-tight">Saved Wishlist</h1>
          <p className="text-sm text-zinc-500 mt-1">
            Keep track of revisions and textbooks you plan to study next.
          </p>
        </div>

        {wishlist.length > 0 && (
          <div className="flex items-center gap-3">
            <button
              onClick={handleMoveAllToCart}
              className="px-5 py-2.5 rounded-full bg-zinc-900 text-white font-bold text-xs hover:bg-zinc-800 transition-all flex items-center gap-1.5 shadow-sm"
            >
              <ShoppingCart className="h-3.5 w-3.5" /> Move All to Cart
            </button>
            <button
              onClick={() => {
                clearWishlist();
                showToast({ type: 'info', title: 'Wishlist cleared' });
              }}
              className="text-xs font-bold text-zinc-400 hover:text-rose-600 transition-colors"
            >
              Clear All
            </button>
          </div>
        )}
      </div>

      {wishlist.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl shadow-sm border border-zinc-200 p-8 space-y-4">
          <div className="w-16 h-16 bg-rose-50 text-rose-400 rounded-full flex items-center justify-center mx-auto">
            <Heart className="h-8 w-8" />
          </div>
          <h2 className="text-2xl font-bold text-zinc-900">Your wishlist is empty</h2>
          <p className="text-xs text-zinc-500 max-w-sm mx-auto">
            Save notes while browsing the marketplace by clicking the heart icon on any card.
          </p>
          <Link
            to="/notes"
            className="inline-flex items-center gap-2 bg-zinc-900 text-white px-6 py-3 rounded-full font-bold text-xs hover:bg-zinc-800 transition-all shadow-sm"
          >
            Browse Study Notes <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {wishlist.map((note, index) => {
            const inCart = note.id ? isInCart(note.id) : false;

            return (
              <motion.div
                key={`${note.id}-${index}`}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.04 }}
                className="bg-white p-4 rounded-3xl shadow-sm border border-zinc-200/80 hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="relative rounded-2xl overflow-hidden mb-4 aspect-[4/3] bg-zinc-100">
                    <img
                      src={note.coverImage}
                      alt={note.title}
                      className="w-full h-full object-cover"
                    />
                    <button
                      onClick={() => {
                        if (note.id) removeFromWishlist(note.id);
                        showToast({ type: 'info', title: 'Removed from wishlist', message: note.title });
                      }}
                      className="absolute top-3 right-3 p-2 bg-white/90 backdrop-blur rounded-full text-rose-500 hover:bg-white transition-colors shadow-sm"
                      title="Remove from wishlist"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="flex items-center gap-2 text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1">
                    <span>{note.class}</span>
                    <span>•</span>
                    <span>{note.subject}</span>
                  </div>

                  <h3 className="font-bold text-base text-zinc-900 mb-1 line-clamp-2">
                    {note.title}
                  </h3>
                  <p className="text-xs text-zinc-500 line-clamp-2 mb-4">{note.description}</p>
                </div>

                <div className="pt-3 border-t border-zinc-100 flex items-center justify-between">
                  <span className="font-black text-zinc-900 text-lg">
                    {note.price === 0 ? 'Free' : `₹${note.price}`}
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setQuickViewNote(note)}
                      className="p-2.5 rounded-full bg-zinc-100 hover:bg-zinc-200 text-zinc-700 transition-colors"
                      title="Quick Preview"
                    >
                      <Eye className="h-4 w-4" />
                    </button>

                    <button
                      onClick={() => {
                        addToCart(note);
                        showToast({
                          type: 'cart',
                          title: 'Added to Cart! 🛒',
                          message: note.title,
                        });
                      }}
                      disabled={!note.id || inCart}
                      className={`px-4 py-2.5 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm ${
                        inCart
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-300'
                          : 'bg-zinc-900 text-white hover:bg-zinc-800 hover:scale-105'
                      }`}
                    >
                      <ShoppingCart className="h-3.5 w-3.5" />
                      {inCart ? 'In Cart' : 'Add to Cart'}
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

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
