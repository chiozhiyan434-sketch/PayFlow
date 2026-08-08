import React, { useState, useEffect } from 'react';
import { Building2, ShieldCheck, RefreshCw, FileSpreadsheet, Wifi, WifiOff, UserCheck, Pencil, Check, X } from 'lucide-react';
import { UserRole } from '../types';

interface HeaderProps {
  companyName: string;
  onCompanyNameChange: (name: string) => void;
  sheetTitle: string;
  sourceType: 'google_sheets' | 'sample_data';
  isOnline: boolean;
  isSyncing: boolean;
  onRefresh: () => void;
  onOpenSheetModal: () => void;
  activeRole: UserRole;
  onRoleChange: (role: UserRole) => void;
}

export const USER_ROLES: UserRole[] = [
  { name: 'Accounts Payable Officer', title: 'AP Officer' },
  { name: 'Finance Supervisor', title: 'Supervisor' },
  { name: 'Authorized Manager', title: 'Manager' },
];

export const Header: React.FC<HeaderProps> = ({
  companyName,
  onCompanyNameChange,
  sheetTitle,
  sourceType,
  isOnline,
  isSyncing,
  onRefresh,
  onOpenSheetModal,
  activeRole,
  onRoleChange,
}) => {
  const [showRoleDropdown, setShowRoleDropdown] = useState(false);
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

            {/* Google Sheet Source Switcher */}
            <button
              id="btn-google-sheet-modal"
              onClick={onOpenSheetModal}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded text-xs font-bold uppercase tracking-wider transition-colors"
              title="Connect to Google Sheet"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-indigo-600" />
              <span className="max-w-[140px] truncate">
                {sourceType === 'google_sheets' ? 'Connected Sheet' : 'Sample Dataset'}
              </span>
            </button>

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

            {/* Active User Role Switcher */}
            <div className="relative">
              <button
                id="btn-user-role-dropdown"
                onClick={() => setShowRoleDropdown(!showRoleDropdown)}
                className="flex items-center gap-2 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded text-xs font-bold uppercase tracking-wider transition-colors"
              >
                <UserCheck className="w-3.5 h-3.5 text-indigo-400" />
                <span>{activeRole.name}</span>
              </button>

              {showRoleDropdown && (
                <div className="absolute right-0 mt-1.5 w-60 bg-white border border-slate-200 rounded shadow-xl py-1.5 z-50 text-slate-800">
                  <div className="px-3 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-1 mb-1">
                    Authorized Personnel Role
                  </div>
                  {USER_ROLES.map((role) => (
                    <button
                      key={role.name}
                      onClick={() => {
                        onRoleChange(role);
                        setShowRoleDropdown(false);
                      }}
                      className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-slate-50 ${
                        activeRole.name === role.name ? 'text-indigo-600 font-bold bg-slate-50' : 'text-slate-700 font-medium'
                      }`}
                    >
                      <span>{role.name}</span>
                      <span className="text-[10px] text-slate-400 font-mono">[{role.title}]</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

          </div>
        </div>
      </div>
    </header>
  );
};
