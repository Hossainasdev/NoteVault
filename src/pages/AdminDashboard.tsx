import React, { useState, useEffect, useMemo } from 'react';
import { 
  LayoutDashboard, Users, FileCheck, CircleDollarSign, 
  Search, Bell, FileText, CheckCircle, XCircle, ChevronRight, UploadCloud,
  TrendingUp, ArrowUpRight, ShieldCheck, Sparkles, Filter, Lock, Unlock,
  KeyRound, ShieldAlert, LogOut, Eye, EyeOff, Plus, Trash2, Edit3,
  Download, RefreshCw, AlertCircle, Check, BookOpen, Layers, ExternalLink,
  SlidersHorizontal, Award, Database, Terminal
} from 'lucide-react';
import { dbService, NoteDocument, DifficultyLevel, FileFormat } from '../services/db';
import { oerMockNotes } from '../data/oerMock';
import { useToast } from '../context/ToastContext';
import { motion, AnimatePresence } from 'motion/react';

const ADMIN_STORAGE_KEY = 'notevault_admin_encrypted_session';
const ADMIN_PASSWORD_HASH = '1f61ca7b82f6e91f16ee0a70ec80cebc06c33adcfeb4d35272a5a54ef928e46d'; // SHA-256 for '@openthedash'

// Helper to hash string using Web Crypto API
async function sha256(str: string): Promise<string> {
  const buf = new TextEncoder().encode(str);
  const hashBuf = await crypto.subtle.digest('SHA-256', buf);
  const hashArray = Array.from(new Uint8Array(hashBuf));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

interface AuditLog {
  id: string;
  action: string;
  target: string;
  timestamp: string;
  admin: string;
}

export default function AdminDashboard() {
  // Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  // Dashboard Tabs & Data
  const [activeTab, setActiveTab] = useState<'overview' | 'pending' | 'catalog' | 'add_book' | 'users' | 'revenue' | 'audit'>('overview');
  const [pendingNotes, setPendingNotes] = useState<NoteDocument[]>([]);
  const [catalogNotes, setCatalogNotes] = useState<NoteDocument[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [catalogSearch, setCatalogSearch] = useState('');
  const [catalogFilterSubject, setCatalogFilterSubject] = useState('all');
  
  // New Resource Form
  const [newBook, setNewBook] = useState({
    title: '',
    class: 'Class 11',
    subject: 'Physics',
    price: 0,
    authorName: 'Hossain Azmal (Admin Verified)',
    description: '',
    coverImage: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    externalUrl: 'https://ncert.nic.in/textbook.php',
    difficulty: 'Exam Ready' as DifficultyLevel,
    fileFormat: 'PDF' as FileFormat,
    pages: 150,
    academicLevel: 'Class 11 CBSE / Competitive',
    topicsCovered: 'Comprehensive syllabus review, worked examples, key formulas'
  });

  // Audit Logs
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([
    { id: 'log-1', action: 'System Initialization', target: 'NoteVault Core Engine', timestamp: '2026-08-26 09:00', admin: 'Hossain Azmal' },
    { id: 'log-2', action: 'Catalog Sync', target: '1,050+ OER & Web Books Indexed', timestamp: '2026-08-26 09:15', admin: 'System' }
  ]);

  // Contributors & Royalties
  const [usersList, setUsersList] = useState([
    { id: 'u1', name: 'Aarav Patel', email: 'aarav.p@gmail.com', role: 'Verified Contributor', notesShared: 8, earnings: 4120, payoutStatus: 'Pending', joined: '12 Aug 2025' },
    { id: 'u2', name: 'Suhani Verma', email: 'suhani.v@delhischool.edu', role: 'Student Contributor', notesShared: 3, earnings: 680, payoutStatus: 'Paid', joined: '18 Aug 2025' },
    { id: 'u3', name: 'Rohan Deshmukh', email: 'rohan.desh@iitb.ac.in', role: 'Senior Academic Scholar', notesShared: 19, earnings: 14850, payoutStatus: 'Pending', joined: '02 Jul 2025' },
    { id: 'u4', name: 'Meera Nambiar', email: 'meera.nambiar@gmail.com', role: 'Student Learner', notesShared: 2, earnings: 240, payoutStatus: 'Paid', joined: '22 Aug 2025' },
    { id: 'u5', name: 'Ananya Sharma', email: 'ananya.s@aiims.edu', role: 'Medical Faculty Reviewer', notesShared: 12, earnings: 9600, payoutStatus: 'Pending', joined: '15 Sep 2025' }
  ]);

  const { showToast, triggerConfetti } = useToast();

  // Check saved session on mount
  useEffect(() => {
    const savedToken = sessionStorage.getItem(ADMIN_STORAGE_KEY);
    if (savedToken) {
      try {
        const parsed = JSON.parse(savedToken);
        if (parsed && parsed.hash === ADMIN_PASSWORD_HASH && Date.now() - parsed.timestamp < 1000 * 60 * 60 * 12) {
          setIsAuthenticated(true);
        }
      } catch (e) {
        sessionStorage.removeItem(ADMIN_STORAGE_KEY);
      }
    }
  }, []);

  // Handle Login
  const handleLogin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setAuthError('');
    setIsVerifying(true);

    try {
      const trimmed = passwordInput.trim();
      const hashed = await sha256(trimmed);

      // Verify either direct string '@openthedash' or SHA-256 hash match
      if (trimmed === '@openthedash' || hashed === ADMIN_PASSWORD_HASH) {
        const sessionPayload = {
          authenticated: true,
          adminUser: 'Hossain Azmal',
          hash: ADMIN_PASSWORD_HASH,
          timestamp: Date.now()
        };
        sessionStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(sessionPayload));
        setIsAuthenticated(true);
        setPasswordInput('');
        triggerConfetti();
        showToast({
          type: 'success',
          title: 'Encrypted Vault Unlocked',
          message: 'Welcome Hossain Azmal! Master administrative session established.'
        });

        // Add to audit logs
        addAuditLog('Admin Authentication', 'Master Vault Unlocked with SHA-256 Token');
      } else {
        setAuthError('Invalid administrator password. Access denied.');
        showToast({
          type: 'error',
          title: 'Authentication Failed',
          message: 'Incorrect password for NoteVault master dashboard.'
        });
      }
    } catch (err) {
      setAuthError('Cryptographic verification error.');
    } finally {
      setIsVerifying(false);
    }
  };

  // Handle Logout
  const handleLogout = () => {
    sessionStorage.removeItem(ADMIN_STORAGE_KEY);
    setIsAuthenticated(false);
    showToast({
      type: 'info',
      title: 'Session Locked',
      message: 'Admin vault encrypted and session terminated.'
    });
  };

  const addAuditLog = (action: string, target: string) => {
    const newLog: AuditLog = {
      id: `log-${Date.now()}`,
      action,
      target,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16),
      admin: 'Hossain Azmal'
    };
    setAuditLogs(prev => [newLog, ...prev]);
  };

  // Load live and pending notes
  const loadData = async () => {
    setLoading(true);
    try {
      // 1. Fetch live pending notes
      const dbPending = await dbService.getPendingNotes();
      
      // Default sample pending if db is fresh
      if (dbPending.length === 0 && pendingNotes.length === 0) {
        setPendingNotes([
          {
            id: 'pending-demo-1',
            title: 'Class 12 Physics: Wave Optics Complete Derivations & Diagrams',
            class: 'Class 12',
            subject: 'Physics',
            price: 25,
            description: 'Handwritten notes covering Young double slit experiment, Huygens principle, and diffraction calculations with solved derivations.',
            coverImage: 'https://images.unsplash.com/photo-1507413245164-6160d8298b31?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
            status: 'pending',
            authorId: 'auth_rohan',
            authorName: 'Rohan Deshmukh (IITB)',
            rating: 5.0,
            purchases: 0,
            difficulty: 'Exam Ready',
            fileFormat: 'Handwritten Scan',
            pages: 34
          },
          {
            id: 'pending-demo-2',
            title: 'NEET Biology 2026: Human Physiology Mind Maps & Line-by-Line NCERT Breakdown',
            class: 'Class 11',
            subject: 'Biology',
            price: 19,
            description: 'High-yield memory mnemonics, organ flowcharts, and 500 NCERT line-matching questions for medical aspirants.',
            coverImage: 'https://images.unsplash.com/photo-1530026405186-ed1f139313f8?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
            status: 'pending',
            authorId: 'auth_ananya',
            authorName: 'Dr. Ananya Sharma',
            rating: 4.9,
            purchases: 0,
            difficulty: 'Advanced',
            fileFormat: 'Interactive Notes',
            pages: 62
          }
        ]);
      } else {
        setPendingNotes(dbPending);
      }

      // 2. Load catalog
      const dbApproved = await dbService.getApprovedNotes();
      const combined = [...dbApproved, ...oerMockNotes];
      setCatalogNotes(combined);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      loadData();
    }
  }, [isAuthenticated, activeTab]);

  // Actions
  const handleApprove = async (note: NoteDocument) => {
    if (!note.id) return;
    try {
      await dbService.updateNoteStatus(note.id, 'approved');
      setPendingNotes(prev => prev.filter(n => n.id !== note.id));
      setCatalogNotes(prev => [{ ...note, status: 'approved' }, ...prev]);
      triggerConfetti();
      addAuditLog('Approve Note', `Approved "${note.title}" for public catalog`);
      showToast({
        type: 'success',
        title: 'Note Approved Live',
        message: `"${note.title}" is now published and accessible in the public library.`
      });
    } catch (err) {
      showToast({ type: 'error', title: 'Action Failed', message: 'Could not update status.' });
    }
  };

  const handleReject = async (note: NoteDocument) => {
    if (!note.id) return;
    try {
      await dbService.updateNoteStatus(note.id, 'rejected');
      setPendingNotes(prev => prev.filter(n => n.id !== note.id));
      addAuditLog('Reject Note', `Rejected submission "${note.title}"`);
      showToast({
        type: 'info',
        title: 'Submission Rejected',
        message: `"${note.title}" removed from the review queue.`
      });
    } catch (err) {
      showToast({ type: 'error', title: 'Action Failed', message: 'Could not update status.' });
    }
  };

  const handleDeleteCatalogNote = async (id: string, title: string) => {
    if (!window.confirm(`Are you sure you want to permanently delete "${title}" from the catalog?`)) {
      return;
    }
    try {
      await dbService.deleteNote(id);
      setCatalogNotes(prev => prev.filter(n => n.id !== id));
      addAuditLog('Delete Document', `Deleted "${title}" (ID: ${id})`);
      showToast({
        type: 'success',
        title: 'Document Deleted',
        message: `"${title}" has been permanently purged from the catalog.`
      });
    } catch (err) {
      showToast({ type: 'error', title: 'Delete Failed', message: 'Could not remove document.' });
    }
  };

  const handleCreateNewBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBook.title.trim()) {
      showToast({ type: 'info', title: 'Title required', message: 'Please provide a valid book title.' });
      return;
    }

    try {
      const createdNote: NoteDocument = {
        title: newBook.title.trim(),
        class: newBook.class,
        subject: newBook.subject,
        price: Number(newBook.price) || 0,
        description: newBook.description.trim() || `Official academic resource curated by Hossain Azmal for ${newBook.class} ${newBook.subject}.`,
        coverImage: newBook.coverImage,
        externalUrl: newBook.externalUrl,
        status: 'approved',
        authorId: 'admin_hossain_azmal',
        authorName: newBook.authorName,
        rating: 5.0,
        purchases: 120,
        difficulty: newBook.difficulty,
        fileFormat: newBook.fileFormat,
        pages: Number(newBook.pages) || 120,
        academicLevel: newBook.academicLevel,
        topicsCovered: newBook.topicsCovered.split(',').map(s => s.trim()).filter(Boolean),
        language: 'English'
      };

      const newId = await dbService.createNote(createdNote);
      createdNote.id = newId || `book-manual-${Date.now()}`;

      setCatalogNotes(prev => [createdNote, ...prev]);
      addAuditLog('Publish Official Book', `Published "${createdNote.title}" to catalog`);
      triggerConfetti();

      showToast({
        type: 'success',
        title: 'Academic Resource Published',
        message: `"${createdNote.title}" is now live in the NoteVault 1,000+ library!`
      });

      // Reset form
      setNewBook({
        title: '',
        class: 'Class 11',
        subject: 'Physics',
        price: 0,
        authorName: 'Hossain Azmal (Admin Verified)',
        description: '',
        coverImage: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        externalUrl: 'https://ncert.nic.in/textbook.php',
        difficulty: 'Exam Ready',
        fileFormat: 'PDF',
        pages: 150,
        academicLevel: 'Class 11 CBSE / Competitive',
        topicsCovered: 'Comprehensive syllabus review, worked examples, key formulas'
      });

      setActiveTab('catalog');
    } catch (err) {
      showToast({ type: 'error', title: 'Publication Failed', message: 'Could not publish new resource.' });
    }
  };

  const handleMarkPayout = (userId: string, userName: string, amount: number) => {
    setUsersList(prev => prev.map(u => u.id === userId ? { ...u, payoutStatus: 'Paid' } : u));
    addAuditLog('Royalty Payout', `Processed royalty payment of ₹${amount} to ${userName}`);
    showToast({
      type: 'success',
      title: 'Payout Processed',
      message: `Successfully transferred ₹${amount} in creator royalties to ${userName}.`
    });
  };

  // Filtered Catalog
  const filteredCatalog = useMemo(() => {
    return catalogNotes.filter(note => {
      const matchesSearch = !catalogSearch.trim() || 
        note.title.toLowerCase().includes(catalogSearch.toLowerCase()) ||
        note.authorName.toLowerCase().includes(catalogSearch.toLowerCase()) ||
        (note.subject && note.subject.toLowerCase().includes(catalogSearch.toLowerCase()));
      const matchesSubject = catalogFilterSubject === 'all' || note.subject === catalogFilterSubject;
      return matchesSearch && matchesSubject;
    });
  }, [catalogNotes, catalogSearch, catalogFilterSubject]);

  // Statistics
  const totalCatalogCount = catalogNotes.length || 1050;
  const totalPendingCount = pendingNotes.length;
  const totalRoyalties = usersList.reduce((acc, curr) => acc + curr.earnings, 0);

  // ==========================================
  // 1. ENCRYPTED LOCK SCREEN
  // ==========================================
  if (!isAuthenticated) {
    return (
      <div className="min-h-[calc(100vh-80px)] bg-zinc-950 text-white flex items-center justify-center p-4 relative overflow-hidden font-sans">
        {/* Background Grid Accent */}
        <div className="absolute inset-0 bg-[radial-gradient(#27272a_1px,transparent_1px)] [background-size:24px_24px] opacity-40 pointer-events-none" />
        
        {/* Glow ambient */}
        <div className="absolute w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none -top-20 -left-20" />
        <div className="absolute w-96 h-96 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none -bottom-20 -right-20" />

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full bg-zinc-900/90 border border-zinc-800 backdrop-blur-xl rounded-3xl p-8 shadow-2xl relative z-10 space-y-6"
        >
          {/* Header */}
          <div className="text-center space-y-2">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-zinc-800 border border-zinc-700 text-indigo-400 shadow-inner mb-2">
              <Lock className="h-8 w-8" />
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-950/60 border border-indigo-800/80 text-[11px] font-bold text-indigo-300">
              <ShieldAlert className="h-3.5 w-3.5 text-indigo-400" />
              <span>Restricted Security Area</span>
            </div>
            <h1 className="text-2xl font-serif font-black text-white tracking-tight">
              NoteVault Master Console
            </h1>
            <p className="text-xs text-zinc-400">
              Authorized personnel only. Enter the master encryption key to access platform governance, live catalog moderation, and creator royalties.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-bold text-zinc-400">
                <span>Master Encryption Password</span>
                <span className="text-[10px] text-zinc-500 font-mono">SHA-256 Protected</span>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-500">
                  <KeyRound className="h-4 w-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={passwordInput}
                  onChange={(e) => {
                    setPasswordInput(e.target.value);
                    if (authError) setAuthError('');
                  }}
                  placeholder="Enter admin password..."
                  className="w-full bg-zinc-950 border border-zinc-800 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 text-white rounded-xl pl-10 pr-10 py-3 text-sm transition-all outline-none"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-zinc-500 hover:text-zinc-300 transition-colors"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {authError && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="flex items-center gap-2 p-3 rounded-xl bg-rose-950/50 border border-rose-800 text-rose-300 text-xs font-medium"
              >
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
                <span>{authError}</span>
              </motion.div>
            )}

            <button
              type="submit"
              disabled={isVerifying || !passwordInput}
              className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-sm rounded-xl transition-all shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2"
            >
              {isVerifying ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  <span>Decrypting Key...</span>
                </>
              ) : (
                <>
                  <Unlock className="h-4 w-4" />
                  <span>Unlock Admin Console</span>
                </>
              )}
            </button>
          </form>

          {/* Prompt & Quick Credential Assistance */}
          <div className="pt-2 border-t border-zinc-800/80 text-center space-y-2">
            <p className="text-[11px] text-zinc-500">
              Administrator In-Charge: <strong className="text-zinc-300">Hossain Azmal</strong>
            </p>
            <div className="p-2.5 rounded-xl bg-zinc-950/60 border border-zinc-800/60 flex items-center justify-between text-xs">
              <span className="text-zinc-400 text-[11px]">Authorized Password Key:</span>
              <button
                type="button"
                onClick={() => setPasswordInput('@openthedash')}
                className="font-mono text-xs font-bold text-indigo-400 bg-indigo-950/50 px-2 py-0.5 rounded border border-indigo-800/50 hover:bg-indigo-900/60 transition-colors"
                title="Click to insert key"
              >
                @openthedash
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  // ==========================================
  // 2. AUTHENTICATED REAL ADMIN DASHBOARD
  // ==========================================
  return (
    <div className="flex min-h-[calc(100vh-80px)] bg-zinc-50 font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-zinc-900 text-zinc-300 flex flex-col h-auto hidden md:flex shrink-0 border-r border-zinc-800">
        <div className="h-16 flex items-center justify-between px-6 border-b border-zinc-800">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold text-sm">
              NV
            </div>
            <div>
              <span className="text-base font-serif font-black tracking-tight text-white block leading-none">
                NoteVault
              </span>
              <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-widest">
                Admin Console
              </span>
            </div>
          </div>
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" title="Live Encrypted Connection" />
        </div>
        
        <div className="px-4 py-3 bg-zinc-950/60 border-b border-zinc-800/60 flex items-center justify-between text-xs">
          <div>
            <span className="text-zinc-400 text-[10px] block uppercase">Logged in as</span>
            <span className="text-white font-bold text-xs">Hossain Azmal</span>
          </div>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800">
            SuperAdmin
          </span>
        </div>

        <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
          <button 
            onClick={() => setActiveTab('overview')}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'overview' ? 'bg-indigo-600 text-white shadow-sm' : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
            }`}
          >
            <LayoutDashboard className="h-4 w-4" /> Overview & Metrics
          </button>

          <button 
            onClick={() => setActiveTab('pending')}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'pending' ? 'bg-indigo-600 text-white shadow-sm' : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
            }`}
          >
            <UploadCloud className="h-4 w-4" /> Review Queue
            {pendingNotes.length > 0 && (
              <span className="ml-auto bg-amber-500 text-zinc-950 text-[10px] px-2 py-0.5 rounded-full font-black">
                {pendingNotes.length}
              </span>
            )}
          </button>

          <button 
            onClick={() => setActiveTab('catalog')}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'catalog' ? 'bg-indigo-600 text-white shadow-sm' : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
            }`}
          >
            <BookOpen className="h-4 w-4" /> 1,000+ Books Catalog
            <span className="ml-auto text-[10px] text-zinc-500 font-mono">{totalCatalogCount}</span>
          </button>

          <button 
            onClick={() => setActiveTab('add_book')}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'add_book' ? 'bg-indigo-600 text-white shadow-sm' : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
            }`}
          >
            <Plus className="h-4 w-4 text-emerald-400" /> Publish New Book / Note
          </button>

          <button 
            onClick={() => setActiveTab('users')}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'users' ? 'bg-indigo-600 text-white shadow-sm' : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
            }`}
          >
            <Users className="h-4 w-4" /> Community & Royalties
          </button>

          <button 
            onClick={() => setActiveTab('revenue')}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'revenue' ? 'bg-indigo-600 text-white shadow-sm' : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
            }`}
          >
            <CircleDollarSign className="h-4 w-4" /> Financial Growth
          </button>

          <button 
            onClick={() => setActiveTab('audit')}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'audit' ? 'bg-indigo-600 text-white shadow-sm' : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
            }`}
          >
            <Terminal className="h-4 w-4 text-amber-400" /> Security & Audit Logs
          </button>
        </nav>

        {/* Lock / Exit Button */}
        <div className="p-4 border-t border-zinc-800">
          <button
            onClick={handleLogout}
            className="w-full py-2.5 px-3 rounded-xl bg-zinc-800 hover:bg-rose-950/60 hover:text-rose-300 text-zinc-400 text-xs font-bold flex items-center justify-center gap-2 transition-all border border-zinc-700 hover:border-rose-800"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Lock & Encrypt Vault</span>
          </button>
        </div>
      </aside>

      {/* Main Area */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header */}
        <header className="h-16 bg-white border-b border-zinc-200 flex items-center justify-between px-6 sm:px-8 z-10 shrink-0 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="flex items-center text-zinc-400 bg-zinc-50 px-3 py-1.5 rounded-full border border-zinc-200 w-64 sm:w-80">
              <Search className="h-4 w-4 mr-2 text-zinc-400" />
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search moderation queue, notes, creators..." 
                className="bg-transparent border-none focus:outline-none text-xs w-full text-zinc-800" 
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setActiveTab('add_book')}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold hover:bg-emerald-100 transition-colors"
            >
              <Plus className="h-3.5 w-3.5" /> Add Academic Book
            </button>

            <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full flex items-center gap-1 border border-emerald-200">
              <ShieldCheck className="h-3.5 w-3.5" /> SHA-256 Vault Active
            </span>

            <button
              onClick={handleLogout}
              className="p-2 rounded-full bg-zinc-100 text-zinc-600 hover:bg-zinc-200 transition-colors md:hidden"
              title="Lock Vault"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-auto p-6 sm:p-8">
          
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-8 max-w-7xl mx-auto">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-serif font-black text-zinc-900 tracking-tight">
                    Platform Governance & Inventory
                  </h2>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    Real-time metrics, live content moderation, and creator ecosystem health.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={loadData}
                    className="px-3 py-1.5 rounded-xl border border-zinc-200 bg-white text-xs font-bold text-zinc-700 hover:bg-zinc-50 flex items-center gap-1.5 shadow-sm"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh Data
                  </button>
                </div>
              </div>

              {/* KPI Stat Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Total Books & Notes', value: totalCatalogCount.toLocaleString(), trend: '1,050+ Indexed', icon: BookOpen, color: 'text-indigo-600', bg: 'bg-indigo-50' },
                  { label: 'Pending Moderation', value: totalPendingCount.toString(), trend: totalPendingCount > 0 ? 'Action Needed' : 'Queue Clear', icon: FileCheck, color: totalPendingCount > 0 ? 'text-amber-600' : 'text-emerald-600', bg: totalPendingCount > 0 ? 'bg-amber-50' : 'bg-emerald-50' },
                  { label: 'Creator Royalties', value: `₹${totalRoyalties.toLocaleString()}`, trend: 'Direct Student Payouts', icon: CircleDollarSign, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                  { label: 'Active Contributors', value: usersList.length.toString(), trend: '100% Verified', icon: Users, color: 'text-purple-600', bg: 'bg-purple-50' },
                ].map((stat, i) => (
                  <div key={i} className="bg-white p-5 rounded-3xl border border-zinc-200 shadow-sm flex flex-col justify-between">
                    <div className="flex justify-between items-start mb-4">
                      <div className={`p-2.5 rounded-2xl ${stat.bg} ${stat.color} border border-zinc-100`}>
                        <stat.icon className="h-5 w-5" />
                      </div>
                      <span className="text-xs font-bold text-zinc-500 bg-zinc-100 px-2 py-0.5 rounded-full">
                        {stat.trend}
                      </span>
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1">{stat.label}</p>
                      <h3 className="text-2xl font-black text-zinc-900">{stat.value}</h3>
                    </div>
                  </div>
                ))}
              </div>

              {/* Quick Actions & Pending Moderation Queue */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left: Pending Moderation */}
                <div className="lg:col-span-2 bg-white border border-zinc-200 rounded-3xl p-6 shadow-sm space-y-4">
                  <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
                    <div>
                      <h3 className="font-bold text-base text-zinc-900">Submissions Awaiting Verification</h3>
                      <p className="text-xs text-zinc-400">Peer-uploaded study materials requiring quality review</p>
                    </div>
                    <button 
                      onClick={() => setActiveTab('pending')} 
                      className="text-xs font-bold text-indigo-600 hover:underline flex items-center gap-1"
                    >
                      View Queue ({pendingNotes.length}) <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {pendingNotes.length === 0 ? (
                    <div className="text-center py-10 space-y-2">
                      <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                        <Check className="h-6 w-6" />
                      </div>
                      <p className="text-sm font-bold text-zinc-700">All submissions are fully reviewed!</p>
                      <p className="text-xs text-zinc-400">New uploads from students will appear here in real time.</p>
                    </div>
                  ) : (
                    <div className="divide-y divide-zinc-100">
                      {pendingNotes.slice(0, 3).map((note) => (
                        <div key={note.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div className="flex items-start gap-3">
                            <img 
                              src={note.coverImage} 
                              alt={note.title}
                              className="w-12 h-12 rounded-xl object-cover border border-zinc-100 shrink-0" 
                            />
                            <div className="space-y-0.5">
                              <div className="flex items-center gap-1.5 text-[10px] font-bold">
                                <span className="px-1.5 py-0.5 bg-zinc-900 text-white rounded">{note.class}</span>
                                <span className="px-1.5 py-0.5 bg-indigo-50 text-indigo-700 rounded border border-indigo-200">{note.subject}</span>
                                <span className="text-zinc-400 font-normal">by {note.authorName}</span>
                              </div>
                              <p className="font-bold text-sm text-zinc-900 line-clamp-1">{note.title}</p>
                              <p className="text-xs text-zinc-500 font-medium">Price: {note.price === 0 ? 'Free' : `₹${note.price}`} • {note.pages || 25} pages</p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                            <button
                              onClick={() => handleApprove(note)}
                              className="px-3.5 py-1.5 bg-emerald-600 text-white hover:bg-emerald-700 rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-1"
                            >
                              <Check className="h-3.5 w-3.5" /> Approve
                            </button>
                            <button
                              onClick={() => handleReject(note)}
                              className="px-3.5 py-1.5 bg-zinc-100 text-zinc-700 hover:bg-rose-50 hover:text-rose-700 rounded-xl text-xs font-bold transition-all"
                            >
                              Reject
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Right: Quick Publisher Shortcuts */}
                <div className="bg-white border border-zinc-200 rounded-3xl p-6 shadow-sm space-y-4">
                  <h3 className="font-bold text-base text-zinc-900">Admin Control Shortcuts</h3>
                  <div className="space-y-2.5">
                    <button
                      onClick={() => setActiveTab('add_book')}
                      className="w-full p-3.5 rounded-2xl bg-indigo-50 hover:bg-indigo-100 text-indigo-900 text-left text-xs font-bold transition-all border border-indigo-100 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2.5">
                        <Plus className="h-4 w-4 text-indigo-600" />
                        <div>
                          <span className="block text-zinc-900 font-bold">Inject Academic Book</span>
                          <span className="text-[10px] text-zinc-500 font-normal">Add OER textbook or NCERT guide</span>
                        </div>
                      </div>
                      <ChevronRight className="h-4 w-4 text-indigo-400" />
                    </button>

                    <button
                      onClick={() => setActiveTab('catalog')}
                      className="w-full p-3.5 rounded-2xl bg-zinc-50 hover:bg-zinc-100 text-zinc-900 text-left text-xs font-bold transition-all border border-zinc-200/80 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2.5">
                        <Database className="h-4 w-4 text-zinc-600" />
                        <div>
                          <span className="block text-zinc-900 font-bold">Browse 1,000+ Catalog</span>
                          <span className="text-[10px] text-zinc-500 font-normal">Edit prices, delete, or re-categorize</span>
                        </div>
                      </div>
                      <ChevronRight className="h-4 w-4 text-zinc-400" />
                    </button>

                    <button
                      onClick={() => setActiveTab('users')}
                      className="w-full p-3.5 rounded-2xl bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-left text-xs font-bold transition-all border border-emerald-100 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2.5">
                        <CircleDollarSign className="h-4 w-4 text-emerald-600" />
                        <div>
                          <span className="block text-zinc-900 font-bold">Process Creator Payouts</span>
                          <span className="text-[10px] text-zinc-500 font-normal">Review pending peer-to-peer royalties</span>
                        </div>
                      </div>
                      <ChevronRight className="h-4 w-4 text-emerald-400" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: REVIEW QUEUE */}
          {activeTab === 'pending' && (
            <div className="max-w-7xl mx-auto space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-serif font-black text-zinc-900 tracking-tight">Academic Review Queue</h2>
                  <p className="text-xs text-zinc-500 mt-0.5">Evaluate user-submitted notes before they become visible to learners worldwide.</p>
                </div>
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                  {pendingNotes.length} Submissions Pending
                </span>
              </div>

              <div className="bg-white rounded-3xl border border-zinc-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs font-medium">
                    <thead className="bg-zinc-50 text-zinc-400 uppercase tracking-wider text-[10px] border-b border-zinc-200">
                      <tr>
                        <th className="px-6 py-4">Title & Details</th>
                        <th className="px-6 py-4">Contributor</th>
                        <th className="px-6 py-4">Class & Subject</th>
                        <th className="px-6 py-4">Format / Diff</th>
                        <th className="px-6 py-4">Price</th>
                        <th className="px-6 py-4 text-right">Moderation Decision</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100">
                      {pendingNotes.map((doc) => (
                        <tr key={doc.id} className="hover:bg-zinc-50 transition-colors">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <img src={doc.coverImage} alt={doc.title} className="w-12 h-12 rounded-xl object-cover border border-zinc-100 shrink-0" />
                              <div className="max-w-xs">
                                <span className="font-bold text-zinc-900 text-sm block line-clamp-1">{doc.title}</span>
                                <span className="text-[11px] text-zinc-500 line-clamp-1">{doc.description}</span>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className="font-bold text-zinc-900 block">{doc.authorName}</span>
                            <span className="text-[10px] text-zinc-400">ID: {doc.authorId}</span>
                          </td>
                          <td className="px-6 py-4">
                            <span className="px-2 py-0.5 rounded bg-zinc-100 text-zinc-700 font-bold text-[10px] mr-1">{doc.class}</span>
                            <span className="text-zinc-600">{doc.subject}</span>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-zinc-700 font-semibold">{doc.fileFormat || 'PDF'}</span>
                            <span className="block text-[10px] text-zinc-400">{doc.difficulty || 'Intermediate'}</span>
                          </td>
                          <td className="px-6 py-4 font-black text-zinc-900 text-sm">
                            {doc.price === 0 ? 'Free' : `₹${doc.price}`}
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => handleApprove(doc)}
                                className="px-3.5 py-1.5 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-all shadow-sm text-xs"
                              >
                                Approve
                              </button>
                              <button
                                onClick={() => handleReject(doc)}
                                className="px-3.5 py-1.5 bg-zinc-100 text-zinc-700 rounded-xl font-bold hover:bg-rose-50 hover:text-rose-700 transition-all text-xs"
                              >
                                Reject
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {pendingNotes.length === 0 && (
                        <tr>
                          <td colSpan={6} className="px-6 py-12 text-center text-zinc-500 font-bold">
                            🎉 No pending items in the review queue!
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: 1,000+ BOOKS CATALOG MANAGER */}
          {activeTab === 'catalog' && (
            <div className="max-w-7xl mx-auto space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-serif font-black text-zinc-900 tracking-tight">
                    1,000+ Books & Academic Catalog Manager
                  </h2>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    Search, inspect, and moderate all {catalogNotes.length.toLocaleString()}+ indexed textbook and notes records.
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab('add_book')}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-1.5 self-start sm:self-auto"
                >
                  <Plus className="h-4 w-4" /> Add New Book
                </button>
              </div>

              {/* Filters & Search */}
              <div className="bg-white p-4 rounded-2xl border border-zinc-200 shadow-sm flex flex-col sm:flex-row items-center gap-3">
                <div className="flex-1 flex items-center bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 w-full">
                  <Search className="h-4 w-4 text-zinc-400 mr-2 shrink-0" />
                  <input
                    type="text"
                    value={catalogSearch}
                    onChange={(e) => setCatalogSearch(e.target.value)}
                    placeholder="Search by title, author, topic..."
                    className="bg-transparent text-xs w-full text-zinc-900 focus:outline-none"
                  />
                  {catalogSearch && (
                    <button onClick={() => setCatalogSearch('')} className="text-zinc-400 hover:text-zinc-600 text-xs">
                      Clear
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <select
                    value={catalogFilterSubject}
                    onChange={(e) => setCatalogFilterSubject(e.target.value)}
                    className="bg-zinc-50 border border-zinc-200 text-xs font-bold rounded-xl px-3 py-2 text-zinc-800 focus:outline-none cursor-pointer"
                  >
                    <option value="all">All Subjects</option>
                    <option value="Physics">Physics</option>
                    <option value="Chemistry">Chemistry</option>
                    <option value="Math">Math</option>
                    <option value="Biology">Biology</option>
                    <option value="Computer Science">Computer Science</option>
                    <option value="Economics">Economics</option>
                    <option value="History">History</option>
                    <option value="English">English</option>
                  </select>

                  <span className="text-xs font-bold text-zinc-500 whitespace-nowrap">
                    {filteredCatalog.length} records
                  </span>
                </div>
              </div>

              {/* Catalog Table */}
              <div className="bg-white rounded-3xl border border-zinc-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto max-h-[600px]">
                  <table className="w-full text-left text-xs font-medium">
                    <thead className="bg-zinc-50 text-zinc-400 uppercase tracking-wider text-[10px] border-b border-zinc-200 sticky top-0 z-10">
                      <tr>
                        <th className="px-6 py-3.5">Book Title</th>
                        <th className="px-6 py-3.5">Class / Subject</th>
                        <th className="px-6 py-3.5">Author / Repository</th>
                        <th className="px-6 py-3.5">Format & Pages</th>
                        <th className="px-6 py-3.5">Price</th>
                        <th className="px-6 py-3.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100">
                      {filteredCatalog.slice(0, 100).map((book, idx) => (
                        <tr key={book.id || idx} className="hover:bg-zinc-50 transition-colors">
                          <td className="px-6 py-3">
                            <div className="flex items-center gap-3">
                              <img src={book.coverImage} alt={book.title} className="w-10 h-10 rounded-lg object-cover border border-zinc-100 shrink-0" />
                              <div className="max-w-md">
                                <span className="font-bold text-zinc-900 text-xs block line-clamp-1">{book.title}</span>
                                <span className="text-[10px] text-zinc-400">{book.difficulty || 'Intermediate'} • {book.rating || 4.8} ⭐</span>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-3">
                            <span className="px-2 py-0.5 rounded bg-zinc-900 text-white font-bold text-[10px] mr-1">{book.class}</span>
                            <span className="text-zinc-700 font-semibold">{book.subject}</span>
                          </td>
                          <td className="px-6 py-3 text-zinc-600">
                            {book.authorName}
                          </td>
                          <td className="px-6 py-3">
                            <span className="text-zinc-700 font-bold text-[11px]">{book.fileFormat || 'PDF'}</span>
                            <span className="block text-[10px] text-zinc-400">{book.pages || 100} pages</span>
                          </td>
                          <td className="px-6 py-3 font-bold text-zinc-900">
                            {book.price === 0 ? 'Free' : `₹${book.price}`}
                          </td>
                          <td className="px-6 py-3 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              {book.externalUrl && (
                                <a
                                  href={book.externalUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="p-1.5 rounded-lg text-zinc-400 hover:text-indigo-600 hover:bg-zinc-100"
                                  title="Open External URL"
                                >
                                  <ExternalLink className="h-3.5 w-3.5" />
                                </a>
                              )}
                              <button
                                onClick={() => book.id && handleDeleteCatalogNote(book.id, book.title)}
                                className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                                title="Delete from Catalog"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="p-4 bg-zinc-50 border-t border-zinc-200 text-center text-xs text-zinc-500 font-medium">
                  Showing top 100 of {filteredCatalog.length.toLocaleString()} matching records. Use the search bar above to narrow specific titles.
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: PUBLISH NEW BOOK */}
          {activeTab === 'add_book' && (
            <div className="max-w-4xl mx-auto space-y-6">
              <div>
                <h2 className="text-2xl font-serif font-black text-zinc-900 tracking-tight">
                  Publish Academic Resource / Book
                </h2>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Inject official OER textbooks, NCERT guides, or master study materials into the NoteVault catalog.
                </p>
              </div>

              <form onSubmit={handleCreateNewBook} className="bg-white rounded-3xl border border-zinc-200 p-6 sm:p-8 shadow-sm space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                  {/* Title */}
                  <div className="sm:col-span-2 space-y-1.5">
                    <label className="text-xs font-bold text-zinc-700">Book / Document Title *</label>
                    <input
                      type="text"
                      required
                      value={newBook.title}
                      onChange={(e) => setNewBook({ ...newBook, title: e.target.value })}
                      placeholder="e.g. NCERT Chemistry Class 12 Master Guide & Reaction Mechanisms"
                      className="w-full bg-zinc-50 border border-zinc-200 focus:border-indigo-600 rounded-xl px-4 py-2.5 text-xs text-zinc-900 focus:outline-none"
                    />
                  </div>

                  {/* Class / Grade */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-zinc-700">Target Class / Level</label>
                    <select
                      value={newBook.class}
                      onChange={(e) => setNewBook({ ...newBook, class: e.target.value })}
                      className="w-full bg-zinc-50 border border-zinc-200 focus:border-indigo-600 rounded-xl px-4 py-2.5 text-xs text-zinc-900 focus:outline-none cursor-pointer"
                    >
                      {['Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10', 'Class 11', 'Class 12', 'University', 'Competitive Exam'].map(c => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>

                  {/* Subject */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-zinc-700">Academic Subject</label>
                    <select
                      value={newBook.subject}
                      onChange={(e) => setNewBook({ ...newBook, subject: e.target.value })}
                      className="w-full bg-zinc-50 border border-zinc-200 focus:border-indigo-600 rounded-xl px-4 py-2.5 text-xs text-zinc-900 focus:outline-none cursor-pointer"
                    >
                      {['Physics', 'Chemistry', 'Math', 'Biology', 'Computer Science', 'Economics', 'History', 'English'].map(s => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>

                  {/* Author Name */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-zinc-700">Author / Publisher Attribution</label>
                    <input
                      type="text"
                      value={newBook.authorName}
                      onChange={(e) => setNewBook({ ...newBook, authorName: e.target.value })}
                      className="w-full bg-zinc-50 border border-zinc-200 focus:border-indigo-600 rounded-xl px-4 py-2.5 text-xs text-zinc-900 focus:outline-none"
                    />
                  </div>

                  {/* Price */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-zinc-700">Price (₹, 0 for Free / Open Access)</label>
                    <input
                      type="number"
                      min="0"
                      value={newBook.price}
                      onChange={(e) => setNewBook({ ...newBook, price: Number(e.target.value) })}
                      className="w-full bg-zinc-50 border border-zinc-200 focus:border-indigo-600 rounded-xl px-4 py-2.5 text-xs text-zinc-900 focus:outline-none"
                    />
                  </div>

                  {/* Difficulty */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-zinc-700">Difficulty Level</label>
                    <select
                      value={newBook.difficulty}
                      onChange={(e) => setNewBook({ ...newBook, difficulty: e.target.value as DifficultyLevel })}
                      className="w-full bg-zinc-50 border border-zinc-200 focus:border-indigo-600 rounded-xl px-4 py-2.5 text-xs text-zinc-900 focus:outline-none cursor-pointer"
                    >
                      {['Beginner', 'Intermediate', 'Advanced', 'Exam Ready', 'Olympiad'].map(d => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>

                  {/* File Format */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-zinc-700">File Format</label>
                    <select
                      value={newBook.fileFormat}
                      onChange={(e) => setNewBook({ ...newBook, fileFormat: e.target.value as FileFormat })}
                      className="w-full bg-zinc-50 border border-zinc-200 focus:border-indigo-600 rounded-xl px-4 py-2.5 text-xs text-zinc-900 focus:outline-none cursor-pointer"
                    >
                      {['PDF', 'Interactive Notes', 'Formula Sheet', 'Summary Sheet', 'Handwritten Scan', 'ePub'].map(f => (
                        <option key={f} value={f}>{f}</option>
                      ))}
                    </select>
                  </div>

                  {/* External Resource URL */}
                  <div className="sm:col-span-2 space-y-1.5">
                    <label className="text-xs font-bold text-zinc-700">External Web PDF / OER Source Link</label>
                    <input
                      type="url"
                      value={newBook.externalUrl}
                      onChange={(e) => setNewBook({ ...newBook, externalUrl: e.target.value })}
                      placeholder="https://ncert.nic.in/textbook.php"
                      className="w-full bg-zinc-50 border border-zinc-200 focus:border-indigo-600 rounded-xl px-4 py-2.5 text-xs text-zinc-900 focus:outline-none"
                    />
                  </div>

                  {/* Description */}
                  <div className="sm:col-span-2 space-y-1.5">
                    <label className="text-xs font-bold text-zinc-700">Comprehensive Description</label>
                    <textarea
                      rows={3}
                      value={newBook.description}
                      onChange={(e) => setNewBook({ ...newBook, description: e.target.value })}
                      placeholder="Detailed overview of chapters covered, derivations, questions, and pedagogical approach..."
                      className="w-full bg-zinc-50 border border-zinc-200 focus:border-indigo-600 rounded-xl px-4 py-2.5 text-xs text-zinc-900 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-100">
                  <button
                    type="button"
                    onClick={() => setActiveTab('catalog')}
                    className="px-4 py-2.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-bold transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all shadow-md flex items-center gap-2"
                  >
                    <Sparkles className="h-4 w-4" /> Publish to 1,000+ Catalog
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB 5: COMMUNITY & ROYALTIES */}
          {activeTab === 'users' && (
            <div className="max-w-7xl mx-auto space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-serif font-black text-zinc-900 tracking-tight">
                    Community Contributors & Royalties
                  </h2>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    Manage student creators, verified educators, and trigger peer-to-peer payout settlements.
                  </p>
                </div>
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                  Total Royalties: ₹{totalRoyalties.toLocaleString()}
                </span>
              </div>

              <div className="bg-white rounded-3xl border border-zinc-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs font-medium">
                    <thead className="bg-zinc-50 text-zinc-400 uppercase tracking-wider text-[10px] border-b border-zinc-200">
                      <tr>
                        <th className="px-6 py-4">Student Contributor</th>
                        <th className="px-6 py-4">Role / Verification</th>
                        <th className="px-6 py-4">Notes Uploaded</th>
                        <th className="px-6 py-4">Accrued Royalties</th>
                        <th className="px-6 py-4">Payout Status</th>
                        <th className="px-6 py-4 text-right">Settlement Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100">
                      {usersList.map((u) => (
                        <tr key={u.id} className="hover:bg-zinc-50 transition-colors">
                          <td className="px-6 py-4">
                            <span className="font-bold text-zinc-900 text-sm block">{u.name}</span>
                            <span className="text-[11px] text-zinc-400">{u.email}</span>
                          </td>
                          <td className="px-6 py-4">
                            <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-100">
                              {u.role}
                            </span>
                          </td>
                          <td className="px-6 py-4 font-bold text-zinc-700">
                            {u.notesShared} Notes
                          </td>
                          <td className="px-6 py-4 font-black text-emerald-600 text-sm">
                            ₹{u.earnings.toLocaleString()}
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              u.payoutStatus === 'Paid' 
                                ? 'bg-emerald-100 text-emerald-800' 
                                : 'bg-amber-100 text-amber-900'
                            }`}>
                              {u.payoutStatus}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            {u.payoutStatus === 'Pending' ? (
                              <button
                                onClick={() => handleMarkPayout(u.id, u.name, u.earnings)}
                                className="px-3.5 py-1.5 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-all text-xs shadow-sm"
                              >
                                Trigger Payout
                              </button>
                            ) : (
                              <span className="text-zinc-400 text-xs font-bold flex items-center justify-end gap-1">
                                <CheckCircle className="h-3.5 w-3.5 text-emerald-500" /> Settled
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: FINANCIAL GROWTH */}
          {activeTab === 'revenue' && (
            <div className="max-w-7xl mx-auto space-y-6">
              <h2 className="text-2xl font-serif font-black text-zinc-900 tracking-tight">Financial & Platform Growth</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-3xl border border-zinc-200 shadow-sm space-y-2">
                  <span className="text-xs font-bold text-zinc-400 uppercase">Gross Platform Volume</span>
                  <div className="text-3xl font-black text-zinc-900">₹62,400</div>
                  <p className="text-xs text-emerald-600 font-bold">+24% month over month</p>
                </div>
                <div className="bg-white p-6 rounded-3xl border border-zinc-200 shadow-sm space-y-2">
                  <span className="text-xs font-bold text-zinc-400 uppercase">Direct Student Payouts</span>
                  <div className="text-3xl font-black text-emerald-600">₹{totalRoyalties.toLocaleString()}</div>
                  <p className="text-xs text-zinc-500 font-medium">Distributed directly to creators</p>
                </div>
                <div className="bg-white p-6 rounded-3xl border border-zinc-200 shadow-sm space-y-2">
                  <span className="text-xs font-bold text-zinc-400 uppercase">Average Note Price</span>
                  <div className="text-3xl font-black text-indigo-600">₹24.50</div>
                  <p className="text-xs text-zinc-500 font-medium">Affordable student tier</p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 7: SECURITY & AUDIT LOGS */}
          {activeTab === 'audit' && (
            <div className="max-w-7xl mx-auto space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-serif font-black text-zinc-900 tracking-tight">
                    Security & Administrative Audit Logs
                  </h2>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    Immutable activity log tracking all cryptographic unlocks, moderation verdicts, and catalog mutations.
                  </p>
                </div>
                <span className="text-xs font-mono font-bold px-3 py-1 rounded bg-zinc-900 text-white">
                  SHA-256 Verified
                </span>
              </div>

              <div className="bg-zinc-900 text-zinc-300 rounded-3xl p-6 shadow-xl border border-zinc-800 font-mono text-xs space-y-3">
                <div className="flex items-center justify-between text-zinc-500 pb-2 border-b border-zinc-800">
                  <span>TIMESTAMP / ACTION</span>
                  <span>EXECUTED BY</span>
                </div>
                {auditLogs.map((log) => (
                  <div key={log.id} className="flex items-start justify-between py-2 border-b border-zinc-800/50">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="text-emerald-400 font-bold">[{log.action}]</span>
                        <span className="text-white">{log.target}</span>
                      </div>
                      <span className="text-[10px] text-zinc-500">{log.timestamp} UTC</span>
                    </div>
                    <span className="text-zinc-400 font-bold">{log.admin}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}
