import React, { useState } from 'react';
import { 
  ArrowRight, 
  Sparkles, 
  Search, 
  CheckCircle2, 
  ShieldCheck, 
  Radio, 
  ShoppingCart, 
  Zap,
  TrendingUp,
  Clock
} from 'lucide-react';
import { DoctorMascot } from '../illustrations/DoctorMascot';
import { FloatingPills } from '../illustrations/FloatingPills';
import { EcgWave } from '../illustrations/EcgWave';
import { sounds } from '../../services/soundService';
import { InventoryStats } from '../../types/inventory';

interface HeroSectionProps {
  stats: InventoryStats;
  onOpenDashboard: () => void;
  onOpenPOS: () => void;
  onSearchSubmit: (query: string) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  stats,
  onOpenDashboard,
  onOpenPOS,
  onSearchSubmit,
}) => {
  const [heroSearch, setHeroSearch] = useState('');

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (heroSearch.trim()) {
      sounds.playScan();
      onSearchSubmit(heroSearch.trim());
    } else {
      onOpenDashboard();
    }
  };

  return (
    <div className="relative overflow-hidden pt-6 pb-16 md:pt-12 md:pb-24 bg-gradient-to-b from-emerald-50/50 via-white to-slate-50/50">
      {/* Background Floating Elements */}
      <FloatingPills variant="hero" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top Tag */}
        <div className="flex justify-center mb-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-100/80 border border-emerald-300/60 shadow-soft-sm text-emerald-800 text-xs font-bold animate-fade-in hover:scale-105 transition-transform">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-600"></span>
            </span>
            <span>Intelligent Pharmacy & Batch Expiry Radar</span>
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          </div>
        </div>

        {/* Hero Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Column: Headlines & Call to Action */}
          <div className="lg:col-span-7 text-center lg:text-left space-y-6">
            
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-[1.1] font-heading">
              Track Expiries,{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-500">
                Manage Stock,
              </span>{' '}
              Save Lives Effortlessly.
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto lg:mx-0">
              Medzo is your friendly pharmacy companion. Prevent medicine wastage with 
              <strong className="text-emerald-800 font-semibold"> automated 30-day expiry radar alerts</strong>, 
              streamline dispensing with rapid POS, and keep inventory 100% compliant.
            </p>

            {/* Quick Search Jump Widget */}
            <form 
              onSubmit={handleSearchSubmit}
              className="max-w-xl mx-auto lg:mx-0 relative flex items-center p-1.5 rounded-2xl bg-white shadow-soft-lg border-2 border-emerald-200/80 focus-within:border-emerald-500 focus-within:ring-4 focus-within:ring-emerald-100 transition-all"
            >
              <div className="pl-3 pr-2 text-emerald-600">
                <Search className="w-5 h-5" />
              </div>
              <input
                type="text"
                value={heroSearch}
                onChange={(e) => setHeroSearch(e.target.value)}
                placeholder="Search any medicine (e.g., Amoxicillin, Paracetamol, Metformin)..."
                className="w-full bg-transparent text-sm text-slate-800 placeholder-slate-400 focus:outline-none py-2"
              />
              <button
                type="submit"
                className="btn-emerald-gradient text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl flex items-center gap-1.5 flex-shrink-0 shadow-md"
              >
                <span>Find Stock</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-2">
              <button
                onClick={() => {
                  sounds.playClick();
                  onOpenDashboard();
                }}
                className="btn-emerald-gradient text-white text-sm font-bold px-6 py-3.5 rounded-2xl flex items-center gap-2 shadow-soft-lg group hover:scale-105 transition-all"
              >
                <Radio className="w-4 h-4 group-hover:animate-pulse text-emerald-200" />
                <span>Open Dashboard</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                onClick={() => {
                  sounds.playClick();
                  onOpenPOS();
                }}
                className="bg-white hover:bg-emerald-50 text-emerald-900 border-2 border-emerald-200 text-sm font-bold px-5 py-3.5 rounded-2xl flex items-center gap-2 shadow-soft-sm hover:border-emerald-400 transition-all hover:scale-105"
              >
                <ShoppingCart className="w-4 h-4 text-emerald-600" />
                <span>Quick Dispense POS</span>
              </button>
            </div>

            {/* Micro Trust Bullets */}
            <div className="pt-3 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs font-semibold text-slate-600">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span>Zero Database Setup</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span>Real-Time Expiry Countdown</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span>Local Offline Storage</span>
              </div>
            </div>

          </div>

          {/* Right Column: Animated Mascot & Live Status Card */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center relative">
            
            {/* Mascot in spotlight */}
            <div className="relative">
              <DoctorMascot size="lg" quote="Welcome to Medzo! Click me anytime for smart pharmacy tips." />
            </div>

            {/* Floating Live KPI Widget */}
            <div className="mt-4 w-full max-w-sm glass-card rounded-2xl p-4 shadow-soft-lg border border-emerald-200/80 animate-scale-in">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
                  <span className="text-xs font-bold text-slate-800 uppercase tracking-wide">Live Pharmacy Radar</span>
                </div>
                <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                  Real-time
                </span>
              </div>

              {/* ECG heartbeat divider */}
              <EcgWave className="h-6 opacity-70 my-1 text-emerald-500" color="#10B981" />

              <div className="grid grid-cols-3 gap-2 pt-2 text-center border-t border-slate-100">
                <div className="p-2 rounded-xl bg-emerald-50/60">
                  <div className="text-lg font-black text-emerald-800">{stats.totalMedicines}</div>
                  <div className="text-[10px] text-slate-500 font-medium">SKUs Tracked</div>
                </div>

                <div className="p-2 rounded-xl bg-amber-50/70">
                  <div className="text-lg font-black text-amber-700">{stats.warningCount + stats.criticalCount}</div>
                  <div className="text-[10px] text-amber-800 font-medium">Near Expiry</div>
                </div>

                <div className="p-2 rounded-xl bg-teal-50/60">
                  <div className="text-lg font-black text-teal-800">${stats.totalValuation.toLocaleString()}</div>
                  <div className="text-[10px] text-slate-500 font-medium">Stock Value</div>
                </div>
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
