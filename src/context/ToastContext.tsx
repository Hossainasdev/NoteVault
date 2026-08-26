import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, AlertCircle, Info, X, ShoppingCart, Heart, ArrowRight } from 'lucide-react';
import confetti from 'canvas-confetti';
import { Link } from 'react-router-dom';

export interface ToastItem {
  id: string;
  type: 'success' | 'error' | 'info' | 'cart' | 'wishlist';
  title: string;
  message?: string;
  action?: {
    label: string;
    onClick?: () => void;
    link?: string;
  };
  duration?: number;
}

interface ToastContextType {
  showToast: (toast: Omit<ToastItem, 'id'>) => void;
  triggerConfetti: () => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((toast: Omit<ToastItem, 'id'>) => {
    const id = Math.random().toString(36).substring(2, 9);
    const newToast: ToastItem = { ...toast, id };
    
    setToasts((prev) => [...prev.slice(-3), newToast]); // Keep max 4 toasts

    const duration = toast.duration || 4000;
    setTimeout(() => {
      removeToast(id);
    }, duration);
  }, [removeToast]);

  const triggerConfetti = useCallback(() => {
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#10b981', '#3b82f6', '#f59e0b', '#ec4899', '#8b5cf6'],
    });
  }, []);

  return (
    <ToastContext.Provider value={{ showToast, triggerConfetti }}>
      {children}
      {/* Toast Container */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 pointer-events-none max-w-sm w-full px-4">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="pointer-events-auto bg-zinc-900/95 backdrop-blur-md text-white p-4 rounded-2xl shadow-xl border border-zinc-700/60 flex items-start gap-3 relative overflow-hidden"
            >
              {/* Type Icon */}
              <div className="mt-0.5 shrink-0">
                {toast.type === 'success' && <CheckCircle2 className="h-5 w-5 text-emerald-400" />}
                {toast.type === 'error' && <AlertCircle className="h-5 w-5 text-rose-400" />}
                {toast.type === 'info' && <Info className="h-5 w-5 text-blue-400" />}
                {toast.type === 'cart' && <ShoppingCart className="h-5 w-5 text-emerald-400" />}
                {toast.type === 'wishlist' && <Heart className="h-5 w-5 text-rose-400 fill-rose-400" />}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0 pr-4">
                <p className="text-sm font-bold tracking-tight text-white leading-snug">{toast.title}</p>
                {toast.message && (
                  <p className="text-xs text-zinc-300 mt-0.5 leading-relaxed line-clamp-2">{toast.message}</p>
                )}
                {toast.action && (
                  <div className="mt-2">
                    {toast.action.link ? (
                      <Link
                        to={toast.action.link}
                        onClick={() => removeToast(toast.id)}
                        className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400 hover:text-emerald-300 underline underline-offset-2"
                      >
                        {toast.action.label} <ArrowRight className="h-3 w-3" />
                      </Link>
                    ) : (
                      <button
                        onClick={() => {
                          toast.action?.onClick?.();
                          removeToast(toast.id);
                        }}
                        className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400 hover:text-emerald-300 underline underline-offset-2"
                      >
                        {toast.action.label}
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Close Button */}
              <button
                onClick={() => removeToast(toast.id)}
                className="text-zinc-400 hover:text-white transition-colors p-1 rounded-lg hover:bg-zinc-800"
                aria-label="Dismiss notification"
              >
                <X className="h-4 w-4" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}
