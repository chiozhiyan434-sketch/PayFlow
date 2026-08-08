import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { RawInvoiceData, ProcessedInvoice, PaymentRecord, UrgencyCategory, PaymentStatus, UserRole } from './types';
import { processInvoiceData, getTodayDate } from './lib/dateUtils';
import { Header } from './components/Header';
import { UrgencySummaryBar } from './components/UrgencySummaryBar';
import { FilterControls } from './components/FilterControls';
import { InvoiceCard } from './components/InvoiceCard';
import { MarkAsPaidModal } from './components/MarkAsPaidModal';
import { SheetConnectorModal } from './components/SheetConnectorModal';
import { OfflineSyncNotice } from './components/OfflineSyncNotice';
import { CalendarView } from './components/CalendarView';
import { ClearAllConfirmationModal } from './components/ClearAllConfirmationModal';
import { Building2, Inbox, RefreshCw, FileSpreadsheet, ShieldCheck } from 'lucide-react';

const DEFAULT_ROLE: UserRole = { name: 'Accounts Payable Officer', title: 'AP Officer' };

const LOCAL_STORAGE_PAYMENTS_KEY = 'boon_huat_ap_payments_v1';
const LOCAL_STORAGE_OFFLINE_QUEUE_KEY = 'boon_huat_ap_offline_queue_v1';
const LOCAL_STORAGE_SHEET_ID_KEY = 'boon_huat_ap_sheet_id_v1';
const LOCAL_STORAGE_COMPANY_NAME_KEY = 'boon_huat_ap_company_name_v1';

export default function App() {
  // State variables
  const [companyName, setCompanyName] = useState<string>(() => {
    try {
      return localStorage.getItem(LOCAL_STORAGE_COMPANY_NAME_KEY) || 'Boon Huat Hardware & Supplies';
    } catch (e) {
      return 'Boon Huat Hardware & Supplies';
    }
  });

  const handleCompanyNameChange = (newName: string) => {
    setCompanyName(newName);
    try {
      localStorage.setItem(LOCAL_STORAGE_COMPANY_NAME_KEY, newName);
    } catch (e) {
      console.error('Error saving company name:', e);
    }
  };

  const [rawInvoices, setRawInvoices] = useState<RawInvoiceData[]>([]);
  const [payments, setPayments] = useState<Record<string, PaymentRecord>>({});
  const [offlineQueue, setOfflineQueue] = useState<Record<string, { invoiceNumber: string; authorizedBy: string }>>({});
  
  const [sourceType, setSourceType] = useState<'google_sheets' | 'sample_data'>('sample_data');
  const [sheetTitle, setSheetTitle] = useState<string>('Boon Huat Hardware Sample Dataset');
  const [currentSpreadsheetId, setCurrentSpreadsheetId] = useState<string>('');

  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [syncSuccessMessage, setSyncSuccessMessage] = useState<string | null>(null);

  // View Mode & Modal States
  const [activeRole] = useState<UserRole>(DEFAULT_ROLE);
  const [viewMode, setViewMode] = useState<'grid' | 'calendar'>('grid');
  const [selectedInvoiceForPayment, setSelectedInvoiceForPayment] = useState<ProcessedInvoice | null>(null);
  const [isSheetModalOpen, setIsSheetModalOpen] = useState<boolean>(false);
  const [isClearAllModalOpen, setIsClearAllModalOpen] = useState<boolean>(false);
  const [isSubmittingPayment, setIsSubmittingPayment] = useState<boolean>(false);

  // Filters
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [urgencyFilter, setUrgencyFilter] = useState<UrgencyCategory | 'All'>('All');
  const [statusFilter, setStatusFilter] = useState<PaymentStatus | 'All'>('Unpaid'); // Default: Unpaid for main dashboard
  const [supplierFilter, setSupplierFilter] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'dueDate' | 'supplier' | 'urgency'>('dueDate');

  // Monitor network online/offline status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Load saved spreadsheet ID & cached local payments on initial mount
  useEffect(() => {
    try {
      const savedSheetId = localStorage.getItem(LOCAL_STORAGE_SHEET_ID_KEY);
      if (savedSheetId) {
        setCurrentSpreadsheetId(savedSheetId);
      }

      const cachedPayments = localStorage.getItem(LOCAL_STORAGE_PAYMENTS_KEY);
      if (cachedPayments) {
        setPayments(JSON.parse(cachedPayments));
      }

      const cachedQueue = localStorage.getItem(LOCAL_STORAGE_OFFLINE_QUEUE_KEY);
      if (cachedQueue) {
        setOfflineQueue(JSON.parse(cachedQueue));
      }
    } catch (e) {
      console.error('Error reading local storage cache:', e);
    }
  }, []);

  // Fetch payments from server API
  const fetchPayments = useCallback(async () => {
    try {
      const res = await fetch('/api/payments');
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.payments) {
          setPayments(data.payments);
          localStorage.setItem(LOCAL_STORAGE_PAYMENTS_KEY, JSON.stringify(data.payments));
        }
      }
    } catch (e) {
      console.warn('Network issue fetching server payments, using cached payments.');
    }
  }, []);

  // Fetch invoices (Google Sheets or Sample)
  const fetchInvoices = useCallback(async (sheetIdToUse?: string) => {
    setIsSyncing(true);
    setErrorMessage(null);
    setSyncSuccessMessage(null);

    const targetSheetId = sheetIdToUse !== undefined ? sheetIdToUse : currentSpreadsheetId;

    try {
      const url = targetSheetId
        ? `/api/sheets/data?spreadsheetId=${encodeURIComponent(targetSheetId)}`
        : '/api/sheets/data';

      const res = await fetch(url);
      const data = await res.json();

      if (data.success && data.invoices) {
        setRawInvoices(data.invoices);
        setSourceType(data.source);
        setSheetTitle(data.sheetTitle);
      } else if (data.fallbackToSample && data.sampleInvoices) {
        setRawInvoices(data.sampleInvoices);
        setSourceType('sample_data');
        setSheetTitle('Boon Huat Hardware Sample Dataset');
        setErrorMessage(data.error || 'Could not load Google Sheet. Falling back to sample dataset.');
      } else {
        setErrorMessage(data.error || 'Failed to parse invoice data.');
      }
    } catch (err: any) {
      console.error('Error fetching invoices:', err);
      setErrorMessage('Network connection offline or server unavailable. Using local cache.');
    } finally {
      setIsSyncing(false);
    }
  }, [currentSpreadsheetId]);

  // Initial load & periodic background polling (every 10 seconds)
  useEffect(() => {
    fetchInvoices();
    fetchPayments();

    const interval = setInterval(() => {
      fetchPayments();
    }, 10000);

    return () => clearInterval(interval);
  }, [fetchInvoices, fetchPayments]);

  // Sync offline queue when online
  const processOfflineQueue = useCallback(async () => {
    const queueEntries = Object.entries(offlineQueue);
    if (queueEntries.length === 0 || !isOnline) return;

    let syncCount = 0;
    const remainingQueue = { ...offlineQueue };

    for (const [invNum, item] of Object.entries(offlineQueue) as [string, { invoiceNumber: string; authorizedBy: string }][]) {
      try {
        const res = await fetch('/api/payments/mark-paid', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            invoiceNumber: item.invoiceNumber,
            authorizedBy: item.authorizedBy,
          }),
        });

        if (res.ok) {
          delete remainingQueue[invNum];
          syncCount++;
        }
      } catch (err) {
        console.error('Failed to sync item:', invNum, err);
      }
    }

    setOfflineQueue(remainingQueue);
    localStorage.setItem(LOCAL_STORAGE_OFFLINE_QUEUE_KEY, JSON.stringify(remainingQueue));

    if (syncCount > 0) {
      setSyncSuccessMessage(`Successfully synced ${syncCount} offline payment record(s) to server.`);
      fetchPayments();
      setTimeout(() => setSyncSuccessMessage(null), 5000);
    }
  }, [offlineQueue, isOnline, fetchPayments]);

  useEffect(() => {
    if (isOnline) {
      processOfflineQueue();
    }
  }, [isOnline, processOfflineQueue]);

  // Connect custom Google Sheet
  const handleConnectSheet = (spreadsheetIdOrUrl: string) => {
    setCurrentSpreadsheetId(spreadsheetIdOrUrl);
    localStorage.setItem(LOCAL_STORAGE_SHEET_ID_KEY, spreadsheetIdOrUrl);
    setIsSheetModalOpen(false);
    fetchInvoices(spreadsheetIdOrUrl);
  };

  // Switch to Sample Dataset / Default
  const handleUseSampleData = () => {
    setCurrentSpreadsheetId('');
    localStorage.removeItem(LOCAL_STORAGE_SHEET_ID_KEY);
    setIsSheetModalOpen(false);
    fetchInvoices('');
  };

  // Unlink Google Sheet
  const handleUnlinkSheet = () => {
    setCurrentSpreadsheetId('');
    localStorage.removeItem(LOCAL_STORAGE_SHEET_ID_KEY);
    setSourceType('sample_data');
    fetchInvoices('');
    setSyncSuccessMessage('Google Sheet unlinked. Switched back to default dataset.');
    setTimeout(() => setSyncSuccessMessage(null), 4000);
  };

  // Confirm Clear All Data
  const handleConfirmClearAll = async () => {
    setPayments({});
    setOfflineQueue({});
    try {
      localStorage.removeItem(LOCAL_STORAGE_PAYMENTS_KEY);
      localStorage.removeItem(LOCAL_STORAGE_OFFLINE_QUEUE_KEY);
    } catch (e) {
      console.error('Error clearing local storage:', e);
    }

    if (isOnline) {
      try {
        await fetch('/api/payments/reset', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ invoiceNumber: 'ALL' }),
        });
      } catch (e) {
        console.warn('Could not clear server storage:', e);
      }
    }

    setSyncSuccessMessage('All local payment records cleared.');
    setTimeout(() => setSyncSuccessMessage(null), 4000);
  };

  // Confirm Mark as Paid
  const handleConfirmPayment = async (invoiceNumber: string, authorizedByRole: string) => {
    setIsSubmittingPayment(true);
    const todayStr = `${String(new Date().getDate()).padStart(2, '0')}/${String(new Date().getMonth() + 1).padStart(2, '0')}/${new Date().getFullYear()}`;

    // Optimistic UI Update
    const newRecord: PaymentRecord = {
      invoiceNumber,
      paymentStatus: 'Paid',
      paidDate: todayStr,
      authorizedBy: authorizedByRole,
      paidAtTimestamp: Date.now(),
    };

    const updatedPayments = {
      ...payments,
      [invoiceNumber]: newRecord,
    };

    setPayments(updatedPayments);
    localStorage.setItem(LOCAL_STORAGE_PAYMENTS_KEY, JSON.stringify(updatedPayments));

    if (isOnline) {
      try {
        const res = await fetch('/api/payments/mark-paid', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            invoiceNumber,
            authorizedBy: authorizedByRole,
          }),
        });

        if (res.ok) {
          setSyncSuccessMessage(`Payment for invoice ${invoiceNumber} marked as Paid and saved to database.`);
          setTimeout(() => setSyncSuccessMessage(null), 4000);
        } else {
          // Add to offline queue if server returned non-ok
          const updatedQueue = {
            ...offlineQueue,
            [invoiceNumber]: { invoiceNumber, authorizedBy: authorizedByRole },
          };
          setOfflineQueue(updatedQueue);
          localStorage.setItem(LOCAL_STORAGE_OFFLINE_QUEUE_KEY, JSON.stringify(updatedQueue));
        }
      } catch (err) {
        // Offline queue fallback
        const updatedQueue = {
          ...offlineQueue,
          [invoiceNumber]: { invoiceNumber, authorizedBy: authorizedByRole },
        };
        setOfflineQueue(updatedQueue);
        localStorage.setItem(LOCAL_STORAGE_OFFLINE_QUEUE_KEY, JSON.stringify(updatedQueue));
      }
    } else {
      // Offline queue
      const updatedQueue = {
        ...offlineQueue,
        [invoiceNumber]: { invoiceNumber, authorizedBy: authorizedByRole },
      };
      setOfflineQueue(updatedQueue);
      localStorage.setItem(LOCAL_STORAGE_OFFLINE_QUEUE_KEY, JSON.stringify(updatedQueue));
    }

    setIsSubmittingPayment(false);
    setSelectedInvoiceForPayment(null);
  };

  // Reset payment status back to unpaid
  const handleResetPayment = async (invoiceNumber: string) => {
    const updatedPayments = { ...payments };
    delete updatedPayments[invoiceNumber];

    setPayments(updatedPayments);
    localStorage.setItem(LOCAL_STORAGE_PAYMENTS_KEY, JSON.stringify(updatedPayments));

    if (isOnline) {
      try {
        await fetch('/api/payments/reset', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ invoiceNumber }),
        });
      } catch (e) {
        console.error('Reset error:', e);
      }
    }
  };

  // Process all invoices
  const processedInvoices: ProcessedInvoice[] = useMemo(() => {
    const today = getTodayDate();
    return rawInvoices.map((inv) => processInvoiceData(inv, payments, today));
  }, [rawInvoices, payments]);

  // Extract list of unique suppliers
  const suppliersList = useMemo(() => {
    const set = new Set<string>();
    processedInvoices.forEach((i) => {
      if (i.supplierName && i.supplierName !== 'N/A') {
        set.add(i.supplierName);
      }
    });
    return Array.from(set).sort();
  }, [processedInvoices]);

  // Calculate Urgency Counts for Unpaid invoices
  const urgencyCounts = useMemo(() => {
    const unpaid = processedInvoices.filter((i) => i.paymentStatus === 'Unpaid');
    return {
      overdue: unpaid.filter((i) => i.urgency === 'Overdue').length,
      dueSoon: unpaid.filter((i) => i.urgency === 'Due Soon').length,
      upcoming: unpaid.filter((i) => i.urgency === 'Upcoming').length,
      notYetDue: unpaid.filter((i) => i.urgency === 'Not Yet Due').length,
    };
  }, [processedInvoices]);

  // Counts for tabs
  const totalUnpaidCount = useMemo(() => {
    return processedInvoices.filter((i) => i.paymentStatus === 'Unpaid').length;
  }, [processedInvoices]);

  const totalPaidCount = useMemo(() => {
    return processedInvoices.filter((i) => i.paymentStatus === 'Paid').length;
  }, [processedInvoices]);

  // Filter and Sort invoices
  const filteredInvoices = useMemo(() => {
    return processedInvoices
      .filter((inv) => {
        // Status filter: Default 'Unpaid' for main dashboard
        if (statusFilter !== 'All' && inv.paymentStatus !== statusFilter) {
          return false;
        }

        // Urgency filter
        if (urgencyFilter !== 'All' && inv.urgency !== urgencyFilter) {
          return false;
        }

        // Supplier filter
        if (supplierFilter !== 'All' && inv.supplierName !== supplierFilter) {
          return false;
        }

        // Search Query
        if (searchQuery.trim() !== '') {
          const q = searchQuery.toLowerCase().trim();
          const matchSup = inv.supplierName.toLowerCase().includes(q);
          const matchInv = inv.invoiceNumber.toLowerCase().includes(q);
          const matchPO = inv.poReference.toLowerCase().includes(q);
          const matchGRN = inv.grnReference.toLowerCase().includes(q);
          const matchBank = inv.bankName.toLowerCase().includes(q);
          const matchAcc = inv.accountNumber.toLowerCase().includes(q);

          if (!matchSup && !matchInv && !matchPO && !matchGRN && !matchBank && !matchAcc) {
            return false;
          }
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'dueDate') {
          return a.daysDiff - b.daysDiff; // Earliest / most overdue first
        } else if (sortBy === 'supplier') {
          return a.supplierName.localeCompare(b.supplierName);
        } else if (sortBy === 'urgency') {
          const urgencyOrder: Record<UrgencyCategory, number> = {
            Overdue: 1,
            'Due Soon': 2,
            Upcoming: 3,
            'Not Yet Due': 4,
          };
          return urgencyOrder[a.urgency] - urgencyOrder[b.urgency];
        }
        return 0;
      });
  }, [processedInvoices, statusFilter, urgencyFilter, supplierFilter, searchQuery, sortBy]);

  const pendingSyncCount = Object.keys(offlineQueue).length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      
      {/* Top Application Header */}
      <Header
        companyName={companyName}
        onCompanyNameChange={handleCompanyNameChange}
        sheetTitle={sheetTitle}
        sourceType={sourceType}
        isOnline={isOnline}
        isSyncing={isSyncing}
        onRefresh={() => fetchInvoices()}
        onOpenSheetModal={() => setIsSheetModalOpen(true)}
        onUnlinkSheet={handleUnlinkSheet}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
        
        {/* Offline & Sync Banners */}
        <OfflineSyncNotice
          pendingSyncCount={pendingSyncCount}
          isOnline={isOnline}
          onSyncNow={processOfflineQueue}
          syncSuccessMessage={syncSuccessMessage}
          errorMessage={errorMessage}
        />

        {/* Urgency Summary Bar (Category Counts) */}
        <UrgencySummaryBar
          counts={urgencyCounts}
          selectedCategory={urgencyFilter}
          onSelectCategory={(cat) => setUrgencyFilter(cat)}
        />

        {/* Search, Filter, Sort, & View Switcher Controls */}
        <FilterControls
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          urgencyFilter={urgencyFilter}
          onUrgencyChange={setUrgencyFilter}
          statusFilter={statusFilter}
          onStatusChange={setStatusFilter}
          supplierFilter={supplierFilter}
          onSupplierChange={setSupplierFilter}
          suppliers={suppliersList}
          sortBy={sortBy}
          onSortChange={setSortBy}
          unpaidCount={totalUnpaidCount}
          paidCount={totalPaidCount}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          onOpenClearAllModal={() => setIsClearAllModalOpen(true)}
        />

        {/* View Content: Calendar View vs Grid View */}
        {viewMode === 'calendar' ? (
          <CalendarView
            invoices={filteredInvoices}
            onSelectInvoice={(inv) => setSelectedInvoiceForPayment(inv)}
          />
        ) : (
          <>
            {/* Dashboard Title & Active Scope */}
            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center space-x-2">
                <h2 className="text-sm font-bold text-slate-800 tracking-tight uppercase">
                  {statusFilter === 'Unpaid'
                    ? 'Unpaid Approved Invoices'
                    : statusFilter === 'Paid'
                    ? 'Paid Payment Records'
                    : 'All Approved Invoices'}
                </h2>
                <span className="text-[10px] bg-slate-200 text-slate-800 font-mono px-2 py-0.5 rounded font-bold">
                  {filteredInvoices.length} {filteredInvoices.length === 1 ? 'ITEM' : 'ITEMS'}
                </span>
              </div>

              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider hidden sm:inline">
                Read-only Source: <strong className="text-slate-700 font-mono">'Approved 3-Way Matches'</strong>
              </span>
            </div>

            {/* Invoice Grid / List */}
            {filteredInvoices.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredInvoices.map((invoice) => (
                  <InvoiceCard
                    key={invoice.invoiceNumber}
                    invoice={invoice}
                    onInitiatePayment={(inv) => setSelectedInvoiceForPayment(inv)}
                    onResetPayment={handleResetPayment}
                  />
                ))}
              </div>
            ) : (
              /* Empty State */
              <div className="bg-white border border-slate-200 rounded p-12 text-center space-y-4 shadow-xs my-6">
                <div className="w-12 h-12 bg-slate-100 rounded flex items-center justify-center mx-auto text-slate-400">
                  <Inbox className="w-6 h-6" />
                </div>
                <div className="space-y-1 max-w-sm mx-auto">
                  <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                    No Matching Invoices
                  </h3>
                  <p className="text-xs text-slate-500">
                    {statusFilter === 'Unpaid'
                      ? 'All invoices in this view are either paid or match no search filter.'
                      : 'No invoices match your selected filter criteria.'}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setUrgencyFilter('All');
                    setSupplierFilter('All');
                    setStatusFilter('Unpaid');
                  }}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold uppercase tracking-widest rounded transition-colors"
                >
                  Reset Filters
                </button>
              </div>
            )}
          </>
        )}

      </main>

      {/* Footer */}
      <footer className="p-4 bg-slate-100 border-t border-slate-200 flex flex-col sm:flex-row justify-between items-center px-8 gap-4 mt-12 text-xs">
        <div className="flex flex-wrap items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-indigo-500"></div>
            <p className="text-[10px] font-bold uppercase text-slate-500">Read-only Source: Approved 3-Way Matches</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
            <p className="text-[10px] font-bold uppercase text-slate-500">DD/MM/YYYY SG Format</p>
          </div>
        </div>
        <p className="text-[10px] font-mono font-bold uppercase text-slate-500">{companyName} AP Protocol</p>
      </footer>

      {/* Mark as Paid Confirmation Modal */}
      {selectedInvoiceForPayment && (
        <MarkAsPaidModal
          invoice={selectedInvoiceForPayment}
          activeRole={activeRole}
          companyName={companyName}
          onClose={() => setSelectedInvoiceForPayment(null)}
          onConfirm={handleConfirmPayment}
          isSubmitting={isSubmittingPayment}
        />
      )}

      {/* Google Sheet Connector Modal */}
      {isSheetModalOpen && (
        <SheetConnectorModal
          currentSpreadsheetId={currentSpreadsheetId}
          sourceType={sourceType}
          onClose={() => setIsSheetModalOpen(false)}
          onConnectSheet={handleConnectSheet}
          onUseSampleData={handleUseSampleData}
          isConnecting={isSyncing}
        />
      )}

      {/* Clear All Confirmation Modal */}
      <ClearAllConfirmationModal
        isOpen={isClearAllModalOpen}
        onClose={() => setIsClearAllModalOpen(false)}
        onConfirmClearAll={handleConfirmClearAll}
      />

    </div>
  );
}
