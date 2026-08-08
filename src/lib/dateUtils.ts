import { UrgencyCategory, ProcessedInvoice, RawInvoiceData, PaymentRecord } from '../types';

/**
 * Parses an ISO date string strictly as YYYY-MM-DD (or fallback if formatted)
 * Returns a JS Date object at midnight local time.
 */
export function parseISODate(dateStr: string): Date | null {
  if (!dateStr || dateStr === 'N/A' || dateStr.trim() === '') return null;

  const clean = dateStr.trim();
  
  // Pattern YYYY-MM-DD
  const isoMatch = clean.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    const year = parseInt(isoMatch[1], 10);
    const month = parseInt(isoMatch[2], 10) - 1; // 0-indexed
    const day = parseInt(isoMatch[3], 10);
    return new Date(year, month, day);
  }

  // Fallback if date is DD/MM/YYYY
  const sgMatch = clean.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
  if (sgMatch) {
    const day = parseInt(sgMatch[1], 10);
    const month = parseInt(sgMatch[2], 10) - 1;
    const year = parseInt(sgMatch[3], 10);
    return new Date(year, month, day);
  }

  const parsed = new Date(clean);
  if (!isNaN(parsed.getTime())) {
    return new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
  }

  return null;
}

/**
 * Formats a Date object into DD/MM/YYYY string
 */
export function formatDDMMYYYY(date: Date | null): string {
  if (!date || isNaN(date.getTime())) return 'Unclear / N/A';
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

/**
 * Converts a raw ISO string (YYYY-MM-DD) directly to DD/MM/YYYY display string
 */
export function convertISOToDDMMYYYY(isoStr: string): string {
  const d = parseISODate(isoStr);
  return formatDDMMYYYY(d);
}

/**
 * Get current date in Singapore / local time normalized to midnight
 */
export function getTodayDate(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

/**
 * Calculate difference in calendar days (targetDate - referenceDate)
 */
export function getDaysDifference(targetDate: Date, referenceDate: Date = getTodayDate()): number {
  const msPerDay = 1000 * 60 * 60 * 24;
  const utc1 = Date.UTC(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate());
  const utc2 = Date.UTC(referenceDate.getFullYear(), referenceDate.getMonth(), referenceDate.getDate());
  return Math.floor((utc1 - utc2) / msPerDay);
}

/**
 * Urgency Categorization rules:
 * Overdue (due date has passed, daysDiff < 0) — red
 * Due Soon (due within 7 days, 0 <= daysDiff <= 7) — amber
 * Upcoming (due within 30 days, 8 <= daysDiff <= 30) — yellow
 * Not Yet Due (more than 30 days away, daysDiff > 30) — green
 */
export function getUrgencyCategory(daysDiff: number): UrgencyCategory {
  if (daysDiff < 0) {
    return 'Overdue';
  } else if (daysDiff <= 7) {
    return 'Due Soon';
  } else if (daysDiff <= 30) {
    return 'Upcoming';
  } else {
    return 'Not Yet Due';
  }
}

/**
 * Combines raw sheet invoice with local/server payment status record
 */
export function processInvoiceData(
  raw: RawInvoiceData,
  payments: Record<string, PaymentRecord>,
  today: Date = getTodayDate()
): ProcessedInvoice {
  const parsedDue = parseISODate(raw.dueDate);
  const formattedDueDate = formatDDMMYYYY(parsedDue);

  const paymentRecord = payments[raw.invoiceNumber];
  const paymentStatus = paymentRecord ? paymentRecord.paymentStatus : 'Unpaid';
  const paidDate = paymentRecord ? paymentRecord.paidDate : undefined;
  const authorizedBy = paymentRecord ? paymentRecord.authorizedBy : undefined;

  let daysDiff = 0;
  if (parsedDue) {
    daysDiff = getDaysDifference(parsedDue, today);
  }

  const urgency = getUrgencyCategory(daysDiff);

  return {
    ...raw,
    formattedDueDate,
    paymentStatus,
    paidDate,
    authorizedBy,
    urgency,
    daysDiff,
  };
}
