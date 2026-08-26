import { useState } from 'react';
import { useCart } from '../context/CartContext';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, CreditCard, ShieldCheck, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { dbService } from '../services/db';
import { motion } from 'motion/react';

export default function Cart() {
  const { cart, removeFromCart, cartTotal, clearCart } = useCart();
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleCheckoutClick = () => {
    if (!user) {
      alert("Please login to checkout.");
      return;
    }
    setIsCheckoutModalOpen(true);
  };

  const handlePayment = async () => {
    if (!user) return;
    setIsProcessing(true);
    
    try {
      // Record all purchases in Firebase
      for (const note of cart) {
        await dbService.recordPurchase(user.uid, note);
      }
      
      alert("Payment successful! Notes added to your library.");
      clearCart();
      setIsCheckoutModalOpen(false);
      navigate('/library');
    } catch (err) {
      console.error(err);
      alert("Payment processing failed.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="max-w-5xl mx-auto px-4 py-12"
    >
      <h1 className="text-4xl font-serif font-black text-zinc-900 tracking-tight mb-8">Your Cart</h1>
      
      {cart.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl shadow-sm border border-zinc-200">
          <h2 className="text-2xl font-bold text-zinc-900 mb-2">Your cart is empty</h2>
          <p className="text-zinc-500 mb-6">Looks like you haven't added any notes yet.</p>
          <Link to="/notes" className="bg-zinc-900 text-white px-6 py-3 rounded-xl font-bold hover:bg-zinc-800 transition-all">
            Explore Notes
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {cart.map((note, index) => (
              <div key={`${note.id}-${index}`} className="flex gap-4 bg-white p-4 rounded-3xl shadow-sm border border-zinc-200">
                <img src={note.coverImage} alt={note.title} className="w-24 h-24 object-cover rounded-2xl" />
                <div className="flex-grow flex flex-col justify-between">
                  <div>
                    <h3 className="font-bold text-lg leading-tight mb-1 text-zinc-900">{note.title}</h3>
                    <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">{note.class} • {note.subject}</p>
                  </div>
                  <div className="flex justify-between items-end">
                    <span className="font-black text-zinc-900 text-lg">₹{note.price}</span>
                    <button 
                      onClick={() => note.id && removeFromCart(note.id)}
                      className="text-red-500 hover:text-red-700 p-2 rounded-full hover:bg-red-50 transition-colors"
                      aria-label="Remove from cart"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-zinc-200 h-fit">
            <h2 className="text-xl font-bold mb-4 border-b border-zinc-100 pb-4 text-zinc-900">Order Summary</h2>
            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-zinc-600">
                <span>Subtotal ({cart.length} items)</span>
                <span>₹{cartTotal}</span>
              </div>
              <div className="flex justify-between text-zinc-600">
                <span>Discount</span>
                <span>-₹0</span>
              </div>
              <div className="flex justify-between font-bold text-lg pt-4 border-t border-zinc-100">
                <span className="text-zinc-900">Total</span>
                <span className="text-zinc-900 font-black">₹{cartTotal}</span>
              </div>
            </div>
            <button 
              onClick={handleCheckoutClick}
              className="w-full bg-zinc-900 text-white py-4 rounded-xl font-bold text-lg hover:bg-zinc-800 transition-all shadow-sm hover:-translate-y-0.5"
            >
              Proceed to Checkout
            </button>
            <div className="mt-4 flex items-center justify-center gap-2 text-xs text-zinc-500 font-medium">
              <ShieldCheck className="h-4 w-4" /> Secure encrypted checkout
            </div>
          </div>
        </div>
      )}

      {/* Checkout Modal Overlay */}
      {isCheckoutModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/40 backdrop-blur-sm p-4">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl border border-zinc-200 overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-zinc-100 flex justify-between items-center bg-zinc-50/50">
              <h3 className="font-bold text-lg text-zinc-900 flex items-center gap-2">
                <CreditCard className="h-5 w-5" /> Secure Payment
              </h3>
              <button 
                onClick={() => !isProcessing && setIsCheckoutModalOpen(false)}
                className="p-2 text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 rounded-full transition-colors"
                disabled={isProcessing}
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <div className="p-6 space-y-6">
              <div className="bg-zinc-50 p-4 rounded-2xl flex justify-between items-center border border-zinc-100">
                <span className="font-medium text-zinc-600">Total Amount</span>
                <span className="font-black text-2xl text-zinc-900">₹{cartTotal}</span>
              </div>
              
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-zinc-500">Card Number (Simulated)</label>
                  <input type="text" placeholder="0000 0000 0000 0000" className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-zinc-900 bg-zinc-50 focus:bg-white transition-all font-mono" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-zinc-500">Expiry (MM/YY)</label>
                    <input type="text" placeholder="12/24" className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-zinc-900 bg-zinc-50 focus:bg-white transition-all font-mono" />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-zinc-500">CVV</label>
                    <input type="password" placeholder="***" className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-zinc-900 bg-zinc-50 focus:bg-white transition-all font-mono" />
                  </div>
                </div>
              </div>
              
              <button 
                onClick={handlePayment}
                disabled={isProcessing}
                className="w-full bg-emerald-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-emerald-700 transition-all shadow-sm disabled:opacity-50"
              >
                {isProcessing ? 'Processing...' : `Pay ₹${cartTotal}`}
              </button>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}
