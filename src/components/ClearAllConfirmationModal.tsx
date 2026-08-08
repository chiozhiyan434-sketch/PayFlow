import React from 'react';
import { AlertTriangle, Trash2, X } from 'lucide-react';

interface ClearAllConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmClearAll: () => void;
}

export const ClearAllConfirmationModal: React.FC<ClearAllConfirmationModalProps> = ({
  isOpen,
  onClose,
  onConfirmClearAll,
}) => {
  if (!isOpen) return null;

  return (
    <div id="clear-all-modal-backdrop" className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div id="clear-all-modal-card" className="bg-white rounded max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden my-8">
        
        {/* Header */}
        <div className="bg-red-900 text-white px-5 py-4 flex items-center justify-between border-b border-red-800">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded bg-red-600 text-white flex items-center justify-center font-bold">
              <Trash2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Confirm Clear All
              </h3>
              <p className="text-[10px] text-red-200 font-mono uppercase tracking-wider">
                Reset AP Payment Records &amp; Settings
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-red-300 hover:text-white p-1 rounded hover:bg-red-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          <div className="bg-red-50 border border-red-200 rounded p-4 flex items-start space-x-3 text-xs text-red-950">
            <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-bold text-red-900 uppercase tracking-wider text-[11px]">
                Warning: Irreversible Local Action
              </p>
              <p className="text-red-800 leading-relaxed text-xs">
                This will permanently delete all local payment authorizations, paid status overrides, and offline sync queues from your browser storage.
              </p>
            </div>
          </div>

          <p className="text-xs text-slate-600 leading-normal">
            Are you sure you want to clear all data? The dashboard will revert to the clean initial state.
          </p>

          {/* Action Buttons */}
          <div className="flex items-center justify-end space-x-3 pt-2">
            <button
              id="btn-cancel-clear-all"
              onClick={onClose}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs uppercase tracking-wider rounded transition-colors"
            >
              Cancel
            </button>
            <button
              id="btn-confirm-clear-all"
              onClick={() => {
                onConfirmClearAll();
                onClose();
              }}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-wider rounded transition-colors flex items-center space-x-1.5 shadow-xs"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Confirm Clear All</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
