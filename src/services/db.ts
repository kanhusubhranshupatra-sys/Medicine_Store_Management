import { 
  MedicineItem, 
  ComputedMedicineItem, 
  ExpiryStatus, 
  StockStatus, 
  InventoryStats, 
  AuditLogEntry, 
  DispenseInvoice 
} from '../types/inventory';
import { INITIAL_MEDICINES } from './initialData';

const STORAGE_KEY = 'medzo_inventory_items_v1';
const AUDIT_LOG_KEY = 'medzo_audit_logs_v1';
const INVOICES_KEY = 'medzo_invoices_v1';

// Calculate days between two dates
export const calculateDaysUntilExpiry = (expiryDateStr: string): number => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const expiry = new Date(expiryDateStr);
  expiry.setHours(0, 0, 0, 0);
  
  const diffTime = expiry.getTime() - today.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

// Compute expiry status
export const getExpiryStatus = (days: number): ExpiryStatus => {
  if (days <= 0) return 'expired';
  if (days <= 15) return 'critical';
  if (days <= 30) return 'warning';
  return 'safe';
};

// Compute stock level status
export const getStockStatus = (quantity: number, minThreshold: number): StockStatus => {
  if (quantity <= 0) return 'out_of_stock';
  if (quantity <= minThreshold) return 'low_stock';
  if (quantity > minThreshold * 4) return 'overstocked';
  return 'in_stock';
};

// Transform raw item to computed item
export const computeMedicine = (item: MedicineItem): ComputedMedicineItem => {
  const daysUntilExpiry = calculateDaysUntilExpiry(item.expiryDate);
  const expiryStatus = getExpiryStatus(daysUntilExpiry);
  const stockStatus = getStockStatus(item.quantity, item.minThreshold);
  const totalValue = Number((item.quantity * item.price).toFixed(2));

  return {
    ...item,
    daysUntilExpiry,
    expiryStatus,
    stockStatus,
    totalValue,
  };
};

class DatabaseService {
  private listeners: Set<() => void> = new Set();

  public subscribe(listener: () => void) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    this.listeners.forEach((listener) => listener());
  }

  // Get raw items from storage
  private getRawItems(): MedicineItem[] {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (!data) {
        // Initialize with realistic seed data
        this.saveRawItems(INITIAL_MEDICINES);
        return INITIAL_MEDICINES;
      }
      return JSON.parse(data);
    } catch {
      return INITIAL_MEDICINES;
    }
  }

  private saveRawItems(items: MedicineItem[]) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    this.notify();
  }

  // Public CRUD operations
  public getAll(): ComputedMedicineItem[] {
    const raw = this.getRawItems();
    return raw.map(computeMedicine);
  }

  public getById(id: string): ComputedMedicineItem | null {
    const raw = this.getRawItems();
    const item = raw.find((m) => m.id === id);
    return item ? computeMedicine(item) : null;
  }

  public addMedicine(item: Omit<MedicineItem, 'id' | 'createdAt' | 'updatedAt'>): ComputedMedicineItem {
    const raw = this.getRawItems();
    const newItem: MedicineItem = {
      ...item,
      id: `med-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    raw.unshift(newItem);
    this.saveRawItems(raw);

    this.addAuditLog({
      action: 'ADD',
      medicineName: newItem.name,
      batchNumber: newItem.batchNumber,
      quantityChanged: newItem.quantity,
      details: `Added new stock item (${newItem.dosageForm} ${newItem.strength}) with qty: ${newItem.quantity}`,
    });

    return computeMedicine(newItem);
  }

  public updateMedicine(id: string, updates: Partial<MedicineItem>): ComputedMedicineItem | null {
    const raw = this.getRawItems();
    const index = raw.findIndex((m) => m.id === id);
    if (index === -1) return null;

    const existing = raw[index];
    const updated: MedicineItem = {
      ...existing,
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    raw[index] = updated;
    this.saveRawItems(raw);

    this.addAuditLog({
      action: 'UPDATE',
      medicineName: updated.name,
      batchNumber: updated.batchNumber,
      details: `Updated details for ${updated.name}`,
    });

    return computeMedicine(updated);
  }

  public deleteMedicine(id: string): boolean {
    const raw = this.getRawItems();
    const item = raw.find((m) => m.id === id);
    if (!item) return false;

    const filtered = raw.filter((m) => m.id !== id);
    this.saveRawItems(filtered);

    this.addAuditLog({
      action: 'DELETE',
      medicineName: item.name,
      batchNumber: item.batchNumber,
      details: `Removed medicine from inventory entirely`,
    });

    return true;
  }

  public adjustStock(id: string, delta: number): ComputedMedicineItem | null {
    const raw = this.getRawItems();
    const item = raw.find((m) => m.id === id);
    if (!item) return null;

    const newQty = Math.max(0, item.quantity + delta);
    item.quantity = newQty;
    item.updatedAt = new Date().toISOString();

    this.saveRawItems(raw);

    this.addAuditLog({
      action: delta >= 0 ? 'RESTOCK' : 'DISPENSE',
      medicineName: item.name,
      batchNumber: item.batchNumber,
      quantityChanged: delta,
      details: `Quick stock adjusted: ${delta > 0 ? '+' : ''}${delta} (New total: ${newQty})`,
    });

    return computeMedicine(item);
  }

  // Dispense multiple items in an invoice order
  public processDispenseInvoice(invoice: Omit<DispenseInvoice, 'id' | 'invoiceNumber' | 'timestamp'>): DispenseInvoice {
    const raw = this.getRawItems();
    const timestamp = new Date().toISOString();
    const invoiceNumber = `INV-${Date.now().toString(36).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`;

    const fullInvoice: DispenseInvoice = {
      ...invoice,
      id: `inv-${Date.now()}`,
      invoiceNumber,
      timestamp,
    };

    // Deduct stock for each dispensed item
    invoice.items.forEach((orderItem) => {
      const med = raw.find((m) => m.id === orderItem.medicineId);
      if (med) {
        med.quantity = Math.max(0, med.quantity - orderItem.quantity);
        med.updatedAt = timestamp;
      }
    });

    this.saveRawItems(raw);

    // Save invoice to storage
    try {
      const pastInvoices = this.getInvoices();
      pastInvoices.unshift(fullInvoice);
      localStorage.setItem(INVOICES_KEY, JSON.stringify(pastInvoices.slice(0, 100)));
    } catch {
      // ignore
    }

    this.addAuditLog({
      action: 'DISPENSE',
      medicineName: `${invoice.items.length} items`,
      batchNumber: invoiceNumber,
      details: `Processed checkout invoice ${invoiceNumber} for ${invoice.customerName} (Total: $${invoice.grandTotal.toFixed(2)})`,
    });

    return fullInvoice;
  }

  public getInvoices(): DispenseInvoice[] {
    try {
      const data = localStorage.getItem(INVOICES_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  // Stats calculation
  public getStats(): InventoryStats {
    const medicines = this.getAll();
    let totalUnits = 0;
    let totalValuation = 0;
    let expiredCount = 0;
    let criticalCount = 0;
    let warningCount = 0;
    let safeCount = 0;
    let lowStockCount = 0;
    let outOfStockCount = 0;

    medicines.forEach((m) => {
      totalUnits += m.quantity;
      totalValuation += m.totalValue;

      if (m.expiryStatus === 'expired') expiredCount++;
      else if (m.expiryStatus === 'critical') criticalCount++;
      else if (m.expiryStatus === 'warning') warningCount++;
      else safeCount++;

      if (m.quantity === 0) outOfStockCount++;
      else if (m.quantity <= m.minThreshold) lowStockCount++;
    });

    return {
      totalMedicines: medicines.length,
      totalUnits,
      totalValuation: Number(totalValuation.toFixed(2)),
      expiredCount,
      criticalCount,
      warningCount,
      safeCount,
      lowStockCount,
      outOfStockCount,
    };
  }

  // Audit Logs
  public getAuditLogs(): AuditLogEntry[] {
    try {
      const data = localStorage.getItem(AUDIT_LOG_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  public addAuditLog(entry: Omit<AuditLogEntry, 'id' | 'timestamp'>) {
    try {
      const logs = this.getAuditLogs();
      const newLog: AuditLogEntry = {
        ...entry,
        id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
        timestamp: new Date().toISOString(),
      };
      logs.unshift(newLog);
      localStorage.setItem(AUDIT_LOG_KEY, JSON.stringify(logs.slice(0, 150))); // Keep last 150
    } catch {
      // ignore
    }
  }

  // Reset database to initial seed dataset
  public resetToDemoData() {
    this.saveRawItems(INITIAL_MEDICINES);
    localStorage.removeItem(AUDIT_LOG_KEY);
    localStorage.removeItem(INVOICES_KEY);
    this.addAuditLog({
      action: 'IMPORT',
      medicineName: 'All Demo Catalog',
      batchNumber: 'DEMO-RESET',
      details: 'Reset inventory database to fresh factory seed dataset',
    });
  }

  // Bulk Import
  public importMedicines(newItems: MedicineItem[]): number {
    const raw = this.getRawItems();
    const map = new Map<string, MedicineItem>();
    raw.forEach((item) => map.set(item.id, item));
    newItems.forEach((item) => map.set(item.id, item));

    const merged = Array.from(map.values());
    this.saveRawItems(merged);

    this.addAuditLog({
      action: 'IMPORT',
      medicineName: `${newItems.length} items`,
      batchNumber: 'BULK-IMPORT',
      details: `Imported ${newItems.length} medicines via file upload`,
    });

    return merged.length;
  }
}

export const db = new DatabaseService();
