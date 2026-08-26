import { Link } from 'react-router-dom';
import { BookOpen, Sparkles, Heart, Shield, Award, Library, Layers } from 'lucide-react';

export default function Footer() {
  return (
    <footer id="notevault-footer" className="bg-zinc-950 text-zinc-400 pt-16 pb-12 border-t border-zinc-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-12">
          {/* Brand Col */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-2xl bg-indigo-600 flex items-center justify-center text-white font-black shadow-lg shadow-indigo-600/30">
                <BookOpen className="h-5 w-5" />
              </div>
              <div>
                <span className="font-serif font-black text-2xl text-white tracking-tight">NoteVault</span>
                <span className="block text-[10px] uppercase font-bold tracking-widest text-indigo-400">1,000+ Academic Books & Notes</span>
              </div>
            </div>
            <p className="text-sm text-zinc-400 leading-relaxed max-w-md">
              The premier open educational notes marketplace and web textbook repository. Access over 1,000+ free and verified reference books, NCERT curricula, and AI-assisted study tools.
            </p>
            <div className="pt-2 flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-900 border border-zinc-800 text-xs font-medium text-zinc-300">
                <Library className="h-3.5 w-3.5 text-indigo-400" /> 1,000+ Web Books Indexed
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-900 border border-zinc-800 text-xs font-medium text-zinc-300">
                <Shield className="h-3.5 w-3.5 text-emerald-400" /> CC-BY & OER Open Access
              </span>
            </div>
          </div>

          {/* 1,000+ Books Catalog */}
          <div>
            <h4 className="font-bold text-white text-sm mb-4 tracking-wide uppercase">1,000+ Books Library</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/notes?subject=Physics" className="hover:text-white transition-colors flex items-center gap-2">
                  <span>⚡ Physics Classics</span>
                </Link>
              </li>
              <li>
                <Link to="/notes?subject=Chemistry" className="hover:text-white transition-colors flex items-center gap-2">
                  <span>🧪 Chemistry Modules</span>
                </Link>
              </li>
              <li>
                <Link to="/notes?subject=Math" className="hover:text-white transition-colors flex items-center gap-2">
                  <span>📐 Calculus & Algebra</span>
                </Link>
              </li>
              <li>
                <Link to="/notes?subject=Biology" className="hover:text-white transition-colors flex items-center gap-2">
                  <span>🧬 Biology & Medicine</span>
                </Link>
              </li>
              <li>
                <Link to="/notes?subject=Computer%20Science" className="hover:text-white transition-colors flex items-center gap-2">
                  <span>💻 Computer Science</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Study Tools */}
          <div>
            <h4 className="font-bold text-white text-sm mb-4 tracking-wide uppercase">AI Study Studio</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/ai-studio" className="hover:text-white transition-colors flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-indigo-400" /> Multimodal AI Suite
                </Link>
              </li>
              <li>
                <Link to="/ai-studio" className="hover:text-white transition-colors">
                  Audio Lecture Transcriber
                </Link>
              </li>
              <li>
                <Link to="/ai-studio" className="hover:text-white transition-colors">
                  Concept Mind Maps & Art
                </Link>
              </li>
              <li>
                <Link to="/ai-studio" className="hover:text-white transition-colors">
                  Maps Quiet Study Finder
                </Link>
              </li>
              <li>
                <Link to="/ai-studio" className="hover:text-white transition-colors">
                  Focus Beats Generator
                </Link>
              </li>
            </ul>
          </div>

          {/* Creator & Platform Info */}
          <div>
            <h4 className="font-bold text-white text-sm mb-4 tracking-wide uppercase">Author & Developer</h4>
            <ul className="space-y-2.5 text-sm">
              <li className="text-zinc-300 font-medium">
                Curated & Published by:
                <span className="block text-indigo-400 font-bold text-sm mt-0.5">Ananya Nair</span>
              </li>
              <li className="text-zinc-300 font-medium">
                Developed by:
                <a 
                  href="mailto:appwebdeveloper63@gmail.com" 
                  className="block text-emerald-400 font-bold text-sm mt-0.5 hover:underline"
                >
                  Hossain Azmal
                  <span className="block text-xs font-mono font-normal text-zinc-400">appwebdeveloper63@gmail.com</span>
                </a>
              </li>
              <li>
                <Link to="/upload" className="hover:text-white transition-colors">
                  Upload Notes & Earn
                </Link>
              </li>
              <li>
                <Link to="/library" className="hover:text-white transition-colors">
                  My Study Library
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-white transition-colors flex items-center gap-1.5 text-zinc-400 hover:text-indigo-400 font-semibold">
                  <Shield className="h-3.5 w-3.5 text-indigo-400" />
                  <span>Admin Console (Encrypted)</span>
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar with Distinctive Developer & Author Credit */}
        <div className="pt-8 border-t border-zinc-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <div className="flex items-center gap-2">
            <span>© {new Date().getFullYear()} NoteVault by <strong className="text-zinc-300">Ananya Nair</strong>. All rights reserved.</span>
          </div>

          {/* Prominent Hossain Azmal Developer Attribution */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-zinc-900/90 border border-zinc-800 shadow-sm text-zinc-300">
            <Award className="h-4 w-4 text-amber-400 shrink-0" />
            <span>
              Developed by{' '}
              <strong className="text-white font-bold tracking-wide">Hossain Azmal</strong>{' '}
              (<a href="mailto:appwebdeveloper63@gmail.com" className="text-indigo-400 hover:text-indigo-300 font-mono underline">appwebdeveloper63@gmail.com</a>)
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}

