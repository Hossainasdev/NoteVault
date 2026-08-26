import NoteCard from '../components/NoteCard';
import { useWishlist } from '../context/WishlistContext';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';

export default function Wishlist() {
  const { wishlist } = useWishlist();

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <h1 className="text-4xl font-serif font-black text-zinc-900 tracking-tight mb-8">My Wishlist</h1>
      
      {wishlist.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl shadow-sm border border-zinc-200">
          <div className="w-16 h-16 bg-zinc-100 text-zinc-400 rounded-full flex items-center justify-center mx-auto mb-4">
            <Heart className="h-8 w-8" />
          </div>
          <h2 className="text-2xl font-bold text-zinc-900 mb-2">Your wishlist is empty</h2>
          <p className="text-zinc-500 mb-6 max-w-sm mx-auto">Save notes you're interested in to view them here.</p>
          <Link to="/notes" className="inline-block bg-zinc-900 text-white px-6 py-3 rounded-xl font-bold hover:bg-zinc-800 transition-all">
            Explore Notes
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {wishlist.map(note => (
            <NoteCard key={note.id} note={note} />
          ))}
        </div>
      )}
    </div>
  );
}
