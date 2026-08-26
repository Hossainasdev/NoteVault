import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Trash2, CreditCard, ShieldCheck, X, Sparkles, 
  QrCode, Building2, CheckCircle2, ArrowRight, Tag
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { dbService } from '../services/db';
import { motion, AnimatePresence } from 'motion/react';

export default function Cart() {
  const { cart, removeFromCart, cartTotal, clearCart } = useCart();
  const { user, signInWithGoogle } = useAuth();
  const { showToast, triggerConfetti } = useToast();
  const navigate = useNavigate();

  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  // Promo code engine
  const [couponCode, setCouponCode] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState<number>(0);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [couponSuccess, setCouponSuccess] = useState<string | null>(null);

  // Payment method
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'netbanking'>('upi');
  const [upiId, setUpiId] = useState('student@okaxis');

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError(null);
    setCouponSuccess(null);

    const code = couponCode.trim().toUpperCase();
    if (code === 'TOPPER100') {
      setAppliedDiscount(cartTotal);
      setCouponSuccess('Coupon TOPPER100 applied! 100% Free scholarship discount.');
      triggerConfetti();
    } else if (code === 'EXAMPREP' || code === 'FIRSTFREE') {
      const discount = Math.min(20, cartTotal);
      setAppliedDiscount(discount);
      setCouponSuccess(`Coupon ${code} applied! ₹${discount} off.`);
      triggerConfetti();
    } else {
      setCouponError('Invalid coupon code. Try TOPPER100 or EXAMPREP.');
    }
  };

  const finalPayable = Math.max(0, cartTotal - appliedDiscount);

  const handleCheckoutClick = () => {
    if (!user) {
      showToast({
        type: 'info',
        title: 'Sign In Required',
        message: 'Please sign in to complete your checkout and save notes to your library.',
      });
      signInWithGoogle();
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

      triggerConfetti();
      showToast({
        type: 'success',
        title: 'Payment Successful! 🎓',
        message: `${cart.length} note(s) added to your private library.`,
        action: { label: 'Go to Library', link: '/library' },
      });

      clearCart();
      setIsCheckoutModalOpen(false);
      navigate('/library');
    } catch (err) {
      console.error(err);
      showToast({
        type: 'error',
        title: 'Checkout Error',
        message: 'Payment processing encountered an error. Please try again.',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="max-w-5xl mx-auto px-4 py-10 space-y-8"
    >
      <div className="flex items-center justify-between border-b border-zinc-200 pb-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-serif font-black text-zinc-900 tracking-tight">Your Cart</h1>
          <p className="text-sm text-zinc-500 mt-1">Review study resources before accessing your library</p>
        </div>
        {cart.length > 0 && (
          <button
            onClick={() => {
              clearCart();
              showToast({ type: 'info', title: 'Cart cleared' });
            }}
            className="text-xs font-bold text-zinc-400 hover:text-rose-600 transition-colors"
          >
            Clear All
          </button>
        )}
      </div>

      {cart.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl shadow-sm border border-zinc-200 p-8 space-y-4">
          <div className="w-16 h-16 bg-zinc-100 rounded-full flex items-center justify-center mx-auto text-zinc-400">
            <Sparkles className="h-8 w-8" />
          </div>
          <h2 className="text-2xl font-bold text-zinc-900">Your cart is currently empty</h2>
          <p className="text-xs text-zinc-500 max-w-sm mx-auto">
            Discover verified NCERT textbooks, board exam formula sheets, and top-scorer notes.
          </p>
          <Link
            to="/notes"
            className="inline-flex items-center gap-2 bg-zinc-900 text-white px-6 py-3 rounded-full font-bold text-xs hover:bg-zinc-800 transition-all shadow-sm"
          >
            Explore Catalog <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items List */}
          <div className="lg:col-span-2 space-y-4">
            {cart.map((note, index) => (
              <motion.div
                key={`${note.id}-${index}`}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="flex gap-4 bg-white p-4 rounded-3xl shadow-sm border border-zinc-200 hover:border-zinc-300 transition-all"
              >
                <img
                  src={note.coverImage}
                  alt={note.title}
                  className="w-24 h-28 object-cover rounded-2xl border border-zinc-100 shrink-0"
                />
                <div className="flex-grow flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1">
                      <span>{note.class}</span>
                      <span>•</span>
                      <span>{note.subject}</span>
                    </div>
                    <h3 className="font-bold text-base text-zinc-900 leading-snug mb-1">
                      {note.title}
                    </h3>
                    <p className="text-xs text-zinc-500 line-clamp-1">{note.authorName}</p>
                  </div>

                  <div className="flex justify-between items-center mt-3 pt-3 border-t border-zinc-50">
                    <span className="font-black text-zinc-900 text-lg">
                      {note.price === 0 ? 'Free' : `₹${note.price}`}
                    </span>
                    <button
                      onClick={() => {
                        if (note.id) removeFromCart(note.id);
                        showToast({ type: 'info', title: 'Removed from cart', message: note.title });
                      }}
                      className="text-zinc-400 hover:text-rose-600 p-2 rounded-xl hover:bg-rose-50 transition-colors flex items-center gap-1 text-xs font-semibold"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Remove
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}

            {/* Promo Code Box */}
            <div className="bg-white p-5 rounded-3xl shadow-sm border border-zinc-200">
              <form onSubmit={handleApplyCoupon} className="space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-zinc-500">
                  <Tag className="h-3.5 w-3.5 text-indigo-600" /> Have a Scholarship or Promo Code?
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    placeholder="Enter TOPPER100 or EXAMPREP"
                    className="flex-1 px-4 py-2.5 rounded-xl border border-zinc-200 text-xs font-mono font-bold focus:outline-none focus:ring-2 focus:ring-zinc-900 uppercase"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-zinc-900 text-white text-xs font-bold hover:bg-zinc-800 transition-colors"
                  >
                    Apply
                  </button>
                </div>
                {couponSuccess && <p className="text-xs font-bold text-emerald-600">{couponSuccess}</p>}
                {couponError && <p className="text-xs font-bold text-rose-600">{couponError}</p>}
              </form>
            </div>
          </div>

          {/* Order Summary Side Card */}
          <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-zinc-200 h-fit space-y-6">
            <h2 className="text-xl font-bold text-zinc-900 border-b border-zinc-100 pb-4">
              Order Summary
            </h2>

            <div className="space-y-3 text-xs font-medium text-zinc-600">
              <div className="flex justify-between">
                <span>Subtotal ({cart.length} study items)</span>
                <span className="font-bold text-zinc-900">₹{cartTotal}</span>
              </div>

              {appliedDiscount > 0 && (
                <div className="flex justify-between text-emerald-600 font-bold">
                  <span>Scholarship Discount</span>
                  <span>-₹{appliedDiscount}</span>
                </div>
              )}

              <div className="flex justify-between">
                <span>Processing & Digital Delivery</span>
                <span className="text-emerald-600 font-bold">FREE</span>
              </div>

              <div className="flex justify-between font-black text-lg pt-4 border-t border-zinc-100 text-zinc-900">
                <span>Total Amount</span>
                <span>₹{finalPayable}</span>
              </div>
            </div>

            <button
              onClick={handleCheckoutClick}
              className="w-full bg-zinc-900 text-white py-4 rounded-2xl font-bold text-sm hover:bg-zinc-800 transition-all shadow-md hover:scale-[1.02] flex items-center justify-center gap-2"
            >
              <CreditCard className="h-4 w-4" /> Proceed to Checkout
            </button>

            <div className="flex items-center justify-center gap-2 text-[11px] text-zinc-400 font-medium">
              <ShieldCheck className="h-4 w-4 text-emerald-500" /> Instant cloud delivery to your library
            </div>
          </div>
        </div>
      )}

      {/* Checkout Modal */}
      {isCheckoutModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 backdrop-blur-sm p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="bg-white w-full max-w-md rounded-3xl shadow-2xl border border-zinc-200 overflow-hidden"
          >
            <div className="p-6 border-b border-zinc-100 flex justify-between items-center bg-zinc-50/70">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-emerald-600" />
                <h3 className="font-bold text-base text-zinc-900">Secure Study Checkout</h3>
              </div>
              <button
                onClick={() => !isProcessing && setIsCheckoutModalOpen(false)}
                className="p-1.5 text-zinc-400 hover:text-zinc-900 rounded-full hover:bg-zinc-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="bg-zinc-50 p-4 rounded-2xl flex justify-between items-center border border-zinc-100">
                <div>
                  <span className="text-xs font-bold text-zinc-400 block uppercase">Total Payable</span>
                  <span className="font-black text-2xl text-zinc-900">₹{finalPayable}</span>
                </div>
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">
                  Instant Access
                </span>
              </div>

              {/* Payment Method Selector */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-400">Select Payment Method</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('upi')}
                    className={`p-3 rounded-xl border text-xs font-bold flex flex-col items-center gap-1.5 transition-all ${
                      paymentMethod === 'upi' ? 'bg-zinc-900 text-white border-zinc-900' : 'border-zinc-200 text-zinc-600 hover:bg-zinc-50'
                    }`}
                  >
                    <QrCode className="h-4 w-4" /> UPI / QR
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('card')}
                    className={`p-3 rounded-xl border text-xs font-bold flex flex-col items-center gap-1.5 transition-all ${
                      paymentMethod === 'card' ? 'bg-zinc-900 text-white border-zinc-900' : 'border-zinc-200 text-zinc-600 hover:bg-zinc-50'
                    }`}
                  >
                    <CreditCard className="h-4 w-4" /> Card
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('netbanking')}
                    className={`p-3 rounded-xl border text-xs font-bold flex flex-col items-center gap-1.5 transition-all ${
                      paymentMethod === 'netbanking' ? 'bg-zinc-900 text-white border-zinc-900' : 'border-zinc-200 text-zinc-600 hover:bg-zinc-50'
                    }`}
                  >
                    <Building2 className="h-4 w-4" /> NetBanking
                  </button>
                </div>
              </div>

              {paymentMethod === 'upi' && (
                <div className="space-y-3 bg-zinc-50 p-4 rounded-2xl border border-zinc-100">
                  <span className="text-xs font-bold text-zinc-700 block">UPI ID / Virtual Payment Address</span>
                  <input
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="yourname@okhdfcbank"
                    className="w-full px-3 py-2.5 rounded-xl border border-zinc-200 text-xs font-mono font-medium focus:outline-none focus:ring-2 focus:ring-zinc-900 bg-white"
                  />
                  <p className="text-[11px] text-zinc-400">Supports Google Pay, PhonePe, Paytm, and BHIM.</p>
                </div>
              )}

              {paymentMethod === 'card' && (
                <div className="space-y-3">
                  <div>
                    <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider block mb-1">Card Number</span>
                    <input
                      type="text"
                      placeholder="4532 •••• •••• 8821"
                      className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 text-xs font-mono bg-zinc-50"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input type="text" placeholder="MM/YY" className="px-4 py-2.5 rounded-xl border border-zinc-200 text-xs font-mono bg-zinc-50" />
                    <input type="password" placeholder="CVV" className="px-4 py-2.5 rounded-xl border border-zinc-200 text-xs font-mono bg-zinc-50" />
                  </div>
                </div>
              )}

              <button
                onClick={handlePayment}
                disabled={isProcessing}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-4 rounded-2xl font-bold text-sm transition-all shadow-md disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isProcessing ? 'Confirming Purchase...' : `Authorize & Pay ₹${finalPayable}`}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
}
