import React, { useState, useEffect } from 'react';
import { 
  X, 
  Plus, 
  Save, 
  Sparkles, 
  Wand2, 
  Calendar, 
  AlertTriangle, 
  CheckCircle2, 
  Pill, 
  DollarSign, 
  MapPin, 
  Layers
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { MedicineItem, ComputedMedicineItem, CategoryType, DosageForm } from '../../types/inventory';
import { calculateDaysUntilExpiry, getExpiryStatus } from '../../services/db';
import { sounds } from '../../services/soundService';

interface AddEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (itemData: Omit<MedicineItem, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onUpdate: (id: string, updates: Partial<MedicineItem>) => void;
  editItem?: ComputedMedicineItem | null;
}

const CATEGORIES: CategoryType[] = [
  'Antibiotics',
  'Analgesics',
  'Cardiovascular',
  'Antidiabetic',
  'Pediatrics',
  'Respiratory',
  'Vitamins & Supplements',
  'First Aid',
  'Dermatology',
  'Gastrointestinal',
];

const DOSAGE_FORMS: DosageForm[] = [
  'Tablet',
  'Capsule',
  'Syrup',
  'Injection',
  'Ointment',
  'Drops',
  'Inhaler',
  'Patch',
  'Powder',
];

export const AddEditModal: React.FC<AddEditModalProps> = ({
  isOpen,
  onClose,
  onSave,
  onUpdate,
  editItem,
}) => {
  if (!isOpen) return null;

  // Form State
  const [name, setName] = useState('');
  const [genericName, setGenericName] = useState('');
  const [batchNumber, setBatchNumber] = useState('');
  const [category, setCategory] = useState<CategoryType>('Antibiotics');
  const [dosageForm, setDosageForm] = useState<DosageForm>('Tablet');
  const [strength, setStrength] = useState('500mg');
  const [quantity, setQuantity] = useState(100);
  const [minThreshold, setMinThreshold] = useState(25);
  const [price, setPrice] = useState(12.50);
  const [costPrice, setCostPrice] = useState(6.00);
  const [expiryDate, setExpiryDate] = useState('');
  const [manufactureDate, setManufactureDate] = useState('');
  const [supplier, setSupplier] = useState('MedSupply Global');
  const [rackLocation, setRackLocation] = useState('Shelf A-01');
  const [requiresPrescription, setRequiresPrescription] = useState(false);
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Populate data when editing
  useEffect(() => {
    if (editItem) {
      setName(editItem.name);
      setGenericName(editItem.genericName);
      setBatchNumber(editItem.batchNumber);
      setCategory(editItem.category);
      setDosageForm(editItem.dosageForm);
      setStrength(editItem.strength);
      setQuantity(editItem.quantity);
      setMinThreshold(editItem.minThreshold);
      setPrice(editItem.price);
      setCostPrice(editItem.costPrice);
      setExpiryDate(editItem.expiryDate);
      setManufactureDate(editItem.manufactureDate || '');
      setSupplier(editItem.supplier);
      setRackLocation(editItem.rackLocation);
      setRequiresPrescription(editItem.requiresPrescription);
      setNotes(editItem.notes || '');
    } else {
      // Default new item values
      setName('');
      setGenericName('');
      generateBatchNumber();
      setCategory('Antibiotics');
      setDosageForm('Tablet');
      setStrength('500mg');
      setQuantity(100);
      setMinThreshold(25);
      setPrice(14.00);
      setCostPrice(7.50);
      
      // Default expiry date 1 year from now
      const defaultExp = new Date();
      defaultExp.setFullYear(defaultExp.getFullYear() + 1);
      setExpiryDate(defaultExp.toISOString().split('T')[0]);

      // Default mfg date 2 months ago
      const defaultMfg = new Date();
      defaultMfg.setMonth(defaultMfg.getMonth() - 2);
      setManufactureDate(defaultMfg.toISOString().split('T')[0]);

      setSupplier('PharmaCore Global');
      setRackLocation('Shelf A-02');
      setRequiresPrescription(true);
      setNotes('');
    }
  }, [editItem, isOpen]);

  const generateBatchNumber = () => {
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const randLetters = letters[Math.floor(Math.random() * letters.length)] + letters[Math.floor(Math.random() * letters.length)];
    const randNum = Math.floor(100 + Math.random() * 900);
    const code = `MED-${new Date().getFullYear()}-${randLetters}${randNum}`;
    setBatchNumber(code);
    sounds.playClick();
  };

  // Calculate live days and status for preview
  const liveDays = expiryDate ? calculateDaysUntilExpiry(expiryDate) : 0;
  const liveStatus = getExpiryStatus(liveDays);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg('Please enter a medicine name');
      return;
    }
    if (!batchNumber.trim()) {
      setErrorMsg('Batch number is required');
      return;
    }
    if (!expiryDate) {
      setErrorMsg('Expiry date is required');
      return;
    }

    const payload = {
      name: name.trim(),
      genericName: genericName.trim() || name.trim(),
      batchNumber: batchNumber.trim().toUpperCase(),
      category,
      dosageForm,
      strength: strength.trim(),
      quantity: Math.max(0, Number(quantity)),
      minThreshold: Math.max(1, Number(minThreshold)),
      price: Math.max(0, Number(price)),
      costPrice: Math.max(0, Number(costPrice)),
      expiryDate,
      manufactureDate: manufactureDate || new Date().toISOString().split('T')[0],
      supplier: supplier.trim() || 'General Supplier',
      rackLocation: rackLocation.trim() || 'General Storage',
      requiresPrescription,
      notes: notes.trim(),
    };

    if (editItem) {
      onUpdate(editItem.id, payload);
      sounds.playSuccess();
    } else {
      onSave(payload);
      sounds.playSuccess();
      try {
        confetti({
          particleCount: 60,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#10B981', '#34D399', '#F59E0B'],
        });
      } catch {
        // confetti fallback
      }
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 animate-fade-in">
      <div className="bg-white rounded-3xl shadow-2xl border border-emerald-100 w-full max-w-2xl overflow-hidden animate-scale-in my-8">
        
        {/* Header */}
        <div className="px-6 py-5 bg-gradient-to-r from-emerald-50 via-teal-50 to-white border-b border-emerald-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-soft-sm">
              <Pill className="w-5 h-5 transform -rotate-45" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 font-heading">
                {editItem ? 'Update Medicine Stock' : 'Add New Medicine'}
              </h3>
              <p className="text-xs text-slate-500">
                {editItem ? `Editing batch ${editItem.batchNumber}` : 'Record new pharmaceutical inventory entry'}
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

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          
          {errorMsg && (
            <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-500" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Row 1: Brand Name & Generic Name */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Medicine Brand Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Amoxicillin Trihydrate"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Generic / Chemical Formula
              </label>
              <input
                type="text"
                value={genericName}
                onChange={(e) => setGenericName(e.target.value)}
                placeholder="e.g. Amoxicillin"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* Row 2: Category, Dosage Form, Strength */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Therapeutic Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as CategoryType)}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Dosage Form
              </label>
              <select
                value={dosageForm}
                onChange={(e) => setDosageForm(e.target.value as DosageForm)}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {DOSAGE_FORMS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Strength / Unit
              </label>
              <input
                type="text"
                value={strength}
                onChange={(e) => setStrength(e.target.value)}
                placeholder="e.g. 500mg, 10ml"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* Row 3: Batch Number & Generator */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-slate-700">
                  Batch / Lot Code <span className="text-rose-500">*</span>
                </label>
                <button
                  type="button"
                  onClick={generateBatchNumber}
                  className="text-[11px] font-bold text-emerald-700 hover:text-emerald-900 flex items-center gap-1"
                >
                  <Wand2 className="w-3 h-3 text-emerald-600" />
                  <span>Auto Generate</span>
                </button>
              </div>
              <input
                type="text"
                required
                value={batchNumber}
                onChange={(e) => setBatchNumber(e.target.value)}
                placeholder="e.g. AMX-2026-X01"
                className="w-full font-mono px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 uppercase"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Storage / Rack Location
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  value={rackLocation}
                  onChange={(e) => setRackLocation(e.target.value)}
                  placeholder="e.g. Shelf A-04, Fridge 2"
                  className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>
          </div>

          {/* Row 4: Expiry Date with LIVE RADAR PREVIEW */}
          <div className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-200/80 space-y-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <label className="block text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-emerald-600" />
                <span>Expiry Date (FEFO Tracking)</span>
                <span className="text-rose-500">*</span>
              </label>

              {/* Live Preview Pill */}
              <div className="text-xs">
                {liveStatus === 'expired' && (
                  <span className="px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 font-extrabold flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                    Expired ({Math.abs(liveDays)} days ago)
                  </span>
                )}
                {liveStatus === 'critical' && (
                  <span className="px-2.5 py-0.5 rounded-full bg-red-100 text-red-800 font-extrabold flex items-center gap-1 animate-pulse">
                    <AlertTriangle className="w-3.5 h-3.5 text-red-600" />
                    Critical ({liveDays} days left!)
                  </span>
                )}
                {liveStatus === 'warning' && (
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 font-bold flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                    30-Day Warning ({liveDays} days left)
                  </span>
                )}
                {liveStatus === 'safe' && (
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    Safe & Fresh ({liveDays} days left)
                  </span>
                )}
              </div>
            </div>

            <input
              type="date"
              required
              value={expiryDate}
              onChange={(e) => setExpiryDate(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-white border border-emerald-300 rounded-xl text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
            />
          </div>

          {/* Row 5: Quantities & Thresholds */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Stock Qty
              </label>
              <input
                type="number"
                min="0"
                required
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Min Threshold
              </label>
              <input
                type="number"
                min="1"
                required
                value={minThreshold}
                onChange={(e) => setMinThreshold(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Price ($)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Cost ($)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={costPrice}
                onChange={(e) => setCostPrice(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 font-bold"
              />
            </div>
          </div>

          {/* Row 6: Supplier & Prescription Required */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Pharma Supplier / Distributor
              </label>
              <input
                type="text"
                value={supplier}
                onChange={(e) => setSupplier(e.target.value)}
                placeholder="e.g. HealthCare BioLabs"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800"
              />
            </div>

            <div className="pt-4">
              <label className="flex items-center gap-2.5 cursor-pointer select-none bg-slate-50 p-2.5 rounded-xl border border-slate-200 hover:border-emerald-300">
                <input
                  type="checkbox"
                  checked={requiresPrescription}
                  onChange={(e) => setRequiresPrescription(e.target.checked)}
                  className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500"
                />
                <span className="text-xs font-bold text-slate-800">Requires Doctor Prescription (Rx)</span>
              </label>
            </div>
          </div>

          {/* Row 7: Advisory Notes */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Pharmacist Notes / Storage Instructions
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Keep in cold storage between 2°C - 8°C. Do not freeze."
              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* Actions */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                onClose();
              }}
              className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="btn-emerald-gradient text-white text-xs font-bold px-6 py-2.5 rounded-xl flex items-center gap-1.5 shadow-md"
            >
              <Save className="w-4 h-4" />
              <span>{editItem ? 'Save Changes' : 'Add to Inventory'}</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
