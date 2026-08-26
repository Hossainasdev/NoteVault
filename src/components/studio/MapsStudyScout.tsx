import React, { useState, useEffect } from 'react';
import { 
  MapPin, Navigation, BookOpen, Coffee, Building2, 
  Sparkles, ExternalLink, Star, Compass, RefreshCw, Check, Info, Search
} from 'lucide-react';
import Markdown from 'react-markdown';
import { useToast } from '../../context/ToastContext';

interface MapPlace {
  title: string;
  uri: string;
  address?: string;
  snippet?: string;
}

const SPOT_CATEGORIES = [
  { label: 'Public Libraries & Quiet Reading Halls', icon: BookOpen, query: 'Top public libraries and quiet reading halls for university and board exam students with silent study zones and Wi-Fi' },
  { label: 'Study Cafes & Workspaces', icon: Coffee, query: 'Best study cafes with charging outlets, reliable Wi-Fi, and calm ambiance for exam revision' },
  { label: 'Academic Bookstores & Stationery', icon: Building2, query: 'Best academic bookstores, competitive exam test prep bookshops, and stationery stores' },
  { label: 'Coaching & Test Prep Centers', icon: Compass, query: 'Top coaching institutes, JEE/NEET prep centers, and tutoring academies' }
];

export default function MapsStudyScout() {
  const { showToast } = useToast();
  
  const [query, setQuery] = useState(SPOT_CATEGORIES[0].query);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locationStatus, setLocationStatus] = useState<'idle' | 'requesting' | 'granted' | 'denied'>('idle');
  const [isLoading, setIsLoading] = useState(false);
  const [replyText, setReplyText] = useState<string | null>(null);
  const [places, setPlaces] = useState<MapPlace[]>([]);

  // Request browser geolocation
  const requestLocation = () => {
    if (!navigator.geolocation) {
      showToast({ type: 'info', title: 'Geolocation Unsupported', message: 'Your browser does not support location services.' });
      return;
    }

    setLocationStatus('requesting');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude
        });
        setLocationStatus('granted');
        showToast({
          type: 'success',
          title: 'Location Acquired',
          message: 'Found your local coordinates for pinpoint study spot scouting.'
        });
      },
      (error) => {
        console.warn('Geolocation denied/error:', error);
        setLocationStatus('denied');
        showToast({
          type: 'info',
          title: 'Location Access Skipped',
          message: 'Searching based on general regional study data.'
        });
      }
    );
  };

  useEffect(() => {
    requestLocation();
  }, []);

  const handleSearchSpots = async (customQuery?: string) => {
    const textToSearch = customQuery || query;
    if (!textToSearch.trim()) return;

    setIsLoading(true);
    setPlaces([]);

    try {
      const response = await fetch('/api/maps-grounded', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: textToSearch,
          latitude: userLocation?.lat,
          longitude: userLocation?.lng
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to search study spots');
      }

      setReplyText(data.reply);
      setPlaces(data.places || []);

      showToast({
        type: 'success',
        title: 'Study Spots Found',
        message: `Grounded with Google Maps (${data.places?.length || 0} locations verified)`
      });
    } catch (err: any) {
      console.error('Maps error:', err);
      showToast({
        type: 'error',
        title: 'Search Notice',
        message: err.message || 'Could not fetch Maps grounding data.'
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
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-black uppercase tracking-wider mb-2 border border-emerald-200/60">
            <MapPin className="w-3.5 h-3.5 text-emerald-600" />
            Google Maps Grounding Engine
          </div>
          <h2 className="text-2xl lg:text-3xl font-black text-zinc-900 tracking-tight flex items-center gap-2">
            Campus Study Hubs & Library Scout
          </h2>
          <p className="text-sm text-zinc-600 mt-1">
            Discover verified quiet reading halls, 24/7 public libraries, study cafes, and bookshops grounded with live Google Maps place data.
          </p>
        </div>

        {/* Location badge */}
        <div className="flex items-center gap-2">
          {locationStatus === 'granted' ? (
            <div className="px-3.5 py-1.5 rounded-2xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Live Geolocation Active
            </div>
          ) : (
            <button
              onClick={requestLocation}
              className="px-3.5 py-1.5 rounded-2xl bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-bold flex items-center gap-1.5 transition-all"
            >
              <Navigation className="w-3.5 h-3.5" /> Enable GPS Location
            </button>
          )}
        </div>
      </div>

      {/* Preset Category Chips */}
      <div className="my-6">
        <label className="block text-xs font-black text-zinc-600 uppercase tracking-wider mb-2.5">
          Study Category Scout
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {SPOT_CATEGORIES.map((cat, idx) => {
            const Icon = cat.icon;
            const isSelected = query === cat.query;
            return (
              <button
                key={idx}
                onClick={() => {
                  setQuery(cat.query);
                  handleSearchSpots(cat.query);
                }}
                className={`text-left p-3.5 rounded-2xl border transition-all flex items-start gap-3 ${
                  isSelected
                    ? 'border-emerald-600 bg-emerald-50/50 shadow-sm'
                    : 'border-zinc-200 hover:border-zinc-300 bg-white hover:bg-zinc-50'
                }`}
              >
                <div className={`p-2 rounded-xl ${isSelected ? 'bg-emerald-600 text-white' : 'bg-zinc-100 text-zinc-600'}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-zinc-900 text-xs">{cat.label}</h4>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Search Input Bar */}
      <div className="flex gap-2 mb-6">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-zinc-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearchSpots()}
            placeholder="Search specific study spots (e.g., 'quiet air-conditioned libraries near South Campus')..."
            className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-zinc-50 border border-zinc-200 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all font-medium"
          />
        </div>
        <button
          onClick={() => handleSearchSpots()}
          disabled={isLoading}
          className="px-6 py-3.5 rounded-2xl bg-zinc-900 hover:bg-emerald-600 text-white font-black text-sm flex items-center gap-2 transition-all shadow-md active:scale-95 disabled:opacity-50"
        >
          {isLoading ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              Scouting Maps...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 text-amber-300" />
              Search Study Spots
            </>
          )}
        </button>
      </div>

      {/* Results Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Side: Grounded Place Cards */}
        <div className="lg:col-span-5 space-y-3">
          <h3 className="text-xs font-black text-zinc-600 uppercase tracking-wider flex items-center justify-between">
            <span>Verified Google Maps Spots</span>
            <span className="text-emerald-600 font-mono">{places.length} found</span>
          </h3>

          {places.length > 0 ? (
            <div className="space-y-2.5 max-h-[480px] overflow-y-auto pr-1">
              {places.map((place, index) => (
                <div
                  key={index}
                  className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/90 hover:border-emerald-500 hover:bg-emerald-50/20 transition-all flex flex-col justify-between gap-2 group"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-bold text-zinc-900 text-sm leading-snug group-hover:text-emerald-700 transition-colors">
                        {place.title}
                      </h4>
                      <MapPin className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                    </div>
                    {place.address && (
                      <p className="text-xs text-zinc-500 mt-1">{place.address}</p>
                    )}
                    {place.snippet && (
                      <p className="text-xs text-zinc-600 mt-1.5 italic bg-white p-2 rounded-xl border border-zinc-100">
                        "{place.snippet}"
                      </p>
                    )}
                  </div>

                  {place.uri && (
                    <a
                      href={place.uri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1.5 text-xs font-black text-emerald-600 hover:text-emerald-800 transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" /> Open in Google Maps
                    </a>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="p-6 rounded-2xl bg-zinc-50 border border-zinc-200 text-center text-xs text-zinc-500">
              Select a category or enter a query above to view verified study spot cards with Google Maps links.
            </div>
          )}
        </div>

        {/* Right Side: Detailed Grounded Breakdown */}
        <div className="lg:col-span-7 p-6 rounded-3xl bg-zinc-900 text-white min-h-[400px]">
          <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4">
            <span className="text-xs font-black uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
              <Compass className="w-4 h-4" /> AI Grounded Recommendations
            </span>
            <span className="text-xs font-mono text-zinc-400">gemini-3.5-flash + googleMaps</span>
          </div>

          {replyText ? (
            <div className="prose prose-invert prose-sm max-w-none text-zinc-200 text-xs leading-relaxed max-h-[440px] overflow-y-auto pr-2">
              <Markdown>{replyText}</Markdown>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-64 text-center">
              <MapPin className="w-10 h-10 text-zinc-600 mb-3" />
              <p className="text-xs text-zinc-400 max-w-xs">
                Your synthesized study location briefing, quiet zone tips, and amenities will appear here.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
