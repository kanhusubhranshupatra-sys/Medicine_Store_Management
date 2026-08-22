import React, { useState } from 'react';
import { 
  Scan, 
  Sparkles, 
  CheckCircle2, 
  AlertTriangle, 
  AlertOctagon, 
  MapPin, 
  Package, 
  ArrowRight,
  Pill
} from 'lucide-react';
import { ComputedMedicineItem } from '../../types/inventory';
import { sounds } from '../../services/soundService';

interface InteractiveScannerPreviewProps {
  items: ComputedMedicineItem[];
  onOpenMedicineDetail: (med: ComputedMedicineItem) => void;
  onOpenInventory: () => void;
}

export const InteractiveScannerPreview: React.FC<InteractiveScannerPreviewProps> = ({
  items,
  onOpenMedicineDetail,
  onOpenInventory,
}) => {
  const [selectedMedId, setSelectedMedId] = useState<string>(items[2]?.id || items[0]?.id);
  const [isScanning, setIsScanning] = useState(false);

  const selectedMed = items.find((i) => i.id === selectedMedId) || items[0];

  const handleSelectMed = (id: string) => {
    setIsScanning(true);
    sounds.playScan();
    setTimeout(() => {
      setSelectedMedId(id);
      setIsScanning(false);
      sounds.playSuccess();
    }, 350);
  };

  const getStatusBadge = (med: ComputedMedicineItem) => {
    if (med.expiryStatus === 'expired') {
      return (
        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-rose-100 text-rose-800 text-xs font-bold border border-rose-200">
          <AlertOctagon className="w-3.5 h-3.5 text-rose-600 animate-pulse" />
          EXPIRED ({Math.abs(med.daysUntilExpiry)} days ago)
        </span>
      );
    }
    if (med.expiryStatus === 'critical') {
      return (
        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-red-100 text-red-800 text-xs font-bold border border-red-200 animate-pulse">
          <AlertTriangle className="w-3.5 h-3.5 text-red-600" />
          CRITICAL: {med.daysUntilExpiry} days left!
        </span>
      );
    }
    if (med.expiryStatus === 'warning') {
      return (
        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold border border-amber-200">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
          WARNING: {med.daysUntilExpiry} days left
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold border border-emerald-200">
        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
        SAFE ({med.daysUntilExpiry} days left)
      </span>
    );
  };

  // Sample quick test medicines for preview
  const previewSampleItems = items.slice(0, 4);

  return (
    <section className="py-16 md:py-20 bg-slate-50 border-y border-emerald-100/60 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          
          {/* Left side: description and interactive selectors */}
          <div className="lg:col-span-5 space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-100/70 border border-emerald-300/60 text-emerald-800 text-xs font-bold">
              <Scan className="w-3.5 h-3.5 text-emerald-600 animate-pulse" />
              <span>Interactive Batch Simulator</span>
            </div>

            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 font-heading">
              Test The Expiry Radar Right Now
            </h2>

            <p className="text-sm text-slate-600 leading-relaxed">
              Click any medicine batch below to simulate an instant optical scan. Observe how Medzo calculates exact expiry windows and rack locations in milliseconds.
            </p>

            {/* Selector chips */}
            <div className="space-y-2.5 pt-2">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Click a sample batch to scan:
              </div>
              <div className="grid grid-cols-2 gap-2">
                {previewSampleItems.map((med) => {
                  const isSelected = med.id === selectedMedId;
                  return (
                    <button
                      key={med.id}
                      onClick={() => handleSelectMed(med.id)}
                      className={`p-3 rounded-2xl text-left border transition-all text-xs font-semibold flex flex-col justify-between ${
                        isSelected
                          ? 'bg-emerald-600 text-white border-emerald-700 shadow-md scale-[1.02]'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/50'
                      }`}
                    >
                      <span className="font-bold truncate">{med.name}</span>
                      <div className="flex items-center justify-between mt-1 text-[11px] opacity-90">
                        <span>{med.batchNumber}</span>
                        <span className={`text-[10px] px-1.5 py-0.2 rounded font-bold ${
                          isSelected ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                        }`}>
                          {med.daysUntilExpiry > 0 ? `${med.daysUntilExpiry}d` : 'Expired'}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={() => {
                  sounds.playClick();
                  onOpenInventory();
                }}
                className="text-xs font-bold text-emerald-700 hover:text-emerald-900 flex items-center gap-1.5 hover:underline"
              >
                <span>View all {items.length} medicines in inventory catalog</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Right side: Live simulated scanner screen */}
          <div className="lg:col-span-7">
            <div className="relative rounded-3xl bg-white p-6 sm:p-8 shadow-soft-xl border-2 border-emerald-200/80 overflow-hidden">
              
              {/* Top Scanner Bar */}
              <div className="flex items-center justify-between pb-5 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
                    <Pill className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-900 uppercase tracking-wider block">
                      Scanner Terminal #01
                    </span>
                    <span className="text-[11px] text-emerald-700 font-medium">Batch Radar Online</span>
                  </div>
                </div>
                <div>{getStatusBadge(selectedMed)}</div>
              </div>

              {/* Scanning visual overlay when clicked */}
              {isScanning && (
                <div className="absolute inset-0 bg-emerald-600/10 backdrop-blur-[2px] z-10 flex items-center justify-center">
                  <div className="bg-white/95 px-5 py-3 rounded-2xl shadow-lg border border-emerald-300 flex items-center gap-3 animate-bounce-gentle">
                    <Scan className="w-5 h-5 text-emerald-600 animate-spin-slow" />
                    <span className="text-xs font-bold text-emerald-950">Scanning Barcode Matrix...</span>
                  </div>
                </div>
              )}

              {/* Scanned Medicine Detailed Readout */}
              <div className="pt-6 space-y-6">
                <div>
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-xl sm:text-2xl font-black text-slate-900 font-heading">
                        {selectedMed.name}
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Generic: <strong className="text-slate-700 font-semibold">{selectedMed.genericName}</strong> • {selectedMed.strength}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="text-2xl font-black text-emerald-700 font-heading">
                        ${selectedMed.price.toFixed(2)}
                      </span>
                      <span className="text-[10px] text-slate-400 block">per {selectedMed.dosageForm.toLowerCase()}</span>
                    </div>
                  </div>
                </div>

                {/* 4 Data Pill Metrics */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Batch Code</span>
                    <span className="text-xs font-bold text-slate-800 mt-1 block font-mono">{selectedMed.batchNumber}</span>
                  </div>

                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Expiry Date</span>
                    <span className="text-xs font-bold text-slate-800 mt-1 block">{selectedMed.expiryDate}</span>
                  </div>

                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Current Stock</span>
                    <span className="text-xs font-bold text-emerald-700 mt-1 block">{selectedMed.quantity} units</span>
                  </div>

                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Location</span>
                    <span className="text-xs font-bold text-slate-800 mt-1 block flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-emerald-600" />
                      {selectedMed.rackLocation}
                    </span>
                  </div>
                </div>

                {/* Notes & Actions */}
                <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 flex items-center justify-between">
                  <div className="text-xs text-emerald-900 pr-2">
                    <span className="font-bold">Pharmacist Advisory: </span>
                    {selectedMed.notes || 'Handle according to standard pharmaceutical guidelines.'}
                  </div>
                  <button
                    onClick={() => {
                      sounds.playClick();
                      onOpenMedicineDetail(selectedMed);
                    }}
                    className="btn-emerald-gradient text-white text-xs font-bold px-4 py-2 rounded-xl flex-shrink-0 shadow-sm"
                  >
                    Batch Details
                  </button>
                </div>

              </div>

            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
