import React, { useState } from 'react';
import { 
  Search, 
  ShoppingCart, 
  Trash2, 
  Plus, 
  Minus, 
  Receipt, 
  Printer, 
  User, 
  Phone, 
  CreditCard, 
  ShieldCheck, 
  Sparkles, 
  CheckCircle2, 
  X,
  Pill,
  ArrowRight,
  Clock
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { ComputedMedicineItem, DispenseCartItem, DispenseInvoice } from '../../types/inventory';
import { db } from '../../services/db';
import { sounds } from '../../services/soundService';

interface QuickPosPageProps {
  medicines: ComputedMedicineItem[];
  onRefreshData: () => void;
}

export const QuickPosPage: React.FC<QuickPosPageProps> = ({
  medicines,
  onRefreshData,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [cart, setCart] = useState<DispenseCartItem[]>([]);
  
  // Checkout Details
  const [customerName, setCustomerName] = useState('Walk-in Patient');
  const [customerPhone, setCustomerPhone] = useState('');
  const [doctorName, setDoctorName] = useState('');
  const [prescriptionNumber, setPrescriptionNumber] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'Cash' | 'Card' | 'Insurance' | 'Digital Pay'>('Cash');
  const [globalDiscountPercent, setGlobalDiscountPercent] = useState(0);
  
  // Invoice Result Modal
  const [completedInvoice, setCompletedInvoice] = useState<DispenseInvoice | null>(null);

  // Filter available medicines for dispensing
  const availableMeds = medicines.filter((m) => {
    const matchesSearch = 
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.genericName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.batchNumber.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'ALL' || m.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const addToCart = (med: ComputedMedicineItem) => {
    if (med.quantity <= 0 || med.expiryStatus === 'expired') {
      sounds.playAlert();
      return;
    }

    sounds.playClick();
    setCart((prev) => {
      const existing = prev.find((item) => item.medicine.id === med.id);
      if (existing) {
        if (existing.quantity >= med.quantity) return prev; // Cannot exceed stock
        return prev.map((item) =>
          item.medicine.id === med.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { medicine: med, quantity: 1, customDiscountPercent: 0 }];
    });
  };

  const updateCartQuantity = (id: string, newQty: number) => {
    sounds.playClick();
    if (newQty <= 0) {
      removeFromCart(id);
      return;
    }
    setCart((prev) =>
      prev.map((item) => {
        if (item.medicine.id === id) {
          const clamped = Math.min(item.medicine.quantity, newQty);
          return { ...item, quantity: clamped };
        }
        return item;
      })
    );
  };

  const removeFromCart = (id: string) => {
    sounds.playDelete();
    setCart((prev) => prev.filter((item) => item.medicine.id !== id));
  };

  const clearCart = () => {
    sounds.playClick();
    setCart([]);
  };

  // Calculations
  const rawSubtotal = cart.reduce((acc, item) => acc + item.quantity * item.medicine.price, 0);
  const discountAmount = (rawSubtotal * globalDiscountPercent) / 100;
  const taxAmount = 0; // Tax-exempt standard medications
  const grandTotal = Math.max(0, rawSubtotal - discountAmount + taxAmount);

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    const invoicePayload = {
      customerName: customerName.trim() || 'Walk-in Patient',
      customerPhone: customerPhone.trim() || undefined,
      doctorName: doctorName.trim() || undefined,
      prescriptionNumber: prescriptionNumber.trim() || undefined,
      paymentMethod,
      items: cart.map((c) => ({
        medicineId: c.medicine.id,
        name: c.medicine.name,
        genericName: c.medicine.genericName,
        batchNumber: c.medicine.batchNumber,
        dosageForm: c.medicine.dosageForm,
        unitPrice: c.medicine.price,
        quantity: c.quantity,
        discountPercent: globalDiscountPercent,
        total: Number((c.quantity * c.medicine.price * (1 - globalDiscountPercent / 100)).toFixed(2)),
      })),
      subtotal: Number(rawSubtotal.toFixed(2)),
      taxAmount: Number(taxAmount.toFixed(2)),
      discountTotal: Number(discountAmount.toFixed(2)),
      grandTotal: Number(grandTotal.toFixed(2)),
    };

    const invoice = db.processDispenseInvoice(invoicePayload);
    sounds.playSuccess();
    
    try {
      confetti({
        particleCount: 80,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#10B981', '#34D399', '#059669', '#F59E0B'],
      });
    } catch {
      // fallback
    }

    setCompletedInvoice(invoice);
    setCart([]);
    onRefreshData();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      
      {/* Header */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-2xl sm:text-3xl font-black text-slate-900 font-heading">
              Quick Dispense & Billing POS
            </span>
            <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-2.5 py-0.5 rounded-full">
              Live Register
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Search items, build prescription orders, apply patient discounts, and print invoices.
          </p>
        </div>

        {cart.length > 0 && (
          <button
            onClick={clearCart}
            className="text-xs font-bold text-rose-600 hover:text-rose-800 flex items-center gap-1 self-start sm:self-auto bg-rose-50 hover:bg-rose-100 px-3 py-1.5 rounded-xl border border-rose-200"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear Cart</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Product Selection Grid (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          
          {/* Search & Category Filter */}
          <div className="glass-card rounded-2xl p-4 shadow-soft-sm space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-emerald-600 absolute left-3.5 top-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Type drug name, formula, or batch # to add..."
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
              />
            </div>

            {/* Quick Category Chips */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
              {['ALL', 'Antibiotics', 'Analgesics', 'Cardiovascular', 'Antidiabetic', 'Respiratory', 'Pediatrics'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => {
                    sounds.playClick();
                    setSelectedCategory(cat);
                  }}
                  className={`px-3 py-1 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                    selectedCategory === cat
                      ? 'bg-emerald-600 text-white font-bold shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-emerald-50'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Medicines Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[600px] overflow-y-auto pr-1">
            {availableMeds.map((med) => {
              const isOutOfStock = med.quantity <= 0;
              const isExpired = med.expiryStatus === 'expired';
              const isInCart = cart.some((c) => c.medicine.id === med.id);

              return (
                <div
                  key={med.id}
                  onClick={() => addToCart(med)}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                    isExpired
                      ? 'bg-rose-50/40 border-rose-200 opacity-60 cursor-not-allowed'
                      : isOutOfStock
                      ? 'bg-slate-50 border-slate-200 opacity-60 cursor-not-allowed'
                      : isInCart
                      ? 'bg-emerald-50/70 border-emerald-400 shadow-soft-sm'
                      : 'bg-white border-slate-200/80 hover:border-emerald-300 hover:shadow-soft-md'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-1 mb-1.5">
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-slate-100 text-slate-700">
                        {med.category}
                      </span>
                      <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded ${
                        isExpired
                          ? 'bg-rose-100 text-rose-800'
                          : med.expiryStatus === 'critical'
                          ? 'bg-red-100 text-red-800 animate-pulse'
                          : med.expiryStatus === 'warning'
                          ? 'bg-amber-100 text-amber-900'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}>
                        {med.daysUntilExpiry > 0 ? `${med.daysUntilExpiry}d left` : 'Expired'}
                      </span>
                    </div>

                    <h4 className="font-bold text-slate-900 text-xs sm:text-sm line-clamp-1">{med.name}</h4>
                    <p className="text-[11px] text-slate-500 line-clamp-1">{med.genericName} • {med.strength}</p>
                    <p className="text-[10px] font-mono text-slate-400 mt-0.5">Batch: {med.batchNumber}</p>
                  </div>

                  <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between">
                    <div>
                      <span className="text-xs sm:text-sm font-black text-emerald-700">${med.price.toFixed(2)}</span>
                      <span className="text-[10px] text-slate-400 block">{med.quantity} in stock</span>
                    </div>

                    <button
                      disabled={isOutOfStock || isExpired}
                      className="btn-emerald-gradient text-white text-xs font-bold px-3 py-1.5 rounded-xl flex items-center gap-1 shadow-sm disabled:opacity-30"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

        </div>

        {/* Right Column: Prescription Cart & Billing Form (5 cols) */}
        <div className="lg:col-span-5">
          <div className="glass-card rounded-3xl p-5 shadow-soft-lg border border-emerald-200/80 sticky top-24">
            
            {/* Cart Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <ShoppingCart className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-slate-900 text-base font-heading">
                  Prescription Cart ({cart.length})
                </h3>
              </div>
              <span className="text-xs font-black text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg">
                ${grandTotal.toFixed(2)}
              </span>
            </div>

            {/* Cart Items List */}
            <div className="py-4 space-y-3 max-h-60 overflow-y-auto pr-1">
              {cart.length === 0 ? (
                <div className="text-center py-8">
                  <Pill className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  <p className="text-xs text-slate-500">Cart is empty. Click any medicine on the left to add.</p>
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.medicine.id}
                    className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-3"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-xs text-slate-900 truncate">{item.medicine.name}</div>
                      <div className="text-[10px] text-slate-500 truncate">
                        ${item.medicine.price.toFixed(2)} each • Batch: {item.medicine.batchNumber}
                      </div>
                    </div>

                    {/* Stepper */}
                    <div className="flex items-center gap-1.5 bg-white px-2 py-1 rounded-xl border border-slate-200 shadow-sm">
                      <button
                        onClick={() => updateCartQuantity(item.medicine.id, item.quantity - 1)}
                        className="w-5 h-5 rounded hover:bg-slate-100 flex items-center justify-center text-slate-600 text-xs font-bold"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-xs font-bold text-slate-900 px-1">{item.quantity}</span>
                      <button
                        onClick={() => updateCartQuantity(item.medicine.id, item.quantity + 1)}
                        className="w-5 h-5 rounded hover:bg-slate-100 flex items-center justify-center text-slate-600 text-xs font-bold"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <div className="text-right">
                      <div className="font-bold text-xs text-slate-900">
                        ${(item.quantity * item.medicine.price).toFixed(2)}
                      </div>
                      <button
                        onClick={() => removeFromCart(item.medicine.id)}
                        className="text-[10px] text-rose-500 hover:text-rose-700 font-semibold"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Billing Patient & Payment Form */}
            <form onSubmit={handleCheckout} className="space-y-3 pt-3 border-t border-slate-100">
              
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Patient Name</label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Patient name"
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Doctor / Rx #</label>
                  <input
                    type="text"
                    value={doctorName}
                    onChange={(e) => setDoctorName(e.target.value)}
                    placeholder="e.g. Dr. Adams"
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Payment</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as any)}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
                  >
                    <option value="Cash">Cash</option>
                    <option value="Card">Credit Card</option>
                    <option value="Insurance">Insurance</option>
                    <option value="Digital Pay">Digital Pay</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Discount (%)</label>
                  <select
                    value={globalDiscountPercent}
                    onChange={(e) => setGlobalDiscountPercent(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
                  >
                    <option value={0}>0% None</option>
                    <option value={5}>5% Senior</option>
                    <option value={10}>10% Member</option>
                    <option value={20}>20% Clearance</option>
                  </select>
                </div>
              </div>

              {/* Total Calculation breakdown */}
              <div className="p-3 rounded-2xl bg-slate-900 text-white space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-400 text-[11px]">
                  <span>Subtotal</span>
                  <span>${rawSubtotal.toFixed(2)}</span>
                </div>
                {globalDiscountPercent > 0 && (
                  <div className="flex justify-between text-amber-400 text-[11px]">
                    <span>Discount ({globalDiscountPercent}%)</span>
                    <span>-${discountAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between font-black text-sm pt-1 border-t border-slate-800 text-emerald-400">
                  <span>Grand Total</span>
                  <span>${grandTotal.toFixed(2)}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={cart.length === 0}
                className="w-full btn-emerald-gradient text-white text-xs sm:text-sm font-bold py-3 rounded-2xl flex items-center justify-center gap-2 shadow-soft-md disabled:opacity-40"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Process & Print Receipt</span>
              </button>

            </form>

          </div>
        </div>

      </div>

      {/* Invoice Receipt Modal */}
      {completedInvoice && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl border border-emerald-100 w-full max-w-lg overflow-hidden animate-scale-in my-8">
            
            {/* Modal Header */}
            <div className="px-6 py-4 bg-emerald-600 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Receipt className="w-5 h-5" />
                <h3 className="font-bold text-base font-heading">Pharmacy Dispense Receipt</h3>
              </div>
              <button
                onClick={() => setCompletedInvoice(null)}
                className="w-7 h-7 rounded-lg bg-emerald-700/50 hover:bg-emerald-700 flex items-center justify-center text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Printable Receipt Body */}
            <div id="printable-receipt" className="p-6 space-y-4 text-xs text-slate-800">
              
              <div className="text-center pb-3 border-b border-slate-200">
                <h2 className="text-xl font-black text-emerald-800 font-heading">Medzo Pharmacy Store</h2>
                <p className="text-[11px] text-slate-500">Official Patient Medication Bill & Dispense Log</p>
                <div className="font-mono text-[10px] text-slate-400 mt-1">Invoice: {completedInvoice.invoiceNumber}</div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600">
                <div>
                  <span className="font-bold text-slate-700">Patient: </span>{completedInvoice.customerName}
                </div>
                <div>
                  <span className="font-bold text-slate-700">Date: </span>{new Date(completedInvoice.timestamp).toLocaleDateString()}
                </div>
                {completedInvoice.doctorName && (
                  <div>
                    <span className="font-bold text-slate-700">Doctor: </span>{completedInvoice.doctorName}
                  </div>
                )}
                <div>
                  <span className="font-bold text-slate-700">Payment: </span>{completedInvoice.paymentMethod}
                </div>
              </div>

              {/* Items Table */}
              <div className="border-t border-b border-slate-200 py-2">
                <table className="w-full text-left">
                  <thead>
                    <tr className="text-[10px] uppercase font-bold text-slate-400">
                      <th className="pb-1">Item / Batch</th>
                      <th className="pb-1 text-center">Qty</th>
                      <th className="pb-1 text-right">Price</th>
                      <th className="pb-1 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {completedInvoice.items.map((it, idx) => (
                      <tr key={idx} className="py-1">
                        <td className="py-1">
                          <div className="font-bold text-slate-800">{it.name}</div>
                          <div className="text-[9px] font-mono text-slate-400">{it.batchNumber}</div>
                        </td>
                        <td className="py-1 text-center font-bold">{it.quantity}</td>
                        <td className="py-1 text-right">${it.unitPrice.toFixed(2)}</td>
                        <td className="py-1 text-right font-bold">${it.total.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Totals */}
              <div className="space-y-1 text-right text-xs pt-1">
                <div className="text-slate-500">Subtotal: ${completedInvoice.subtotal.toFixed(2)}</div>
                {completedInvoice.discountTotal > 0 && (
                  <div className="text-amber-600 font-semibold">Discount: -${completedInvoice.discountTotal.toFixed(2)}</div>
                )}
                <div className="text-base font-black text-emerald-800 pt-1 border-t border-slate-200">
                  Paid Total: ${completedInvoice.grandTotal.toFixed(2)}
                </div>
              </div>

              <div className="text-center text-[10px] text-slate-400 pt-3 border-t border-slate-100">
                Thank you for choosing Medzo. Take medications as directed by your physician.
              </div>

            </div>

            {/* Modal Actions */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
              <button
                onClick={() => window.print()}
                className="px-4 py-2 rounded-xl bg-emerald-100 hover:bg-emerald-200 text-emerald-800 font-bold text-xs flex items-center gap-1.5 shadow-sm"
              >
                <Printer className="w-4 h-4" />
                <span>Print Invoice</span>
              </button>

              <button
                onClick={() => setCompletedInvoice(null)}
                className="px-5 py-2 rounded-xl bg-slate-800 text-white font-bold text-xs hover:bg-slate-900"
              >
                Close & Next Order
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
