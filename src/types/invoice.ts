export interface LineItem {
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface StatusHistory {
  status: 'pending' | 'approved' | 'rejected';
  timestamp: any;
  note?: string;
  user: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  vendor: string;
  date: string;
  totalAmount: number;
  status: 'pending' | 'approved' | 'rejected';
  ownerId: string;
  createdAt: any;
  lineItems?: LineItem[];
  statusHistory?: StatusHistory[];
  notes?: string;
}
