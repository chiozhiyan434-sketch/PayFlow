import React from 'react';
import { WifiOff, RefreshCw, CheckCircle2, AlertCircle } from 'lucide-react';

interface OfflineSyncNoticeProps {
  pendingSyncCount: number;
  isOnline: boolean;
  onSyncNow: () => void;
  syncSuccessMessage?: string | null;
  errorMessage?: string | null;
}

export const OfflineSyncNotice: React.FC<OfflineSyncNoticeProps> = ({
  pendingSyncCount,
  isOnline,
  onSyncNow,
  syncSuccessMessage,
  errorMessage,
}) => {
  if (!errorMessage && !syncSuccessMessage && isOnline && pendingSyncCount === 0) {
    return null;
  }

  return (
    <div className="space-y-2">
      {/* Offline Alert */}
      {!isOnline && (
        <div className="bg-amber-500 text-slate-950 px-4 py-2.5 rounded border border-amber-600 flex items-center justify-between text-xs font-bold uppercase tracking-wider shadow-xs">
          <div className="flex items-center space-x-2">
            <WifiOff className="w-4 h-4 flex-shrink-0" />
            <span>
              Offline Mode. Local payment updates will sync automatically when online.
            </span>
          </div>
          {pendingSyncCount > 0 && (
            <span className="bg-slate-900 text-amber-300 font-mono text-[10px] px-2 py-0.5 rounded ml-2 flex-shrink-0">
              {pendingSyncCount} queued
            </span>
          )}
        </div>
      )}

      {/* Pending Sync Queue Button if back online */}
      {isOnline && pendingSyncCount > 0 && (
        <div className="bg-slate-900 text-white px-4 py-2.5 rounded border border-slate-800 flex items-center justify-between text-xs font-bold uppercase tracking-wider shadow-xs">
          <div className="flex items-center space-x-2">
            <RefreshCw className="w-4 h-4 text-indigo-400 animate-spin" />
            <span>
              {pendingSyncCount} offline payment update(s) ready to sync.
            </span>
          </div>
          <button
            onClick={onSyncNow}
            className="bg-indigo-600 text-white hover:bg-indigo-500 px-3 py-1 rounded font-bold text-xs uppercase tracking-wider transition-colors"
          >
            Sync Now
          </button>
        </div>
      )}

      {/* Success Notification */}
      {syncSuccessMessage && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 px-4 py-2.5 rounded flex items-center space-x-2 text-xs font-bold uppercase tracking-wider animate-in fade-in duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{syncSuccessMessage}</span>
        </div>
      )}

      {/* Error Notification */}
      {errorMessage && (
        <div className="bg-red-50 border border-red-200 text-red-900 px-4 py-2.5 rounded flex items-center space-x-2 text-xs font-bold uppercase tracking-wider animate-in fade-in duration-200">
          <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}
    </div>
  );
};
