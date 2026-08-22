import React, { useState } from 'react';
import { 
  Radio, 
  AlertTriangle, 
  AlertOctagon, 
  CheckCircle2, 
  Clock, 
  TrendingUp, 
  Sparkles, 
  Percent, 
  Trash2, 
  ShieldAlert,
  BarChart3,
  Calendar,
  Layers,
  ArrowRight
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { ComputedMedicineItem, CategoryType } from '../../types/inventory';
import { db } from '../../services/db';
import { sounds } from '../../services/soundService';

interface ExpiryRadarPageProps {
  medicines: ComputedMedicineItem[];
  onRefreshData: () => void;
  onSelectMedicine: (med: ComputedMedicineItem) => void;
}

export const ExpiryRadarPage: React.FC<ExpiryRadarPageProps> = ({
  medicines,
  onRefreshData,
  onSelectMedicine,
}) => {
  const [activeTab, setActiveTab] = useState<'timeline' | 'categories' | 'fefo'>('timeline');

  // Groups by Expiry Window
  const expired = medicines.filter((m) => m.expiryStatus === 'expired');
  const critical = medicines.filter((m) => m.expiryStatus === 'critical');
  const warning = medicines.filter((m) => m.expiryStatus === 'warning');
  const next3Months = medicines.filter((m) => m.daysUntilExpiry > 30 && m.daysUntilExpiry <= 90);
  const next6Months = medicines.filter((m) => m.daysUntilExpiry > 90 && m.daysUntilExpiry <= 180);
  const safeFuture = medicines.filter((m) => m.daysUntilExpiry > 180);

  // Category Breakdown Stats
  const categoryMap = new Map<string, { count: number; value: number; nearExpiry: number }>();
  medicines.forEach((m) => {
    const current = categoryMap.get(m.category) || { count: 0, value: 0, nearExpiry: 0 };
    current.count += m.quantity;
    current.value += m.totalValue;
    if (m.expiryStatus === 'critical' || m.expiryStatus === 'warning' || m.expiryStatus === 'expired') {
      current.nearExpiry += 1;
    }
    categoryMap.set(m.category, current);
  });

  const categoryStats = Array.from(categoryMap.entries()).map(([category, data]) => ({
    category,
    ...data,
  })).sort((a, b) => b.value - a.value);

  // FEFO (First-Expiry-First-Out) Sorted list
  const fefoList = [...medicines].sort((a, b) => a.daysUntilExpiry - b.daysUntilExpiry);

  // Bulk Clearance Action: Apply 25% discount to warning/critical items
  const handleApplyClearanceDiscount = () => {
    sounds.playSuccess();
    const nearExpiryItems = medicines.filter((m) => m.expiryStatus === 'critical' || m.expiryStatus === 'warning');
    
    let updatedCount = 0;
    nearExpiryItems.forEach((m) => {
      const discountedPrice = Number((m.price * 0.75).toFixed(2));
      db.updateMedicine(m.id, { price: discountedPrice });
      updatedCount++;
    });

    try {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.6 },
      });
    } catch {
      // fallback
    }

    alert(`Applied 25% clearance discount to ${updatedCount} near-expiry medicines to accelerate sales before expiration.`);
    onRefreshData();
  };

  // Bulk Discard Action: Zero out or quarantine all expired items
  const handleQuarantineExpired = () => {
    sounds.playDelete();
    if (expired.length === 0) {
      alert('No expired items found.');
      return;
    }

    if (window.confirm(`Quarantine & mark ${expired.length} expired medicine batches for disposal/vendor return?`)) {
      expired.forEach((m) => {
        db.updateMedicine(m.id, {
          quantity: 0,
          rackLocation: 'Quarantine Bin / Return Vendor',
          notes: `[QUARANTINED on ${new Date().toLocaleDateString()}] Expired stock removed from active shelves.`,
        });
      });
      sounds.playSuccess();
      onRefreshData();
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in space-y-8">
      
      {/* Header & Bulk Operations */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <Radio className="w-5 h-5 animate-pulse" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 font-heading">
              Smart Expiry Radar & Timeline
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Proactive shelf-life forecasting, First-Expiry-First-Out (FEFO) audit, and automated waste reduction.
          </p>
        </div>

        {/* Bulk Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleApplyClearanceDiscount}
            disabled={critical.length === 0 && warning.length === 0}
            className="px-4 py-2 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors disabled:opacity-40"
          >
            <Percent className="w-4 h-4 text-amber-600" />
            <span>25% Off Near-Expiry Items ({critical.length + warning.length})</span>
          </button>

          <button
            onClick={handleQuarantineExpired}
            disabled={expired.length === 0}
            className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-300 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors disabled:opacity-40"
          >
            <Trash2 className="w-4 h-4 text-rose-600" />
            <span>Quarantine Expired ({expired.length})</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 bg-slate-100/80 p-1.5 rounded-2xl w-fit">
        <button
          onClick={() => {
            sounds.playClick();
            setActiveTab('timeline');
          }}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'timeline'
              ? 'bg-white text-emerald-800 shadow-soft-sm'
              : 'text-slate-600 hover:text-emerald-700'
          }`}
        >
          📅 6-Month Expiry Timeline
        </button>

        <button
          onClick={() => {
            sounds.playClick();
            setActiveTab('fefo');
          }}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'fefo'
              ? 'bg-white text-emerald-800 shadow-soft-sm'
              : 'text-slate-600 hover:text-emerald-700'
          }`}
        >
          ⚡ FEFO Priority Radar ({fefoList.length})
        </button>

        <button
          onClick={() => {
            sounds.playClick();
            setActiveTab('categories');
          }}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'categories'
              ? 'bg-white text-emerald-800 shadow-soft-sm'
              : 'text-slate-600 hover:text-emerald-700'
          }`}
        >
          📊 Category Valuation Breakdown
        </button>
      </div>

      {/* TAB 1: 6-Month Expiry Timeline */}
      {activeTab === 'timeline' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
            
            {/* Window 1: Expired */}
            <div className="glass-card rounded-2xl p-4 border-rose-200 bg-rose-50/40">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold text-rose-700 uppercase">Expired</span>
                <span className="text-xs font-mono font-bold bg-rose-200 text-rose-800 px-1.5 rounded">
                  {expired.length}
                </span>
              </div>
              <div className="text-lg font-black text-rose-800">{expired.length} Batches</div>
              <p className="text-[10px] text-rose-600 mt-1">Requires immediate disposal</p>
            </div>

            {/* Window 2: < 15 Days */}
            <div className="glass-card rounded-2xl p-4 border-red-200 bg-red-50/40">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold text-red-700 uppercase">1-15 Days</span>
                <span className="text-xs font-mono font-bold bg-red-200 text-red-800 px-1.5 rounded animate-pulse">
                  {critical.length}
                </span>
              </div>
              <div className="text-lg font-black text-red-800">{critical.length} Batches</div>
              <p className="text-[10px] text-red-600 mt-1">Critical urgency</p>
            </div>

            {/* Window 3: 15-30 Days */}
            <div className="glass-card rounded-2xl p-4 border-amber-200 bg-amber-50/40">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold text-amber-800 uppercase">15-30 Days</span>
                <span className="text-xs font-mono font-bold bg-amber-200 text-amber-900 px-1.5 rounded">
                  {warning.length}
                </span>
              </div>
              <div className="text-lg font-black text-amber-800">{warning.length} Batches</div>
              <p className="text-[10px] text-amber-700 mt-1">Dispense or discount</p>
            </div>

            {/* Window 4: 1-3 Months */}
            <div className="glass-card rounded-2xl p-4 border-emerald-100 bg-emerald-50/40">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold text-emerald-800 uppercase">1-3 Months</span>
                <span className="text-xs font-mono font-bold bg-emerald-200 text-emerald-800 px-1.5 rounded">
                  {next3Months.length}
                </span>
              </div>
              <div className="text-lg font-black text-emerald-900">{next3Months.length} Batches</div>
              <p className="text-[10px] text-emerald-700 mt-1">Upcoming stock rotation</p>
            </div>

            {/* Window 5: 3-6 Months */}
            <div className="glass-card rounded-2xl p-4 border-emerald-100 bg-emerald-50/40">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold text-teal-800 uppercase">3-6 Months</span>
                <span className="text-xs font-mono font-bold bg-teal-200 text-teal-800 px-1.5 rounded">
                  {next6Months.length}
                </span>
              </div>
              <div className="text-lg font-black text-teal-900">{next6Months.length} Batches</div>
              <p className="text-[10px] text-teal-700 mt-1">Healthy shelf buffer</p>
            </div>

            {/* Window 6: > 6 Months */}
            <div className="glass-card rounded-2xl p-4 border-emerald-100 bg-emerald-50/40">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold text-slate-600 uppercase">&gt; 6 Months</span>
                <span className="text-xs font-mono font-bold bg-slate-200 text-slate-800 px-1.5 rounded">
                  {safeFuture.length}
                </span>
              </div>
              <div className="text-lg font-black text-slate-900">{safeFuture.length} Batches</div>
              <p className="text-[10px] text-slate-500 mt-1">Maximum shelf life</p>
            </div>

          </div>

          {/* Timeline Visual Cards of Critical & Warning medicines */}
          <div className="glass-card rounded-3xl p-6 shadow-soft-md border border-emerald-100">
            <h3 className="text-base font-bold text-slate-900 font-heading mb-4 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              <span>Prioritized Urgent Attention Items (&lt; 30 Days or Expired)</span>
            </h3>

            {[...expired, ...critical, ...warning].length === 0 ? (
              <div className="text-center py-10">
                <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
                <h4 className="text-sm font-bold text-slate-800">Zero Near-Expiry Items</h4>
                <p className="text-xs text-slate-500 mt-1">All medications in stock have over 30 days of shelf life remaining.</p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {[...expired, ...critical, ...warning].map((med) => (
                  <div
                    key={med.id}
                    onClick={() => onSelectMedicine(med)}
                    className="p-3.5 rounded-2xl bg-slate-50 hover:bg-emerald-50/70 border border-slate-200/80 hover:border-emerald-300 transition-all cursor-pointer flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs ${
                        med.expiryStatus === 'expired'
                          ? 'bg-rose-100 text-rose-800'
                          : med.expiryStatus === 'critical'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        {med.daysUntilExpiry <= 0 ? '0d' : `${med.daysUntilExpiry}d`}
                      </div>

                      <div>
                        <div className="font-bold text-xs sm:text-sm text-slate-900">{med.name}</div>
                        <div className="text-[11px] text-slate-500">
                          {med.genericName} • {med.strength} • <span className="font-mono">{med.batchNumber}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 text-right">
                      <div>
                        <div className="font-bold text-xs text-slate-800">{med.quantity} in stock</div>
                        <div className="text-[10px] text-slate-400">Exp: {med.expiryDate}</div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-slate-400" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: FEFO Priority Radar */}
      {activeTab === 'fefo' && (
        <div className="glass-card rounded-3xl p-6 shadow-soft-md border border-emerald-100 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900 font-heading">
                First-Expiry-First-Out (FEFO) Sequence
              </h3>
              <p className="text-xs text-slate-500">
                Dispense medications from top to bottom to maintain zero shelf spoilage.
              </p>
            </div>
            <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full">
              {fefoList.length} total SKUs sorted
            </span>
          </div>

          <div className="space-y-2">
            {fefoList.map((med, index) => (
              <div
                key={med.id}
                onClick={() => onSelectMedicine(med)}
                className="p-3 rounded-2xl bg-slate-50 hover:bg-emerald-50/60 border border-slate-200/80 transition-all cursor-pointer flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <span className="w-6 text-center font-mono font-bold text-xs text-slate-400">
                    #{index + 1}
                  </span>
                  <div>
                    <span className="font-bold text-xs text-slate-900">{med.name}</span>
                    <span className="text-[11px] text-slate-500 block">
                      {med.category} • Batch: {med.batchNumber} • Shelf: {med.rackLocation}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                    med.expiryStatus === 'expired'
                      ? 'bg-rose-100 text-rose-800'
                      : med.expiryStatus === 'critical'
                      ? 'bg-red-100 text-red-800 animate-pulse'
                      : med.expiryStatus === 'warning'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-emerald-100 text-emerald-800'
                  }`}>
                    {med.daysUntilExpiry > 0 ? `${med.daysUntilExpiry} days left` : 'Expired'}
                  </span>
                  <span className="text-xs font-bold text-slate-700 min-w-[70px] text-right">
                    {med.quantity} units
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: Categories & Valuation Breakdown */}
      {activeTab === 'categories' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {categoryStats.map((cat) => {
            const totalStockValuation = medicines.reduce((a, b) => a + b.totalValue, 0) || 1;
            const percentOfTotal = ((cat.value / totalStockValuation) * 100).toFixed(1);

            return (
              <div key={cat.category} className="glass-card rounded-3xl p-5 shadow-soft-sm border border-emerald-100">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-bold text-sm text-slate-900 font-heading">{cat.category}</h4>
                  <span className="text-xs font-black text-emerald-700">${cat.value.toFixed(2)}</span>
                </div>

                {/* Progress bar */}
                <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden mb-3">
                  <div 
                    className="h-full bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full"
                    style={{ width: `${percentOfTotal}%` }}
                  />
                </div>

                <div className="grid grid-cols-3 gap-2 text-center text-xs pt-2 border-t border-slate-100">
                  <div>
                    <span className="text-[10px] text-slate-400 block">Units</span>
                    <span className="font-bold text-slate-800">{cat.count}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">% of Store</span>
                    <span className="font-bold text-emerald-700">{percentOfTotal}%</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">Near Expiry</span>
                    <span className={`font-bold ${cat.nearExpiry > 0 ? 'text-amber-600' : 'text-slate-400'}`}>
                      {cat.nearExpiry}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};
