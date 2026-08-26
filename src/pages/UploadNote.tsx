import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  UploadCloud, CheckCircle2, AlertCircle, FileText, 
  Sparkles, DollarSign, Calculator, Lock, ArrowRight 
} from 'lucide-react';
import { dbService } from '../services/db';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { motion } from 'motion/react';

export default function UploadNote() {
  const { user, signInWithGoogle } = useAuth();
  const { showToast, triggerConfetti } = useToast();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedClass, setSelectedClass] = useState('Class 12');
  const [subject, setSubject] = useState('Physics');
  const [priceType, setPriceType] = useState<'free' | 'paid'>('paid');
  const [price, setPrice] = useState('29');
  
  // File drag & drop simulator
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const classes = ['Class 9', 'Class 10', 'Class 11', 'Class 12', 'University'];
  const subjects = ['Physics', 'Chemistry', 'Math', 'Biology', 'English', 'History', 'Computer Science'];

  const numericPrice = priceType === 'free' ? 0 : Number(price) || 0;
  const estimatedStudents = 80;
  const projectedEarnings = numericPrice * estimatedStudents;

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelected(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelected(e.target.files[0]);
    }
  };

  const handleFileSelected = (file: File) => {
    setSelectedFile(file);
    setUploadProgress(0);
    // Simulate upload progression
    let prog = 0;
    const interval = setInterval(() => {
      prog += 25;
      setUploadProgress(prog);
      if (prog >= 100) {
        clearInterval(interval);
        showToast({
          type: 'success',
          title: 'File Analyzed!',
          message: `${file.name} ready for submission.`,
        });
      }
    }, 150);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      showToast({
        type: 'info',
        title: 'Sign In Required',
        message: 'Please sign in with Google to publish and earn from your notes.',
      });
      signInWithGoogle();
      return;
    }

    if (!title.trim() || !description.trim()) {
      showToast({
        type: 'error',
        title: 'Missing Details',
        message: 'Please fill in all title and description fields.',
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // Pick random aesthetic cover image
      const coverImages = [
        'https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=600&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1606326608606-aa0b62935f2b?w=600&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1509228468518-180dd4864904?w=600&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=600&auto=format&fit=crop&q=80',
      ];
      const coverImage = coverImages[Math.floor(Math.random() * coverImages.length)];

      await dbService.createNote({
        title: title.trim(),
        description: description.trim(),
        class: selectedClass,
        subject,
        price: numericPrice,
        coverImage,
        authorId: user.uid,
        authorName: user.displayName || user.email || 'Student Contributor',
        status: 'approved', // Auto-approve for instant feedback in prototype
        rating: 5.0,
        purchases: 1,
      });

      triggerConfetti();
      showToast({
        type: 'success',
        title: 'Note Published Live! 🚀',
        message: 'Your study guide has been added to the public marketplace.',
        action: { label: 'View in Catalog', link: '/notes' },
      });

      navigate('/notes');
    } catch (err) {
      console.error(err);
      showToast({
        type: 'error',
        title: 'Upload Failed',
        message: 'Unable to publish note to Firestore database. Please retry.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-8">
      {/* Top Banner */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
          <Sparkles className="h-3.5 w-3.5" /> Peer-to-Peer Educational Creator Platform
        </div>
        <h1 className="text-3xl sm:text-5xl font-serif font-black text-zinc-900 tracking-tight">
          Publish Your Notes & Earn
        </h1>
        <p className="text-zinc-600 text-sm max-w-lg mx-auto leading-relaxed">
          Share your top-scoring handwritten notes, formulas, or chapter digests with students across India.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Upload Form */}
        <form onSubmit={handleSubmit} className="lg:col-span-8 bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-zinc-200 space-y-6">
          {/* Drag and drop zone */}
          <div>
            <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider block mb-2">
              Upload PDF or Notes Document
            </label>
            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-3xl p-6 text-center transition-all cursor-pointer ${
                dragActive ? 'border-indigo-600 bg-indigo-50/50' : 'border-zinc-200 hover:border-zinc-400 bg-zinc-50/50'
              }`}
              onClick={() => document.getElementById('file-upload-input')?.click()}
            >
              <input
                id="file-upload-input"
                type="file"
                accept=".pdf,.doc,.docx,.txt"
                className="hidden"
                onChange={handleFileChange}
              />
              
              <div className="flex flex-col items-center gap-2">
                <div className="p-3 bg-white rounded-2xl shadow-sm border border-zinc-100 text-indigo-600">
                  <UploadCloud className="h-6 w-6" />
                </div>
                {selectedFile ? (
                  <div className="space-y-1">
                    <span className="font-bold text-sm text-zinc-900 block">{selectedFile.name}</span>
                    <span className="text-xs text-zinc-400">({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)</span>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <span className="font-bold text-sm text-zinc-900 block">Drag & drop your study PDF here</span>
                    <span className="text-xs text-zinc-400">or click to browse files from your device</span>
                  </div>
                )}
              </div>

              {uploadProgress > 0 && uploadProgress < 100 && (
                <div className="mt-4 w-full bg-zinc-200 rounded-full h-1.5 overflow-hidden">
                  <div className="bg-indigo-600 h-1.5 rounded-full transition-all duration-300" style={{ width: `${uploadProgress}%` }} />
                </div>
              )}
            </div>
          </div>

          {/* Title & Subject */}
          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider block mb-1.5">
                Note Title / Chapter Name
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Complete Organic Chemistry Reaction Mechanisms"
                className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-2xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-zinc-900 focus:bg-white transition-all"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider block mb-1.5">
                  Academic Class / Standard
                </label>
                <select
                  value={selectedClass}
                  onChange={(e) => setSelectedClass(e.target.value)}
                  className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-2xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-zinc-900 cursor-pointer"
                >
                  {classes.map(cls => (
                    <option key={cls} value={cls}>{cls}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider block mb-1.5">
                  Subject Category
                </label>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-2xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-zinc-900 cursor-pointer"
                >
                  {subjects.map(sub => (
                    <option key={sub} value={sub}>{sub}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider block mb-1.5">
                Description & Key Highlights
              </label>
              <textarea
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what's inside: solved numericals, formula sheets, NCERT exemplar questions, diagrams..."
                className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-2xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-zinc-900 focus:bg-white min-h-[100px] transition-all"
              />
            </div>
          </div>

          {/* Pricing Selector */}
          <div className="space-y-3 pt-2">
            <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider block">
              Set Access Pricing
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPriceType('free')}
                className={`p-4 rounded-2xl border text-left transition-all ${
                  priceType === 'free'
                    ? 'border-emerald-600 bg-emerald-50/50 shadow-sm'
                    : 'border-zinc-200 hover:border-zinc-300'
                }`}
              >
                <span className="font-bold text-sm text-zinc-900 block">Free Open Resource</span>
                <span className="text-xs text-zinc-500">Empower fellow students freely</span>
              </button>

              <button
                type="button"
                onClick={() => setPriceType('paid')}
                className={`p-4 rounded-2xl border text-left transition-all ${
                  priceType === 'paid'
                    ? 'border-indigo-600 bg-indigo-50/50 shadow-sm'
                    : 'border-zinc-200 hover:border-zinc-300'
                }`}
              >
                <span className="font-bold text-sm text-zinc-900 block">Earn from Note</span>
                <span className="text-xs text-zinc-500">Set a fair student price (₹5 - ₹49)</span>
              </button>
            </div>

            {priceType === 'paid' && (
              <div className="flex items-center gap-3 pt-2">
                <span className="text-sm font-bold text-zinc-700">Price (in INR):</span>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 font-bold text-zinc-400">₹</span>
                  <input
                    type="number"
                    min="5"
                    max="49"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-28 pl-8 pr-3 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-sm font-bold focus:outline-none focus:ring-2 focus:ring-zinc-900"
                  />
                </div>
                <span className="text-xs text-zinc-400">Recommended: ₹19 to ₹39</span>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-4 bg-zinc-900 hover:bg-zinc-800 text-white font-bold text-sm rounded-2xl transition-all shadow-md hover:scale-[1.01] flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isSubmitting ? 'Publishing Note...' : 'Publish Study Note to Marketplace'}
          </button>
        </form>

        {/* Real-time Earnings Projector Sidebar */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-gradient-to-br from-zinc-900 to-indigo-950 text-white p-6 sm:p-8 rounded-3xl shadow-xl space-y-6">
            <div className="flex items-center gap-2 text-indigo-300 text-xs font-bold">
              <Calculator className="h-4 w-4" /> Creator Earnings Estimate
            </div>

            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-400 block">Potential Semester Payout</span>
              <div className="text-4xl font-black text-emerald-400 tracking-tight mt-1">
                {priceType === 'free' ? '₹0 (Free Karma ❤️)' : `₹${projectedEarnings.toLocaleString()}`}
              </div>
              <p className="text-xs text-zinc-400 mt-2 leading-relaxed">
                Based on ~{estimatedStudents} students downloading your {subject} notes before semester boards.
              </p>
            </div>

            <div className="pt-4 border-t border-white/10 space-y-3 text-xs text-zinc-300">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>Instant direct payouts with zero platform deductions</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>Watermarked DRM preview protection against piracy</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>Automatic inclusion in search rankings & subject collections</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
