import React, { useState, useEffect } from 'react';
import { 
  Pill, 
  LayoutDashboard, 
  ShoppingCart, 
  Radio, 
  History, 
  Plus, 
  Bell, 
  Volume2, 
  VolumeX, 
  Sparkles,
  Home,
  Menu,
  X
} from 'lucide-react';
import { sounds } from '../../services/soundService';
import { ComputedMedicineItem } from '../../types/inventory';

interface NavbarProps {
  currentTab: 'landing' | 'inventory' | 'pos' | 'analytics' | 'audit';
  onSelectTab: (tab: 'landing' | 'inventory' | 'pos' | 'analytics' | 'audit') => void;
  onOpenAddModal: () => void;
  onOpenAlertDrawer: () => void;
  items: ComputedMedicineItem[];
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  onSelectTab,
  onOpenAddModal,
  onOpenAlertDrawer,
  items,
}) => {
  const [isMuted, setIsMuted] = useState(sounds.getMuted());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Compute urgent alerts count
  const urgentAlertsCount = items.filter(
    (i) => i.expiryStatus === 'expired' || i.expiryStatus === 'critical' || i.quantity <= i.minThreshold
  ).length;

  const toggleAudio = () => {
    const nextMute = sounds.toggleMute();
    setIsMuted(nextMute);
  };

  const navItems = [
    { id: 'landing', label: 'Home', icon: Home },
    { id: 'inventory', label: 'Inventory', icon: LayoutDashboard },
    { id: 'pos', label: 'Quick Dispense', icon: ShoppingCart },
    { id: 'analytics', label: 'Expiry Radar', icon: Radio },
    { id: 'audit', label: 'Audit Trail', icon: History },
  ] as const;

  return (
    <header className="sticky top-0 z-40 w-full glass-panel border-b border-emerald-100/80 shadow-soft-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          
          {/* Brand Logo */}
          <div 
            onClick={() => {
              sounds.playClick();
              onSelectTab('landing');
            }}
            className="flex items-center gap-3 cursor-pointer group select-none"
          >
            <div className="relative w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-400 p-0.5 shadow-soft-md group-hover:scale-105 transition-transform">
              <div className="w-full h-full bg-white rounded-[14px] flex items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 bg-emerald-500/10" />
                <div className="relative flex items-center justify-center text-emerald-600">
                  <Pill className="w-5 h-5 sm:w-6 sm:h-6 transform -rotate-45 group-hover:rotate-0 transition-transform duration-300" />
                </div>
              </div>
              <div className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-amber-400 rounded-full border-2 border-white animate-pulse" />
            </div>

            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xl sm:text-2xl font-black tracking-tight text-emerald-950 font-heading">
                  Med<span className="text-emerald-500">zo</span>
                </span>
                <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded-md uppercase tracking-wider">
                  v1.0
                </span>
              </div>
              <p className="text-[10px] sm:text-xs text-emerald-700/80 font-medium -mt-0.5 hidden sm:block">
                Smart Medicine & Expiry Tracker
              </p>
            </div>
          </div>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-100/80 p-1.5 rounded-2xl border border-slate-200/60">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    sounds.playClick();
                    onSelectTab(item.id);
                  }}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all duration-200 ${
                    isActive
                      ? 'bg-white text-emerald-800 shadow-soft-sm font-bold scale-100'
                      : 'text-slate-600 hover:text-emerald-700 hover:bg-white/50'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-600' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Actions & Alerts */}
          <div className="flex items-center gap-2 sm:gap-3">
            
            {/* Audio Toggle */}
            <button
              onClick={toggleAudio}
              title={isMuted ? 'Unmute friendly sound effects' : 'Mute sound effects'}
              className="p-2 sm:p-2.5 rounded-xl bg-white hover:bg-emerald-50 border border-slate-200/70 text-slate-600 hover:text-emerald-700 transition-all shadow-soft-sm hover:scale-105"
            >
              {isMuted ? <VolumeX className="w-4 h-4 text-slate-400" /> : <Volume2 className="w-4 h-4 text-emerald-600" />}
            </button>

            {/* Notification / Alert Radar Bell */}
            <button
              onClick={() => {
                sounds.playAlert();
                onOpenAlertDrawer();
              }}
              title="View active expiry & stock alerts"
              className="relative p-2 sm:p-2.5 rounded-xl bg-white hover:bg-amber-50 border border-slate-200/70 text-slate-600 hover:text-amber-600 transition-all shadow-soft-sm hover:scale-105"
            >
              <Bell className={`w-4 h-4 ${urgentAlertsCount > 0 ? 'text-amber-500 animate-wiggle' : 'text-slate-500'}`} />
              {urgentAlertsCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center px-1 border-2 border-white animate-pulse">
                  {urgentAlertsCount}
                </span>
              )}
            </button>

            {/* Add Medicine Primary Action */}
            <button
              onClick={() => {
                sounds.playClick();
                onOpenAddModal();
              }}
              className="btn-emerald-gradient text-white text-xs sm:text-sm font-bold px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl flex items-center gap-1.5 group shadow-soft-md"
            >
              <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform duration-200" />
              <span className="hidden xs:inline">Add Medicine</span>
            </button>

            {/* Mobile Hamburger Menu button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl bg-white md:hidden border border-slate-200 text-slate-600"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden py-3 border-t border-emerald-100 bg-white/95 rounded-b-2xl shadow-lg space-y-1 animate-slide-up">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    sounds.playClick();
                    onSelectTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold text-left transition-colors ${
                    isActive
                      ? 'bg-emerald-50 text-emerald-800 font-bold border-l-4 border-emerald-600'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-600' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </header>
  );
};
