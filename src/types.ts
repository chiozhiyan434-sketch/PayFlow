export type PaymentStatus = 'Unpaid' | 'Paid';

export type UrgencyCategory = 'Overdue' | 'Due Soon' | 'Upcoming' | 'Not Yet Due';

export interface RawInvoiceData {
  invoiceNumber: string;
  poReference: string;
  grnReference: string;
  accountNumber: string;
  bankName: string;
  supplierName: string;
  totalAmount: string;
  dueDate: string; // ISO format YYYY-MM-DD from source
  taxAmount: string;
  itemDescription?: string;
  approvedQuantity?: string;
  approvedUnitPrice?: string;
}

export interface PaymentRecord {
  invoiceNumber: string;
  paymentStatus: PaymentStatus;
  paidDate: string; // DD/MM/YYYY format
  authorizedBy: string;
  paidAtTimestamp: number;
}

export interface ProcessedInvoice extends RawInvoiceData {
  formattedDueDate: string; // DD/MM/YYYY format
  paymentStatus: PaymentStatus;
  paidDate?: string; // DD/MM/YYYY format if paid
  authorizedBy?: string;
  urgency: UrgencyCategory;
  daysDiff: number; // Positive = future, Negative = overdue
}

export interface SheetFetchResponse {
  source: 'google_sheets' | 'sample_data';
  sheetTitle: string;
  lastUpdated: string;
  invoices: RawInvoiceData[];
}

export interface UserRole {
  name: string;
  title: string;
}
