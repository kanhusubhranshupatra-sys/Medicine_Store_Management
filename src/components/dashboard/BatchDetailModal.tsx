import React from 'react';
import { 
  X, 
  Printer, 
  MapPin, 
  Calendar, 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle2, 
  Tag, 
  QrCode, 
  Pill,
  Building,
  DollarSign
} from 'lucide-react';
import { ComputedMedicineItem } from '../../types/inventory';
import { sounds } from '../../services/soundService';

interface BatchDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  medicine: ComputedMedicineItem | null;
  onQuickDispense: (med: ComputedMedicineItem) => void;
}

export const BatchDetailModal: React.FC<BatchDetailModalProps> = ({
  isOpen,
  onClose,
  medicine,
  onQuickDispense,
}) => {
  if (!isOpen || !medicine) return null;

  const handlePrint = () => {
    sounds.playClick();
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white rounded-3xl shadow-2xl border border-emerald-100 w-full max-w-xl overflow-hidden animate-scale-in my-8">
        
        {/* Header */}
        <div className="px-6 py-5 bg-gradient-to-r from-emerald-50 via-teal-50 to-white border-b border-emerald-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-soft-sm">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 font-heading">
                Batch Traceability Passport
              </h3>
              <p className="text-xs text-slate-500 font-mono">
                {medicine.batchNumber} • Lot Verified
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              sounds.playClick();
              onClose();
            }}
            className="w-8 h-8 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-600 flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Printable Label & Details */}
        <div className="p-6 space-y-6">
          
          {/* Visual Pharmaceutical Label Box */}
          <div id="printable-receipt" className="p-5 rounded-2xl bg-slate-50 border-2 border-dashed border-emerald-300 relative overflow-hidden">
            
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-md">
                  {medicine.category}
                </span>
                <h2 className="text-xl font-black text-slate-900 mt-1 font-heading">
                  {medicine.name}
                </h2>
                <p className="text-xs text-slate-600 font-medium">
                  {medicine.genericName} — <strong className="text-slate-800">{medicine.strength}</strong> ({medicine.dosageForm})
                </p>
              </div>

              {/* Simulated QR Code SVG */}
              <div className="w-16 h-16 bg-white p-1 rounded-xl border border-slate-200 shadow-sm flex flex-col items-center justify-center flex-shrink-0">
                <svg viewBox="0 0 33 33" className="w-full h-full text-slate-900" fill="currentColor">
                  <path d="M0 0h7v7H0zM1 1h5v5H1zM2 2h3v3H2zM8 0h1v1H8zM10 0h1v1H10zM12 0h1v1H12zM14 0h1v1H14zM16 0h1v1H16zM18 0h1v1H18zM20 0h1v1H20zM22 0h1v1H22zM26 0h7v7h-7zM27 1h5v5h-5zM28 2h3v3h-3zM8 2h1v1H8zM14 2h2v2h-2zM20 2h1v1H20zM22 2h1v1H22zM8 4h2v1H8zM12 4h1v1H12zM18 4h1v1H18zM22 4h2v1H22zM0 8h1v1H0zM2 8h2v1H2zM6 8h2v1H6zM10 8h3v1h-3zM15 8h1v1H15zM17 8h1v1H17zM21 8h2v1h-2zM25 8h2v1h-2zM28 8h1v1H28zM31 8h2v1h-2zM0 26h7v7H0zM1 27h5v5H1zM2 28h3v3H2zM8 26h2v1H8zM12 26h2v1h-2zM16 26h1v1H16zM18 26h2v1h-2zM22 26h3v1h-3zM27 26h1v1H27zM30 26h3v1h-3z"/>
                </svg>
                <span className="text-[8px] font-mono text-slate-400 mt-0.5">SCAN-RX</span>
              </div>
            </div>

            {/* Label Metadata */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-4 pt-4 border-t border-slate-200 text-xs">
              <div>
                <span className="text-[10px] text-slate-400 block uppercase font-bold">Batch Code</span>
                <span className="font-mono font-bold text-slate-900">{medicine.batchNumber}</span>
              </div>

              <div>
                <span className="text-[10px] text-slate-400 block uppercase font-bold">Expiry Date</span>
                <span className="font-bold text-slate-900">{medicine.expiryDate}</span>
              </div>

              <div>
                <span className="text-[10px] text-slate-400 block uppercase font-bold">Storage Location</span>
                <span className="font-bold text-emerald-700 flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-emerald-600" />
                  {medicine.rackLocation}
                </span>
              </div>

              <div>
                <span className="text-[10px] text-slate-400 block uppercase font-bold">Units in Stock</span>
                <span className="font-bold text-slate-900">{medicine.quantity} units</span>
              </div>

              <div>
                <span className="text-[10px] text-slate-400 block uppercase font-bold">Unit Price</span>
                <span className="font-bold text-emerald-700">${medicine.price.toFixed(2)}</span>
              </div>

              <div>
                <span className="text-[10px] text-slate-400 block uppercase font-bold">Distributor</span>
                <span className="font-medium text-slate-700 truncate block">{medicine.supplier}</span>
              </div>
            </div>

            {medicine.notes && (
              <div className="mt-3 text-[11px] text-slate-600 bg-white/70 p-2 rounded-lg border border-slate-200">
                <span className="font-bold text-slate-700">Storage note: </span>
                {medicine.notes}
              </div>
            )}
          </div>

          {/* Expiry Risk Analysis Banner */}
          <div className={`p-4 rounded-2xl border flex items-center justify-between ${
            medicine.expiryStatus === 'expired'
              ? 'bg-rose-50 border-rose-200 text-rose-800'
              : medicine.expiryStatus === 'critical'
              ? 'bg-red-50 border-red-200 text-red-800'
              : medicine.expiryStatus === 'warning'
              ? 'bg-amber-50 border-amber-200 text-amber-900'
              : 'bg-emerald-50 border-emerald-200 text-emerald-900'
          }`}>
            <div className="flex items-center gap-3">
              {medicine.expiryStatus === 'expired' ? (
                <AlertTriangle className="w-5 h-5 text-rose-600 flex-shrink-0" />
              ) : (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
              )}
              <div>
                <div className="text-xs font-bold">
                  {medicine.expiryStatus === 'expired'
                    ? 'Quarantine Status: Batch Expired'
                    : medicine.expiryStatus === 'critical'
                    ? 'Critical Alert: Nearing Shelf Life End'
                    : medicine.expiryStatus === 'warning'
                    ? 'Advisory: Expiring in < 30 Days'
                    : 'Quality Verified: Fresh & Compliant'}
                </div>
                <div className="text-[11px] opacity-80">
                  {medicine.daysUntilExpiry > 0
                    ? `${medicine.daysUntilExpiry} days remaining until expiration date.`
                    : `Expired ${Math.abs(medicine.daysUntilExpiry)} days ago. Do not dispense.`}
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between pt-2">
            <button
              onClick={handlePrint}
              className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1.5 transition-colors shadow-sm"
            >
              <Printer className="w-4 h-4 text-slate-500" />
              <span>Print Barcode Label</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  sounds.playClick();
                  onClose();
                }}
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors"
              >
                Close
              </button>

              <button
                onClick={() => {
                  sounds.playClick();
                  onQuickDispense(medicine);
                  onClose();
                }}
                disabled={medicine.quantity === 0 || medicine.expiryStatus === 'expired'}
                className="btn-emerald-gradient text-white text-xs font-bold px-5 py-2.5 rounded-xl shadow-md disabled:opacity-40"
              >
                Dispense This Batch
              </button>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
