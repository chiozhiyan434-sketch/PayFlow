import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { google } from 'googleapis';
import { SAMPLE_APPROVED_MATCHES } from './src/data/sampleData';
import { RawInvoiceData, PaymentRecord } from './src/types';

const app = express();
const PORT = 3000;

app.use(express.json());

// Persistent storage directory
const DATA_DIR = path.join(process.cwd(), 'data');
const PAYMENTS_FILE = path.join(DATA_DIR, 'payments.json');

// Ensure data directory and file exist
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

if (!fs.existsSync(PAYMENTS_FILE)) {
  fs.writeFileSync(PAYMENTS_FILE, JSON.stringify({}, null, 2), 'utf-8');
}

// Helper: read payments store
function readPaymentsStore(): Record<string, PaymentRecord> {
  try {
    const raw = fs.readFileSync(PAYMENTS_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (e) {
    console.error('Error reading payments file:', e);
    return {};
  }
}

// Helper: write payments store
function writePaymentsStore(data: Record<string, PaymentRecord>): boolean {
  try {
    fs.writeFileSync(PAYMENTS_FILE, JSON.stringify(data, null, 2), 'utf-8');
    return true;
  } catch (e) {
    console.error('Error writing payments file:', e);
    return false;
  }
}

// Helper: Format today's date in DD/MM/YYYY format
function getTodayDDMMYYYY(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

// Extract Spreadsheet ID from URL or raw string
function extractSpreadsheetId(input: string): string {
  if (!input) return '';
  const match = input.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (match && match[1]) {
    return match[1];
  }
  return input.trim();
}

// Helper: Parse CSV text into 2D array of string cells
function parseCSV(csvText: string): string[][] {
  const result: string[][] = [];
  let row: string[] = [];
  let currentVal = '';
  let insideQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const char = csvText[i];
    const nextChar = csvText[i + 1];

    if (char === '"') {
      if (insideQuotes && nextChar === '"') {
        currentVal += '"';
        i++;
      } else {
        insideQuotes = !insideQuotes;
      }
    } else if (char === ',' && !insideQuotes) {
      row.push(currentVal.trim());
      currentVal = '';
    } else if ((char === '\r' || char === '\n') && !insideQuotes) {
      if (char === '\r' && nextChar === '\n') {
        i++;
      }
      row.push(currentVal.trim());
      if (row.some(cell => cell.length > 0)) {
        result.push(row);
      }
      row = [];
      currentVal = '';
    } else {
      currentVal += char;
    }
  }

  if (currentVal || row.length > 0) {
    row.push(currentVal.trim());
    if (row.some(cell => cell.length > 0)) {
      result.push(row);
    }
  }

  return result;
}

// ================= API ROUTES =================

// 1. Fetch Payment Statuses
app.get('/api/payments', (req, res) => {
  const payments = readPaymentsStore();
  res.json({ success: true, payments });
});

// 2. Mark Invoice as Paid
app.post('/api/payments/mark-paid', (req, res) => {
  const { invoiceNumber, authorizedBy } = req.body;

  if (!invoiceNumber || typeof invoiceNumber !== 'string') {
    return res.status(400).json({ success: false, error: 'Invoice number is required.' });
  }

  const payments = readPaymentsStore();
  const paidDate = getTodayDDMMYYYY();
  const authUser = authorizedBy && typeof authorizedBy === 'string' && authorizedBy.trim() !== ''
    ? authorizedBy.trim()
    : 'Authorized Personnel';

  payments[invoiceNumber] = {
    invoiceNumber,
    paymentStatus: 'Paid',
    paidDate,
    authorizedBy: authUser,
    paidAtTimestamp: Date.now(),
  };

  const saved = writePaymentsStore(payments);
  if (!saved) {
    return res.status(500).json({ success: false, error: 'Failed to write to persistent store.' });
  }

  res.json({
    success: true,
    paymentRecord: payments[invoiceNumber],
  });
});

// 3. Unmark or Reset Payment Status
app.post('/api/payments/reset', (req, res) => {
  const { invoiceNumber } = req.body;

  if (!invoiceNumber) {
    return res.status(400).json({ success: false, error: 'Invoice number is required.' });
  }

  let payments = readPaymentsStore();
  if (invoiceNumber === 'ALL') {
    payments = {};
    writePaymentsStore(payments);
  } else if (payments[invoiceNumber]) {
    delete payments[invoiceNumber];
    writePaymentsStore(payments);
  }

  res.json({ success: true, invoiceNumber });
});

// 4. Fetch Google Sheets Data
app.get('/api/sheets/data', async (req, res) => {
  const rawSpreadsheetInput = (req.query.spreadsheetId as string) || '';
  const spreadsheetId = extractSpreadsheetId(rawSpreadsheetInput);
  const authHeader = req.headers.authorization;
  const tabName = 'Approved 3-Way Matches';

  // If no spreadsheet ID provided, return sample data directly
  if (!spreadsheetId) {
    return res.json({
      success: true,
      source: 'sample_data',
      sheetTitle: "Boon Huat Hardware - Approved 3-Way Matches (Sample Dataset)",
      lastUpdated: new Date().toISOString(),
      invoices: SAMPLE_APPROVED_MATCHES,
    });
  }

  let rows: string[][] | null = null;
  let fetchErrorMsg: string | null = null;

  // Attempt 1: Google Sheets API v4 (if OAuth token or GOOGLE_API_KEY is available)
  const apiKey = process.env.GOOGLE_API_KEY;
  if (authHeader || apiKey) {
    try {
      let authClient: any = null;
      if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.substring(7);
        const oauth2Client = new google.auth.OAuth2();
        oauth2Client.setCredentials({ access_token: token });
        authClient = oauth2Client;
      }

      const sheets = google.sheets({ version: 'v4' });
      const response = await sheets.spreadsheets.values.get({
        spreadsheetId,
        range: `'${tabName}'!A1:Z200`,
        auth: authClient || undefined,
        key: !authClient ? apiKey : undefined,
      });

      if (response.data.values && response.data.values.length >= 2) {
        rows = response.data.values;
      }
    } catch (err: any) {
      fetchErrorMsg = err?.message || String(err);
      console.warn('Google Sheets API v4 attempt failed, trying public CSV query fallback:', fetchErrorMsg);
    }
  }

  // Attempt 2: Public CSV Endpoint fallback (works for public "Anyone with link can view" sheets)
  if (!rows) {
    try {
      const csvUrl = `https://docs.google.com/spreadsheets/d/${spreadsheetId}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(tabName)}`;
      const csvRes = await fetch(csvUrl);
      if (csvRes.ok) {
        const csvText = await csvRes.text();
        const parsedRows = parseCSV(csvText);
        if (parsedRows && parsedRows.length >= 2) {
          rows = parsedRows;
        }
      }

      if (!rows) {
        // Alternative export URL fallback
        const exportUrl = `https://docs.google.com/spreadsheets/d/${spreadsheetId}/export?format=csv`;
        const exportRes = await fetch(exportUrl);
        if (exportRes.ok) {
          const csvText = await exportRes.text();
          const parsedRows = parseCSV(csvText);
          if (parsedRows && parsedRows.length >= 2) {
            rows = parsedRows;
          }
        }
      }
    } catch (err: any) {
      console.warn('Public CSV fetch fallback failed:', err?.message || err);
      if (!fetchErrorMsg) fetchErrorMsg = err?.message || String(err);
    }
  }

  // If no data could be retrieved from either method, return fallback to sample dataset
  if (!rows || rows.length < 2) {
    return res.json({
      success: false,
      error: `Could not access Google Sheet. ${fetchErrorMsg ? `(${fetchErrorMsg})` : ''} Please verify the Sheet ID or ensure the Google Sheet is shared with "Anyone with the link can view".`,
      fallbackToSample: true,
      sampleInvoices: SAMPLE_APPROVED_MATCHES,
    });
  }

  try {
    // Header row mapping
    const headers = rows[0].map((h: string) => String(h).trim().toLowerCase());
    
    // Find index for exact columns requested:
    // Invoice Number, PO Reference, GRN Reference, Account Number, Bank Name, Supplier Name, Total Amount, Due Date, Tax Amount
    const findIndex = (colNames: string[]) => {
      for (const name of colNames) {
        const idx = headers.findIndex((h: string) => h.includes(name.toLowerCase()));
        if (idx !== -1) return idx;
      }
      return -1;
    };

    const idxInvoice = findIndex(['invoice number', 'invoice no', 'inv no', 'invoice']);
    const idxPO = findIndex(['po reference', 'po ref', 'po number', 'po']);
    const idxGRN = findIndex(['grn reference', 'grn ref', 'grn number', 'grn']);
    const idxAccount = findIndex(['account number', 'acc no', 'account']);
    const idxBank = findIndex(['bank name', 'bank']);
    const idxSupplier = findIndex(['supplier name', 'vendor name', 'supplier']);
    const idxTotal = findIndex(['total amount', 'amount', 'total']);
    const idxDue = findIndex(['due date', 'payment due date', 'due']);
    const idxTax = findIndex(['tax amount', 'gst amount', 'tax']);
    const idxItemDesc = findIndex(['item description', 'description', 'particulars', 'item']);
    const idxQuantity = findIndex(['approved quantity', 'approved qty', 'quantity', 'qty']);
    const idxUnitPrice = findIndex(['approved unit price', 'unit price', 'price/unit', 'unit price ($)', 'price']);

    const extractedInvoices: RawInvoiceData[] = [];

    for (let i = 1; i < rows.length; i++) {
      const row = rows[i];
      if (!row || row.length === 0) continue;

      const getVal = (idx: number, fallbackKey: string) => {
        if (idx !== -1 && row[idx] !== undefined && String(row[idx]).trim() !== '') {
          return String(row[idx]).trim();
        }
        return 'N/A';
      };

      const invoiceNum = getVal(idxInvoice, 'Invoice Number');
      if (invoiceNum === 'N/A' || !invoiceNum) continue; // Skip empty rows

      extractedInvoices.push({
        invoiceNumber: invoiceNum,
        poReference: getVal(idxPO, 'PO Reference'),
        grnReference: getVal(idxGRN, 'GRN Reference'),
        accountNumber: getVal(idxAccount, 'Account Number'),
        bankName: getVal(idxBank, 'Bank Name'),
        supplierName: getVal(idxSupplier, 'Supplier Name'),
        totalAmount: getVal(idxTotal, 'Total Amount'),
        dueDate: getVal(idxDue, 'Due Date'),
        taxAmount: getVal(idxTax, 'Tax Amount'),
        itemDescription: getVal(idxItemDesc, 'Item Description'),
        approvedQuantity: getVal(idxQuantity, 'Approved Quantity'),
        approvedUnitPrice: getVal(idxUnitPrice, 'Approved Unit Price ($)'),
      });
    }

    return res.json({
      success: true,
      source: 'google_sheets',
      sheetTitle: `Google Sheet (${spreadsheetId.substring(0, 8)}...)`,
      lastUpdated: new Date().toISOString(),
      invoices: extractedInvoices,
    });

  } catch (err: any) {
    console.error('Error parsing Google Sheet rows:', err?.message || err);
    return res.json({
      success: false,
      error: `Failed to process Google Sheet rows: ${err?.message || 'Invalid row structure'}. Using sample dataset.`,
      fallbackToSample: true,
      sampleInvoices: SAMPLE_APPROVED_MATCHES,
    });
  }
});

// Vite & Express server bootstrap
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
