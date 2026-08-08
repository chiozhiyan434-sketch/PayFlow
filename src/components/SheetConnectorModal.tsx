import React, { useState } from 'react';
import { FileSpreadsheet, ExternalLink, X, CheckCircle, Database, Info, RefreshCw } from 'lucide-react';

interface SheetConnectorModalProps {
  currentSpreadsheetId: string;
  sourceType: 'google_sheets' | 'sample_data';
  onClose: () => void;
  onConnectSheet: (spreadsheetIdOrUrl: string) => void;
  onUseSampleData: () => void;
  isConnecting: boolean;
}

export const SheetConnectorModal: React.FC<SheetConnectorModalProps> = ({
  currentSpreadsheetId,
  sourceType,
  onClose,
  onConnectSheet,
  onUseSampleData,
  isConnecting,
}) => {
  const [inputUrl, setInputUrl] = useState(currentSpreadsheetId || '');

  const handleConnectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputUrl.trim()) return;
    onConnectSheet(inputUrl.trim());
  };

  return (
    <div id="sheet-modal-backdrop" className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-150">
      <div id="sheet-modal-card" className="bg-white rounded max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden my-8">
        
        {/* Modal Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded bg-indigo-600 text-white flex items-center justify-center font-bold">
              <FileSpreadsheet className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Google Sheets Integration
              </h3>
              <p className="text-[10px] text-slate-400 font-mono uppercase tracking-wider">
                Tab Target: 'Approved 3-Way Matches'
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-4">
          
          {/* Read-Only Guarantee Notice */}
          <div className="bg-emerald-50 border border-emerald-200 rounded p-3.5 flex items-start space-x-3 text-xs text-emerald-950">
            <Info className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-bold uppercase tracking-wider text-[11px] text-emerald-900">Read-Only Safety Guarantee</p>
              <p className="text-emerald-800 leading-relaxed text-xs">
                Reads strictly from the <strong className="underline decoration-emerald-400">Approved 3-Way Matches</strong> tab. Will never modify or write back any data or columns to your Google Sheet.
              </p>
            </div>
          </div>

          {/* Form to Input Sheet URL / ID */}
          <form onSubmit={handleConnectSubmit} className="space-y-3">
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider">
              Google Sheet URL or Spreadsheet ID
            </label>
            <div className="relative">
              <input
                id="input-google-sheet-url"
                type="text"
                value={inputUrl}
                onChange={(e) => setInputUrl(e.target.value)}
                placeholder="https://docs.google.com/spreadsheets/d/1BxiMVs0XRA5nFMd..."
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded text-xs font-mono text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all font-medium"
              />
            </div>
            <p className="text-[11px] text-slate-500 leading-normal">
              Target tab must be named exactly <strong className="text-slate-800">'Approved 3-Way Matches'</strong> with columns: <span className="font-mono text-slate-700">Invoice Number, PO Reference, GRN Reference, Account Number, Bank Name, Supplier Name, Total Amount, Due Date, Tax Amount, Item Description, Approved Quantity, Approved Unit Price ($)</span>.
            </p>

            <button
              id="btn-connect-google-sheet"
              type="submit"
              disabled={isConnecting || !inputUrl.trim()}
              className="w-full bg-slate-900 hover:bg-slate-800 active:bg-slate-950 text-white font-bold py-2.5 px-4 rounded text-xs uppercase tracking-widest flex items-center justify-center space-x-2 transition-all disabled:opacity-50"
            >
              {isConnecting ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-indigo-400" />
                  <span>Loading Data...</span>
                </>
              ) : (
                <>
                  <FileSpreadsheet className="w-4 h-4 text-indigo-400" />
                  <span>Connect &amp; Load Matches</span>
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="relative flex py-1 items-center">
            <div className="flex-grow border-t border-slate-200"></div>
            <span className="flex-shrink mx-3 text-slate-400 text-xs font-bold uppercase tracking-wider">OR</span>
            <div className="flex-grow border-t border-slate-200"></div>
          </div>

          {/* Fallback Option to Sample Local Data */}
          <div className="bg-slate-50 border border-slate-200 rounded p-4 flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <Database className="w-4 h-4 text-indigo-600" />
                Default Local Data
              </span>
              <p className="text-[11px] text-slate-500">
                8 pre-validated 3-way matched supplier invoices in SG DD/MM/YYYY format.
              </p>
            </div>

            <button
              id="btn-use-sample-data"
              onClick={onUseSampleData}
              className={`px-3 py-2 rounded text-xs font-bold uppercase tracking-wider border transition-all flex items-center gap-1 ${
                sourceType === 'sample_data'
                  ? 'bg-slate-900 border-slate-900 text-white'
                  : 'bg-white hover:bg-slate-100 border-slate-300 text-slate-800'
              }`}
            >
              {sourceType === 'sample_data' && <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />}
              <span>{sourceType === 'sample_data' ? 'Active' : 'Use Default'}</span>
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
