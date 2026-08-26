/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import { ToastProvider } from './context/ToastContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Notes from './pages/Notes';
import NoteDetails from './pages/NoteDetails';
import AdminDashboard from './pages/AdminDashboard';
import Wishlist from './pages/Wishlist';
import Cart from './pages/Cart';
import UploadNote from './pages/UploadNote';
import MyLibrary from './pages/MyLibrary';
import AiStudyStudio from './pages/AiStudyStudio';

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <WishlistProvider>
          <ToastProvider>
            <Router>
              <div className="min-h-screen flex flex-col bg-slate-50 font-sans text-zinc-900 selection:bg-indigo-500 selection:text-white">
                <Navbar />
                <main className="flex-grow">
                  <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/notes" element={<Notes />} />
                    <Route path="/notes/:id" element={<NoteDetails />} />
                    <Route path="/ai-studio" element={<AiStudyStudio />} />
                    <Route path="/wishlist" element={<Wishlist />} />
                    <Route path="/cart" element={<Cart />} />
                    <Route path="/library" element={<MyLibrary />} />
                    <Route path="/upload" element={<UploadNote />} />
                    <Route path="/admin" element={<AdminDashboard />} />
                  </Routes>
                </main>
                <Footer />
              </div>
            </Router>
            <Analytics />
          </ToastProvider>
        </WishlistProvider>
      </CartProvider>
    </AuthProvider>
  );
}
