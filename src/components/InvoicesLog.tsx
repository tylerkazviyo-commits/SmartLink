import { useState } from 'react';
import { Transaction, StationeryItem, BusinessConfig } from '../types';
import { 
  Search, 
  Trash2, 
  FileCheck2, 
  X, 
  Check, 
  Printer, 
  MessageSquare, 
  Calendar, 
  Tag, 
  RotateCcw,
  AlertTriangle,
  History,
  TrendingDown
} from 'lucide-react';

interface InvoicesLogProps {
  transactions: Transaction[];
  stationery: StationeryItem[];
  businessConfig: BusinessConfig;
  onUpdateTransactions: (txs: Transaction[]) => void;
  onUpdateStationery: (items: StationeryItem[]) => void;
}

export default function InvoicesLog({ transactions, stationery, businessConfig, onUpdateTransactions, onUpdateStationery }: InvoicesLogProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'sale' | 'quote' | 'voided'>('all');
  const [selectedTxForReceipt, setSelectedTxForReceipt] = useState<Transaction | null>(null);

  // Void a transaction (and restore physical stock back to Database)
  const handleVoidTransaction = (tx: Transaction) => {
    if (tx.isVoided) return;

    const confirmMsg = `Are you absolutely sure you want to VOID invoice ${tx.invoiceNumber}? \nThis will cancel the sale and RESTORE the item stock back to your database!`;
    if (!confirm(confirmMsg)) return;

    // 1. Process Stock restoration (if type was 'sale')
    if (tx.type === 'sale') {
      const updatedStationery = stationery.map(p => {
        const matchingPartItem = tx.items.find(item => item.itemId === p.id && item.type === 'stationery');
        if (matchingPartItem) {
          return { ...p, stock: p.stock + matchingPartItem.quantity };
        }
        return p;
      });
      onUpdateStationery(updatedStationery);
    }

    // 2. Mark Transaction as voided
    const updatedTransactions = transactions.map(t => {
      if (t.id === tx.id) {
        return { ...t, isVoided: true };
      }
      return t;
    });
    onUpdateTransactions(updatedTransactions);
  };

  // Delete transaction completely (caution)
  const handleDeleteTransaction = (id: string, code: string) => {
    if (confirm(`Warning: Are you sure you want to delete ${code} from history permanently? This is irreversible.`)) {
      onUpdateTransactions(transactions.filter(t => t.id !== id));
    }
  };

  // WhatsApp helper link
  const getWhatsAppLink = (tx: Transaction) => {
    let text = `*SMARTLINK SOLUTIONS* 📄\n_Give & Blessed | Hauna Growth Point_\n\n`;
    text += `*${tx.type === 'quote' ? 'FORMAL QUOTATION' : 'CASH RECEIPT'}*\n`;
    text += `*Date:* ${new Date(tx.date).toLocaleDateString()}\n`;
    text += `*No:* ${tx.invoiceNumber}\n`;
    text += `*Client Name:* ${tx.clientName}\n`;
    text += `------------------------------------\n\n`;

    tx.items.forEach((item, idx) => {
      text += `*${idx + 1}. ${item.name}*\n`;
      text += `   Qty: ${item.quantity} x $${item.unitPriceUSD.toFixed(2)}\n`;
      if (item.notes) text += `   _Details: ${item.notes}_\n`;
      text += `   Subtotal: *$${item.totalPriceUSD.toFixed(2)} USD*\n\n`;
    });

    text += `------------------------------------\n`;
    text += `*TOTAL (USD):* *$${tx.totalUSD.toFixed(2)}*\n`;
    text += `*TOTAL (ZWL):* *${tx.totalZWL.toLocaleString(undefined, { maximumFractionDigits: 1 })} ZWL*\n`;
    text += `Rate: 1 USD = ${tx.exchangeRate} ZWL\n\n`;

    text += `*Bank Accounts Details (CABS):*\n`;
    text += `• USD: 1130289761\n`;
    text += `• ZWL: 1130289435\n\n`;
    text += `Thank you for your business! Quality printing & stationery.`;

    const encoded = encodeURIComponent(text);
    const defaultShopPhone = businessConfig.phone.replace(/[\s\-\+\(\)]/g, '');
    const defaultFormatted = defaultShopPhone.startsWith('0') ? '263' + defaultShopPhone.slice(1) : defaultShopPhone;
    const cleanPhone = tx.clientPhone ? tx.clientPhone.replace(/\D/g, '') : defaultFormatted;
    return `https://wa.me/${cleanPhone.startsWith('0') ? '263' + cleanPhone.substring(1) : cleanPhone}?text=${encoded}`;
  };

  // Compute Filter logs mapping
  const filteredTransactions = transactions.filter(t => {
    const matchesSearch = t.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          t.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          t.clientPhone.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          t.items.some(i => i.name.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesType = filterType === 'all' || 
                        (filterType === 'sale' && t.type === 'sale' && !t.isVoided) ||
                        (filterType === 'quote' && t.type === 'quote' && !t.isVoided) ||
                        (filterType === 'voided' && t.isVoided);

    return matchesSearch && matchesType;
  });

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs">
        <h2 className="text-xl font-bold font-sans text-gray-900 tracking-tight">Database Invoices & Quotes</h2>
        <p className="text-sm text-gray-500 mt-1">Review ledger transactions, reprint cash receipts, send instant WhatsApp specs, or void sales records (restoring stock).</p>
      </div>

      {/* Filter panel */}
      <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-80">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
            <Search className="w-4 h-4" />
          </span>
          <input 
            type="text" 
            placeholder="Search by invoice number, client info, or lines..." 
            className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-hidden text-gray-800"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Tab logs types */}
        <div className="flex flex-wrap items-center gap-1.5 bg-gray-100 p-1 rounded-lg w-full md:w-auto">
          <button
            onClick={() => setFilterType('all')}
            className={`flex-1 md:flex-none px-3.5 py-1.5 rounded-md text-xs font-bold transition whitespace-nowrap cursor-pointer ${
              filterType === 'all' ? 'bg-[#0b2b40] text-white' : 'text-gray-500'
            }`}
          >
            All Logs ({transactions.length})
          </button>
          <button
            onClick={() => setFilterType('sale')}
            className={`flex-1 md:flex-none px-3.5 py-1.5 rounded-md text-xs font-bold transition whitespace-nowrap cursor-pointer ${
              filterType === 'sale' ? 'bg-emerald-600 text-white' : 'text-gray-500'
            }`}
          >
            Sales ({transactions.filter(t => t.type === 'sale' && !t.isVoided).length})
          </button>
          <button
            onClick={() => setFilterType('quote')}
            className={`flex-1 md:flex-none px-3.5 py-1.5 rounded-md text-xs font-bold transition whitespace-nowrap cursor-pointer ${
              filterType === 'quote' ? 'bg-blue-600 text-white' : 'text-gray-500'
            }`}
          >
            Quotes ({transactions.filter(t => t.type === 'quote' && !t.isVoided).length})
          </button>
          <button
            onClick={() => setFilterType('voided')}
            className={`flex-1 md:flex-none px-3.5 py-1.5 rounded-md text-xs font-bold transition whitespace-nowrap cursor-pointer ${
              filterType === 'voided' ? 'bg-red-600 text-white' : 'text-gray-500'
            }`}
          >
            Voided ({transactions.filter(t => t.isVoided).length})
          </button>
        </div>
      </div>

      {/* Database logs table renders */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {filteredTransactions.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm font-sans divide-y divide-gray-100">
              <thead>
                <tr className="bg-gray-50 text-xs font-semibold text-gray-500 uppercase tracking-wider font-mono">
                  <th className="p-4 rounded-l-lg">Invoice / Date</th>
                  <th className="p-4">Client Contact</th>
                  <th className="p-4">Status / Type</th>
                  <th className="p-4 text-right">USD Gross</th>
                  <th className="p-4 text-right">ZWL Dual Price</th>
                  <th className="p-4 text-center rounded-r-lg">Actions Workspace</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredTransactions.map(tx => {
                  const itemsCount = tx.items.reduce((total, i) => total + i.quantity, 0);

                  return (
                    <tr key={tx.id} className={`hover:bg-gray-50/50 transition ${tx.isVoided ? 'bg-red-50/20 opacity-75' : ''}`}>
                      <td className="p-4">
                        <div className="font-mono font-extrabold text-[#0b2b40] text-xs">
                          {tx.invoiceNumber}
                        </div>
                        <div className="text-xs text-gray-400 font-mono mt-0.5 flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {new Date(tx.date).toLocaleDateString()} • {new Date(tx.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="font-bold text-gray-800">{tx.clientName}</div>
                        {tx.clientPhone ? (
                          <div className="text-xs text-gray-400 font-mono">{tx.clientPhone}</div>
                        ) : (
                          <span className="text-xs text-gray-400 font-medium select-none italic">No phone cataloged</span>
                        )}
                      </td>
                      <td className="p-4">
                        <div className="space-y-1">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${
                            tx.isVoided 
                              ? 'bg-red-100 text-red-900 border border-red-200' 
                              : tx.type === 'sale' 
                                ? 'bg-emerald-50 text-emerald-800 border border-emerald-100' 
                                : 'bg-blue-50 text-blue-800 border border-blue-100'
                          }`}>
                            {tx.isVoided ? 'Voided' : tx.type === 'sale' ? 'Sales Checkout' : 'Quote Sheet'}
                          </span>
                          <span className="text-[10px] text-gray-500 block font-mono pl-1">{itemsCount} units order line</span>
                        </div>
                      </td>
                      <td className="p-4 text-right font-bold font-mono text-gray-800">
                        ${tx.totalUSD.toFixed(2)}
                      </td>
                      <td className="p-4 text-right font-semibold font-mono text-indigo-700">
                        {tx.totalZWL.toLocaleString(undefined, { maximumFractionDigits: 1 })} ZWL
                      </td>
                      <td className="p-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button 
                            onClick={() => setSelectedTxForReceipt(tx)}
                            className="text-xs font-semibold py-1.5 px-3 bg-gray-100 hover:bg-gray-200 text-[#0b2b40] rounded-lg transition border-none cursor-pointer"
                          >
                            View Receipt
                          </button>
                          
                          {tx.type === 'sale' && !tx.isVoided && (
                            <button 
                              onClick={() => handleVoidTransaction(tx)}
                              className="p-1 px-2.5 bg-red-55 hover:bg-red-50 text-red-650 hover:text-red-700 text-xs font-bold border rounded-lg transition cursor-pointer"
                              title="Void Invoice / Restore inventory stock level"
                            >
                              Void
                            </button>
                          )}

                          <button 
                            onClick={() => handleDeleteTransaction(tx.id, tx.invoiceNumber)}
                            className="p-1.5 text-gray-300 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                            title="Delete transaction completely"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-20 text-center text-gray-500 space-y-2">
            <History className="w-12 h-12 text-gray-300 mx-auto" />
            <p className="font-semibold text-gray-700">No matching ledger records</p>
            <p className="text-xs text-gray-400">Try loosening your search keywords or adjust the ledger status tab.</p>
          </div>
        )}
      </div>

      {/* INVOICE MODAL BACKUP VIEW (Copied over from PosSystem overlay) */}
      {selectedTxForReceipt && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white w-full max-w-2xl rounded-2xl overflow-hidden shadow-2xl border border-gray-100 my-8 animate-in fade-in zoom-in-95 duration-250">
            {/* Modal header details */}
            <div className="bg-[#0b2b40] text-white p-5 flex items-center justify-between sticky top-0 z-10 print:hidden">
              <h3 className="font-extrabold text-white text-md font-sans flex items-center gap-2">
                <FileCheck2 className="w-5 h-5" />
                Receipt Vouchers Review • {selectedTxForReceipt.invoiceNumber}
              </h3>
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => window.print()}
                  className="flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white text-xs px-3 py-1.5 rounded-lg border-none cursor-pointer font-semibold transition"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print Receipt / PDF
                </button>
                <a 
                  href={getWhatsAppLink(selectedTxForReceipt)}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 bg-[#25D366] hover:bg-[#1ebd5d] text-white text-xs px-3 py-1.5 rounded-lg border-none cursor-pointer font-semibold transition"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  WhatsApp
                </a>
                <button 
                  onClick={() => setSelectedTxForReceipt(null)}
                  className="text-white hover:text-gray-200 border-none bg-none cursor-pointer p-1"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* RAW PRINTABLE INVOICE SHEET DETAIL AREA */}
            <div id="print-area" className="p-8 space-y-6 font-sans text-gray-800 print:p-0 print:text-black bg-white">
              {/* Vouchers Header branding block */}
              <div className="flex justify-between items-start border-b-2 border-[#0b2b40] pb-6">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <div className="w-10 h-10 rounded-full bg-[#0b2b40] flex items-center justify-center text-white font-extrabold text-md border border-gray-200">
                      SL
                    </div>
                    <span className="text-xl font-extrabold tracking-tight text-[#0b2b40]">SMARTLINK SOLUTIONS</span>
                  </div>
                  <p className="text-[10px] text-gray-400 font-bold uppercase font-mono tracking-wider ml-0.5">
                    {businessConfig.slogan}
                  </p>
                  <p className="text-xs text-gray-500 max-w-sm mt-1">{businessConfig.address}</p>
                </div>

                <div className="text-right space-y-2">
                  <div className={`inline-block px-3 py-1.5 rounded-lg text-xs font-black uppercase font-mono tracking-wider ${
                    selectedTxForReceipt.isVoided 
                      ? 'bg-red-100 text-red-900 border border-red-200' 
                      : selectedTxForReceipt.type === 'sale' 
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-100 border' 
                        : 'bg-blue-50 text-blue-800 border-blue-100 border'
                  }`}>
                    {selectedTxForReceipt.isVoided ? 'Voided Bill' : selectedTxForReceipt.type === 'quote' ? 'Official Quotation' : 'Cash Receipt'}
                  </div>
                  <div className="text-xs text-gray-500 font-mono">
                    <div>*No:* <span className="font-bold text-gray-950">{selectedTxForReceipt.invoiceNumber}</span></div>
                    <div>*Date:* {new Date(selectedTxForReceipt.date).toLocaleDateString()}</div>
                    {!selectedTxForReceipt.isVoided && <div>*Payment Mode:* {selectedTxForReceipt.paymentMethod}</div>}
                  </div>
                </div>
              </div>

              {/* Client specifications lines Customer and SmartLink info */}
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div className="space-y-1 border-r border-gray-100 pr-4">
                  <div className="text-[10px] font-bold text-gray-400 font-mono uppercase">Invoiced Client Recipient</div>
                  <div className="font-extrabold text-gray-900 text-sm mt-0.5">{selectedTxForReceipt.clientName}</div>
                  {selectedTxForReceipt.clientPhone && (
                    <div className="text-gray-500 font-mono">Cell: {selectedTxForReceipt.clientPhone}</div>
                  )}
                </div>

                <div className="space-y-1 pl-4">
                  <div className="text-[10px] font-bold text-gray-400 font-mono uppercase">Voucher Supplier Details</div>
                  <div className="font-bold text-gray-900">SmartLink Solutions Studio</div>
                  <div className="text-gray-500 font-mono">Phone: {businessConfig.phone} | {businessConfig.alternativePhone}</div>
                  <div className="text-gray-550">Email: {businessConfig.email}</div>
                </div>
              </div>

              {/* Items listing table */}
              <div className="border border-gray-200 rounded-xl overflow-hidden">
                <table className="w-full text-left text-xs divide-y divide-gray-200">
                  <thead className="bg-[#0b2b40] text-white">
                    <tr className="font-bold uppercase tracking-wider font-sans">
                      <th className="p-3"># Description of Goods/Services</th>
                      <th className="p-3">Type</th>
                      <th className="p-3 text-center">Qty</th>
                      <th className="p-3 text-right">Unit Price (USD)</th>
                      <th className="p-3 text-right">Total USD</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 font-medium">
                    {selectedTxForReceipt.items.map((item, index) => (
                      <tr key={index} className="hover:bg-gray-50">
                        <td className="p-3">
                          <div className="font-semibold text-gray-900">{item.name}</div>
                          {item.notes && (
                            <div className="text-[10px] text-gray-400 font-medium italic mt-0.5">Note: {item.notes}</div>
                          )}
                        </td>
                        <td className="p-3 capitalize text-[10px] font-semibold text-gray-400 font-mono">{item.type}</td>
                        <td className="p-3 text-center font-bold font-mono text-gray-800">{item.quantity}</td>
                        <td className="p-3 text-right font-mono text-gray-500">${item.unitPriceUSD.toFixed(2)}</td>
                        <td className="p-3 text-right font-bold font-mono text-gray-900">${item.totalPriceUSD.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Bottom memo notes and bank specifications summary */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs border-t border-gray-100 pt-6">
                <div className="space-y-3">
                  {/* Memo */}
                  {selectedTxForReceipt.notes && (
                    <div className="bg-gray-50 p-3 rounded-xl">
                      <span className="font-bold text-gray-500">Invoice Notes / Instructions:</span>
                      <p className="text-gray-650 mt-0.5">{selectedTxForReceipt.notes}</p>
                    </div>
                  )}

                  {/* Standard bank channels */}
                  <div className="p-3 border border-gray-100 rounded-xl space-y-1 bg-gray-50/50">
                    <span className="font-bold text-[#0b2b40] text-xs">Bank Transfer Channels (CABS)</span>
                    <div className="font-mono text-[11px] text-gray-600 space-y-0.5 pt-0.5">
                      <div>• USD Account: <span className="font-bold text-gray-800">1130289761</span></div>
                      <div>• ZWL Account: <span className="font-bold text-gray-800">1130289435</span></div>
                    </div>
                  </div>
                </div>

                {/* Final calculated sums */}
                <div className="bg-[#0b2b40]/5 rounded-xl p-4 border border-[#0b2b40]/10 flex flex-col justify-center space-y-2 font-mono">
                  <div className="flex justify-between font-semibold">
                    <span className="text-gray-400 uppercase font-mono">Subtotal USD:</span>
                    <span className="font-bold text-gray-900">${selectedTxForReceipt.totalUSD.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between font-semibold border-b border-gray-200/50 pb-2">
                    <span className="text-gray-400 uppercase font-mono">VAT Summary:</span>
                    <span className="text-gray-450">Zero-rated</span>
                  </div>
                  <div className="flex justify-between items-baseline pt-1">
                    <span className="text-xs font-bold text-gray-700 uppercase">TOTAL (USD):</span>
                    <span className="text-xl font-black text-[#0b2b40]">${selectedTxForReceipt.totalUSD.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between font-semibold pt-1 text-xs border-t border-gray-200/50">
                    <span className="text-gray-550 uppercase">TOTAL (ZWL):</span>
                    <span className="font-extrabold text-indigo-700">
                      {selectedTxForReceipt.totalZWL.toLocaleString(undefined, { maximumFractionDigits: 1 })} ZWL
                    </span>
                  </div>
                  <div className="text-[10px] text-gray-400 text-right pt-0.5">
                    @ Rate: 1.00 USD = {selectedTxForReceipt.exchangeRate} ZWL
                  </div>
                </div>
              </div>

              {/* Friendly customer guarantees footer */}
              <div className="text-center pt-8 border-t border-gray-100 text-[10px] text-gray-400 leading-relaxed font-mono">
                <p>SmartLink Solutions • Hauna Growth Point • Phone: {businessConfig.phone} {businessConfig.alternativePhone ? `| ${businessConfig.alternativePhone}` : ''}</p>
                <p className="mt-0.5">Thank you for your business! Quality printing & graphics designing solutions in Hauna Growth Point.</p>
              </div>
            </div>

            {/* Modal footer closing actions */}
            <div className="p-4 bg-gray-50 border-t border-gray-100 flex justify-end gap-3 font-sans print:hidden">
              <button 
                onClick={() => setSelectedTxForReceipt(null)}
                className="px-5 py-2 bg-[#0b2b40] hover:bg-[#163a52] text-white text-sm font-bold rounded-xl transition cursor-pointer"
              >
                Close Receipt View
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
