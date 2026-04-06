import React from 'react';
import { X, Clock, CheckCircle2, AlertCircle, FileText, Download, Printer, Share2, MoreVertical, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface LineItem {
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

interface StatusHistory {
  status: 'pending' | 'approved' | 'rejected';
  timestamp: any;
  note?: string;
  user: string;
}

interface Invoice {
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

interface InvoiceDetailsProps {
  invoice: Invoice | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdateStatus: (id: string, status: 'approved' | 'rejected') => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export default function InvoiceDetails({ invoice, isOpen, onClose, onUpdateStatus, onDelete }: InvoiceDetailsProps) {
  if (!invoice) return null;

  const getStatusStyles = (status: string) => {
    switch (status) {
      case 'approved': return 'bg-green-50 text-green-700 border-green-100';
      case 'pending': return 'bg-amber-50 text-amber-700 border-amber-100';
      case 'rejected': return 'bg-red-50 text-red-700 border-red-100';
      default: return 'bg-slate-50 text-slate-700 border-slate-100';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved': return <CheckCircle2 className="w-4 h-4" />;
      case 'pending': return <Clock className="w-4 h-4" />;
      case 'rejected': return <AlertCircle className="w-4 h-4" />;
      default: return null;
    }
  };

  // Mock line items if they don't exist
  const lineItems = invoice.lineItems || [
    { description: 'Professional Services', quantity: 1, unitPrice: invoice.totalAmount * 0.7, total: invoice.totalAmount * 0.7 },
    { description: 'Software Licensing', quantity: 1, unitPrice: invoice.totalAmount * 0.3, total: invoice.totalAmount * 0.3 },
  ];

  // Mock status history if it doesn't exist
  const statusHistory = invoice.statusHistory || [
    { status: 'pending', timestamp: invoice.createdAt, user: 'System', note: 'Invoice extracted and uploaded.' }
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[60] bg-slate-900/40 backdrop-blur-sm"
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-2xl bg-white z-[70] shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between bg-white sticky top-0 z-10">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
                  <FileText className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900">{invoice.invoiceNumber}</h2>
                  <p className="text-sm text-slate-500">{invoice.vendor}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button className="p-2 hover:bg-slate-50 rounded-lg transition-colors text-slate-400 hover:text-slate-600">
                  <Share2 className="w-5 h-5" />
                </button>
                <button className="p-2 hover:bg-slate-50 rounded-lg transition-colors text-slate-400 hover:text-slate-600">
                  <Printer className="w-5 h-5" />
                </button>
                <button onClick={onClose} className="p-2 hover:bg-slate-50 rounded-lg transition-colors ml-2">
                  <X className="w-6 h-6 text-slate-400" />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-8 space-y-8">
              {/* Summary Stats */}
              <div className="grid grid-cols-3 gap-4">
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                  <p className="text-xs font-bold text-slate-500 uppercase mb-1">Status</p>
                  <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold capitalize border ${getStatusStyles(invoice.status)}`}>
                    {getStatusIcon(invoice.status)}
                    {invoice.status}
                  </div>
                </div>
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                  <p className="text-xs font-bold text-slate-500 uppercase mb-1">Total Amount</p>
                  <p className="text-lg font-bold text-slate-900">${invoice.totalAmount.toLocaleString()}</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                  <p className="text-xs font-bold text-slate-500 uppercase mb-1">Due Date</p>
                  <p className="text-lg font-bold text-slate-900">{invoice.date}</p>
                </div>
              </div>

              {/* Line Items */}
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Line Items</h3>
                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200">
                        <th className="px-4 py-3 text-xs font-bold text-slate-500 uppercase">Description</th>
                        <th className="px-4 py-3 text-xs font-bold text-slate-500 uppercase text-center">Qty</th>
                        <th className="px-4 py-3 text-xs font-bold text-slate-500 uppercase text-right">Unit Price</th>
                        <th className="px-4 py-3 text-xs font-bold text-slate-500 uppercase text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {lineItems.map((item, idx) => (
                        <tr key={idx} className="text-sm">
                          <td className="px-4 py-3 text-slate-700 font-medium">{item.description}</td>
                          <td className="px-4 py-3 text-slate-500 text-center">{item.quantity}</td>
                          <td className="px-4 py-3 text-slate-500 text-right">${item.unitPrice.toLocaleString()}</td>
                          <td className="px-4 py-3 text-slate-900 font-semibold text-right">${item.total.toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="bg-slate-50 font-bold">
                        <td colSpan={3} className="px-4 py-3 text-right text-slate-600">Subtotal</td>
                        <td className="px-4 py-3 text-right text-slate-900">${invoice.totalAmount.toLocaleString()}</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>

              {/* Status History */}
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Status History</h3>
                <div className="space-y-4 relative before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-100">
                  {statusHistory.map((history, idx) => (
                    <div key={idx} className="relative pl-8">
                      <div className={`absolute left-0 top-1.5 w-4.5 h-4.5 rounded-full border-4 border-white shadow-sm flex items-center justify-center
                        ${history.status === 'approved' ? 'bg-green-500' : 
                          history.status === 'pending' ? 'bg-amber-500' : 
                          'bg-red-500'}`} 
                      />
                      <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                        <div className="flex justify-between items-start mb-1">
                          <p className="text-sm font-bold text-slate-900 capitalize">{history.status}</p>
                          <p className="text-[10px] font-bold text-slate-400 uppercase">
                            {new Date(history.timestamp?.seconds * 1000 || Date.now()).toLocaleDateString()}
                          </p>
                        </div>
                        <p className="text-xs text-slate-600 mb-2">{history.note}</p>
                        <p className="text-[10px] text-slate-400">By {history.user}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Notes */}
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Notes</h3>
                <div className="p-4 bg-blue-50/50 rounded-xl border border-blue-100 text-sm text-slate-600 italic">
                  {invoice.notes || "No additional notes for this invoice."}
                </div>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="p-6 border-t border-slate-100 bg-slate-50 flex gap-3">
              <button className="flex-1 bg-white hover:bg-slate-50 text-slate-700 font-bold py-2.5 rounded-xl border border-slate-200 transition-all flex items-center justify-center gap-2">
                <Download className="w-4 h-4" />
                Download PDF
              </button>
              {invoice.status === 'pending' && (
                <>
                  <button 
                    onClick={() => onUpdateStatus(invoice.id, 'approved')}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 rounded-xl shadow-lg shadow-blue-200 transition-all flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Approve
                  </button>
                  <button 
                    onClick={() => onUpdateStatus(invoice.id, 'rejected')}
                    className="flex-1 bg-white hover:bg-red-50 text-red-600 font-bold py-2.5 rounded-xl border border-red-100 transition-all flex items-center justify-center gap-2"
                  >
                    <AlertCircle className="w-4 h-4" />
                    Reject
                  </button>
                </>
              )}
              <button 
                onClick={() => onDelete(invoice.id)}
                className="p-2.5 bg-white hover:bg-red-50 text-red-600 rounded-xl border border-slate-200 transition-all"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
