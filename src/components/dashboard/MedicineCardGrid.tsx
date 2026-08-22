import React from 'react';
import { 
  Plus, 
  Minus, 
  Edit3, 
  Trash2, 
  QrCode, 
  ShoppingCart, 
  MapPin, 
  AlertTriangle, 
  AlertOctagon, 
  CheckCircle2, 
  Calendar,
  Pill
} from 'lucide-react';
import { ComputedMedicineItem } from '../../types/inventory';
import { sounds } from '../../services/soundService';

interface MedicineCardGridProps {
  items: ComputedMedicineItem[];
  onQuickAdjustStock: (id: string, delta: number) => void;
  onEdit: (med: ComputedMedicineItem) => void;
  onDelete: (id: string, name: string) => void;
  onViewDetails: (med: ComputedMedicineItem) => void;
  onQuickDispense: (med: ComputedMedicineItem) => void;
  onOpenAddModal: () => void;
}

export const MedicineCardGrid: React.FC<MedicineCardGridProps> = ({
  items,
  onQuickAdjustStock,
  onEdit,
  onDelete,
  onViewDetails,
  onQuickDispense,
  onOpenAddModal,
}) => {
  if (items.length === 0) {
    return null;
  }

  const getExpiryBadge = (med: ComputedMedicineItem) => {
    if (med.expiryStatus === 'expired') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[10px] font-extrabold border border-rose-200">
          <AlertOctagon className="w-3 h-3 text-rose-600 animate-pulse" />
          EXPIRED ({Math.abs(med.daysUntilExpiry)}d ago)
        </span>
      );
    }
    if (med.expiryStatus === 'critical') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-red-100 text-red-800 text-[10px] font-extrabold border border-red-200 animate-pulse">
          <AlertTriangle className="w-3 h-3 text-red-600" />
          {med.daysUntilExpiry}d left (CRITICAL)
        </span>
      );
    }
    if (med.expiryStatus === 'warning') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-bold border border-amber-200">
          <AlertTriangle className="w-3 h-3 text-amber-600" />
          {med.daysUntilExpiry}d left (Warning)
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold border border-emerald-200">
        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
        {med.daysUntilExpiry}d left (Safe)
      </span>
    );
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {items.map((med) => {
        const isExpired = med.expiryStatus === 'expired';
        const isCritical = med.expiryStatus === 'critical';

        return (
          <div
            key={med.id}
            className={`glass-card rounded-3xl p-5 flex flex-col justify-between relative group ${
              isExpired
                ? 'border-rose-300 bg-rose-50/20'
                : isCritical
                ? 'border-red-200 bg-red-50/10'
                : ''
            }`}
          >
            {/* Top row: Category tag & Expiry badge */}
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-slate-100 text-slate-700">
                  {med.category}
                </span>
                {getExpiryBadge(med)}
              </div>

              {/* Medicine title */}
              <div className="flex items-start gap-2.5 mb-2">
                <div className="w-9 h-9 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-xs flex-shrink-0 mt-0.5">
                  <Pill className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-sm group-hover:text-emerald-800 transition-colors leading-tight">
                    {med.name}
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {med.genericName} • <span className="font-semibold text-slate-700">{med.strength}</span>
                  </p>
                </div>
              </div>

              {/* Meta Grid */}
              <div className="grid grid-cols-2 gap-2 my-3 p-2.5 rounded-2xl bg-slate-50 border border-slate-100 text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 block">Batch</span>
                  <span className="font-mono font-bold text-slate-800 text-[11px] truncate block">{med.batchNumber}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">Location</span>
                  <span className="font-semibold text-slate-700 text-[11px] flex items-center gap-0.5 truncate">
                    <MapPin className="w-3 h-3 text-emerald-600" />
                    {med.rackLocation}
                  </span>
                </div>
              </div>
            </div>

            {/* Bottom Row: Stock, Price & Actions */}
            <div className="pt-3 border-t border-slate-100 space-y-3">
              
              {/* Stock controls & Price */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
                  <button
                    onClick={() => {
                      sounds.playClick();
                      onQuickAdjustStock(med.id, -1);
                    }}
                    disabled={med.quantity === 0}
                    className="w-5 h-5 rounded-lg bg-white text-slate-600 hover:text-rose-600 flex items-center justify-center text-xs font-bold disabled:opacity-30 shadow-sm"
                  >
                    <Minus className="w-3 h-3" />
                  </button>

                  <span className="text-xs font-black px-1 text-slate-900">
                    {med.quantity}
                  </span>

                  <button
                    onClick={() => {
                      sounds.playClick();
                      onQuickAdjustStock(med.id, 1);
                    }}
                    className="w-5 h-5 rounded-lg bg-white text-slate-600 hover:text-emerald-700 flex items-center justify-center text-xs font-bold shadow-sm"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>

                <div className="text-right">
                  <span className="text-base font-black text-slate-900 font-heading">
                    ${med.price.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => {
                    sounds.playClick();
                    onQuickDispense(med);
                  }}
                  disabled={med.quantity === 0 || isExpired}
                  className="flex-1 btn-emerald-gradient text-white text-xs font-bold py-2 rounded-xl flex items-center justify-center gap-1 shadow-sm disabled:opacity-40"
                >
                  <ShoppingCart className="w-3.5 h-3.5" />
                  <span>Dispense</span>
                </button>

                <button
                  onClick={() => {
                    sounds.playClick();
                    onViewDetails(med);
                  }}
                  className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
                  title="View details"
                >
                  <QrCode className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={() => {
                    sounds.playClick();
                    onEdit(med);
                  }}
                  className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
                  title="Edit"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={() => {
                    sounds.playDelete();
                    onDelete(med.id, med.name);
                  }}
                  className="p-2 rounded-xl bg-slate-100 hover:bg-rose-100 text-slate-400 hover:text-rose-600 transition-colors"
                  title="Delete"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

            </div>
          </div>
        );
      })}
    </div>
  );
};
