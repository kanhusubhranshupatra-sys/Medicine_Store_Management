import React, { useState } from 'react';
import { 
  History, 
  PlusCircle, 
  Edit3, 
  Trash2, 
  ShoppingCart, 
  RefreshCw, 
  FileText, 
  Download,
  Search,
  Filter
} from 'lucide-react';
import { AuditLogEntry } from '../../types/inventory';
import { sounds } from '../../services/soundService';

interface AuditTrailPageProps {
  logs: AuditLogEntry[];
}

export const AuditTrailPage: React.FC<AuditTrailPageProps> = ({ logs }) => {
  const [filterAction, setFilterAction] = useState<string>('ALL');
  const [search, setSearch] = useState<string>('');

  const filteredLogs = logs.filter((log) => {
    const matchesAction = filterAction === 'ALL' || log.action === filterAction;
    const matchesSearch = 
      log.medicineName.toLowerCase().includes(search.toLowerCase()) ||
      log.batchNumber.toLowerCase().includes(search.toLowerCase()) ||
      log.details.toLowerCase().includes(search.toLowerCase());
    return matchesAction && matchesSearch;
  });

  const getActionBadge = (action: AuditLogEntry['action']) => {
    switch (action) {
      case 'ADD':
        return <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">ADD STOCK</span>;
      case 'DISPENSE':
        return <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[10px] font-bold">DISPENSE / SALE</span>;
      case 'RESTOCK':
        return <span className="px-2.5 py-0.5 rounded-full bg-teal-100 text-teal-800 text-[10px] font-bold">RESTOCK</span>;
      case 'UPDATE':
        return <span className="px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800 text-[10px] font-bold">EDIT DETAILS</span>;
      case 'DELETE':
        return <span className="px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[10px] font-bold">DELETED</span>;
      case 'DISCARD':
        return <span className="px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-800 text-[10px] font-bold">DISCARDED</span>;
      case 'IMPORT':
        return <span className="px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-800 text-[10px] font-bold">DATA IMPORT</span>;
      default:
        return <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold">{action}</span>;
    }
  };

  const handleExportLogs = () => {
    sounds.playClick();
    const csvContent = 'data:text/csv;charset=utf-8,' + [
      'Timestamp,Action,Medicine,Batch,Details',
      ...filteredLogs.map(l => `"${l.timestamp}","${l.action}","${l.medicineName}","${l.batchNumber}","${l.details.replace(/"/g, '""')}"`)
    ].join('\n');
    const encoded = encodeURI(csvContent);
    const a = document.createElement('a');
    a.href = encoded;
    a.download = `medzo-audit-logs-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    a.remove();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <History className="w-5 h-5" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 font-heading">
              Pharmacy Audit Trail & History
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Immutable trace of all stock additions, modifications, prescription dispenses, and disposals.
          </p>
        </div>

        <button
          onClick={handleExportLogs}
          className="px-4 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-bold flex items-center gap-1.5 self-start sm:self-auto transition-colors"
        >
          <Download className="w-4 h-4" />
          <span>Export Audit Log</span>
        </button>
      </div>

      {/* Filter bar */}
      <div className="bg-white rounded-2xl p-4 shadow-soft-sm border border-emerald-100 flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-emerald-600 absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search audit trail..."
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:bg-white"
          />
        </div>

        {/* Action filter selector */}
        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto">
          {['ALL', 'ADD', 'DISPENSE', 'RESTOCK', 'UPDATE', 'DELETE', 'IMPORT'].map((act) => (
            <button
              key={act}
              onClick={() => {
                sounds.playClick();
                setFilterAction(act);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                filterAction === act
                  ? 'bg-emerald-600 text-white font-bold'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {act}
            </button>
          ))}
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="bg-white rounded-3xl shadow-soft-md border border-emerald-100 overflow-hidden">
        {filteredLogs.length === 0 ? (
          <div className="text-center py-12">
            <History className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <h4 className="text-sm font-bold text-slate-700">No Logs Recorded</h4>
            <p className="text-xs text-slate-400 mt-1">Actions performed on inventory will show up here in real time.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="py-3.5 px-6">Timestamp</th>
                  <th className="py-3.5 px-4">Action</th>
                  <th className="py-3.5 px-4">Medicine Item</th>
                  <th className="py-3.5 px-4">Batch / Invoice</th>
                  <th className="py-3.5 px-6">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-emerald-50/30 transition-colors">
                    <td className="py-3.5 px-6 font-mono text-slate-500 text-[11px] whitespace-nowrap">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4">
                      {getActionBadge(log.action)}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-900">
                      {log.medicineName}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-600">
                      {log.batchNumber}
                    </td>
                    <td className="py-3.5 px-6 text-slate-600">
                      {log.details}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
};
