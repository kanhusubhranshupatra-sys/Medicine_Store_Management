import React from 'react';
import { 
  ShieldAlert, 
  Clock, 
  ShoppingCart, 
  QrCode, 
  Layers, 
  Sparkles,
  ArrowRight,
  TrendingUp,
  FileSpreadsheet
} from 'lucide-react';
import { StethoscopeSvg } from '../illustrations/StethoscopeSvg';
import { SyringeSvg } from '../illustrations/SyringeSvg';

interface ValuePropsProps {
  onOpenFeature: (tab: 'inventory' | 'pos' | 'analytics' | 'audit') => void;
}

export const ValueProps: React.FC<ValuePropsProps> = ({ onOpenFeature }) => {
  const features = [
    {
      title: 'Automated 30-Day Expiry Radar',
      tag: 'Critical Safety',
      desc: 'Color-coded visual alerts (Red for critical/expired, Yellow for 30-day warning, Green for safe). Never let medications expire unnoticed on shelves.',
      icon: Clock,
      color: 'from-amber-500 to-rose-500',
      badgeBg: 'bg-amber-100 text-amber-800',
      target: 'analytics' as const,
    },
    {
      title: 'Instant Dispense & POS Mode',
      tag: 'Rapid Billing',
      desc: 'Pharmacist billing checkout with batch auto-selection, automated discounts, printable receipts, and real-time inventory quantity deductions.',
      icon: ShoppingCart,
      color: 'from-emerald-500 to-teal-600',
      badgeBg: 'bg-emerald-100 text-emerald-800',
      target: 'pos' as const,
    },
    {
      title: 'Live Stock & Threshold Counters',
      tag: 'Smart Reordering',
      desc: 'One-click +/- stock quick increment, custom reorder safety thresholds, and instant out-of-stock emergency markers.',
      icon: Layers,
      color: 'from-blue-500 to-indigo-600',
      badgeBg: 'bg-blue-100 text-blue-800',
      target: 'inventory' as const,
    },
    {
      title: 'Batch Traceability & QR Codes',
      tag: 'Full Compliance',
      desc: 'Track manufacturer batch numbers, cold-storage rack locations (Shelf A-04, Fridge B-2), and print batch labels on demand.',
      icon: QrCode,
      color: 'from-purple-500 to-pink-500',
      badgeBg: 'bg-purple-100 text-purple-800',
      target: 'inventory' as const,
    },
  ];

  return (
    <section className="py-16 md:py-24 bg-white relative overflow-hidden">
      
      {/* Subtle background icons */}
      <div className="absolute top-10 right-10 opacity-10 pointer-events-none">
        <StethoscopeSvg className="w-48 h-48" />
      </div>
      <div className="absolute bottom-10 left-10 opacity-10 pointer-events-none">
        <SyringeSvg className="w-40 h-40" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
            <span>Built For Modern Pharmacies & Clinics</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 font-heading">
            Everything You Need To Run A Waste-Free Medicine Store
          </h2>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            Eliminate medication spoilage, prevent dispensing errors, and maintain crystal-clear visibility over every batch in stock.
          </p>
        </div>

        {/* 4 Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((f, i) => {
            const Icon = f.icon;
            return (
              <div
                key={i}
                onClick={() => onOpenFeature(f.target)}
                className="glass-card rounded-3xl p-6 flex flex-col justify-between cursor-pointer group hover:border-emerald-300"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${f.color} text-white flex items-center justify-center shadow-soft-sm group-hover:scale-110 group-hover:rotate-3 transition-all duration-300`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${f.badgeBg}`}>
                      {f.tag}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-slate-900 font-heading mb-2 group-hover:text-emerald-700 transition-colors">
                    {f.title}
                  </h3>

                  <p className="text-xs text-slate-500 leading-relaxed">
                    {f.desc}
                  </p>
                </div>

                <div className="pt-6 mt-4 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-emerald-600 group-hover:text-emerald-700">
                  <span>Explore Feature</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
