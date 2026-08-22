import React from 'react';
import { 
  Plus, 
  Minus, 
  Edit3, 
  Trash2, 
  QrCode, 
  ShoppingCart, 
  AlertTriangle, 
  AlertOctagon, 
  CheckCircle2, 
  MapPin, 
  ShieldAlert,
  Sparkles,
  PackageOpen
} from 'lucide-react';
import { ComputedMedicineItem } from '../../types/inventory';
import { sounds } from '../../services/soundService';

interface MedicineTableProps {
  items: ComputedMedicineItem[];
  onQuickAdjustStock: (id: string, delta: number) => void;
  onEdit: (med: ComputedMedicineItem) => void;
  onDelete: (id: string, name: string) => void;
  onViewDetails: (med: ComputedMedicineItem) => void;
  onQuickDispense: (med: ComputedMedicineItem) => void;
  onOpenAddModal: () => void;
}

export const MedicineTable: React.FC<MedicineTableProps> = ({
  items,
  onQuickAdjustStock,
  onEdit,
  onDelete,
  onViewDetails,
  onQuickDispense,
  onOpenAddModal,
}) => {
  if (items.length === 0) {
    return (
      <div className="bg-white rounded-3xl p-12 text-center shadow-soft-md border border-emerald-100/80">
        <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
          <PackageOpen className="w-8 h-8" />
        </div>
        <h3 className="text-lg font-bold text-slate-800 font-heading">No Medicines Found</h3>
        <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-6">
          No inventory items matched your active search or filter criteria. Try clearing filters or add a new medicine.
        </p>
        <button
          onClick={() => {
            sounds.playClick();
            onOpenAddModal();
          }}
          className="btn-emerald-gradient text-white text-xs font-bold px-5 py-2.5 rounded-xl inline-flex items-center gap-1.5 shadow-md"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Medicine</span>
        </button>
      </div>
    );
  }

  const renderExpiryBadge = (med: ComputedMedicineItem) => {
    if (med.expiryStatus === 'expired') {
      return (
        <div className="inline-flex flex-col items-start">
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[11px] font-extrabold border border-rose-200">
            <AlertOctagon className="w-3 h-3 text-rose-600 animate-pulse" />
            EXPIRED
          </span>
          <span className="text-[10px] text-rose-600 font-semibold mt-0.5">
            {Math.abs(med.daysUntilExpiry)} days ago ({med.expiryDate})
          </span>
        </div>
      );
    }

    if (med.expiryStatus === 'critical') {
      return (
        <div className="inline-flex flex-col items-start">
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-red-100 text-red-800 text-[11px] font-extrabold border border-red-200 animate-pulse">
            <AlertTriangle className="w-3 h-3 text-red-600" />
            {med.daysUntilExpiry} days left!
          </span>
          <span className="text-[10px] text-red-700 font-medium mt-0.5">
            Exp: {med.expiryDate}
          </span>
        </div>
      );
    }

    if (med.expiryStatus === 'warning') {
      return (
        <div className="inline-flex flex-col items-start">
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[11px] font-bold border border-amber-200">
            <AlertTriangle className="w-3 h-3 text-amber-600" />
            {med.daysUntilExpiry} days left
          </span>
          <span className="text-[10px] text-amber-800 font-medium mt-0.5">
            Exp: {med.expiryDate}
          </span>
        </div>
      );
    }

    return (
      <div className="inline-flex flex-col items-start">
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold border border-emerald-200">
          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
          {med.daysUntilExpiry} days left
        </span>
        <span className="text-[10px] text-slate-500 font-medium mt-0.5">
          Exp: {med.expiryDate}
        </span>
      </div>
    );
  };

  const renderStockCounter = (med: ComputedMedicineItem) => {
    const isOutOfStock = med.quantity === 0;
    const isLow = med.quantity > 0 && med.quantity <= med.minThreshold;

    return (
      <div className="flex items-center gap-2">
        {/* Quick decrement (-) */}
        <button
          onClick={() => {
            sounds.playClick();
            onQuickAdjustStock(med.id, -1);
          }}
          disabled={isOutOfStock}
          title="Deduct 1 unit"
          className="w-6 h-6 rounded-lg bg-slate-100 hover:bg-rose-100 text-slate-600 hover:text-rose-700 disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center text-xs font-bold transition-colors"
        >
          <Minus className="w-3 h-3" />
        </button>

        {/* Quantity display */}
        <div className="text-center min-w-[50px]">
          <span className={`text-sm font-black ${
            isOutOfStock 
              ? 'text-rose-600' 
              : isLow 
              ? 'text-orange-600' 
              : 'text-slate-800'
          }`}>
            {med.quantity}
          </span>
          <span className="text-[10px] text-slate-400 block -mt-0.5">units</span>
        </div>

        {/* Quick increment (+) */}
        <button
          onClick={() => {
            sounds.playClick();
            onQuickAdjustStock(med.id, 1);
          }}
          title="Add 1 unit"
          className="w-6 h-6 rounded-lg bg-slate-100 hover:bg-emerald-100 text-slate-600 hover:text-emerald-700 flex items-center justify-center text-xs font-bold transition-colors"
        >
          <Plus className="w-3 h-3" />
        </button>
      </div>
    );
  };

  return (
    <div className="bg-white rounded-3xl shadow-soft-md border border-emerald-100/80 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          
          {/* Table Header */}
          <thead>
            <tr className="bg-slate-50/90 border-b border-slate-200/80 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              <th className="py-4 px-4 sm:px-6">Medicine & Formula</th>
              <th className="py-4 px-4">Category</th>
              <th className="py-4 px-4">Batch / Lot</th>
              <th className="py-4 px-4 text-center">Stock Level</th>
              <th className="py-4 px-4">Expiry Radar</th>
              <th className="py-4 px-4">Shelf Location</th>
              <th className="py-4 px-4 text-right">Price</th>
              <th className="py-4 px-4 sm:px-6 text-center">Quick Actions</th>
            </tr>
          </thead>

          {/* Table Body */}
          <tbody className="divide-y divide-slate-100 text-xs">
            {items.map((med) => {
              const isUrgent = med.expiryStatus === 'expired' || med.expiryStatus === 'critical';

              return (
                <tr 
                  key={med.id}
                  className={`hover:bg-emerald-50/40 transition-colors group ${
                    isUrgent ? 'bg-rose-50/20' : ''
                  }`}
                >
                  
                  {/* Medicine Name & Strength */}
                  <td className="py-3.5 px-4 sm:px-6">
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 font-bold text-xs ${
                        med.category === 'Antibiotics'
                          ? 'bg-amber-100 text-amber-800'
                          : med.category === 'Analgesics'
                          ? 'bg-blue-100 text-blue-800'
                          : med.category === 'Cardiovascular'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}>
                        {med.name.substring(0, 2).toUpperCase()}
                      </div>

                      <div>
                        <div className="font-bold text-slate-900 text-xs sm:text-sm group-hover:text-emerald-800 transition-colors flex items-center gap-1.5">
                          <span>{med.name}</span>
                          {med.requiresPrescription && (
                            <span className="text-[9px] font-extrabold bg-blue-100 text-blue-800 px-1.5 py-0.2 rounded border border-blue-200" title="Prescription Required">
                              Rx
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-500 font-medium">
                          {med.genericName} • <span className="text-slate-700 font-semibold">{med.strength}</span>
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Category */}
                  <td className="py-3.5 px-4">
                    <span className="inline-block px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-medium text-[11px]">
                      {med.category}
                    </span>
                  </td>

                  {/* Batch Number */}
                  <td className="py-3.5 px-4">
                    <div className="font-mono text-slate-800 font-bold text-xs">
                      {med.batchNumber}
                    </div>
                    <div className="text-[10px] text-slate-400">
                      {med.supplier}
                    </div>
                  </td>

                  {/* Stock Level Counter */}
                  <td className="py-3.5 px-4">
                    <div className="flex flex-col items-center">
                      {renderStockCounter(med)}
                      {med.quantity <= med.minThreshold && med.quantity > 0 && (
                        <span className="text-[9px] font-bold text-orange-600 bg-orange-50 px-1.5 py-0.2 rounded mt-1">
                          Low Stock (&lt;{med.minThreshold})
                        </span>
                      )}
                      {med.quantity === 0 && (
                        <span className="text-[9px] font-bold text-rose-600 bg-rose-50 px-1.5 py-0.2 rounded mt-1">
                          Out of Stock
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Expiry Radar Status */}
                  <td className="py-3.5 px-4">
                    {renderExpiryBadge(med)}
                  </td>

                  {/* Shelf Location */}
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-1 text-slate-700 font-semibold text-xs">
                      <MapPin className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                      <span>{med.rackLocation}</span>
                    </div>
                  </td>

                  {/* Price */}
                  <td className="py-3.5 px-4 text-right">
                    <div className="font-extrabold text-slate-900 text-sm">
                      ${med.price.toFixed(2)}
                    </div>
                    <div className="text-[10px] text-slate-400">
                      Cost: ${med.costPrice.toFixed(2)}
                    </div>
                  </td>

                  {/* Quick Actions */}
                  <td className="py-3.5 px-4 sm:px-6">
                    <div className="flex items-center justify-center gap-1.5">
                      
                      {/* 1-Click Dispense */}
                      <button
                        onClick={() => {
                          sounds.playClick();
                          onQuickDispense(med);
                        }}
                        disabled={med.quantity === 0 || med.expiryStatus === 'expired'}
                        title={
                          med.expiryStatus === 'expired'
                            ? 'Cannot dispense expired medication'
                            : med.quantity === 0
                            ? 'Out of stock'
                            : 'Quick Dispense / Sell'
                        }
                        className="p-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white disabled:opacity-30 disabled:hover:bg-emerald-50 disabled:hover:text-emerald-700 transition-all shadow-sm"
                      >
                        <ShoppingCart className="w-4 h-4" />
                      </button>

                      {/* QR & Batch Detail */}
                      <button
                        onClick={() => {
                          sounds.playClick();
                          onViewDetails(med);
                        }}
                        title="View Batch QR Code & Details"
                        className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 transition-colors"
                      >
                        <QrCode className="w-4 h-4" />
                      </button>

                      {/* Edit */}
                      <button
                        onClick={() => {
                          sounds.playClick();
                          onEdit(med);
                        }}
                        title="Edit Medicine"
                        className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 transition-colors"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>

                      {/* Delete */}
                      <button
                        onClick={() => {
                          sounds.playDelete();
                          onDelete(med.id, med.name);
                        }}
                        title="Delete Medicine"
                        className="p-1.5 rounded-xl bg-slate-100 hover:bg-rose-100 text-slate-400 hover:text-rose-600 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>

                    </div>
                  </td>

                </tr>
              );
            })}
          </tbody>

        </table>
      </div>
    </div>
  );
};
