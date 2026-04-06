import React, { useState, useEffect, useRef } from 'react';
import { LogOut, FileText, Settings, Bell, Search, Plus, Loader2, Filter, Download, MoreVertical, CheckCircle2, Clock, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { db, onFirebaseConfigReady } from '../firebase';
import { collection, query, where, onSnapshot, addDoc, orderBy, serverTimestamp, updateDoc, deleteDoc, doc } from 'firebase/firestore';
import NewInvoiceModal from './NewInvoiceModal';
import InvoiceDetails from './InvoiceDetails';
import GeminiChat from './GeminiChat';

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

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!user) return;

    let unsubscribe: (() => void) | undefined;

    const setupInvoices = () => {
      if (unsubscribe) unsubscribe();
      
      const q = query(
        collection(db, 'invoices'),
        where('ownerId', '==', user.uid),
        orderBy('createdAt', 'desc')
      );

      unsubscribe = onSnapshot(q, (snapshot) => {
        const invoiceData: Invoice[] = [];
        snapshot.forEach((doc) => {
          const data = doc.data();
          invoiceData.push({ 
            id: doc.id, 
            ...data,
            createdAt: data.createdAt?.toDate?.() || new Date()
          } as Invoice);
        });
        setInvoices(invoiceData);
        setLoading(false);
      }, (error) => {
        console.error('Error fetching invoices:', error);
        if (error.message.includes('index')) {
          console.warn('Firestore index is being created. Please wait a few minutes.');
        }
        setLoading(false);
      });
    };

    // Initial setup
    setupInvoices();

    // Re-setup when config is ready
    onFirebaseConfigReady(() => {
      setupInvoices();
    });

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [user]);

  const handleCreateInvoice = async (data: any) => {
    if (!user) return;
    try {
      await addDoc(collection(db, 'invoices'), {
        ...data,
        ownerId: user.uid,
        createdAt: serverTimestamp()
      });
    } catch (error) {
      console.error('Error adding invoice:', error);
      throw error;
    }
  };

  const handleUpdateStatus = async (id: string, status: 'approved' | 'rejected') => {
    try {
      await updateDoc(doc(db, 'invoices', id), { status });
      if (selectedInvoice?.id === id) {
        setSelectedInvoice(prev => prev ? { ...prev, status } : null);
      }
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const handleDeleteInvoice = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this invoice?')) return;
    try {
      await deleteDoc(doc(db, 'invoices', id));
      setSelectedInvoice(null);
    } catch (error) {
      console.error('Error deleting invoice:', error);
    }
  };

  const handleCsvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const text = event.target?.result as string;
      const lines = text.split('\n');
      const headers = lines[0].split(',');
      
      // Basic CSV parsing (assuming headers: invoiceNumber, vendor, date, totalAmount)
      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(',');
        if (values.length < 4) continue;
        
        try {
          await handleCreateInvoice({
            invoiceNumber: values[0].trim(),
            vendor: values[1].trim(),
            date: values[2].trim(),
            totalAmount: parseFloat(values[3].trim()),
            status: 'pending'
          });
        } catch (err) {
          console.error('Failed to process CSV row:', i, err);
        }
      }
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsText(file);
  };

  const filteredInvoices = invoices.filter(inv => 
    inv.vendor.toLowerCase().includes(searchQuery.toLowerCase()) ||
    inv.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved': return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case 'pending': return <Clock className="w-4 h-4 text-amber-500" />;
      case 'rejected': return <AlertCircle className="w-4 h-4 text-red-500" />;
      default: return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <NewInvoiceModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSubmit={handleCreateInvoice} 
      />
      <InvoiceDetails 
        invoice={selectedInvoice}
        isOpen={!!selectedInvoice}
        onClose={() => setSelectedInvoice(null)}
        onUpdateStatus={handleUpdateStatus}
        onDelete={handleDeleteInvoice}
      />
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleCsvUpload} 
        className="hidden" 
        accept=".csv" 
      />

      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col sticky top-0 h-screen">
        <div className="p-6 flex items-center gap-3 border-b border-slate-100">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <FileText className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-slate-900 text-lg">InvoiceFlow</span>
        </div>
        
        <nav className="flex-1 p-4 space-y-1">
          <button className="w-full flex items-center gap-3 px-4 py-2 text-blue-600 bg-blue-50 rounded-lg font-medium">
            <FileText className="w-5 h-5" />
            Invoices
          </button>
          <button className="w-full flex items-center gap-3 px-4 py-2 text-slate-600 hover:bg-slate-50 rounded-lg font-medium transition-colors">
            <Bell className="w-5 h-5" />
            Notifications
          </button>
          <button className="w-full flex items-center gap-3 px-4 py-2 text-slate-600 hover:bg-slate-50 rounded-lg font-medium transition-colors">
            <Settings className="w-5 h-5" />
            Settings
          </button>
        </nav>
        
        <div className="p-4 border-t border-slate-100">
          <div className="flex items-center gap-3 px-4 py-2 mb-4 bg-slate-50 rounded-lg">
            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold text-xs">
              {user?.email?.[0].toUpperCase() || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-slate-900 truncate">{user?.email}</p>
              <p className="text-[10px] text-slate-500">Free Plan</p>
            </div>
          </div>
          <button 
            onClick={() => logout()}
            className="w-full flex items-center gap-3 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg font-medium transition-colors"
          >
            <LogOut className="w-5 h-5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col">
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 sticky top-0 z-10">
          <div className="relative w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search invoices..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
          
          <div className="flex items-center gap-3">
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2 text-slate-600 hover:bg-slate-50 rounded-lg text-sm font-semibold flex items-center gap-2 transition-all border border-slate-200"
            >
              <Download className="w-4 h-4" />
              Import CSV
            </button>
            <button 
              onClick={() => setIsModalOpen(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 shadow-sm transition-all"
            >
              <Plus className="w-4 h-4" />
              New Invoice
            </button>
          </div>
        </header>

        {/* Content Area */}
        <div className="p-8">
          <div className="flex justify-between items-end mb-8">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Invoices</h1>
              <p className="text-slate-500">Manage and track your automated invoice extractions</p>
            </div>
            <div className="flex gap-2">
              <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-all">
                <Filter className="w-5 h-5" />
              </button>
            </div>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <Loader2 className="w-8 h-8 text-blue-600 animate-spin mb-4" />
              <p className="text-slate-500 font-medium">Loading your invoices...</p>
            </div>
          ) : filteredInvoices.length > 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Invoice #</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Vendor</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Date</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Amount</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredInvoices.map((invoice) => (
                    <tr 
                      key={invoice.id} 
                      onClick={() => setSelectedInvoice(invoice)}
                      className="hover:bg-slate-50 transition-colors group cursor-pointer"
                    >
                      <td className="px-6 py-4 font-medium text-slate-900">{invoice.invoiceNumber}</td>
                      <td className="px-6 py-4 text-slate-600">{invoice.vendor}</td>
                      <td className="px-6 py-4 text-slate-500">{invoice.date}</td>
                      <td className="px-6 py-4 font-semibold text-slate-900">${invoice.totalAmount.toLocaleString()}</td>
                      <td className="px-6 py-4">
                        <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold capitalize
                          ${invoice.status === 'approved' ? 'bg-green-50 text-green-700' : 
                            invoice.status === 'pending' ? 'bg-amber-50 text-amber-700' : 
                            'bg-red-50 text-red-700'}`}>
                          {getStatusIcon(invoice.status)}
                          {invoice.status}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-all opacity-0 group-hover:opacity-100">
                          <MoreVertical className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-12 text-center">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FileText className="w-8 h-8 text-slate-300" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-1">No invoices found</h3>
                <p className="text-slate-500 mb-6 max-w-sm mx-auto">
                  {searchQuery ? `No results for "${searchQuery}". Try a different search.` : 'Upload your first invoice or import a CSV to start the automation flow.'}
                </p>
                {!searchQuery && (
                  <div className="flex justify-center gap-3">
                    <button 
                      onClick={() => setIsModalOpen(true)}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg text-sm font-semibold shadow-sm transition-all"
                    >
                      Create Manually
                    </button>
                    <button 
                      onClick={() => fileInputRef.current?.click()}
                      className="px-6 py-2 text-slate-600 hover:bg-slate-50 rounded-lg text-sm font-semibold border border-slate-200 transition-all"
                    >
                      Import CSV
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>
      <GeminiChat />
    </div>
  );
}
