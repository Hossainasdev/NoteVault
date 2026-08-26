import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { NoteDocument } from '../services/db';

interface CartContextType {
  cart: NoteDocument[];
  addToCart: (note: NoteDocument) => void;
  removeFromCart: (noteId: string) => void;
  isInCart: (noteId: string) => boolean;
  clearCart: () => void;
  cartTotal: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<NoteDocument[]>(() => {
    const saved = localStorage.getItem('notevault_cart');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('notevault_cart', JSON.stringify(cart));
  }, [cart]);

  const addToCart = (note: NoteDocument) => {
    setCart((prev) => {
      if (prev.find((item) => item.id === note.id)) return prev;
      return [...prev, note];
    });
  };

  const removeFromCart = (noteId: string) => {
    setCart((prev) => prev.filter((item) => item.id !== noteId));
  };

  const clearCart = () => setCart([]);

  const isInCart = (noteId: string) => {
    return cart.some((item) => item.id === noteId);
  };

  const cartTotal = cart.reduce((total, item) => total + item.price, 0);

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, isInCart, clearCart, cartTotal }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
