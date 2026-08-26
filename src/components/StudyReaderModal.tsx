import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, ChevronLeft, ChevronRight, Moon, Sun, BookOpen, 
  Sparkles, CheckCircle2, XCircle, RotateCcw, PenTool, Download, 
  Maximize2, Minimize2, ZoomIn, ZoomOut, Layers
} from 'lucide-react';
import { NoteDocument } from '../services/db';
import { useToast } from '../context/ToastContext';

interface StudyReaderModalProps {
  note: NoteDocument | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function StudyReaderModal({ note, isOpen, onClose }: StudyReaderModalProps) {
  const { showToast, triggerConfetti } = useToast();
  const [currentPage, setCurrentPage] = useState(1);
  const [themeMode, setThemeMode] = useState<'light' | 'sepia' | 'dark'>('light');
  const [fontSize, setFontSize] = useState<number>(16);
  const [studyTool, setStudyTool] = useState<'reader' | 'flashcards' | 'quiz' | 'scratchpad'>('reader');
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [scratchNotes, setScratchNotes] = useState<string>('');

  // Flashcards state
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  // Quiz state
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  if (!isOpen || !note) return null;

  const totalPages = 4;

  // Sample subject content tailored dynamically
  const subject = note.subject || 'General';
  const grade = note.class || 'Class 12';

  const samplePages = [
    {
      page: 1,
      title: `Chapter 1: Foundational Framework & Core Principles (${subject})`,
      content: `Welcome to the comprehensive revision guide for ${note.title}. This document aggregates high-yield exam insights, solved equations, and pedagogical breakdowns aligned with the latest ${grade} syllabus.\n\n1.1 Key Axioms\n• System Equilibrium: All constituent forces and reaction dynamics maintain conservation of state across closed boundaries.\n• Empirical Validation: Direct observation principles guarantee repeatability under standardized ambient test parameters.\n• Notation Uniformity: Standard ISO and SI metric nomenclature is adhered to throughout this compendium.`,
      highlight: "Pro Tip: Memorize the foundational boundary conditions first—they appear in over 40% of standard exam questions."
    },
    {
      page: 2,
      title: `Chapter 2: Analytical Methods & Key Formula Derivations`,
      content: `2.1 Governing Relations\nFor any parameter x undergoing rate transition:\n\n   ΔQ = mcΔT + ∫ [f(t) · dt]\n   Efficiency (η) = 1 - (T_cold / T_hot)\n\n2.2 Essential Steps for Problem Solving\n1. Identify the input givens and draw a free-body / schematic layout.\n2. Isolate unknown variables before substituting numerical values.\n3. Verify dimensional homogeneity across both LHS and RHS.`,
      highlight: "Board Exam Insight: Always state the working formula explicitly before numerical substitutions to secure step-marking."
    },
    {
      page: 3,
      title: `Chapter 3: Solved Exemplars & Previous Year Questions`,
      content: `Question 1: Derive the standard relationship between input work and thermal dissipated energy in an adiabatic expansion.\n\nSolution Breakdown:\n• Under adiabatic conditions, dQ = 0.\n• By the First Law of Thermodynamics: dU = -dW.\n• Hence work performed directly depletes internal energy, resulting in a temperature drop ΔT < 0.\n\nResult:\n   W = (P1V1 - P2V2) / (γ - 1)`,
      highlight: "Exemplar Note: This 3-mark derivation has appeared 4 times across the last 6 board cycles."
    },
    {
      page: 4,
      title: `Chapter 4: Quick Summary & High-Yield Mnemonics`,
      content: `Summary Checklist:\n✓ Core Definitions & Unit Conversions Mastered\n✓ Top 5 Numerical Formula Derivations Verified\n✓ Graphical Representations & Slope Interpretations Understood\n✓ High-probability Board Short Questions Reviewed\n\nStudy complete for this module! Use the Flashcards tab to test your recall.`,
      highlight: "Final Note: Review this summary sheet 1 hour prior to your final assessment."
    }
  ];

  // Dynamic Flashcards
  const flashcards = [
    {
      front: `What is the fundamental law governing ${subject} in this module?`,
      back: `Conservation of energy and equilibrium states across standardized boundary conditions.`
    },
    {
      front: `What is the primary formula for efficiency or output ratio?`,
      back: `η = 1 - (Output_loss / Total_input) or W_net / Q_in`
    },
    {
      front: `Which unit convention is strictly mandated in ${grade} numericals?`,
      back: `SI units: Joules (J), Pascals (Pa), Kelvin (K), Kilograms (kg), and Seconds (s).`
    }
  ];

  // Dynamic Quiz Questions
  const quizQuestions = [
    {
      id: 1,
      question: `In standard ${subject} analysis, under adiabatic conditions, the heat exchange (dQ) is:`,
      options: ['dQ = 0', 'dQ = dU + dW', 'dQ = maximum', 'dQ = infinite'],
      correct: 0
    },
    {
      id: 2,
      question: `When writing formulas in board exams, step-marking credit is awarded for:`,
      options: ['Only final answer without units', 'Explicit formula declaration and dimensional units', 'Skipping steps to save time', 'Guessing'],
      correct: 1
    },
    {
      id: 3,
      question: `Which metric scale must always be utilized for absolute temperature calculations?`,
      options: ['Fahrenheit (°F)', 'Celsius (°C)', 'Kelvin (K)', 'Rankine (°R)'],
      correct: 2
    }
  ];

  const handleQuizSubmit = () => {
    setQuizSubmitted(true);
    const score = quizQuestions.filter(q => quizAnswers[q.id] === q.correct).length;
    if (score === quizQuestions.length) {
      triggerConfetti();
      showToast({
        type: 'success',
        title: 'Perfect Score! 🌟',
        message: `You scored ${score}/${quizQuestions.length} on the ${subject} self-test!`,
      });
    } else {
      showToast({
        type: 'info',
        title: 'Quiz Completed',
        message: `You got ${score} out of ${quizQuestions.length} correct. Review the questions and retry!`,
      });
    }
  };

  const getThemeClass = () => {
    switch (themeMode) {
      case 'sepia':
        return 'bg-[#fbf0d9] text-[#433422]';
      case 'dark':
        return 'bg-[#18181b] text-[#f4f4f5]';
      case 'light':
      default:
        return 'bg-white text-zinc-900';
    }
  };

  return (
    <AnimatePresence>
      <div className={`fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-6 overflow-hidden ${isFullScreen ? 'p-0' : ''}`}>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-zinc-950/80 backdrop-blur-md"
          onClick={onClose}
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 15 }}
          className={`relative w-full ${isFullScreen ? 'h-full max-w-none rounded-none' : 'max-w-4xl h-[90vh] rounded-3xl'} shadow-2xl border border-zinc-700/50 flex flex-col overflow-hidden z-10 ${getThemeClass()}`}
        >
          {/* Top Control Bar */}
          <div className="flex flex-wrap items-center justify-between px-6 py-3 border-b border-zinc-200/20 bg-black/10 backdrop-blur-sm gap-3">
            <div className="flex items-center gap-3">
              <BookOpen className="h-5 w-5 text-indigo-400" />
              <div>
                <h3 className="font-bold text-sm leading-tight truncate max-w-[200px] sm:max-w-xs">{note.title}</h3>
                <span className="text-[11px] opacity-70">{note.class} • {note.subject}</span>
              </div>
            </div>

            {/* Tool Switcher */}
            <div className="flex items-center bg-black/10 p-1 rounded-full text-xs font-bold gap-1">
              <button
                onClick={() => setStudyTool('reader')}
                className={`px-3 py-1 rounded-full transition-all ${
                  studyTool === 'reader' ? 'bg-zinc-900 text-white shadow-sm' : 'opacity-70 hover:opacity-100'
                }`}
              >
                Reader
              </button>
              <button
                onClick={() => setStudyTool('flashcards')}
                className={`px-3 py-1 rounded-full transition-all flex items-center gap-1 ${
                  studyTool === 'flashcards' ? 'bg-zinc-900 text-white shadow-sm' : 'opacity-70 hover:opacity-100'
                }`}
              >
                <Sparkles className="h-3 w-3 text-amber-400" /> Flashcards
              </button>
              <button
                onClick={() => setStudyTool('quiz')}
                className={`px-3 py-1 rounded-full transition-all ${
                  studyTool === 'quiz' ? 'bg-zinc-900 text-white shadow-sm' : 'opacity-70 hover:opacity-100'
                }`}
              >
                Self Test
              </button>
              <button
                onClick={() => setStudyTool('scratchpad')}
                className={`px-3 py-1 rounded-full transition-all flex items-center gap-1 ${
                  studyTool === 'scratchpad' ? 'bg-zinc-900 text-white shadow-sm' : 'opacity-70 hover:opacity-100'
                }`}
              >
                <PenTool className="h-3 w-3" /> Notes
              </button>
            </div>

            {/* Display & Window Options */}
            <div className="flex items-center gap-2">
              {studyTool === 'reader' && (
                <>
                  <button
                    onClick={() => setFontSize(s => Math.max(12, s - 2))}
                    title="Smaller Text"
                    className="p-1.5 rounded-lg border border-zinc-400/20 hover:bg-black/10 transition-colors text-xs font-bold"
                  >
                    <ZoomOut className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => setFontSize(s => Math.min(24, s + 2))}
                    title="Larger Text"
                    className="p-1.5 rounded-lg border border-zinc-400/20 hover:bg-black/10 transition-colors text-xs font-bold"
                  >
                    <ZoomIn className="h-3.5 w-3.5" />
                  </button>

                  <div className="h-4 w-px bg-zinc-400/20 mx-1" />

                  <button
                    onClick={() => setThemeMode(themeMode === 'light' ? 'sepia' : themeMode === 'sepia' ? 'dark' : 'light')}
                    title={`Current: ${themeMode}`}
                    className="p-1.5 rounded-lg border border-zinc-400/20 hover:bg-black/10 transition-colors"
                  >
                    {themeMode === 'dark' ? <Moon className="h-4 w-4 text-amber-300" /> : <Sun className="h-4 w-4 text-amber-500" />}
                  </button>
                </>
              )}

              <button
                onClick={() => setIsFullScreen(!isFullScreen)}
                className="p-1.5 rounded-lg border border-zinc-400/20 hover:bg-black/10 transition-colors"
                title="Toggle Fullscreen"
              >
                {isFullScreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
              </button>

              <button
                onClick={onClose}
                className="p-1.5 rounded-lg bg-zinc-500/20 hover:bg-zinc-500/30 transition-colors ml-1"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Main Interactive Area */}
          <div className="flex-1 overflow-y-auto p-6 sm:p-10 flex flex-col justify-between">
            {studyTool === 'reader' && (
              <motion.div
                key={`page-${currentPage}`}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="max-w-2xl mx-auto space-y-6 w-full"
                style={{ fontSize: `${fontSize}px` }}
              >
                <div className="border-b border-zinc-300/30 pb-4">
                  <div className="flex items-center justify-between text-xs font-bold tracking-widest uppercase opacity-60 mb-2">
                    <span>{note.title}</span>
                    <span>Page {currentPage} of {totalPages}</span>
                  </div>
                  <h1 className="text-2xl font-serif font-black tracking-tight leading-snug">
                    {samplePages[currentPage - 1].title}
                  </h1>
                </div>

                <div className="leading-relaxed whitespace-pre-line font-sans">
                  {samplePages[currentPage - 1].content}
                </div>

                {samplePages[currentPage - 1].highlight && (
                  <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-900 dark:text-amber-200 text-sm font-medium flex items-start gap-3">
                    <Sparkles className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
                    <span>{samplePages[currentPage - 1].highlight}</span>
                  </div>
                )}
              </motion.div>
            )}

            {studyTool === 'flashcards' && (
              <div className="max-w-lg mx-auto w-full my-auto flex flex-col items-center gap-6">
                <div className="text-center">
                  <span className="text-xs font-bold uppercase tracking-widest opacity-60">Interactive Recall Drill</span>
                  <h3 className="text-xl font-black">Card {currentCardIndex + 1} of {flashcards.length}</h3>
                  <p className="text-xs opacity-70 mt-1">Tap the card to reveal the answer</p>
                </div>

                <div
                  onClick={() => setIsFlipped(!isFlipped)}
                  className="w-full h-64 cursor-pointer perspective-1000 relative"
                >
                  <motion.div
                    animate={{ rotateY: isFlipped ? 180 : 0 }}
                    transition={{ duration: 0.4 }}
                    className="w-full h-full rounded-3xl p-8 shadow-xl border border-zinc-400/30 flex flex-col justify-between text-center relative bg-gradient-to-br from-indigo-500/10 via-purple-500/5 to-pink-500/10"
                    style={{ transformStyle: 'preserve-3d' }}
                  >
                    {!isFlipped ? (
                      <div className="my-auto space-y-4">
                        <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-indigo-500/20 text-indigo-500 uppercase tracking-widest">Question</span>
                        <p className="text-lg font-bold leading-snug">{flashcards[currentCardIndex].front}</p>
                      </div>
                    ) : (
                      <div className="my-auto space-y-4" style={{ transform: 'rotateY(180deg)' }}>
                        <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-500 uppercase tracking-widest">Answer</span>
                        <p className="text-lg font-bold leading-snug text-emerald-600 dark:text-emerald-400">{flashcards[currentCardIndex].back}</p>
                      </div>
                    )}
                    <span className="text-[11px] opacity-40 uppercase tracking-widest">Click to Flip 🔄</span>
                  </motion.div>
                </div>

                <div className="flex items-center gap-4">
                  <button
                    onClick={() => {
                      setIsFlipped(false);
                      setCurrentCardIndex(i => Math.max(0, i - 1));
                    }}
                    disabled={currentCardIndex === 0}
                    className="px-5 py-2.5 rounded-full font-bold text-xs border border-zinc-400/30 disabled:opacity-30 hover:bg-black/10 transition-colors"
                  >
                    Previous Card
                  </button>
                  <button
                    onClick={() => {
                      setIsFlipped(false);
                      setCurrentCardIndex(i => Math.min(flashcards.length - 1, i + 1));
                    }}
                    disabled={currentCardIndex === flashcards.length - 1}
                    className="px-5 py-2.5 rounded-full font-bold text-xs bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 disabled:opacity-30 transition-colors"
                  >
                    Next Card
                  </button>
                </div>
              </div>
            )}

            {studyTool === 'quiz' && (
              <div className="max-w-2xl mx-auto w-full space-y-6">
                <div className="border-b border-zinc-300/30 pb-3 flex justify-between items-end">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-indigo-500">Quick Exam Readiness Check</span>
                    <h2 className="text-2xl font-black">{subject} Self-Test</h2>
                  </div>
                  {quizSubmitted && (
                    <button
                      onClick={() => {
                        setQuizSubmitted(false);
                        setQuizAnswers({});
                      }}
                      className="text-xs font-bold flex items-center gap-1.5 opacity-70 hover:opacity-100"
                    >
                      <RotateCcw className="h-3.5 w-3.5" /> Retake
                    </button>
                  )}
                </div>

                <div className="space-y-6">
                  {quizQuestions.map((q, qIndex) => (
                    <div key={q.id} className="p-5 rounded-2xl border border-zinc-400/20 bg-black/5 space-y-3">
                      <p className="font-bold text-sm leading-snug">{qIndex + 1}. {q.question}</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {q.options.map((opt, optIndex) => {
                          const isSelected = quizAnswers[q.id] === optIndex;
                          const isCorrect = q.correct === optIndex;
                          let btnClass = "border-zinc-400/30 hover:bg-black/10";
                          if (quizSubmitted) {
                            if (isCorrect) btnClass = "bg-emerald-500/20 border-emerald-500 text-emerald-600 font-bold";
                            else if (isSelected && !isCorrect) btnClass = "bg-rose-500/20 border-rose-500 text-rose-600 font-bold";
                          } else if (isSelected) {
                            btnClass = "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 font-bold";
                          }

                          return (
                            <button
                              key={optIndex}
                              onClick={() => !quizSubmitted && setQuizAnswers(prev => ({ ...prev, [q.id]: optIndex }))}
                              className={`p-3 rounded-xl border text-xs text-left transition-all flex items-center justify-between ${btnClass}`}
                            >
                              <span>{opt}</span>
                              {quizSubmitted && isCorrect && <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />}
                              {quizSubmitted && isSelected && !isCorrect && <XCircle className="h-4 w-4 text-rose-500 shrink-0" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>

                {!quizSubmitted ? (
                  <button
                    onClick={handleQuizSubmit}
                    disabled={Object.keys(quizAnswers).length !== quizQuestions.length}
                    className="w-full py-3.5 rounded-2xl font-bold bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 disabled:opacity-40 hover:opacity-90 transition-all shadow-md"
                  >
                    Submit Answers & See Score
                  </button>
                ) : (
                  <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-center space-y-1">
                    <p className="font-black text-lg">Score: {quizQuestions.filter(q => quizAnswers[q.id] === q.correct).length} / {quizQuestions.length}</p>
                    <p className="text-xs opacity-80">Review mistakes or proceed back to the reading material.</p>
                  </div>
                )}
              </div>
            )}

            {studyTool === 'scratchpad' && (
              <div className="max-w-2xl mx-auto w-full flex flex-col h-full space-y-4">
                <div className="flex justify-between items-center border-b border-zinc-300/30 pb-3">
                  <div>
                    <h3 className="font-black text-lg">Study Scratchpad & Formula Notes</h3>
                    <p className="text-xs opacity-60">Jot down quick reminders while reviewing this note.</p>
                  </div>
                  <button
                    onClick={() => {
                      const blob = new Blob([scratchNotes], { type: 'text/plain' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = `${note.title.replace(/\s+/g, '_')}_Notes.txt`;
                      a.click();
                      showToast({ type: 'success', title: 'Notes Downloaded', message: 'Saved to your device.' });
                    }}
                    disabled={!scratchNotes.trim()}
                    className="px-4 py-2 rounded-xl bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 font-bold text-xs flex items-center gap-1.5 disabled:opacity-30"
                  >
                    <Download className="h-3.5 w-3.5" /> Save Text
                  </button>
                </div>
                <textarea
                  value={scratchNotes}
                  onChange={(e) => setScratchNotes(e.target.value)}
                  placeholder="Type your exam formulas, mnemonics, or question notes here..."
                  className="w-full flex-1 min-h-[300px] p-4 rounded-2xl border border-zinc-400/30 bg-transparent focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono text-sm leading-relaxed"
                />
              </div>
            )}
          </div>

          {/* Reader Page Turner Footer */}
          {studyTool === 'reader' && (
            <div className="px-6 py-4 border-t border-zinc-200/20 bg-black/5 flex items-center justify-between">
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-zinc-400/20 font-bold text-xs disabled:opacity-30 hover:bg-black/10 transition-colors"
              >
                <ChevronLeft className="h-4 w-4" /> Previous
              </button>

              <div className="flex items-center gap-2">
                {Array.from({ length: totalPages }).map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setCurrentPage(idx + 1)}
                    className={`h-2.5 rounded-full transition-all ${
                      currentPage === idx + 1 ? 'w-6 bg-zinc-900 dark:bg-white' : 'w-2.5 bg-zinc-400/40 hover:bg-zinc-400'
                    }`}
                    aria-label={`Go to page ${idx + 1}`}
                  />
                ))}
              </div>

              <button
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-zinc-400/20 font-bold text-xs disabled:opacity-30 hover:bg-black/10 transition-colors"
              >
                Next <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
