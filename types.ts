export interface InvoiceData {
  id: string;
  sellerName: string;
  vatNumber?: string;
  totalAmount: number;
  taxAmount: number;
  date: string;
  invoiceNumber: string;
  currency: string;
  rawText?: string;
}

export interface ScanResult {
  data: InvoiceData | null;
  error?: string;
  imagePreview?: string;
}

export enum AppState {
  DASHBOARD = 'DASHBOARD',
  SCANNING = 'SCANNING',
  REVIEW = 'REVIEW',
}