import React, { useState, useEffect, useMemo } from 'react';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { AlertDrawer } from './components/layout/AlertDrawer';

// Landing Page components
import { HeroSection } from './components/landing/HeroSection';
import { ValueProps } from './components/landing/ValueProps';
import { InteractiveScannerPreview } from './components/landing/InteractiveScannerPreview';
import { TrustSection } from './components/landing/TrustSection';

// Dashboard & Inventory components
import { MetricCards } from './components/dashboard/MetricCards';
import { SearchFilterBar } from './components/dashboard/SearchFilterBar';
import { MedicineTable } from './components/dashboard/MedicineTable';
import { MedicineCardGrid } from './components/dashboard/MedicineCardGrid';
import { AddEditModal } from './components/dashboard/AddEditModal';
import { BatchDetailModal } from './components/dashboard/BatchDetailModal';
import { QuickDispenseModal } from './components/dashboard/QuickDispenseModal';

// POS & Analytics
import { QuickPosPage } from './components/pos/QuickPosPage';
import { ExpiryRadarPage } from './components/analytics/ExpiryRadarPage';
import { AuditTrailPage } from './components/audit/AuditTrailPage';

// Services & Types
import { db } from './services/db';
import { exportToCSV, exportToJSON, parseImportJSON } from './services/exportService';
import { sounds } from './services/soundService';
import { 
  ComputedMedicineItem, 
  FilterOptions, 
  InventoryStats, 
  AuditLogEntry, 
  MedicineItem 
} from './types/inventory';

export function App() {
  // Navigation State
  const [currentTab, setCurrentTab] = useState<'landing' | 'inventory' | 'pos' | 'analytics' | 'audit'>('landing');

  // Database reactive state
  const [medicines, setMedicines] = useState<ComputedMedicineItem[]>(() => db.getAll());
  const [stats, setStats] = useState<InventoryStats>(() => db.getStats());
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(() => db.getAuditLogs());

  // Filters & View State
  const [filters, setFilters] = useState<FilterOptions>({
    searchQuery: '',
    category: 'ALL',
    expiryFilter: 'ALL',
    stockFilter: 'ALL',
    prescriptionOnly: null,
    sortBy: 'expiryDate',
    sortOrder: 'asc',
  });
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');

  // Modal States
  const [isAddEditOpen, setIsAddEditOpen] = useState(false);
  const [editingMedicine, setEditingMedicine] = useState<ComputedMedicineItem | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [detailMedicine, setDetailMedicine] = useState<ComputedMedicineItem | null>(null);
  const [isQuickDispenseOpen, setIsQuickDispenseOpen] = useState(false);
  const [dispensingMedicine, setDispensingMedicine] = useState<ComputedMedicineItem | null>(null);
  const [isAlertDrawerOpen, setIsAlertDrawerOpen] = useState(false);

  // Subscribe to DB changes
  const reloadData = () => {
    setMedicines(db.getAll());
    setStats(db.getStats());
    setAuditLogs(db.getAuditLogs());
  };

  useEffect(() => {
    const unsubscribe = db.subscribe(() => {
      reloadData();
    });
    return unsubscribe;
  }, []);

  // Filter & Sort Logic
  const filteredMedicines = useMemo(() => {
    return medicines.filter((m) => {
      // 1. Search Query
      if (filters.searchQuery) {
        const q = filters.searchQuery.toLowerCase();
        const matches =
          m.name.toLowerCase().includes(q) ||
          m.genericName.toLowerCase().includes(q) ||
          m.batchNumber.toLowerCase().includes(q) ||
          m.rackLocation.toLowerCase().includes(q) ||
          m.supplier.toLowerCase().includes(q);
        if (!matches) return false;
      }

      // 2. Category
      if (filters.category !== 'ALL' && m.category !== filters.category) {
        return false;
      }

      // 3. Expiry Filter
      if (filters.expiryFilter === 'EXPIRED' && m.expiryStatus !== 'expired') return false;
      if (filters.expiryFilter === 'CRITICAL' && m.expiryStatus !== 'critical') return false;
      if (filters.expiryFilter === 'WARNING' && m.expiryStatus !== 'warning') return false;
      if (filters.expiryFilter === 'SAFE' && m.expiryStatus !== 'safe') return false;
      if (filters.expiryFilter === 'NEAR_EXPIRY' && (m.expiryStatus !== 'critical' && m.expiryStatus !== 'warning' && m.expiryStatus !== 'expired')) return false;

      // 4. Stock Filter
      if (filters.stockFilter === 'LOW_STOCK' && (m.quantity > m.minThreshold || m.quantity === 0)) return false;
      if (filters.stockFilter === 'OUT_OF_STOCK' && m.quantity > 0) return false;
      if (filters.stockFilter === 'IN_STOCK' && m.quantity <= 0) return false;

      return true;
    }).sort((a, b) => {
      const { sortBy, sortOrder } = filters;
      let cmp = 0;

      if (sortBy === 'name') {
        cmp = a.name.localeCompare(b.name);
      } else if (sortBy === 'expiryDate') {
        cmp = a.daysUntilExpiry - b.daysUntilExpiry;
      } else if (sortBy === 'quantity') {
        cmp = a.quantity - b.quantity;
      } else if (sortBy === 'price') {
        cmp = a.price - b.price;
      } else if (sortBy === 'createdAt') {
        cmp = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      }

      return sortOrder === 'asc' ? cmp : -cmp;
    });
  }, [medicines, filters]);

  // Handlers
  const handleOpenAdd = () => {
    setEditingMedicine(null);
    setIsAddEditOpen(true);
  };

  const handleOpenEdit = (med: ComputedMedicineItem) => {
    setEditingMedicine(med);
    setIsAddEditOpen(true);
  };

  const handleSaveMedicine = (payload: Omit<MedicineItem, 'id' | 'createdAt' | 'updatedAt'>) => {
    db.addMedicine(payload);
  };

  const handleUpdateMedicine = (id: string, updates: Partial<MedicineItem>) => {
    db.updateMedicine(id, updates);
  };

  const handleDeleteMedicine = (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to delete ${name} from inventory?`)) {
      db.deleteMedicine(id);
    }
  };

  const handleQuickAdjustStock = (id: string, delta: number) => {
    db.adjustStock(id, delta);
  };

  const handleOpenDetails = (med: ComputedMedicineItem) => {
    setDetailMedicine(med);
    setIsDetailOpen(true);
  };

  const handleOpenQuickDispense = (med: ComputedMedicineItem) => {
    setDispensingMedicine(med);
    setIsQuickDispenseOpen(true);
  };

  const handleHeroSearch = (query: string) => {
    setFilters((prev) => ({ ...prev, searchQuery: query, category: 'ALL', expiryFilter: 'ALL', stockFilter: 'ALL' }));
    setCurrentTab('inventory');
  };

  const handleImportFile = async (file: File) => {
    try {
      const items = await parseImportJSON(file);
      const count = db.importMedicines(items);
      sounds.playSuccess();
      alert(`Successfully imported ${items.length} medicines! Inventory database updated.`);
    } catch (err: any) {
      sounds.playAlert();
      alert(`Import error: ${err.message || 'Failed to parse file'}`);
    }
  };

  const handleResetDemo = () => {
    db.resetToDemoData();
    reloadData();
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50/70 text-slate-800 antialiased font-sans">
      
      {/* Top Navbar */}
      <Navbar
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        onOpenAddModal={handleOpenAdd}
        onOpenAlertDrawer={() => setIsAlertDrawerOpen(true)}
        items={medicines}
      />

      {/* Main Content Areas */}
      <main className="flex-1">
        
        {/* VIEW 1: LANDING PAGE */}
        {currentTab === 'landing' && (
          <div>
            <HeroSection
              stats={stats}
              onOpenDashboard={() => setCurrentTab('inventory')}
              onOpenPOS={() => setCurrentTab('pos')}
              onSearchSubmit={handleHeroSearch}
            />
            <ValueProps onOpenFeature={(tab) => setCurrentTab(tab)} />
            <InteractiveScannerPreview
              items={medicines}
              onOpenMedicineDetail={handleOpenDetails}
              onOpenInventory={() => setCurrentTab('inventory')}
            />
            <TrustSection />
          </div>
        )}

        {/* VIEW 2: INVENTORY DASHBOARD */}
        {currentTab === 'inventory' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
            
            {/* Title & Header */}
            <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-black text-slate-900 font-heading">
                  Medicine Inventory Catalog
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  Track batch expiries, manage real-time quantities, and inspect shelf locations.
                </p>
              </div>

              <button
                onClick={() => {
                  sounds.playClick();
                  handleOpenAdd();
                }}
                className="btn-emerald-gradient text-white text-xs sm:text-sm font-bold px-5 py-2.5 rounded-2xl flex items-center gap-2 self-start sm:self-auto shadow-soft-md"
              >
                <span>+ Add Medicine</span>
              </button>
            </div>

            {/* KPI Metric Cards with Interactive Filters */}
            <MetricCards
              stats={stats}
              activeFilter={filters.expiryFilter === 'ALL' && filters.stockFilter === 'ALL' ? 'ALL' : filters.expiryFilter !== 'ALL' ? filters.expiryFilter : filters.stockFilter}
              onFilterClick={(key) => {
                if (key === 'ALL') {
                  setFilters((prev) => ({ ...prev, expiryFilter: 'ALL', stockFilter: 'ALL' }));
                } else if (key === 'EXPIRED' || key === 'NEAR_EXPIRY' || key === 'SAFE') {
                  setFilters((prev) => ({ ...prev, expiryFilter: key as any, stockFilter: 'ALL' }));
                } else if (key === 'LOW_STOCK') {
                  setFilters((prev) => ({ ...prev, stockFilter: 'LOW_STOCK', expiryFilter: 'ALL' }));
                }
              }}
            />

            {/* Search & Multi-filter bar */}
            <SearchFilterBar
              filters={filters}
              onFilterChange={(updates) => setFilters((prev) => ({ ...prev, ...updates }))}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
              onExportCSV={() => exportToCSV(filteredMedicines)}
              onExportJSON={() => exportToJSON(filteredMedicines)}
              onImportFile={handleImportFile}
              totalFiltered={filteredMedicines.length}
            />

            {/* Table or Card View */}
            {viewMode === 'table' ? (
              <MedicineTable
                items={filteredMedicines}
                onQuickAdjustStock={handleQuickAdjustStock}
                onEdit={handleOpenEdit}
                onDelete={handleDeleteMedicine}
                onViewDetails={handleOpenDetails}
                onQuickDispense={handleOpenQuickDispense}
                onOpenAddModal={handleOpenAdd}
              />
            ) : (
              <MedicineCardGrid
                items={filteredMedicines}
                onQuickAdjustStock={handleQuickAdjustStock}
                onEdit={handleOpenEdit}
                onDelete={handleDeleteMedicine}
                onViewDetails={handleOpenDetails}
                onQuickDispense={handleOpenQuickDispense}
                onOpenAddModal={handleOpenAdd}
              />
            )}

          </div>
        )}

        {/* VIEW 3: QUICK DISPENSE & POS */}
        {currentTab === 'pos' && (
          <QuickPosPage
            medicines={medicines}
            onRefreshData={reloadData}
          />
        )}

        {/* VIEW 4: EXPIRY RADAR & ANALYTICS */}
        {currentTab === 'analytics' && (
          <ExpiryRadarPage
            medicines={medicines}
            onRefreshData={reloadData}
            onSelectMedicine={handleOpenDetails}
          />
        )}

        {/* VIEW 5: AUDIT TRAIL */}
        {currentTab === 'audit' && (
          <AuditTrailPage logs={auditLogs} />
        )}

      </main>

      {/* Footer */}
      <Footer
        onResetDemo={handleResetDemo}
        onNavigateTab={(tab) => {
          sounds.playClick();
          setCurrentTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {/* Slide-over Alert Drawer */}
      <AlertDrawer
        isOpen={isAlertDrawerOpen}
        onClose={() => setIsAlertDrawerOpen(false)}
        items={medicines}
        onSelectMedicine={(med) => {
          setCurrentTab('inventory');
          setFilters((prev) => ({ ...prev, searchQuery: med.batchNumber, category: 'ALL', expiryFilter: 'ALL', stockFilter: 'ALL' }));
          handleOpenDetails(med);
        }}
      />

      {/* Add / Edit Modal */}
      <AddEditModal
        isOpen={isAddEditOpen}
        onClose={() => setIsAddEditOpen(false)}
        onSave={handleSaveMedicine}
        onUpdate={handleUpdateMedicine}
        editItem={editingMedicine}
      />

      {/* Batch Detail / QR Modal */}
      <BatchDetailModal
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        medicine={detailMedicine}
        onQuickDispense={(med) => handleOpenQuickDispense(med)}
      />

      {/* Single-Item Quick Dispense Modal */}
      <QuickDispenseModal
        isOpen={isQuickDispenseOpen}
        onClose={() => setIsQuickDispenseOpen(false)}
        medicine={dispensingMedicine}
        onSuccess={reloadData}
      />

    </div>
  );
}

export default App;
