import React from 'react';
import { Search, Filter, SortAsc, RefreshCw, X, CheckCircle, FileText } from 'lucide-react';
import { UrgencyCategory, PaymentStatus } from '../types';

interface FilterControlsProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  urgencyFilter: UrgencyCategory | 'All';
  onUrgencyChange: (cat: UrgencyCategory | 'All') => void;
  statusFilter: PaymentStatus | 'All';
  onStatusChange: (status: PaymentStatus | 'All') => void;
  supplierFilter: string;
  onSupplierChange: (sup: string) => void;
  suppliers: string[];
  sortBy: 'dueDate' | 'supplier' | 'urgency';
  onSortChange: (sort: 'dueDate' | 'supplier' | 'urgency') => void;
  unpaidCount: number;
  paidCount: number;
}

export const FilterControls: React.FC<FilterControlsProps> = ({
  searchQuery,
  onSearchChange,
  urgencyFilter,
  onUrgencyChange,
  statusFilter,
  onStatusChange,
  supplierFilter,
  onSupplierChange,
  suppliers,
  sortBy,
  onSortChange,
  unpaidCount,
  paidCount,
}) => {
  return (
    <div id="filter-controls-container" className="bg-white border border-slate-200 rounded p-4 shadow-xs space-y-3">
      
      {/* Top Tab Switcher: Unpaid Invoices vs Paid History */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded w-full sm:w-auto">
          <button
            id="tab-btn-unpaid"
            onClick={() => onStatusChange('Unpaid')}
            className={`flex-1 sm:flex-none px-4 py-2 rounded text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center space-x-2 ${
              statusFilter === 'Unpaid'
                ? 'bg-white text-slate-900 shadow-xs border border-slate-200'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileText className="w-3.5 h-3.5 text-indigo-600" />
            <span>Unpaid Invoices</span>
            <span className="bg-slate-200 text-slate-900 font-mono text-[10px] px-1.5 py-0.5 rounded ml-1">
              {unpaidCount}
            </span>
          </button>

          <button
            id="tab-btn-paid"
            onClick={() => onStatusChange('Paid')}
            className={`flex-1 sm:flex-none px-4 py-2 rounded text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center space-x-2 ${
              statusFilter === 'Paid'
                ? 'bg-white text-slate-900 shadow-xs border border-slate-200'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
            <span>Paid History</span>
            <span className="bg-emerald-100 text-emerald-900 font-mono text-[10px] px-1.5 py-0.5 rounded ml-1">
              {paidCount}
            </span>
          </button>
        </div>

        {/* Clear Search & Reset Filters */}
        {(searchQuery || urgencyFilter !== 'All' || supplierFilter !== 'All') && (
          <button
            onClick={() => {
              onSearchChange('');
              onUrgencyChange('All');
              onSupplierChange('All');
            }}
            className="text-xs text-slate-600 hover:text-slate-900 font-bold uppercase tracking-wider flex items-center gap-1 bg-slate-100 px-3 py-1.5 rounded border border-slate-200 transition-colors self-end sm:self-auto"
          >
            <X className="w-3.5 h-3.5" />
            <span>Reset Filters</span>
          </button>
        )}
      </div>

      {/* Filter Options Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
        
        {/* Search Input */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
          <input
            id="search-input"
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search Supplier, Invoice #, PO..."
            className="w-full pl-9 pr-8 py-2 bg-slate-50 border border-slate-300 rounded text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all font-medium"
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-700"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Urgency Filter Dropdown */}
        <div className="relative">
          <select
            id="urgency-filter-select"
            value={urgencyFilter}
            onChange={(e) => onUrgencyChange(e.target.value as any)}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded text-slate-900 font-medium focus:outline-hidden focus:ring-2 focus:ring-indigo-500 focus:bg-white"
          >
            <option value="All">All Urgency Tiers</option>
            <option value="Overdue">Overdue (Red)</option>
            <option value="Due Soon">Due Soon - 7 Days (Amber)</option>
            <option value="Upcoming">Upcoming - 30 Days (Yellow)</option>
            <option value="Not Yet Due">Not Yet Due - &gt;30 Days (Green)</option>
          </select>
        </div>

        {/* Supplier Filter Dropdown */}
        <div className="relative">
          <select
            id="supplier-filter-select"
            value={supplierFilter}
            onChange={(e) => onSupplierChange(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded text-slate-900 font-medium focus:outline-hidden focus:ring-2 focus:ring-indigo-500 focus:bg-white truncate"
          >
            <option value="All">All Suppliers</option>
            {suppliers.map((sup) => (
              <option key={sup} value={sup}>
                {sup}
              </option>
            ))}
          </select>
        </div>

        {/* Sort Selector */}
        <div className="relative">
          <select
            id="sort-select"
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as any)}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded text-slate-900 font-medium focus:outline-hidden focus:ring-2 focus:ring-indigo-500 focus:bg-white"
          >
            <option value="dueDate">Sort: Due Date (Earliest First)</option>
            <option value="urgency">Sort: Urgency Priority</option>
            <option value="supplier">Sort: Supplier Name (A-Z)</option>
          </select>
        </div>

      </div>

    </div>
  );
};
