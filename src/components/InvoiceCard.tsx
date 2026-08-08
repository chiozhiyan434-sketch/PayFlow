import React from 'react';
import { ProcessedInvoice } from '../types';
import { Calendar, CheckCircle, AlertTriangle, Clock, Landmark, CreditCard, FileCheck, ArrowRight, ShieldCheck, Undo2 } from 'lucide-react';

interface InvoiceCardProps {
  invoice: ProcessedInvoice;
  onInitiatePayment: (invoice: ProcessedInvoice) => void;
  onResetPayment?: (invoiceNumber: string) => void;
}

export const InvoiceCard: React.FC<InvoiceCardProps> = ({
  invoice,
  onInitiatePayment,
  onResetPayment,
}) => {
  const isPaid = invoice.paymentStatus === 'Paid';

  // Badge & Styling configuration based on Urgency Category
  const getUrgencyBadge = () => {
    if (isPaid) {
      return {
        bg: 'bg-emerald-50 text-emerald-800 border-emerald-200',
        dot: 'bg-emerald-500',
        label: 'Payment Completed',
        icon: <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />,
      };
    }

    switch (invoice.urgency) {
      case 'Overdue':
        return {
          bg: 'bg-red-50 text-red-800 border-red-200',
          dot: 'bg-red-500',
          label: invoice.daysDiff < 0 ? `Overdue by ${Math.abs(invoice.daysDiff)} days` : 'Overdue',
          icon: <AlertTriangle className="w-3.5 h-3.5 text-red-600" />,
        };
      case 'Due Soon':
        return {
          bg: 'bg-amber-50 text-amber-900 border-amber-200',
          dot: 'bg-amber-500',
          label: invoice.daysDiff === 0 ? 'Due Today' : `Due in ${invoice.daysDiff} days`,
          icon: <Clock className="w-3.5 h-3.5 text-amber-600" />,
        };
      case 'Upcoming':
        return {
          bg: 'bg-yellow-50 text-yellow-900 border-yellow-200',
          dot: 'bg-yellow-500',
          label: `Due in ${invoice.daysDiff} days`,
          icon: <Clock className="w-3.5 h-3.5 text-yellow-600" />,
        };
      case 'Not Yet Due':
      default:
        return {
          bg: 'bg-emerald-50 text-emerald-800 border-emerald-200',
          dot: 'bg-emerald-500',
          label: `Due in ${invoice.daysDiff} days`,
          icon: <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />,
        };
    }
  };

  const badge = getUrgencyBadge();

  return (
    <div
      id={`invoice-card-${invoice.invoiceNumber}`}
      className={`bg-white rounded border shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between overflow-hidden relative ${
        isPaid
          ? 'border-slate-200 bg-slate-50/50'
          : invoice.urgency === 'Overdue'
          ? 'border-red-300'
          : invoice.urgency === 'Due Soon'
          ? 'border-amber-300'
          : 'border-slate-200'
      }`}
    >
      {/* Top Header & Main Content */}
      <div className="p-4 sm:p-5 space-y-3.5">
        
        {/* Invoice Header: #INV & Supplier Title & Total */}
        <div className="flex justify-between items-start gap-3">
          <div>
            <span className="text-[10px] font-mono font-bold text-slate-400 block uppercase">
              {invoice.invoiceNumber}
            </span>
            <h3 className="font-bold text-sm text-slate-900 line-clamp-1 mt-0.5">
              {invoice.supplierName || 'Unclear Supplier Name'}
            </h3>
          </div>

          <div className="text-right flex-shrink-0">
            <span className="text-[10px] font-bold text-slate-400 uppercase block">Total</span>
            <span className={`text-base font-black font-mono ${
              isPaid
                ? 'text-emerald-600'
                : invoice.urgency === 'Overdue'
                ? 'text-red-600'
                : invoice.urgency === 'Due Soon'
                ? 'text-amber-600'
                : 'text-indigo-600'
            }`}>
              {invoice.totalAmount}
            </span>
          </div>
        </div>

        {/* Status Badge & 3-Way Match Verification */}
        <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100">
          <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${badge.bg}`}>
            {badge.icon}
            <span>{badge.label}</span>
          </div>

          <div className="flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
            <ShieldCheck className="w-3 h-3 text-emerald-600" />
            <span>3-Way Match</span>
          </div>
        </div>

        {/* Item Description block */}
        {invoice.itemDescription && (
          <div className="bg-slate-50 p-2 rounded border border-slate-200/80 text-[10px]">
            <p className="text-slate-400 uppercase font-bold text-[9px]">Item Description</p>
            <p className="font-semibold text-slate-800 line-clamp-2 mt-0.5">{invoice.itemDescription}</p>
          </div>
        )}

        {/* 2-Column Attributes Matrix */}
        <div className="grid grid-cols-2 gap-2 bg-slate-50 p-2.5 rounded border border-slate-200/80 text-[10px]">
          <div>
            <p className="text-slate-400 uppercase font-bold">Approved Qty</p>
            <p className="font-semibold text-slate-800 font-mono mt-0.5">{invoice.approvedQuantity || 'N/A'}</p>
          </div>
          <div>
            <p className="text-slate-400 uppercase font-bold">Approved Unit Price ($)</p>
            <p className="font-semibold text-slate-800 font-mono mt-0.5">{invoice.approvedUnitPrice || 'N/A'}</p>
          </div>
          <div>
            <p className="text-slate-400 uppercase font-bold">Due Date</p>
            <p className="font-bold text-slate-800 font-mono mt-0.5">{invoice.formattedDueDate}</p>
          </div>
          <div>
            <p className="text-slate-400 uppercase font-bold">Tax Amount</p>
            <p className="font-semibold text-slate-800 font-mono mt-0.5">{invoice.taxAmount}</p>
          </div>
          <div>
            <p className="text-slate-400 uppercase font-bold">PO Ref</p>
            <p className="font-semibold text-slate-800 font-mono mt-0.5 truncate">{invoice.poReference}</p>
          </div>
          <div>
            <p className="text-slate-400 uppercase font-bold">GRN Ref</p>
            <p className="font-semibold text-slate-800 font-mono mt-0.5 truncate">{invoice.grnReference}</p>
          </div>
        </div>

        {/* Banking Information */}
        <div className="space-y-1 text-[11px] text-slate-600 pt-1">
          <div className="flex items-center justify-between">
            <span className="text-slate-400 font-bold uppercase text-[9px]">Bank Name</span>
            <span className="font-semibold text-slate-800">{invoice.bankName}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-400 font-bold uppercase text-[9px]">Account No</span>
            <span className="font-mono font-medium text-slate-800">{invoice.accountNumber}</span>
          </div>
        </div>

        {/* Paid Details if applicable */}
        {isPaid && (
          <div className="bg-emerald-50/80 border border-emerald-200/80 rounded p-2 text-[10px] space-y-1">
            <div className="flex items-center justify-between text-emerald-900 font-medium">
              <span>Paid Date:</span>
              <span className="font-bold font-mono">{invoice.paidDate}</span>
            </div>
            {invoice.authorizedBy && (
              <div className="flex items-center justify-between text-slate-600">
                <span>Authorized By:</span>
                <span className="font-semibold">{invoice.authorizedBy}</span>
              </div>
            )}
          </div>
        )}

      </div>

      {/* Geometric Balance Button Action */}
      <div className="p-3 bg-slate-50 border-t border-slate-200">
        {!isPaid ? (
          <button
            id={`btn-mark-paid-${invoice.invoiceNumber}`}
            onClick={() => onInitiatePayment(invoice)}
            className="w-full py-2 bg-slate-900 text-white text-[10px] sm:text-xs font-bold uppercase tracking-widest rounded hover:bg-indigo-600 transition-colors flex items-center justify-center gap-2"
          >
            <FileCheck className="w-3.5 h-3.5" />
            <span>Mark as Paid</span>
          </button>
        ) : (
          <div className="w-full flex items-center justify-between text-[11px]">
            <span className="font-bold text-emerald-700 flex items-center gap-1 uppercase tracking-wider text-[10px]">
              <CheckCircle className="w-3.5 h-3.5" />
              <span>Paid</span>
            </span>

            {onResetPayment && (
              <button
                onClick={() => onResetPayment(invoice.invoiceNumber)}
                className="text-[10px] text-slate-500 hover:text-slate-800 flex items-center gap-1 font-bold uppercase tracking-wider hover:underline"
                title="Revert to unpaid status"
              >
                <Undo2 className="w-3 h-3" />
                <span>Reset</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
