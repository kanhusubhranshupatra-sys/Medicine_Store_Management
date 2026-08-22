import React from 'react';
import { X, AlertTriangle, AlertCircle, PackageX, Calendar, ArrowRight, ShieldCheck } from 'lucide-react';
import { ComputedMedicineItem } from '../../types/inventory';
import { sounds } from '../../services/soundService';

interface AlertDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: ComputedMedicineItem[];
  onSelectMedicine: (med: ComputedMedicineItem) => void;
}

export const AlertDrawer: React.FC<AlertDrawerProps> = ({
  isOpen,
  onClose,
  items,
  onSelectMedicine,
}) => {
  if (!isOpen) return null;

  const expired = items.filter((i) => i.expiryStatus === 'expired');
  const critical = items.filter((i) => i.expiryStatus === 'critical');
  const warning = items.filter((i) => i.expiryStatus === 'warning');
  const outOfStock = items.filter((i) => i.quantity === 0);
  const lowStock = items.filter((i) => i.quantity > 0 && i.quantity <= i.minThreshold);

  const totalAlerts = expired.length + critical.length + warning.length + outOfStock.length + lowStock.length;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden animate-fade-in">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity"
        onClick={() => {
          sounds.playClick();
          onClose();
        }}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col border-l border-emerald-100 animate-slide-up">
          {/* Header */}
          <div className="px-6 py-5 bg-gradient-to-r from-emerald-50 via-teal-50 to-white border-b border-emerald-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-300 flex items-center justify-center text-amber-600">
                <AlertTriangle className="w-5 h-5 animate-bounce-gentle" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900 font-heading">Safety & Stock Radar</h3>
                <p className="text-xs text-slate-500">{totalAlerts} active alerts requiring attention</p>
              </div>
            </div>
            <button
              onClick={() => {
                sounds.playClick();
                onClose();
              }}
              className="w-8 h-8 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 flex items-center justify-center transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Alert list */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {totalAlerts === 0 ? (
              <div className="text-center py-16">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                  <ShieldCheck className="w-8 h-8" />
                </div>
                <h4 className="text-base font-bold text-slate-800">All Clear!</h4>
                <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
                  No expired items or critical stock shortages found. Your pharmacy inventory is in prime health.
                </p>
              </div>
            ) : (
              <>
                {/* Expired Items */}
                {expired.length > 0 && (
                  <div>
                    <div className="flex items-center justify-between mb-2.5">
                      <span className="text-xs font-bold uppercase tracking-wider text-rose-700 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-rose-600 animate-ping" />
                        Expired ({expired.length}) — Quarantine Required
                      </span>
                    </div>
                    <div className="space-y-2">
                      {expired.map((med) => (
                        <div
                          key={med.id}
                          onClick={() => {
                            sounds.playClick();
                            onSelectMedicine(med);
                            onClose();
                          }}
                          className="p-3 rounded-xl bg-rose-50/80 border border-rose-200 hover:border-rose-300 cursor-pointer transition-all flex items-center justify-between group"
                        >
                          <div>
                            <div className="font-semibold text-xs text-slate-900 group-hover:text-rose-700">{med.name}</div>
                            <div className="text-[11px] text-rose-700 mt-0.5">
                              Batch: {med.batchNumber} • Expired {Math.abs(med.daysUntilExpiry)} days ago ({med.expiryDate})
                            </div>
                          </div>
                          <ArrowRight className="w-4 h-4 text-rose-400 group-hover:translate-x-1 transition-transform" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Critical (<15 days) */}
                {critical.length > 0 && (
                  <div>
                    <div className="flex items-center justify-between mb-2.5">
                      <span className="text-xs font-bold uppercase tracking-wider text-red-600 flex items-center gap-1.5">
                        <AlertCircle className="w-4 h-4 text-red-500" />
                        Critical Expiry ({critical.length}) — Under 15 Days
                      </span>
                    </div>
                    <div className="space-y-2">
                      {critical.map((med) => (
                        <div
                          key={med.id}
                          onClick={() => {
                            sounds.playClick();
                            onSelectMedicine(med);
                            onClose();
                          }}
                          className="p-3 rounded-xl bg-red-50/70 border border-red-200 hover:border-red-300 cursor-pointer transition-all flex items-center justify-between group"
                        >
                          <div>
                            <div className="font-semibold text-xs text-slate-900 group-hover:text-red-700">{med.name}</div>
                            <div className="text-[11px] text-red-600 font-medium mt-0.5 flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              Expires in {med.daysUntilExpiry} days • {med.quantity} in stock
                            </div>
                          </div>
                          <span className="text-[10px] font-bold bg-red-100 text-red-700 px-2 py-0.5 rounded-full">
                            {med.daysUntilExpiry}d left
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Warning (15-30 days) */}
                {warning.length > 0 && (
                  <div>
                    <div className="flex items-center justify-between mb-2.5">
                      <span className="text-xs font-bold uppercase tracking-wider text-amber-700 flex items-center gap-1.5">
                        <Calendar className="w-4 h-4 text-amber-500" />
                        Expiring Soon ({warning.length}) — 15 to 30 Days
                      </span>
                    </div>
                    <div className="space-y-2">
                      {warning.map((med) => (
                        <div
                          key={med.id}
                          onClick={() => {
                            sounds.playClick();
                            onSelectMedicine(med);
                            onClose();
                          }}
                          className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 hover:border-amber-300 cursor-pointer transition-all flex items-center justify-between group"
                        >
                          <div>
                            <div className="font-semibold text-xs text-slate-900 group-hover:text-amber-800">{med.name}</div>
                            <div className="text-[11px] text-amber-700 mt-0.5">
                              Batch: {med.batchNumber} • Expires in {med.daysUntilExpiry} days
                            </div>
                          </div>
                          <span className="text-[10px] font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">
                            {med.daysUntilExpiry}d left
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Stock Shortages */}
                {(outOfStock.length > 0 || lowStock.length > 0) && (
                  <div>
                    <div className="flex items-center justify-between mb-2.5">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                        <PackageX className="w-4 h-4 text-orange-500" />
                        Stock Depletions ({outOfStock.length + lowStock.length})
                      </span>
                    </div>
                    <div className="space-y-2">
                      {outOfStock.map((med) => (
                        <div
                          key={med.id}
                          onClick={() => {
                            sounds.playClick();
                            onSelectMedicine(med);
                            onClose();
                          }}
                          className="p-3 rounded-xl bg-slate-50 border border-slate-200 hover:border-slate-300 cursor-pointer transition-all flex items-center justify-between"
                        >
                          <div>
                            <div className="font-semibold text-xs text-slate-900">{med.name}</div>
                            <div className="text-[11px] text-rose-600 font-bold mt-0.5">
                              OUT OF STOCK (0 units) • Min threshold: {med.minThreshold}
                            </div>
                          </div>
                          <span className="text-[10px] font-bold bg-rose-100 text-rose-700 px-2 py-0.5 rounded-full">
                            Restock
                          </span>
                        </div>
                      ))}
                      {lowStock.map((med) => (
                        <div
                          key={med.id}
                          onClick={() => {
                            sounds.playClick();
                            onSelectMedicine(med);
                            onClose();
                          }}
                          className="p-3 rounded-xl bg-orange-50/70 border border-orange-200 hover:border-orange-300 cursor-pointer transition-all flex items-center justify-between"
                        >
                          <div>
                            <div className="font-semibold text-xs text-slate-900">{med.name}</div>
                            <div className="text-[11px] text-orange-700 mt-0.5">
                              Only {med.quantity} remaining (Threshold: {med.minThreshold})
                            </div>
                          </div>
                          <span className="text-[10px] font-bold bg-orange-100 text-orange-800 px-2 py-0.5 rounded-full">
                            Low
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Footer note */}
          <div className="p-4 bg-slate-50 border-t border-slate-100 text-center">
            <p className="text-[11px] text-slate-500">
              Medzo automated expiry radar checks stock status dynamically every second.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
