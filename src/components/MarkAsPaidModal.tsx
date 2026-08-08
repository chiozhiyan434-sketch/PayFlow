import React, { useState } from 'react';
import { ProcessedInvoice, UserRole } from '../types';
import { ShieldAlert, CheckSquare, Square, X, CheckCircle2, Building2 } from 'lucide-react';

interface MarkAsPaidModalProps {
  invoice: ProcessedInvoice | null;
  activeRole: UserRole;
  companyName?: string;
  onClose: () => void;
  onConfirm: (invoiceNumber: string, authorizedByRole: string) => void;
  isSubmitting: boolean;
}

export const MarkAsPaidModal: React.FC<MarkAsPaidModalProps> = ({
  invoice,
  activeRole,
  companyName = 'Boon Huat Hardware & Supplies',
  onClose,
  onConfirm,
  isSubmitting,
}) => {
  const [hasConfirmed, setHasConfirmed] = useState(false);

  if (!invoice) return null;

  // EXACT string required by prompt instructions:
  const requiredConfirmationText =
    "I confirm that an approved supervisor has explicitly authorized this payment transfer.";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasConfirmed || isSubmitting) return;
    onConfirm(invoice.invoiceNumber, activeRole.name);
  };

  return (
    <div id="mark-paid-modal-backdrop" className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-150">
      <div id="mark-paid-modal-card" className="bg-white rounded max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden my-8">
        
        {/* Modal Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded bg-indigo-600 text-white flex items-center justify-center font-bold">
              <ShieldAlert className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Payment Authorization
              </h3>
              <p className="text-[10px] text-slate-400 uppercase tracking-widest font-mono">
                {companyName} AP Protocol
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded hover:bg-slate-800 transition-colors"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          
          {/* Invoice Overview Card */}
          <div className="bg-slate-50 border border-slate-200 rounded p-4 space-y-3">
            <div className="flex items-center justify-between text-xs font-bold text-slate-700 border-b border-slate-200 pb-2">
              <span className="flex items-center gap-1.5">
                <Building2 className="w-4 h-4 text-indigo-600" />
                {invoice.supplierName}
              </span>
              <span className="font-mono text-slate-900 bg-slate-200 px-2 py-0.5 rounded text-[11px]">
                {invoice.invoiceNumber}
              </span>
            </div>

            {invoice.itemDescription && (
              <div className="pt-1">
                <span className="text-[10px] font-bold uppercase text-slate-400 block">Item Description</span>
                <span className="font-semibold text-slate-800 text-xs block mt-0.5">{invoice.itemDescription}</span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 text-xs pt-1">
              <div>
                <span className="text-[10px] font-bold uppercase text-slate-400 block">Approved Quantity</span>
                <span className="font-bold font-mono text-slate-800">{invoice.approvedQuantity || 'N/A'}</span>
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase text-slate-400 block">Approved Unit Price ($)</span>
                <span className="font-bold font-mono text-slate-800">{invoice.approvedUnitPrice || 'N/A'}</span>
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase text-slate-400 block">Total Amount</span>
                <span className="text-base font-black font-mono text-slate-900">
                  {invoice.totalAmount}
                </span>
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase text-slate-400 block">Payment Due Date</span>
                <span className="font-bold font-mono text-slate-900">
                  {invoice.formattedDueDate}
                </span>
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase text-slate-400 block">Bank Name</span>
                <span className="font-medium text-slate-800">{invoice.bankName}</span>
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase text-slate-400 block">Account Number</span>
                <span className="font-mono text-slate-800">{invoice.accountNumber}</span>
              </div>
            </div>
          </div>


          {/* Mandatory Protocols Checkbox */}
          <div className="space-y-2">
            <label
              id="checkbox-confirmation-label"
              onClick={() => setHasConfirmed(!hasConfirmed)}
              className={`flex items-start gap-3 p-3.5 rounded border cursor-pointer transition-all ${
                hasConfirmed
                  ? 'bg-emerald-50 border-emerald-300 ring-2 ring-emerald-200 text-emerald-950'
                  : 'bg-slate-50 hover:bg-slate-100 border-slate-300 text-slate-800'
              }`}
            >
              <div className="mt-0.5 flex-shrink-0">
                {hasConfirmed ? (
                  <CheckSquare className="w-5 h-5 text-emerald-600" />
                ) : (
                  <Square className="w-5 h-5 text-slate-400" />
                )}
              </div>
              <span className="text-xs font-semibold leading-relaxed select-none">
                {requiredConfirmationText}
              </span>
            </label>
            <p className="text-[10px] text-slate-400 leading-normal pl-1">
              Note: This action records the status as <strong className="text-slate-700">Paid</strong> in the local database while keeping the source Google Sheet strictly read-only.
            </p>
          </div>

          {/* Modal Actions */}
          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs uppercase tracking-widest rounded transition-colors"
            >
              Cancel
            </button>
            <button
              id="btn-confirm-payment-modal"
              type="submit"
              disabled={!hasConfirmed || isSubmitting}
              className={`py-2.5 px-5 font-bold text-xs uppercase tracking-widest rounded shadow-md flex items-center space-x-2 transition-all ${
                hasConfirmed && !isSubmitting
                  ? 'bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white shadow-indigo-200'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              {isSubmitting ? (
                <span>Recording...</span>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Authorize Payment</span>
                </>
              )}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
