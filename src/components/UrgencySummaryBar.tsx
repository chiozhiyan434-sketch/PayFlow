import React from 'react';
import { AlertTriangle, Clock, CalendarCheck, CheckCircle2 } from 'lucide-react';
import { UrgencyCategory } from '../types';

interface UrgencySummaryBarProps {
  counts: {
    overdue: number;
    dueSoon: number;
    upcoming: number;
    notYetDue: number;
  };
  selectedCategory: UrgencyCategory | 'All';
  onSelectCategory: (category: UrgencyCategory | 'All') => void;
}

export const UrgencySummaryBar: React.FC<UrgencySummaryBarProps> = ({
  counts,
  selectedCategory,
  onSelectCategory,
}) => {
  const summaryParts: string[] = [];
  summaryParts.push(`${counts.overdue} Overdue`);
  summaryParts.push(`${counts.dueSoon} Due Soon`);
  summaryParts.push(`${counts.upcoming} Upcoming`);
  summaryParts.push(`${counts.notYetDue} Not Yet Due`);

  const summaryString = summaryParts.join(' • ');

  return (
    <div id="urgency-summary-section" className="bg-white border border-slate-200 rounded shadow-xs overflow-hidden">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between px-6 py-3 border-b border-slate-100 bg-slate-50/50 gap-2">
        <div>
          <h2 className="text-xs font-bold text-slate-700 uppercase tracking-widest flex items-center gap-2">
            <span>Payment Urgency Overview</span>
          </h2>
          <p className="text-[11px] text-slate-500 font-mono mt-0.5">
            {summaryString}
          </p>
        </div>

        {/* Clear Filter Button */}
        {selectedCategory !== 'All' && (
          <button
            onClick={() => onSelectCategory('All')}
            className="text-xs font-bold uppercase tracking-wider text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-100 px-3 py-1 rounded border border-slate-200 transition-colors self-start sm:self-auto"
          >
            Show All Unpaid ({counts.overdue + counts.dueSoon + counts.upcoming + counts.notYetDue})
          </button>
        )}
      </div>

      {/* 4-Column Geometric Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-100 bg-white">
        
        {/* Overdue (Red) */}
        <button
          id="cat-btn-overdue"
          onClick={() => onSelectCategory(selectedCategory === 'Overdue' ? 'All' : 'Overdue')}
          className={`p-5 flex flex-col items-center justify-center text-center transition-all group hover:bg-slate-50 ${
            selectedCategory === 'Overdue' ? 'bg-red-50/80 ring-2 ring-inset ring-red-400' : ''
          }`}
        >
          <div className="flex items-center gap-1.5 text-xs font-bold text-red-500 uppercase tracking-widest mb-1">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Overdue</span>
          </div>
          <h2 className="text-3xl font-black text-slate-800 font-mono my-1">
            {String(counts.overdue).padStart(2, '0')}
          </h2>
          <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
            Items requiring immediate attention
          </p>
        </button>

        {/* Due Soon (Amber) */}
        <button
          id="cat-btn-due-soon"
          onClick={() => onSelectCategory(selectedCategory === 'Due Soon' ? 'All' : 'Due Soon')}
          className={`p-5 flex flex-col items-center justify-center text-center transition-all group hover:bg-slate-50 ${
            selectedCategory === 'Due Soon' ? 'bg-amber-50/80 ring-2 ring-inset ring-amber-400' : ''
          }`}
        >
          <div className="flex items-center gap-1.5 text-xs font-bold text-amber-500 uppercase tracking-widest mb-1">
            <Clock className="w-3.5 h-3.5" />
            <span>Due Soon</span>
          </div>
          <h2 className="text-3xl font-black text-slate-800 font-mono my-1">
            {String(counts.dueSoon).padStart(2, '0')}
          </h2>
          <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
            Payments due within 7 days
          </p>
        </button>

        {/* Upcoming (Yellow) */}
        <button
          id="cat-btn-upcoming"
          onClick={() => onSelectCategory(selectedCategory === 'Upcoming' ? 'All' : 'Upcoming')}
          className={`p-5 flex flex-col items-center justify-center text-center transition-all group hover:bg-slate-50 ${
            selectedCategory === 'Upcoming' ? 'bg-yellow-50/80 ring-2 ring-inset ring-yellow-400' : ''
          }`}
        >
          <div className="flex items-center gap-1.5 text-xs font-bold text-yellow-600 uppercase tracking-widest mb-1">
            <CalendarCheck className="w-3.5 h-3.5" />
            <span>Upcoming</span>
          </div>
          <h2 className="text-3xl font-black text-slate-800 font-mono my-1">
            {String(counts.upcoming).padStart(2, '0')}
          </h2>
          <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
            Scheduled for next 30 days
          </p>
        </button>

        {/* Not Yet Due (Green) */}
        <button
          id="cat-btn-not-yet-due"
          onClick={() => onSelectCategory(selectedCategory === 'Not Yet Due' ? 'All' : 'Not Yet Due')}
          className={`p-5 flex flex-col items-center justify-center text-center transition-all group hover:bg-slate-50 ${
            selectedCategory === 'Not Yet Due' ? 'bg-emerald-50/80 ring-2 ring-inset ring-emerald-400' : ''
          }`}
        >
          <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 uppercase tracking-widest mb-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Not Yet Due</span>
          </div>
          <h2 className="text-3xl font-black text-slate-800 font-mono my-1">
            {String(counts.notYetDue).padStart(2, '0')}
          </h2>
          <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
            Long-term accounts payable
          </p>
        </button>

      </div>
    </div>
  );
};
