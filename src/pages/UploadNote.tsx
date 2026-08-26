import React, { useState, FormEvent } from 'react';
import { UploadCloud, IndianRupee, HeartHandshake } from 'lucide-react';
import { dbService } from '../services/db';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';

export default function UploadNote() {
  const [uploadType, setUploadType] = useState<'donate' | 'sell'>('donate');
  const [title, setTitle] = useState('');
  const [grade, setGrade] = useState('');
  const [subject, setSubject] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) {
      alert("Please login to upload notes.");
      return;
    }
    
    setIsSubmitting(true);
    try {
      await dbService.addNote({
        title,
        class: grade,
        subject,
        price: uploadType === 'sell' ? Number(price) : 0,
        description,
        coverImage: 'https://images.unsplash.com/photo-1517842645767-c639042777db?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', // Using placeholder cover
        fileUrl: '', // In a real app, upload file to storage and get URL
        authorId: user.uid,
        authorName: user.displayName || 'Anonymous User',
      });
      alert("Note submitted for review successfully!");
      navigate('/library');
    } catch (err) {
      console.error(err);
      alert("Failed to submit note.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
      className="max-w-4xl mx-auto px-4 py-12"
    >
      <div className="text-center mb-12">
        <h1 className="text-4xl font-serif font-black text-zinc-900 tracking-tight mb-4">Share Your Knowledge</h1>
        <p className="text-lg text-zinc-600">Help other students by donating your notes, or sell them to earn.</p>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-zinc-200 overflow-hidden">
        <div className="p-8 sm:p-12">
          <form className="space-y-8" onSubmit={handleSubmit}>
            
            {/* Upload Type Toggle */}
            <div className="flex p-1 bg-zinc-100 rounded-2xl">
              <button
                type="button"
                onClick={() => setUploadType('donate')}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all ${
                  uploadType === 'donate' ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-500 hover:text-zinc-700'
                }`}
              >
                <HeartHandshake className="h-5 w-5" />
                Donate for Free
              </button>
              <button
                type="button"
                onClick={() => setUploadType('sell')}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all ${
                  uploadType === 'sell' ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-500 hover:text-zinc-700'
                }`}
              >
                <IndianRupee className="h-5 w-5" />
                Sell Notes
              </button>
            </div>

            {/* Form Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-900">Note Title *</label>
                <input required value={title} onChange={e => setTitle(e.target.value)} type="text" placeholder="e.g. Complete Physics Revision" className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-zinc-900 transition-all bg-zinc-50 focus:bg-white" />
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-900">Class/Grade *</label>
                <select required value={grade} onChange={e => setGrade(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-zinc-900 transition-all bg-zinc-50 focus:bg-white">
                  <option value="">Select Class</option>
                  <option value="Class 9">Class 9</option>
                  <option value="Class 10">Class 10</option>
                  <option value="Class 11">Class 11</option>
                  <option value="Class 12">Class 12</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-900">Subject *</label>
                <input required value={subject} onChange={e => setSubject(e.target.value)} type="text" placeholder="e.g. Science" className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-zinc-900 transition-all bg-zinc-50 focus:bg-white" />
              </div>

              {uploadType === 'sell' && (
                <div className="space-y-2">
                  <label className="text-sm font-bold text-zinc-900">Price (₹) *</label>
                  <input required min="5" value={price} onChange={e => setPrice(e.target.value)} type="number" placeholder="Suggested: 9 to 49" className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-zinc-900 transition-all bg-zinc-50 focus:bg-white" />
                </div>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-900">Description</label>
              <textarea value={description} onChange={e => setDescription(e.target.value)} rows={4} placeholder="What topics are covered in these notes?" className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-zinc-900 transition-all bg-zinc-50 focus:bg-white resize-none"></textarea>
            </div>

            {/* File Upload Area */}
            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-900">Upload PDF *</label>
              <div className="border-2 border-dashed border-zinc-300 rounded-2xl p-10 text-center hover:bg-zinc-50 transition-colors cursor-pointer flex flex-col items-center justify-center gap-4">
                <div className="h-16 w-16 bg-zinc-100 text-zinc-900 rounded-full flex items-center justify-center">
                  <UploadCloud className="h-8 w-8" />
                </div>
                <div>
                  <p className="font-bold text-zinc-900">Click to upload or drag and drop</p>
                  <p className="text-sm text-zinc-500 mt-1">PDF files up to 50MB (Simulation only)</p>
                </div>
              </div>
            </div>

            {/* Submit */}
            <div className="pt-6 border-t border-zinc-100">
              <button disabled={isSubmitting} type="submit" className="w-full bg-zinc-900 text-white py-4 rounded-xl font-bold text-lg hover:bg-zinc-800 transition-all shadow-md hover:shadow-xl hover:-translate-y-0.5 disabled:opacity-50">
                {isSubmitting ? 'Submitting...' : 'Submit for Review'}
              </button>
              <p className="text-center text-xs text-zinc-500 mt-4">
                All submissions are reviewed by our moderation team before being published to the marketplace.
              </p>
            </div>

          </form>
        </div>
      </div>
    </motion.div>
  );
}
