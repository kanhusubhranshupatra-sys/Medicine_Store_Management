import React, { useRef } from 'react';
import { 
  Search, 
  X, 
  Filter, 
  ArrowUpDown, 
  LayoutGrid, 
  Table as TableIcon, 
  Download, 
  Upload, 
  FileSpreadsheet, 
  FileCode,
  Sparkles
} from 'lucide-react';
import { CategoryType, FilterOptions } from '../../types/inventory';
import { sounds } from '../../services/soundService';

interface SearchFilterBarProps {
  filters: FilterOptions;
  onFilterChange: (updates: Partial<FilterOptions>) => void;
  viewMode: 'table' | 'grid';
  onViewModeChange: (mode: 'table' | 'grid') => void;
  onExportCSV: () => void;
  onExportJSON: () => void;
  onImportFile: (file: File) => void;
  totalFiltered: number;
}

const CATEGORIES: ('ALL' | CategoryType)[] = [
  'ALL',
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

export const SearchFilterBar: React.FC<SearchFilterBarProps> = ({
  filters,
  onFilterChange,
  viewMode,
  onViewModeChange,
  onExportCSV,
  onExportJSON,
  onImportFile,
  totalFiltered,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImportFile(file);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="bg-white rounded-3xl p-4 sm:p-5 shadow-soft-md border border-emerald-100/80 mb-6 space-y-4">
      
      {/* Top row: Search input, Sort, View Toggle, Export/Import */}
      <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
        
        {/* Search Input */}
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-emerald-600">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={filters.searchQuery}
            onChange={(e) => onFilterChange({ searchQuery: e.target.value })}
            placeholder="Search medicine name, generic name, batch #, or rack location..."
            className="w-full pl-10 pr-9 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
          />
          {filters.searchQuery && (
            <button
              onClick={() => {
                sounds.playClick();
                onFilterChange({ searchQuery: '' });
              }}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Controls Row */}
        <div className="flex flex-wrap items-center gap-2">
          
          {/* Sort Dropdown */}
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-2xl px-3 py-2 text-xs font-semibold text-slate-700">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-500" />
            <select
              value={`${filters.sortBy}-${filters.sortOrder}`}
              onChange={(e) => {
                sounds.playClick();
                const [by, order] = e.target.value.split('-');
                onFilterChange({
                  sortBy: by as FilterOptions['sortBy'],
                  sortOrder: order as FilterOptions['sortOrder'],
                });
              }}
              className="bg-transparent border-none focus:outline-none text-xs text-slate-700 font-semibold cursor-pointer"
            >
              <option value="expiryDate-asc">Expiry: Earliest First</option>
              <option value="expiryDate-desc">Expiry: Latest First</option>
              <option value="quantity-asc">Stock: Low to High</option>
              <option value="quantity-desc">Stock: High to Low</option>
              <option value="name-asc">Name: A to Z</option>
              <option value="name-desc">Name: Z to A</option>
              <option value="price-desc">Price: Highest</option>
              <option value="price-asc">Price: Lowest</option>
            </select>
          </div>

          {/* Table / Grid Switcher */}
          <div className="flex items-center bg-slate-100 p-1 rounded-2xl border border-slate-200">
            <button
              onClick={() => {
                sounds.playClick();
                onViewModeChange('table');
              }}
              title="Table view"
              className={`p-1.5 rounded-xl transition-all ${
                viewMode === 'table' ? 'bg-white text-emerald-700 shadow-sm font-bold' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <TableIcon className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                sounds.playClick();
                onViewModeChange('grid');
              }}
              title="Card Grid view"
              className={`p-1.5 rounded-xl transition-all ${
                viewMode === 'grid' ? 'bg-white text-emerald-700 shadow-sm font-bold' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>

          {/* Export CSV / JSON */}
          <button
            onClick={() => {
              sounds.playClick();
              onExportCSV();
            }}
            title="Export full inventory as CSV spreadsheet"
            className="flex items-center gap-1.5 px-3 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-2xl text-xs font-bold transition-colors"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
            <span className="hidden sm:inline">Export CSV</span>
          </button>

          {/* Import JSON */}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".json"
            className="hidden"
          />
          <button
            onClick={() => {
              sounds.playClick();
              fileInputRef.current?.click();
            }}
            title="Import inventory data from JSON"
            className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded-2xl text-xs font-bold transition-colors"
          >
            <Upload className="w-3.5 h-3.5 text-slate-500" />
            <span className="hidden sm:inline">Import</span>
          </button>
        </div>

      </div>

      {/* Middle row: Category Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
        {CATEGORIES.map((cat) => {
          const isSelected = filters.category === cat;
          return (
            <button
              key={cat}
              onClick={() => {
                sounds.playClick();
                onFilterChange({ category: cat });
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                isSelected
                  ? 'bg-emerald-600 text-white shadow-soft-sm font-bold'
                  : 'bg-slate-100/80 text-slate-600 hover:bg-emerald-50 hover:text-emerald-800'
              }`}
            >
              {cat === 'ALL' ? 'All Categories' : cat}
            </button>
          );
        })}
      </div>

      {/* Bottom row: Expiry status filter & Results count */}
      <div className="flex flex-wrap items-center justify-between pt-2 border-t border-slate-100 text-xs text-slate-500 gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-bold text-slate-600 text-[11px] uppercase tracking-wide">Status:</span>

          {/* All */}
          <button
            onClick={() => onFilterChange({ expiryFilter: 'ALL', stockFilter: 'ALL' })}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
              filters.expiryFilter === 'ALL' && filters.stockFilter === 'ALL'
                ? 'bg-slate-800 text-white font-bold'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Show All
          </button>

          {/* Safe */}
          <button
            onClick={() => onFilterChange({ expiryFilter: 'SAFE' })}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
              filters.expiryFilter === 'SAFE'
                ? 'bg-emerald-600 text-white font-bold'
                : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
            }`}
          >
            🟢 Safe (&gt;30d)
          </button>

          {/* Warning */}
          <button
            onClick={() => onFilterChange({ expiryFilter: 'WARNING' })}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
              filters.expiryFilter === 'WARNING'
                ? 'bg-amber-500 text-white font-bold'
                : 'bg-amber-50 text-amber-800 hover:bg-amber-100'
            }`}
          >
            🟡 30-Day Warning
          </button>

          {/* Critical */}
          <button
            onClick={() => onFilterChange({ expiryFilter: 'CRITICAL' })}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
              filters.expiryFilter === 'CRITICAL'
                ? 'bg-red-500 text-white font-bold'
                : 'bg-red-50 text-red-800 hover:bg-red-100'
            }`}
          >
            🔴 Critical (&lt;15d)
          </button>

          {/* Expired */}
          <button
            onClick={() => onFilterChange({ expiryFilter: 'EXPIRED' })}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
              filters.expiryFilter === 'EXPIRED'
                ? 'bg-rose-600 text-white font-bold'
                : 'bg-rose-50 text-rose-800 hover:bg-rose-100'
            }`}
          >
            ⛔ Expired
          </button>

          {/* Low Stock */}
          <button
            onClick={() => onFilterChange({ stockFilter: filters.stockFilter === 'LOW_STOCK' ? 'ALL' : 'LOW_STOCK' })}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
              filters.stockFilter === 'LOW_STOCK'
                ? 'bg-orange-500 text-white font-bold'
                : 'bg-orange-50 text-orange-800 hover:bg-orange-100'
            }`}
          >
            ⚠️ Low Stock Alert
          </button>
        </div>

        <div className="text-xs text-slate-500 font-medium">
          Showing <strong className="text-emerald-700 font-bold">{totalFiltered}</strong> medicines
        </div>
      </div>

    </div>
  );
};
