import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  Search, ShoppingCart, Heart, User, LogOut, 
  UploadCloud, BookOpen, Menu, X, Sparkles, Command, ShieldCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';
import GlobalSearchModal from './GlobalSearchModal';
import { motion, AnimatePresence } from 'motion/react';

export default function Navbar() {
  const { user, signInWithGoogle, logOut } = useAuth();
  const { cart } = useCart();
  const { wishlist } = useWishlist();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Close mobile menu on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  const handleLogin = async () => {
    try {
      await signInWithGoogle();
      showToast({
        type: 'success',
        title: 'Welcome to NoteVault!',
        message: 'Successfully signed in with Google.',
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = async () => {
    try {
      await logOut();
      showToast({
        type: 'info',
        title: 'Logged Out',
        message: 'You have been logged out securely.',
      });
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <>
      <nav className="sticky top-0 z-40 bg-white/85 backdrop-blur-xl border-b border-zinc-200/80 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16 sm:h-20">
            {/* Logo */}
            <div className="flex items-center gap-6">
              <Link to="/" className="flex items-center gap-2 group">
                <div className="w-9 h-9 rounded-2xl bg-zinc-900 text-white flex items-center justify-center font-serif font-black text-lg group-hover:scale-105 group-hover:bg-indigo-600 transition-all shadow-md">
                  N
                </div>
                <div className="flex flex-col">
                  <span className="text-2xl font-serif font-black tracking-tight text-zinc-900 group-hover:text-indigo-600 transition-colors leading-none">
                    NoteVault
                  </span>
                  <span className="text-[9px] font-bold text-zinc-400 tracking-wider uppercase mt-0.5">
                    by Ananya Nair
                  </span>
                </div>
              </Link>

              {/* Desktop Nav Links */}
              <div className="hidden md:flex items-center gap-1">
                <Link
                  to="/notes"
                  className={`px-4 py-2 rounded-full text-sm font-bold transition-all flex items-center gap-1.5 ${
                    location.pathname === '/notes'
                      ? 'bg-zinc-100 text-zinc-900'
                      : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50'
                  }`}
                >
                  <BookOpen className="h-4 w-4 text-indigo-600" />
                  <span>1,000+ Books & Notes</span>
                </Link>

                <Link
                  to="/ai-studio"
                  className={`px-4 py-2 rounded-full text-sm font-bold flex items-center gap-1.5 transition-all ${
                    location.pathname === '/ai-studio'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-indigo-600 hover:bg-indigo-50 font-black'
                  }`}
                >
                  <Sparkles className="h-4 w-4" /> AI Study Studio
                </Link>

                <Link
                  to="/upload"
                  className={`px-4 py-2 rounded-full text-sm font-bold flex items-center gap-1.5 transition-all ${
                    location.pathname === '/upload'
                      ? 'bg-zinc-100 text-zinc-900'
                      : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50'
                  }`}
                >
                  <UploadCloud className="h-4 w-4" /> Share & Sell
                </Link>

                <Link
                  to="/admin"
                  className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1 transition-all ${
                    location.pathname === '/admin'
                      ? 'bg-zinc-900 text-white shadow-sm'
                      : 'text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100'
                  }`}
                  title="Admin Console (Encrypted)"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-indigo-600" />
                  <span>Admin</span>
                </Link>

                {user && (
                  <Link
                    to="/library"
                    className={`px-4 py-2 rounded-full text-sm font-bold flex items-center gap-1.5 transition-all ${
                      location.pathname === '/library'
                        ? 'bg-zinc-100 text-zinc-900'
                        : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50'
                    }`}
                  >
                    <BookOpen className="h-4 w-4" /> My Library
                  </Link>
                )}
              </div>
            </div>

            {/* Right Interactive Controls */}
            <div className="flex items-center gap-3 sm:gap-4">
              {/* Interactive Search Bar Trigger */}
              <button
                onClick={() => setIsSearchOpen(true)}
                className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-zinc-100/80 hover:bg-zinc-200/80 text-zinc-500 rounded-full text-xs sm:text-sm font-medium transition-all border border-transparent hover:border-zinc-300"
                aria-label="Search study notes"
              >
                <Search className="h-4 w-4 text-zinc-500" />
                <span className="hidden sm:inline">Search notes, NCERTs...</span>
                <span className="sm:hidden">Search</span>
                <kbd className="hidden lg:inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-bold bg-white text-zinc-400 border border-zinc-200 rounded">
                  <Command className="h-2.5 w-2.5" /> K
                </kbd>
              </button>

              {/* Wishlist Icon */}
              <Link
                to="/wishlist"
                className="relative p-2.5 rounded-full hover:bg-zinc-100 text-zinc-700 hover:text-rose-500 transition-all"
                aria-label="Wishlist"
              >
                <Heart className="h-5 w-5" />
                <AnimatePresence>
                  {wishlist.length > 0 && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      className="absolute -top-0.5 -right-0.5 bg-rose-500 text-white text-[10px] font-black h-5 w-5 rounded-full flex items-center justify-center shadow-md ring-2 ring-white"
                    >
                      {wishlist.length}
                    </motion.span>
                  )}
                </AnimatePresence>
              </Link>

              {/* Cart Icon */}
              <Link
                to="/cart"
                className="relative p-2.5 rounded-full hover:bg-zinc-100 text-zinc-700 hover:text-emerald-600 transition-all"
                aria-label="Shopping Cart"
              >
                <ShoppingCart className="h-5 w-5" />
                <AnimatePresence>
                  {cart.length > 0 && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      className="absolute -top-0.5 -right-0.5 bg-emerald-600 text-white text-[10px] font-black h-5 w-5 rounded-full flex items-center justify-center shadow-md ring-2 ring-white"
                    >
                      {cart.length}
                    </motion.span>
                  )}
                </AnimatePresence>
              </Link>

              {/* User / Login */}
              {user ? (
                <div className="hidden sm:flex items-center gap-3 pl-2 border-l border-zinc-200">
                  <div className="flex items-center gap-2">
                    {user.photoURL ? (
                      <img src={user.photoURL} alt={user.displayName || 'User'} className="w-8 h-8 rounded-full border border-zinc-200" />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center text-xs">
                        {user.displayName ? user.displayName[0] : 'U'}
                      </div>
                    )}
                    <span className="text-xs font-bold text-zinc-700 max-w-[100px] truncate">{user.displayName || 'Account'}</span>
                  </div>
                  <button
                    onClick={handleLogout}
                    title="Log out"
                    className="p-2 text-zinc-400 hover:text-rose-600 rounded-full hover:bg-rose-50 transition-colors"
                  >
                    <LogOut className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={handleLogin}
                  className="hidden sm:flex items-center gap-1.5 bg-zinc-900 text-white px-5 py-2.5 rounded-full text-xs font-bold hover:bg-zinc-800 hover:scale-105 active:scale-95 transition-all shadow-sm"
                >
                  <User className="h-3.5 w-3.5" /> Sign In
                </button>
              )}

              {/* Mobile Menu Toggle */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="md:hidden p-2 text-zinc-700 hover:bg-zinc-100 rounded-xl"
                aria-label="Toggle menu"
              >
                {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="md:hidden border-t border-zinc-200 bg-white px-6 py-5 space-y-4"
            >
              <div className="flex flex-col space-y-2">
                <Link to="/notes" className="py-2 text-base font-bold text-zinc-800 hover:text-zinc-950">
                  Explore Notes
                </Link>
                <Link to="/ai-studio" className="py-2 text-base font-black text-indigo-600 hover:text-indigo-700 flex items-center gap-2">
                  <Sparkles className="h-4 w-4" /> AI Study Studio
                </Link>
                <Link to="/upload" className="py-2 text-base font-bold text-zinc-800 hover:text-zinc-950 flex items-center gap-2">
                  <UploadCloud className="h-4 w-4 text-zinc-500" /> Share & Sell Notes
                </Link>
                {user && (
                  <Link to="/library" className="py-2 text-base font-bold text-zinc-800 hover:text-zinc-950 flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-zinc-500" /> My Library
                  </Link>
                )}
                <Link to="/admin" className="py-2 text-xs font-bold text-zinc-400 hover:text-zinc-700">
                  Admin Dashboard
                </Link>
              </div>

              <div className="pt-4 border-t border-zinc-100">
                {user ? (
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-zinc-800">{user.displayName || user.email}</span>
                    <button onClick={handleLogout} className="text-xs font-bold text-rose-600 hover:underline">
                      Log Out
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={handleLogin}
                    className="w-full py-3 bg-zinc-900 text-white rounded-2xl font-bold text-sm"
                  >
                    Sign In with Google
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Global Search Dialog Modal */}
      <GlobalSearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </>
  );
}
