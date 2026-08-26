import { Link, useNavigate } from 'react-router-dom';
import { Search, ShoppingCart, Heart, User, LogOut, UploadCloud } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

export default function Navbar() {
  const { user, signInWithGoogle, logOut } = useAuth();
  const { cart } = useCart();
  const { wishlist } = useWishlist();
  const navigate = useNavigate();

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-zinc-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="text-2xl font-serif font-black tracking-tight text-zinc-900">NoteVault</Link>
          <div className="flex space-x-6 items-center">
            <Link to="/notes" className="text-zinc-600 hover:text-zinc-900 text-sm font-semibold transition-colors">Explore</Link>
            <div className="relative hidden md:block">
              <input type="search" placeholder="Search notes..." className="pl-10 pr-4 py-2 bg-zinc-100/50 border border-transparent focus:border-zinc-300 rounded-full text-sm w-64 focus:outline-none focus:ring-4 focus:ring-zinc-100 transition-all" />
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
            </div>
            
            <Link to="/upload" className="flex items-center gap-1.5 text-zinc-600 hover:text-zinc-900 text-sm font-semibold transition-colors">
              <UploadCloud className="h-4 w-4" /> Share
            </Link>

            {user ? (
              <>
                <Link to="/wishlist" className="relative group">
                  <Heart className="h-5 w-5 text-zinc-600 group-hover:text-red-500 transition-colors" />
                  {wishlist.length > 0 && (
                    <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] font-bold h-4 w-4 rounded-full flex items-center justify-center">
                      {wishlist.length}
                    </span>
                  )}
                </Link>
                <Link to="/cart" className="relative group">
                  <ShoppingCart className="h-5 w-5 text-zinc-600 group-hover:text-emerald-600 transition-colors" />
                  {cart.length > 0 && (
                    <span className="absolute -top-2 -right-2 bg-emerald-500 text-white text-[10px] font-bold h-4 w-4 rounded-full flex items-center justify-center shadow-sm">
                      {cart.length}
                    </span>
                  )}
                </Link>
                <button onClick={logOut} className="flex items-center text-zinc-600 hover:text-red-600 text-sm font-semibold transition-colors">
                  <LogOut className="h-4 w-4 mr-1" /> Logout
                </button>
              </>
            ) : (
              <button onClick={signInWithGoogle} className="flex items-center bg-zinc-900 text-white px-5 py-2 rounded-full text-sm font-bold hover:bg-zinc-800 transition-all shadow-sm">
                <User className="h-4 w-4 mr-1" /> Login
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
