export type CategoryType = 
  | 'Antibiotics'
  | 'Analgesics'
  | 'Cardiovascular'
  | 'Antidiabetic'
  | 'Pediatrics'
  | 'Respiratory'
  | 'Vitamins & Supplements'
  | 'First Aid'
  | 'Dermatology'
  | 'Gastrointestinal';

export type DosageForm = 
  | 'Tablet'
  | 'Capsule'
  | 'Syrup'
  | 'Injection'
  | 'Ointment'
  | 'Drops'
  | 'Inhaler'
  | 'Patch'
  | 'Powder';

export type ExpiryStatus = 'expired' | 'critical' | 'warning' | 'safe';
export type StockStatus = 'out_of_stock' | 'low_stock' | 'in_stock' | 'overstocked';

export interface MedicineItem {
  id: string;
  name: string;
  genericName: string;
  batchNumber: string;
  category: CategoryType;
  dosageForm: DosageForm;
  strength: string; // e.g. "500mg", "10ml", "250mg/5ml"
  quantity: number;
  minThreshold: number; // Alert threshold for low stock
  price: number; // Selling price per unit ($)
  costPrice: number; // Purchase cost ($)
  expiryDate: string; // ISO YYYY-MM-DD
  manufactureDate: string; // ISO YYYY-MM-DD
  supplier: string;
  rackLocation: string; // e.g. "Shelf A-12", "Cold Storage 1"
  requiresPrescription: boolean;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ComputedMedicineItem extends MedicineItem {
  daysUntilExpiry: number;
  expiryStatus: ExpiryStatus;
  stockStatus: StockStatus;
  totalValue: number;
}

export interface InventoryStats {
  totalMedicines: number;
  totalUnits: number;
  totalValuation: number;
  expiredCount: number;
  criticalCount: number; // < 15 days
  warningCount: number;  // 15-30 days
  safeCount: number;     // > 30 days
  lowStockCount: number;
  outOfStockCount: number;
}

export interface DispenseCartItem {
  medicine: ComputedMedicineItem;
  quantity: number;
  customDiscountPercent: number; // 0-100
}

export interface DispenseInvoice {
  id: string;
  invoiceNumber: string;
  customerName: string;
  customerPhone?: string;
  doctorName?: string;
  prescriptionNumber?: string;
  items: {
    medicineId: string;
    name: string;
    genericName: string;
    batchNumber: string;
    dosageForm: DosageForm;
    unitPrice: number;
    quantity: number;
    discountPercent: number;
    total: number;
  }[];
  subtotal: number;
  taxAmount: number;
  discountTotal: number;
  grandTotal: number;
  paymentMethod: 'Cash' | 'Card' | 'Insurance' | 'Digital Pay';
  timestamp: string;
  notes?: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  action: 'ADD' | 'UPDATE' | 'DELETE' | 'DISPENSE' | 'RESTOCK' | 'DISCARD' | 'IMPORT';
  medicineName: string;
  batchNumber: string;
  quantityChanged?: number;
  details: string;
}

export interface FilterOptions {
  searchQuery: string;
  category: string; // 'ALL' or specific CategoryType
  expiryFilter: 'ALL' | 'EXPIRED' | 'CRITICAL' | 'WARNING' | 'SAFE' | 'NEAR_EXPIRY';
  stockFilter: 'ALL' | 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK';
  prescriptionOnly: boolean | null;
  sortBy: 'name' | 'expiryDate' | 'quantity' | 'price' | 'createdAt';
  sortOrder: 'asc' | 'desc';
}
