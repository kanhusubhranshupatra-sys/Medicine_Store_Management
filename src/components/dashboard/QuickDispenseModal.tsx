import React, { useState } from 'react';
import { 
  X, 
  ShoppingCart, 
  DollarSign, 
  Minus, 
  Plus, 
  User, 
  FileText, 
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { ComputedMedicineItem } from '../../types/inventory';
import { db } from '../../services/db';
import { sounds } from '../../services/soundService';

interface QuickDispenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  medicine: ComputedMedicineItem | null;
  onSuccess: () => void;
}

export const QuickDispenseModal: React.FC<QuickDispenseModalProps> = ({
  isOpen,
  onClose,
  medicine,
  onSuccess,
}) => {
  if (!isOpen || !medicine) return null;

  const [dispenseQty, setDispenseQty] = useState(1);
  const [customerName, setCustomerName] = useState('Walk-in Patient');
  const [doctorName, setDoctorName] = useState('');
  const [discountPercent, setDiscountPercent] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<'Cash' | 'Card' | 'Digital Pay'>('Cash');

  const maxQty = medicine.quantity;
  const unitPrice = medicine.price;
  const rawSubtotal = dispenseQty * unitPrice;
  const discountAmount = (rawSubtotal * discountPercent) / 100;
  const finalTotal = Math.max(0, rawSubtotal - discountAmount);

  const handleDispense = (e: React.FormEvent) => {
    e.preventDefault();
    if (dispenseQty <= 0 || dispenseQty > maxQty) return;

    db.processDispenseInvoice({
      customerName: customerName.trim() || 'Walk-in Patient',
      doctorName: doctorName.trim() || undefined,
      paymentMethod,
      items: [
        {
          medicineId: medicine.id,
          name: medicine.name,
          genericName: medicine.genericName,
          batchNumber: medicine.batchNumber,
          dosageForm: medicine.dosageForm,
          unitPrice: medicine.price,
          quantity: dispenseQty,
          discountPercent,
          total: Number(finalTotal.toFixed(2)),
        }
      ],
      subtotal: Number(rawSubtotal.toFixed(2)),
      taxAmount: 0,
      discountTotal: Number(discountAmount.toFixed(2)),
      grandTotal: Number(finalTotal.toFixed(2)),
    });

    sounds.playSuccess();
    try {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.7 },
        colors: ['#10B981', '#34D399', '#059669'],
      });
    } catch {
      // fallback
    }

    onSuccess();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white rounded-3xl shadow-2xl border border-emerald-100 w-full max-w-md overflow-hidden animate-scale-in my-8">
        
        {/* Header */}
        <div className="px-6 py-5 bg-gradient-to-r from-emerald-50 via-teal-50 to-white border-b border-emerald-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-soft-sm">
              <ShoppingCart className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 font-heading">
                Quick Dispense
              </h3>
              <p className="text-xs text-slate-500">
                Single-item checkout counter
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

        {/* Form */}
        <form onSubmit={handleDispense} className="p-6 space-y-5">
          
          {/* Medicine Card summary */}
          <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200 flex items-center justify-between">
            <div>
              <h4 className="font-bold text-slate-900 text-sm">{medicine.name}</h4>
              <p className="text-xs text-slate-500">{medicine.genericName} • {medicine.strength}</p>
              <div className="text-[11px] font-mono text-emerald-800 mt-1">Batch: {medicine.batchNumber}</div>
            </div>
            <div className="text-right">
              <span className="text-lg font-black text-emerald-800">${medicine.price.toFixed(2)}</span>
              <span className="text-[10px] text-slate-500 block">Available: {medicine.quantity}</span>
            </div>
          </div>

          {/* Quantity Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Dispense Quantity
            </label>
            <div className="flex items-center justify-between p-2 rounded-2xl bg-slate-50 border border-slate-200">
              <button
                type="button"
                onClick={() => {
                  sounds.playClick();
                  setDispenseQty(Math.max(1, dispenseQty - 1));
                }}
                disabled={dispenseQty <= 1}
                className="w-9 h-9 rounded-xl bg-white shadow-sm border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-100 disabled:opacity-40"
              >
                <Minus className="w-4 h-4" />
              </button>

              <div className="text-center">
                <input
                  type="number"
                  min="1"
                  max={maxQty}
                  value={dispenseQty}
                  onChange={(e) => setDispenseQty(Math.min(maxQty, Math.max(1, Number(e.target.value))))}
                  className="w-16 text-center text-lg font-black text-slate-900 bg-transparent focus:outline-none"
                />
                <span className="text-[10px] text-slate-400 block -mt-1">of {maxQty} in stock</span>
              </div>

              <button
                type="button"
                onClick={() => {
                  sounds.playClick();
                  setDispenseQty(Math.min(maxQty, dispenseQty + 1));
                }}
                disabled={dispenseQty >= maxQty}
                className="w-9 h-9 rounded-xl bg-white shadow-sm border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-100 disabled:opacity-40"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Customer & Doctor fields */}
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Patient / Customer Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. John Doe"
                  className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            {medicine.requiresPrescription && (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                  <span>Prescribing Doctor (Rx required)</span>
                  <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={doctorName}
                  onChange={(e) => setDoctorName(e.target.value)}
                  placeholder="e.g. Dr. Roberts, MD"
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            )}
          </div>

          {/* Payment Method & Discount */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Discount (%)
              </label>
              <select
                value={discountPercent}
                onChange={(e) => setDiscountPercent(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
              >
                <option value={0}>0% No Discount</option>
                <option value={5}>5% Senior Citizen</option>
                <option value={10}>10% Clinic Member</option>
                <option value={15}>15% Employee</option>
                <option value={25}>25% Near-Expiry Clearance</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Payment Method
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as any)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
              >
                <option value="Cash">Cash Counter</option>
                <option value="Card">Credit/Debit Card</option>
                <option value="Digital Pay">Digital Wallet</option>
              </select>
            </div>
          </div>

          {/* Total Calculation */}
          <div className="p-4 rounded-2xl bg-slate-900 text-white flex items-center justify-between">
            <div>
              <span className="text-[11px] text-slate-400 block uppercase font-bold">Total Billable</span>
              <span className="text-xs text-emerald-400">
                {dispenseQty} × ${unitPrice.toFixed(2)} {discountPercent > 0 && `(-${discountPercent}%)`}
              </span>
            </div>
            <div className="text-right">
              <span className="text-2xl font-black font-heading text-emerald-400">
                ${finalTotal.toFixed(2)}
              </span>
            </div>
          </div>

          {/* Action */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                onClose();
              }}
              className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="btn-emerald-gradient text-white text-xs font-bold px-6 py-2.5 rounded-xl flex items-center gap-1.5 shadow-md"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Complete & Dispense</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
