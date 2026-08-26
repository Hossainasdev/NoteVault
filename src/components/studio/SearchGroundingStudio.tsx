import React, { useState } from 'react';
import { 
  Globe, Search, Sparkles, ExternalLink, RefreshCw, 
  CheckCircle2, BookOpen, Calendar, HelpCircle, FileCheck
} from 'lucide-react';
import Markdown from 'react-markdown';
import { useToast } from '../../context/ToastContext';

const PRESET_SEARCH_QUERIES = [
  {
    title: 'Latest CBSE Class 12 Syllabus Updates',
    subject: 'CBSE 2025/2026',
    query: 'Latest official CBSE Class 12 Board Exam syllabus updates, rationalized NCERT chapters, and marking scheme circulars.'
  },
  {
    title: 'JEE Main & NEET Exam Pattern Changes',
    subject: 'Entrance Exams',
    query: 'Latest NTA official updates on JEE Main and NEET UG exam patterns, tie-breaking criteria, and syllabus deletions.'
  },
  {
    title: 'Recent Nobel Prize in Physics & Chemistry',
    subject: 'Modern Science',
    query: 'Latest Nobel Prize in Physics and Chemistry discoveries explained simply for high school and university students with applications.'
  },
  {
    title: 'CUET UG University Eligibility & Subjects',
    subject: 'Admissions',
    query: 'Latest CUET UG subject combination rules and eligibility criteria for top central universities.'
  }
];

export default function SearchGroundingStudio() {
  const { showToast } = useToast();

  const [query, setQuery] = useState(PRESET_SEARCH_QUERIES[0].query);
  const [subjectContext, setSubjectContext] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<{
    reply: string;
    searchQueries: string[];
    sources: Array<{ title: string; url: string }>;
  } | null>(null);

  const handleSearch = async (customQuery?: string) => {
    const textToSearch = customQuery || query;
    if (!textToSearch.trim()) return;

    setIsLoading(true);
    try {
      const response = await fetch('/api/search-grounded', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: textToSearch,
          subjectContext
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Search grounding failed');
      }

      setResult({
        reply: data.reply,
        searchQueries: data.searchQueries || [],
        sources: data.sources || []
      });

      showToast({
        type: 'success',
        title: 'Search Grounded Response Ready',
        message: `Verified against live web sources with Gemini 3.5 Flash.`
      });
    } catch (err: any) {
      console.error(err);
      showToast({
        type: 'error',
        title: 'Search Failed',
        message: err.message || 'Could not complete grounded search.'
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-zinc-200/90 p-6 lg:p-8 shadow-sm">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-zinc-100">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-black uppercase tracking-wider mb-2 border border-blue-200/60">
            <Globe className="w-3.5 h-3.5 text-blue-600" />
            Google Search Grounding Engine
          </div>
          <h2 className="text-2xl lg:text-3xl font-black text-zinc-900 tracking-tight flex items-center gap-2">
            Real-Time Syllabus & Academic Fact Checker
          </h2>
          <p className="text-sm text-zinc-600 mt-1">
            Access verified real-time curriculum changes, official board exam circulars, and up-to-date scientific publications with live citations.
          </p>
        </div>
      </div>

      {/* Preset Inquiries */}
      <div className="my-6">
        <label className="block text-xs font-black text-zinc-600 uppercase tracking-wider mb-2.5">
          Curated Syllabus & Research Questions
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {PRESET_SEARCH_QUERIES.map((preset, idx) => (
            <button
              key={idx}
              onClick={() => {
                setQuery(preset.query);
                handleSearch(preset.query);
              }}
              className={`text-left p-3.5 rounded-2xl border transition-all ${
                query === preset.query
                  ? 'border-blue-600 bg-blue-50/50 shadow-sm'
                  : 'border-zinc-200 hover:border-zinc-300 bg-white hover:bg-zinc-50'
              }`}
            >
              <span className="text-[11px] font-bold text-blue-600 uppercase">{preset.subject}</span>
              <h4 className="font-bold text-zinc-900 text-xs mt-1 line-clamp-2">{preset.title}</h4>
            </button>
          ))}
        </div>
      </div>

      {/* Search Bar */}
      <div className="flex gap-2 mb-6">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-zinc-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="Ask about official syllabus dates, marking scheme guidelines, or real-time academic facts..."
            className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-zinc-50 border border-zinc-200 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all font-medium"
          />
        </div>
        <button
          onClick={() => handleSearch()}
          disabled={isLoading}
          className="px-6 py-3.5 rounded-2xl bg-zinc-900 hover:bg-blue-600 text-white font-black text-sm flex items-center gap-2 transition-all shadow-md active:scale-95 disabled:opacity-50"
        >
          {isLoading ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              Searching Web...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 text-amber-300" />
              Search & Ground
            </>
          )}
        </button>
      </div>

      {/* Results */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Side: Grounding Source Links */}
        <div className="lg:col-span-4 space-y-3">
          <h3 className="text-xs font-black text-zinc-600 uppercase tracking-wider flex items-center justify-between">
            <span>Verified Grounding Citations</span>
            <span className="text-blue-600 font-mono">{result?.sources.length || 0} links</span>
          </h3>

          {result && result.sources.length > 0 ? (
            <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
              {result.sources.map((source, index) => (
                <a
                  key={index}
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 rounded-2xl bg-zinc-50 border border-zinc-200 hover:border-blue-500 hover:bg-blue-50/20 transition-all flex items-center justify-between gap-2 group block"
                >
                  <div className="min-w-0">
                    <h5 className="font-bold text-zinc-900 text-xs truncate group-hover:text-blue-700">
                      {source.title}
                    </h5>
                    <p className="text-[10px] text-zinc-400 truncate mt-0.5">{source.url}</p>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 text-zinc-400 group-hover:text-blue-600 flex-shrink-0" />
                </a>
              ))}
            </div>
          ) : (
            <div className="p-6 rounded-2xl bg-zinc-50 border border-zinc-200 text-center text-xs text-zinc-500">
              Live web citations and referenced educational domains will appear here.
            </div>
          )}

          {result && result.searchQueries.length > 0 && (
            <div className="p-3.5 rounded-2xl bg-blue-50/50 border border-blue-100">
              <p className="text-[11px] font-bold text-blue-900 mb-1.5">Executed Search Queries:</p>
              <div className="flex flex-wrap gap-1.5">
                {result.searchQueries.map((q, idx) => (
                  <span key={idx} className="text-[10px] bg-white text-blue-800 px-2 py-0.5 rounded-lg border border-blue-200 font-medium">
                    "{q}"
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Side: Grounded Explanation Markdown */}
        <div className="lg:col-span-8 p-6 rounded-3xl bg-zinc-900 text-white min-h-[400px]">
          <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4">
            <span className="text-xs font-black uppercase tracking-wider text-blue-400 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> Grounded Academic Briefing
            </span>
            <span className="text-xs font-mono text-zinc-400">gemini-3.5-flash + googleSearch</span>
          </div>

          {result ? (
            <div className="prose prose-invert prose-sm max-w-none text-zinc-200 text-xs leading-relaxed max-h-[440px] overflow-y-auto pr-2">
              <Markdown>{result.reply}</Markdown>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-64 text-center">
              <Globe className="w-10 h-10 text-zinc-600 mb-3" />
              <p className="text-xs text-zinc-400 max-w-xs">
                Your grounded syllabus brief with up-to-date facts and verified links will render here.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
