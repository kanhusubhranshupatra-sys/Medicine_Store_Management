import React from 'react';
import { Pill, Heart, Shield, RefreshCw, Sparkles, CheckCircle2 } from 'lucide-react';
import { db } from '../../services/db';
import { sounds } from '../../services/soundService';

interface FooterProps {
  onResetDemo: () => void;
  onNavigateTab: (tab: 'landing' | 'inventory' | 'pos' | 'analytics' | 'audit') => void;
}

export const Footer: React.FC<FooterProps> = ({ onResetDemo, onNavigateTab }) => {
  return (
    <footer className="bg-white border-t border-emerald-100/80 mt-16 pt-12 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-slate-100">
          
          {/* Brand Col */}
          <div className="md:col-span-1 space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-soft-sm">
                <Pill className="w-4 h-4 transform -rotate-45" />
              </div>
              <span className="text-xl font-black text-emerald-950 font-heading">
                Med<span className="text-emerald-500">zo</span>
              </span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Empowering pharmacies and healthcare clinics with smart expiry radars, instant stock tracking, and friendly medical automation.
            </p>
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg w-fit">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Real-time System Operational</span>
            </div>
          </div>

          {/* Quick Nav */}
          <div>
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3">Quick Navigation</h4>
            <ul className="space-y-2 text-xs text-slate-600">
              <li>
                <button onClick={() => onNavigateTab('inventory')} className="hover:text-emerald-600 transition-colors">
                  📦 Full Inventory Catalog
                </button>
              </li>
              <li>
                <button onClick={() => onNavigateTab('pos')} className="hover:text-emerald-600 transition-colors">
                  ⚡ Quick Dispense & POS
                </button>
              </li>
              <li>
                <button onClick={() => onNavigateTab('analytics')} className="hover:text-emerald-600 transition-colors">
                  📡 Expiry Radar & Trends
                </button>
              </li>
              <li>
                <button onClick={() => onNavigateTab('audit')} className="hover:text-emerald-600 transition-colors">
                  📜 Transaction Audit Trail
                </button>
              </li>
            </ul>
          </div>

          {/* Security & Features */}
          <div>
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3">Smart Capabilities</h4>
            <ul className="space-y-2 text-xs text-slate-500">
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                <span>30-Day Automated Expiry Warning</span>
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                <span>Batch & Shelf-Location Tracking</span>
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                <span>Instant Prescription Billing & Receipts</span>
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                <span>Offline LocalStorage Persistence</span>
              </li>
            </ul>
          </div>

          {/* Demo Controls */}
          <div>
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3">Demo Controls</h4>
            <p className="text-xs text-slate-500 mb-3">
              Need to test clean state or reset sample catalog after adding/dispensing test medicines?
            </p>
            <button
              onClick={() => {
                if (window.confirm('Reset all inventory data to default demo medicines?')) {
                  sounds.playSuccess();
                  onResetDemo();
                }
              }}
              className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-100 hover:bg-emerald-100 text-slate-700 hover:text-emerald-800 text-xs font-bold transition-all border border-slate-200 hover:border-emerald-300 shadow-sm"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reset to Demo Dataset</span>
            </button>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} Medzo Health Systems. Built with precision, care & friendly animations.</p>
          <div className="flex items-center gap-1 text-emerald-700 font-medium">
            <span>Made with</span>
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
            <span>for pharmacists & patients</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
