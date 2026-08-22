import React from 'react';
import { 
  Package, 
  AlertTriangle, 
  AlertOctagon, 
  DollarSign, 
  Layers, 
  TrendingDown, 
  CheckCircle2,
  Calendar
} from 'lucide-react';
import { InventoryStats } from '../../types/inventory';
import { sounds } from '../../services/soundService';

interface MetricCardsProps {
  stats: InventoryStats;
  activeFilter: string;
  onFilterClick: (filterKey: string) => void;
}

export const MetricCards: React.FC<MetricCardsProps> = ({
  stats,
  activeFilter,
  onFilterClick,
}) => {
  const nearExpiryTotal = stats.criticalCount + stats.warningCount;

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5 mb-6">
      
      {/* 1. Total SKUs */}
      <div
        onClick={() => {
          sounds.playClick();
          onFilterClick('ALL');
        }}
        className={`glass-card rounded-2xl p-4 cursor-pointer transition-all ${
          activeFilter === 'ALL' ? 'ring-2 ring-emerald-500 bg-emerald-50/40' : ''
        }`}
      >
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Total SKUs</span>
          <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
            <Package className="w-4 h-4" />
          </div>
        </div>
        <div className="text-2xl font-black text-slate-900 font-heading">{stats.totalMedicines}</div>
        <div className="text-[11px] text-emerald-700 font-semibold mt-0.5">
          {stats.totalUnits.toLocaleString()} units in stock
        </div>
      </div>

      {/* 2. Expired (<0 days) */}
      <div
        onClick={() => {
          sounds.playAlert();
          onFilterClick('EXPIRED');
        }}
        className={`glass-card rounded-2xl p-4 cursor-pointer transition-all ${
          stats.expiredCount > 0 ? 'border-rose-300 bg-rose-50/50 hover:bg-rose-50' : ''
        } ${activeFilter === 'EXPIRED' ? 'ring-2 ring-rose-500 bg-rose-100/50' : ''}`}
      >
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-bold text-rose-700 uppercase tracking-wider flex items-center gap-1">
            {stats.expiredCount > 0 && <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />}
            Expired
          </span>
          <div className="w-8 h-8 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center">
            <AlertOctagon className="w-4 h-4" />
          </div>
        </div>
        <div className="text-2xl font-black text-rose-700 font-heading">{stats.expiredCount}</div>
        <div className="text-[11px] text-rose-600 font-semibold mt-0.5">
          {stats.expiredCount > 0 ? 'Requires Quarantine' : 'Zero expired'}
        </div>
      </div>

      {/* 3. Expiring Soon (Critical + Warning <30 days) */}
      <div
        onClick={() => {
          sounds.playAlert();
          onFilterClick('NEAR_EXPIRY');
        }}
        className={`glass-card rounded-2xl p-4 cursor-pointer transition-all ${
          nearExpiryTotal > 0 ? 'border-amber-300 bg-amber-50/50 hover:bg-amber-50' : ''
        } ${activeFilter === 'NEAR_EXPIRY' ? 'ring-2 ring-amber-500 bg-amber-100/50' : ''}`}
      >
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-bold text-amber-800 uppercase tracking-wider">Nearing Expiry</span>
          <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
            <Calendar className="w-4 h-4" />
          </div>
        </div>
        <div className="text-2xl font-black text-amber-800 font-heading">{nearExpiryTotal}</div>
        <div className="text-[11px] text-amber-700 font-semibold mt-0.5">
          {stats.criticalCount} crit / {stats.warningCount} warn
        </div>
      </div>

      {/* 4. Safe Expiry (>30 days) */}
      <div
        onClick={() => {
          sounds.playClick();
          onFilterClick('SAFE');
        }}
        className={`glass-card rounded-2xl p-4 cursor-pointer transition-all ${
          activeFilter === 'SAFE' ? 'ring-2 ring-emerald-500 bg-emerald-50/40' : ''
        }`}
      >
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Safe & Fresh</span>
          <div className="w-8 h-8 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center">
            <CheckCircle2 className="w-4 h-4" />
          </div>
        </div>
        <div className="text-2xl font-black text-emerald-800 font-heading">{stats.safeCount}</div>
        <div className="text-[11px] text-emerald-600 font-semibold mt-0.5">
          &gt; 30 days valid
        </div>
      </div>

      {/* 5. Low / Out of Stock */}
      <div
        onClick={() => {
          sounds.playClick();
          onFilterClick('LOW_STOCK');
        }}
        className={`glass-card rounded-2xl p-4 cursor-pointer transition-all ${
          (stats.lowStockCount > 0 || stats.outOfStockCount > 0) ? 'border-orange-300 bg-orange-50/40' : ''
        } ${activeFilter === 'LOW_STOCK' ? 'ring-2 ring-orange-500 bg-orange-100/50' : ''}`}
      >
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-bold text-orange-800 uppercase tracking-wider">Low Stock</span>
          <div className="w-8 h-8 rounded-xl bg-orange-100 text-orange-700 flex items-center justify-center">
            <TrendingDown className="w-4 h-4" />
          </div>
        </div>
        <div className="text-2xl font-black text-orange-800 font-heading">
          {stats.lowStockCount + stats.outOfStockCount}
        </div>
        <div className="text-[11px] text-orange-700 font-semibold mt-0.5">
          {stats.outOfStockCount} out of stock
        </div>
      </div>

      {/* 6. Total Stock Valuation */}
      <div className="glass-card rounded-2xl p-4 bg-gradient-to-br from-emerald-600 to-teal-700 text-white shadow-soft-md">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-bold text-emerald-100 uppercase tracking-wider">Valuation</span>
          <div className="w-8 h-8 rounded-xl bg-white/20 text-white flex items-center justify-center backdrop-blur-sm">
            <DollarSign className="w-4 h-4" />
          </div>
        </div>
        <div className="text-2xl font-black font-heading">${stats.totalValuation.toLocaleString()}</div>
        <div className="text-[11px] text-emerald-100 font-medium mt-0.5">
          Estimated retail value
        </div>
      </div>

    </div>
  );
};
