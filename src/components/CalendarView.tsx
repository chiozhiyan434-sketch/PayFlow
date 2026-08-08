import React, { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, FileText, CheckCircle2, Clock, AlertTriangle } from 'lucide-react';
import { ProcessedInvoice } from '../types';
import { parseISODate, formatDDMMYYYY, getTodayDate } from '../lib/dateUtils';

interface CalendarViewProps {
  invoices: ProcessedInvoice[];
  onSelectInvoice: (invoice: ProcessedInvoice) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  invoices,
  onSelectInvoice,
}) => {
  // Determine initial month based on earliest invoice due date or current date
  const initialDate = useMemo(() => {
    const today = getTodayDate();
    if (invoices.length === 0) return today;
    
    // Find earliest unpaid invoice or default to current date
    const unpaidInvoices = invoices.filter(i => i.paymentStatus === 'Unpaid');
    const targetInvoices = unpaidInvoices.length > 0 ? unpaidInvoices : invoices;
    
    let earliest = today;
    for (const inv of targetInvoices) {
      const parsed = parseISODate(inv.dueDate);
      if (parsed) {
        if (!earliest || parsed < earliest) {
          earliest = parsed;
        }
      }
    }
    return new Date(earliest.getFullYear(), earliest.getMonth(), 1);
  }, [invoices]);

  const [currentMonth, setCurrentMonth] = useState<Date>(initialDate);

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth(); // 0-indexed

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const handlePrevMonth = () => {
    setCurrentMonth(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth(new Date(year, month + 1, 1));
  };

  const handleToday = () => {
    const today = getTodayDate();
    setCurrentMonth(new Date(today.getFullYear(), today.getMonth(), 1));
  };

  // Calendar matrix calculations
  const firstDayOfWeek = new Date(year, month, 1).getDay(); // 0 = Sunday
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // Today reference
  const todayDate = getTodayDate();

  // Map invoices by day number in the current month
  const invoicesByDay = useMemo(() => {
    const map: Record<number, ProcessedInvoice[]> = {};
    invoices.forEach((inv) => {
      const parsed = parseISODate(inv.dueDate);
      if (parsed && parsed.getFullYear() === year && parsed.getMonth() === month) {
        const day = parsed.getDate();
        if (!map[day]) map[day] = [];
        map[day].push(inv);
      }
    });
    return map;
  }, [invoices, year, month]);

  // Month Statistics
  const monthInvoices = useMemo(() => {
    return invoices.filter((inv) => {
      const parsed = parseISODate(inv.dueDate);
      return parsed && parsed.getFullYear() === year && parsed.getMonth() === month;
    });
  }, [invoices, year, month]);

  const monthPaidCount = monthInvoices.filter(i => i.paymentStatus === 'Paid').length;
  const monthUnpaidCount = monthInvoices.filter(i => i.paymentStatus === 'Unpaid').length;

  return (
    <div className="bg-white border border-slate-200 rounded shadow-xs overflow-hidden space-y-4">
      
      {/* Calendar Header Controls */}
      <div className="p-4 sm:p-5 bg-slate-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded bg-indigo-600 flex items-center justify-center font-bold text-white shadow-xs">
            <CalendarIcon className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold uppercase tracking-wider text-white">
              {monthNames[month]} {year}
            </h3>
            <p className="text-[10px] text-slate-400 uppercase tracking-widest font-mono">
              Accounts Payable Due Date Tracking
            </p>
          </div>
        </div>

        {/* Navigation & Actions */}
        <div className="flex items-center space-x-2 self-end sm:self-auto">
          <button
            onClick={handleToday}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-xs font-bold uppercase tracking-wider transition-colors border border-slate-700"
          >
            Today
          </button>

          <div className="flex items-center space-x-1 bg-slate-800 rounded p-1 border border-slate-700">
            <button
              onClick={handlePrevMonth}
              className="p-1.5 hover:bg-slate-700 text-slate-300 rounded transition-colors"
              title="Previous Month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-mono font-bold px-2 text-indigo-300">
              {monthNames[month].substring(0, 3)} {year}
            </span>
            <button
              onClick={handleNextMonth}
              className="p-1.5 hover:bg-slate-700 text-slate-300 rounded transition-colors"
              title="Next Month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Month Metrics Summary Bar */}
      <div className="px-5 pt-1 pb-2 flex flex-wrap items-center justify-between gap-4 text-xs border-b border-slate-100">
        <div className="flex items-center space-x-4">
          <span className="text-slate-500 font-medium">
            Invoices Due in {monthNames[month]}: <strong className="text-slate-900 font-bold">{monthInvoices.length}</strong>
          </span>
          <span className="text-slate-300">•</span>
          <span className="text-emerald-700 font-medium flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            Paid: <strong className="font-bold">{monthPaidCount}</strong>
          </span>
          <span className="text-slate-300">•</span>
          <span className="text-amber-800 font-medium flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-amber-600" />
            Unpaid: <strong className="font-bold">{monthUnpaidCount}</strong>
          </span>
        </div>

        <div className="flex items-center space-x-3 text-[11px] font-bold uppercase tracking-wider text-slate-500">
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500"></span> Overdue
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span> Due Soon
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Paid
          </span>
        </div>
      </div>

      {/* Calendar Grid Container */}
      <div className="p-4 overflow-x-auto">
        <div className="min-w-[640px]">
          
          {/* Days of Week Header */}
          <div className="grid grid-cols-7 gap-1.5 mb-1.5 text-center">
            {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map((day, idx) => (
              <div
                key={day}
                className={`py-2 text-[10px] font-bold uppercase tracking-wider rounded ${
                  idx === 0 || idx === 6 ? 'bg-slate-100 text-slate-500' : 'bg-slate-800 text-white'
                }`}
              >
                {day}
              </div>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-1.5">
            {/* Empty padding boxes for days before 1st of month */}
            {Array.from({ length: firstDayOfWeek }).map((_, index) => (
              <div
                key={`empty-${index}`}
                className="min-h-[105px] bg-slate-50/50 rounded border border-slate-100 p-1.5 opacity-40 pointer-events-none"
              />
            ))}

            {/* Days of current month */}
            {Array.from({ length: daysInMonth }).map((_, index) => {
              const dayNum = index + 1;
              const isToday =
                todayDate.getFullYear() === year &&
                todayDate.getMonth() === month &&
                todayDate.getDate() === dayNum;

              const dayInvoices = invoicesByDay[dayNum] || [];

              return (
                <div
                  key={`day-${dayNum}`}
                  className={`min-h-[110px] bg-white rounded border transition-all flex flex-col justify-start p-1.5 space-y-1.5 ${
                    isToday
                      ? 'border-indigo-600 ring-2 ring-indigo-500/20 shadow-xs'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {/* Day Header */}
                  <div className="flex items-center justify-between text-[11px] font-bold">
                    <span
                      className={`w-6 h-6 flex items-center justify-center rounded-full font-mono ${
                        isToday
                          ? 'bg-indigo-600 text-white font-bold'
                          : 'text-slate-700 bg-slate-100'
                      }`}
                    >
                      {dayNum}
                    </span>

                    {dayInvoices.length > 0 && (
                      <span className="text-[9px] font-bold font-mono px-1.5 py-0.5 rounded bg-slate-900 text-white uppercase">
                        {dayInvoices.length} {dayInvoices.length === 1 ? 'Inv' : 'Invs'}
                      </span>
                    )}
                  </div>

                  {/* Day Invoice Items */}
                  <div className="space-y-1 overflow-y-auto max-h-[120px] scrollbar-thin">
                    {dayInvoices.map((inv) => {
                      const isPaid = inv.paymentStatus === 'Paid';
                      const isOverdue = !isPaid && inv.urgency === 'Overdue';
                      const isDueSoon = !isPaid && inv.urgency === 'Due Soon';

                      let badgeClass = 'bg-slate-100 border-slate-200 text-slate-800 hover:bg-slate-200';
                      if (isPaid) {
                        badgeClass = 'bg-emerald-50 border-emerald-300 text-emerald-950 hover:bg-emerald-100';
                      } else if (isOverdue) {
                        badgeClass = 'bg-red-50 border-red-300 text-red-950 hover:bg-red-100';
                      } else if (isDueSoon) {
                        badgeClass = 'bg-amber-50 border-amber-300 text-amber-950 hover:bg-amber-100';
                      }

                      return (
                        <div
                          key={inv.invoiceNumber}
                          onClick={() => onSelectInvoice(inv)}
                          className={`p-1.5 rounded border text-[10px] leading-tight cursor-pointer transition-all shadow-2xs space-y-0.5 ${badgeClass}`}
                          title={`Click to view/process ${inv.invoiceNumber}`}
                        >
                          <div className="flex items-center justify-between font-bold">
                            <span className="font-mono text-[9px] truncate max-w-[80px]">
                              {inv.invoiceNumber}
                            </span>
                            <span className="font-bold text-[9px]">
                              {isPaid ? 'PAID' : inv.urgency.toUpperCase()}
                            </span>
                          </div>
                          <div className="font-semibold truncate text-[10px] text-slate-900">
                            {inv.supplierName}
                          </div>
                          <div className="font-bold font-mono text-[10px] text-slate-950">
                            {inv.totalAmount}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      </div>

    </div>
  );
};
