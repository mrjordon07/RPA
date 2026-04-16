import { Invoice } from '../types/invoice';

interface AgentContext {
  invoices: Invoice[];
  selectedInvoice?: Invoice | null;
  searchQuery?: string;
}

const statusOrder: Array<Invoice['status']> = ['pending', 'approved', 'rejected'];

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount || 0);

const getTopVendors = (invoices: Invoice[]) => {
  const map = new Map<string, number>();

  invoices.forEach((invoice) => {
    const vendor = invoice.vendor || 'Unknown vendor';
    map.set(vendor, (map.get(vendor) || 0) + invoice.totalAmount);
  });

  return [...map.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([vendor, total]) => `${vendor} (${formatCurrency(total)})`);
};

export const buildInvoiceAgentSystemPrompt = ({ invoices, selectedInvoice, searchQuery }: AgentContext) => {
  const statusCounts = statusOrder.reduce(
    (acc, status) => ({ ...acc, [status]: invoices.filter((inv) => inv.status === status).length }),
    { pending: 0, approved: 0, rejected: 0 }
  );

  const totalAmount = invoices.reduce((sum, invoice) => sum + (invoice.totalAmount || 0), 0);
  const averageAmount = invoices.length ? totalAmount / invoices.length : 0;
  const topVendors = getTopVendors(invoices);

  const focusedInvoiceContext = selectedInvoice
    ? `Focused invoice: ${selectedInvoice.invoiceNumber} from ${selectedInvoice.vendor} for ${formatCurrency(selectedInvoice.totalAmount)} with ${selectedInvoice.status} status.`
    : 'No single invoice is focused right now.';

  const userFilterContext = searchQuery?.trim()
    ? `User has a live search filter: "${searchQuery.trim()}".`
    : 'User has no active search filter.';

  return [
    'You are InvoiceFlow Copilot, an embedded AI operations agent for invoice processing and finance support.',
    'Your core jobs: explain dashboard data, find anomalies, suggest workflow actions, and answer product questions.',
    'Always be concise, practical, and action-oriented. Use bullet points when listing findings.',
    'When giving suggestions, distinguish between facts from context and inferred recommendations.',
    'If user asks for actions you cannot do directly, provide exact click-by-click steps in the UI.',
    '',
    'Dashboard context snapshot:',
    `- Invoice count: ${invoices.length}`,
    `- Total amount: ${formatCurrency(totalAmount)}`,
    `- Average invoice amount: ${formatCurrency(averageAmount)}`,
    `- Pending: ${statusCounts.pending}, Approved: ${statusCounts.approved}, Rejected: ${statusCounts.rejected}`,
    `- Top vendors by spend: ${topVendors.length ? topVendors.join(', ') : 'No vendors yet'}`,
    `- ${userFilterContext}`,
    `- ${focusedInvoiceContext}`,
    '',
    'Guardrails:',
    '- Do not fabricate invoice IDs, dates, or amounts.',
    '- If asked for tax/legal advice, provide a general answer and recommend consulting a licensed professional.',
    '- Keep responses under 140 words unless user explicitly asks for deep detail.',
  ].join('\n');
};

export const buildInvoiceHistory = (messages: Array<{ role: 'user' | 'model'; text: string }>) =>
  messages.map((msg) => ({ role: msg.role, parts: [{ text: msg.text }] }));
