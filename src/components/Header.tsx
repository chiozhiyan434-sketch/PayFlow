import React, { useState, useEffect } from 'react';
import { Building2, ShieldCheck, RefreshCw, FileSpreadsheet, Wifi, WifiOff, Pencil, Check, X, Link2Off } from 'lucide-react';

interface HeaderProps {
  companyName: string;
  onCompanyNameChange: (name: string) => void;
  sheetTitle: string;
  sourceType: 'google_sheets' | 'sample_data';
  isOnline: boolean;
  isSyncing: boolean;
  onRefresh: () => void;
  onOpenSheetModal: () => void;
  onUnlinkSheet?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  companyName,
  onCompanyNameChange,
  sheetTitle,
  sourceType,
  isOnline,
  isSyncing,
  onRefresh,
  onOpenSheetModal,
  onUnlinkSheet,
}) => {
  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState(companyName);

  useEffect(() => {
    setTempName(companyName);
  }, [companyName]);

  const handleSaveName = () => {
    if (tempName.trim()) {
      onCompanyNameChange(tempName.trim());
    } else {
      setTempName(companyName);
    }
    setIsEditingName(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSaveName();
    } else if (e.key === 'Escape') {
      setTempName(companyName);
      setIsEditingName(false);
    }
  };

  return (
    <header id="main-header" className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          
          {/* Company Branding */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded bg-indigo-600 flex items-center justify-center text-white font-bold text-xl shadow-xs flex-shrink-0">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                {isEditingName ? (
                  <div className="flex items-center gap-1.5 my-0.5">
                    <input
                      id="input-company-name"
                      type="text"
                      value={tempName}
                      onChange={(e) => setTempName(e.target.value)}
                      onKeyDown={handleKeyDown}
                      autoFocus
                      className="text-base sm:text-lg font-bold tracking-tight uppercase text-slate-900 bg-slate-50 border border-indigo-500 rounded px-2 py-0.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 min-w-[240px]"
                      placeholder="Company Name"
                    />
                    <button
                      id="btn-save-company-name"
                      onClick={handleSaveName}
                      className="p-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded transition-colors"
                      title="Save Company Name"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                    <button
                      id="btn-cancel-company-name"
                      onClick={() => {
                        setTempName(companyName);
                        setIsEditingName(false);
                      }}
                      className="p-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded transition-colors"
                      title="Cancel"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 group cursor-pointer" onClick={() => setIsEditingName(true)}>
                    <h1 id="company-name-heading" className="text-base sm:text-lg font-bold tracking-tight uppercase text-slate-800 hover:text-indigo-600 transition-colors">
                      {companyName}
                    </h1>
                    <button
                      id="btn-edit-company-name"
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsEditingName(true);
                      }}
                      className="p-1 text-slate-400 hover:text-indigo-600 opacity-70 group-hover:opacity-100 transition-opacity rounded hover:bg-slate-100 flex items-center gap-1"
                      title="Edit Company Name"
                    >
                      <Pencil className="w-3.5 h-3.5 text-indigo-600" />
                      <span className="text-[10px] font-semibold text-indigo-600 underline">Edit</span>
                    </button>
                    <span className="bg-slate-100 text-indigo-700 text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wider border border-slate-200 ml-1">
                      AP Dashboard
                    </span>
                  </div>
                )}
              </div>
              <p className="text-[11px] text-slate-500 flex items-center gap-1.5 mt-0.5 uppercase tracking-wide font-medium">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>Approved 3-Way Match Payment Due Tracking</span>
              </p>
            </div>
          </div>

          {/* Action Tools & User Context */}
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 text-xs">
            
            {/* Sync & Online Status */}
            <div
              id="status-indicator"
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-semibold uppercase tracking-wider border ${
                isOnline
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                  : 'bg-amber-50 border-amber-200 text-amber-800'
              }`}
            >
              {isOnline ? (
                <>
                  <Wifi className="w-3.5 h-3.5 text-emerald-600 animate-pulse" />
                  <span>Real-Time Sync Active</span>
                </>
              ) : (
                <>
                  <WifiOff className="w-3.5 h-3.5 text-amber-600" />
                  <span>Offline Mode</span>
                </>
              )}
            </div>

            {/* Google Sheet Link & Status */}
            {sourceType === 'google_sheets' ? (
              <div className="flex items-center space-x-1">
                <button
                  id="btn-google-sheet-modal"
                  onClick={onOpenSheetModal}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300 rounded text-xs font-bold uppercase tracking-wider transition-colors"
                  title="Google Sheet Connected"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="max-w-[130px] truncate">Connected Sheet</span>
                </button>
                {onUnlinkSheet && (
                  <button
                    id="btn-unlink-google-sheet"
                    onClick={onUnlinkSheet}
                    className="flex items-center gap-1 px-2.5 py-1.5 bg-slate-100 hover:bg-red-50 text-slate-600 hover:text-red-700 border border-slate-200 hover:border-red-300 rounded text-xs font-bold uppercase tracking-wider transition-colors"
                    title="Unlink Google Sheet"
                  >
                    <Link2Off className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Unlink</span>
                  </button>
                )}
              </div>
            ) : (
              <button
                id="btn-google-sheet-modal"
                onClick={onOpenSheetModal}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white shadow-2xs rounded text-xs font-bold uppercase tracking-wider transition-colors"
                title="Link a Google Sheet"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-indigo-200" />
                <span>Link Google Sheet</span>
              </button>
            )}

            {/* Refresh Data */}
            <button
              id="btn-refresh-data"
              onClick={onRefresh}
              disabled={isSyncing}
              className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded transition-colors disabled:opacity-50"
              title="Sync latest data"
            >
              <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin text-indigo-600' : ''}`} />
            </button>

          </div>
        </div>
      </div>
    </header>
  );
};
