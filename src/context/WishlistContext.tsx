import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { NoteDocument } from '../services/db';

interface WishlistContextType {
  wishlist: NoteDocument[];
  toggleWishlist: (note: NoteDocument) => void;
  removeFromWishlist: (noteId: string) => void;
  clearWishlist: () => void;
  isInWishlist: (noteId: string) => boolean;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [wishlist, setWishlist] = useState<NoteDocument[]>(() => {
    const saved = localStorage.getItem('notevault_wishlist');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('notevault_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  const toggleWishlist = (note: NoteDocument) => {
    setWishlist((prev) => {
      const exists = prev.find((item) => item.id === note.id);
      if (exists) {
        return prev.filter((item) => item.id !== note.id);
      }
      return [...prev, note];
    });
  };

  const removeFromWishlist = (noteId: string) => {
    setWishlist((prev) => prev.filter((item) => item.id !== noteId));
  };

  const clearWishlist = () => {
    setWishlist([]);
  };

  const isInWishlist = (noteId: string) => {
    return wishlist.some((item) => item.id === noteId);
  };

  return (
    <WishlistContext.Provider value={{ wishlist, toggleWishlist, removeFromWishlist, clearWishlist, isInWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
}

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (context === undefined) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
};
