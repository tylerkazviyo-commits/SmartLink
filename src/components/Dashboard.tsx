import { useState } from 'react';
import { StationeryItem, ServiceItem, Transaction } from '../types';
import { 
  TrendingUp, 
  ShoppingBag, 
  Settings, 
  Layers, 
  AlertTriangle, 
  Clock, 
  ArrowUpRight, 
  Activity, 
  CheckCircle, 
  DollarSign, 
  RotateCcw,
  PlusCircle, 
  BookOpen
} from 'lucide-react';

interface DashboardProps {
  stationery: StationeryItem[];
  services: ServiceItem[];
  transactions: Transaction[];
  exchangeRate: number;
  onNavigate: (tab: string) => void;
}

export default function Dashboard({ stationery, services, transactions, exchangeRate, onNavigate }: DashboardProps) {
  // Low Stock Items
  const lowStockItems = stationery.filter(item => item.stock <= item.minStock);
  const lowStockCount = lowStockItems.length;

  // Active Sales Count
  const liveSales = transactions.filter(t => t.type === 'sale' && !t.isVoided);
  const quoteCount = transactions.filter(t => t.type === 'quote' && !t.isVoided).length;

  // Calculatings
  const totalSalesUSD = liveSales.reduce((acc, curr) => acc + curr.totalUSD, 0);
  const totalSalesZWL = liveSales.reduce((acc, curr) => acc + curr.totalZWL, 0);

  // Category counts
  const categoryCountMap = stationery.reduce((acc, curr) => {
    acc[curr.category] = (acc[curr.category] || 0) + curr.stock;
    return acc;
  }, {} as Record<string, number>);

  const categories = Object.keys(categoryCountMap);
  const maxStockCount = Math.max(...Object.values(categoryCountMap), 1);

  // Recents List
  const recentTransactions = [...transactions]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Intro Greetings Bar */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between bg-white p-6 rounded-2xl border border-gray-100 shadow-xs">
        <div>
          <h2 className="text-xl font-bold font-sans text-gray-900 tracking-tight">Enterprise Overview</h2>
          <p className="text-sm text-gray-500 mt-1">SmartLink Solutions (TK Printerz) • Offline Database System</p>
        </div>
        <div className="mt-4 md:mt-0 flex gap-3">
          <button 
            onClick={() => onNavigate('pos')}
            className="flex items-center gap-2 bg-[#0b2b40] hover:bg-[#163a52] text-white px-4 py-2 rounded-xl text-sm font-semibold transition"
          >
            <PlusCircle className="w-4 h-4" />
            New POS Checkout / Quote
          </button>
        </div>
      </div>

      {/* Grid of Key Stats Indicators */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Sales USD Card */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider font-mono">Gross Sales Revenue</span>
            <div className="text-2xl font-bold font-sans text-gray-900 mt-1">${totalSalesUSD.toFixed(2)}</div>
            <span className="text-xs font-medium text-emerald-600 flex items-center gap-0.5 mt-1.5">
              <TrendingUp className="w-3.5 h-3.5" />
              USD Base Currency
            </span>
          </div>
          <div className="p-3 bg-emerald-50 rounded-xl text-emerald-600">
            <DollarSign className="w-6 h-6" />
          </div>
        </div>

        {/* Total ZWL conversion */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider font-mono">ZWL Combined Equivalent</span>
            <div className="text-2xl font-bold font-sans text-gray-900 mt-1">{totalSalesZWL.toLocaleString(undefined, { maximumFractionDigits: 1 })}</div>
            <span className="text-xs font-medium text-gray-500 mt-2 block">
              @ 1 USD = {exchangeRate} ZWL Rate
            </span>
          </div>
          <div className="p-3 bg-indigo-50 rounded-xl text-indigo-600">
            <Activity className="w-6 h-6" />
          </div>
        </div>

        {/* Total Orders / Quotes */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider font-mono">Activity Count</span>
            <div className="text-2xl font-bold font-sans text-gray-900 mt-1">{liveSales.length} Sales</div>
            <span className="text-xs font-medium text-indigo-600 flex items-center gap-0.5 mt-1.5">
              <CheckCircle className="w-3.5 h-3.5" />
              {quoteCount} Pending WhatsApp Quotes
            </span>
          </div>
          <div className="p-3 bg-blue-50 rounded-xl text-blue-600">
            <ShoppingBag className="w-6 h-6" />
          </div>
        </div>

        {/* Low Stock Watch */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider font-mono">Inventory Warnings</span>
            <div className={`text-2xl font-bold font-sans mt-1 ${lowStockCount > 0 ? 'text-amber-600' : 'text-gray-900'}`}>{lowStockCount} Items</div>
            <span className="text-xs font-medium text-amber-600 flex items-center gap-0.5 mt-1.5">
              {lowStockCount > 0 ? (
                <>
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Requires immediate restocking
                </>
              ) : (
                <>
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                  Stock levels healthy
                </>
              )}
            </span>
          </div>
          <div className={`p-3 rounded-xl ${lowStockCount > 0 ? 'bg-amber-50 text-amber-600' : 'bg-gray-50 text-gray-400'}`}>
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Charts Bento Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Visual pure SVG representation for Stationery categories */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-gray-900 tracking-tight text-base flex items-center gap-2">
              <Layers className="text-[#0b2b40] w-5 h-5" />
              Stock Item Distribution count
            </h3>
            <span className="text-xs font-mono bg-gray-100 px-2.5 py-1 rounded-md text-gray-500">Inventory breakdown</span>
          </div>

          <div className="space-y-3 pt-2">
            {categories.map((cat) => {
              const val = categoryCountMap[cat];
              const pct = (val / maxStockCount) * 100;
              return (
                <div key={cat} className="space-y-1">
                  <div className="flex items-center justify-between text-xs text-gray-600 font-medium font-sans">
                    <span className="font-semibold text-gray-700">{cat}</span>
                    <span className="font-mono text-gray-500">{val} units in stock</span>
                  </div>
                  <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden">
                    <div 
                      className="bg-[#0b2b40] h-full rounded-full transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-3 gap-3 pt-4 border-t border-gray-100 font-sans text-center">
            <div className="p-2.5 bg-gray-50 rounded-xl">
              <div className="text-xs text-gray-400 font-medium uppercase font-mono">Catalog Count</div>
              <div className="text-lg font-bold text-gray-800 mt-0.5">{stationery.length}</div>
            </div>
            <div className="p-2.5 bg-gray-50 rounded-xl">
              <div className="text-xs text-gray-400 font-medium uppercase font-mono">Total Stock Volume</div>
              <div className="text-lg font-bold text-gray-800 mt-0.5">
                {stationery.reduce((acc, curr) => acc + curr.stock, 0)}
              </div>
            </div>
            <div className="p-2.5 bg-gray-50 rounded-xl">
              <div className="text-xs text-gray-400 font-medium uppercase font-mono">Services Offered</div>
              <div className="text-lg font-bold text-gray-800 mt-0.5">{services.length}</div>
            </div>
          </div>
        </div>

        {/* Low Stock Quick Watch Panel */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-gray-900 tracking-tight text-base flex items-center gap-2">
                <AlertTriangle className="text-amber-500 w-5 h-5" />
                Critical Low Stock
              </h3>
              <button 
                onClick={() => onNavigate('inventory')}
                className="text-xs font-semibold text-[#0b2b40] hover:underline"
              >
                Go to Inventory
              </button>
            </div>

            {lowStockCount > 0 ? (
              <div className="divide-y divide-gray-100 max-h-64 overflow-y-auto pr-1">
                {lowStockItems.map(item => (
                  <div key={item.id} className="py-2.5 flex items-center justify-between text-sm">
                    <div>
                      <div className="font-semibold text-gray-800">{item.name}</div>
                      <span className="text-xs text-gray-400 font-mono">Limit: {item.minStock} Units</span>
                    </div>
                    <div className="text-right">
                      <div className="font-mono font-bold text-red-500">{item.stock} left</div>
                      <span className="text-[10px] font-semibold text-gray-400 font-mono bg-red-50 px-1.5 py-0.5 rounded-sm block mt-0.5">Restock</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-12 text-center text-sm text-gray-500 space-y-2">
                <CheckCircle className="w-10 h-10 text-emerald-500 mx-auto" />
                <p className="font-medium text-gray-700">Perfect Stationery Levels!</p>
                <p className="text-xs text-gray-400 px-4">All stationery inventory has quantities exceeding reorder targets.</p>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-gray-100">
            <div className="flex items-center justify-between text-xs text-gray-500">
              <span className="font-semibold">Need custom additions?</span>
              <button 
                onClick={() => onNavigate('inventory')} 
                className="text-xs py-1 px-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-lg transition"
              >
                + Add Item
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Recent sales and transactions log */}
      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-gray-900 tracking-tight text-base flex items-center gap-2">
            <Clock className="text-gray-500 w-5 h-5" />
            Recent Database Actions
          </h3>
          <button 
            onClick={() => onNavigate('logs')}
            className="text-xs font-semibold text-[#0b2b40] hover:underline"
          >
            All Transactions
          </button>
        </div>

        {recentTransactions.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm font-sans divide-y divide-gray-100">
              <thead>
                <tr className="text-xs font-semibold text-gray-400 uppercase tracking-wider font-mono bg-gray-50">
                  <th className="p-3 rounded-l-lg">Invoice No</th>
                  <th className="p-3">Client</th>
                  <th className="p-3">Type</th>
                  <th className="p-3">Quantity Summary</th>
                  <th className="p-3">USD Amount</th>
                  <th className="p-3 rounded-r-lg">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {recentTransactions.map(t => (
                  <tr key={t.id} className="hover:bg-gray-50/50 transition">
                    <td className="p-3 font-mono font-bold text-gray-700 text-xs">
                      {t.invoiceNumber}
                      {t.isVoided && (
                        <span className="ml-2 text-[9px] bg-red-100 text-red-600 px-1.5 py-0.5 rounded-sm uppercase tracking-wider font-mono">
                          Void
                        </span>
                      )}
                    </td>
                    <td className="p-3">
                      <div className="font-semibold text-gray-800">{t.clientName || 'Walk-in Client'}</div>
                      <span className="text-xs text-gray-400 font-mono">{t.clientPhone || 'No Phone'}</span>
                    </td>
                    <td className="p-3">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${
                        t.type === 'sale' ? 'bg-emerald-50 text-emerald-700' : 'bg-blue-50 text-blue-700'
                      }`}>
                        {t.type === 'sale' ? 'Sale / Receipt' : 'Draft Quote'}
                      </span>
                    </td>
                    <td className="p-3 text-xs text-gray-500 font-medium">
                      {t.items.reduce((total, i) => total + i.quantity, 0)} units in {t.items.length} lines
                    </td>
                    <td className="p-3 font-semibold font-mono text-gray-800">
                      ${t.totalUSD.toFixed(2)}
                    </td>
                    <td className="p-3 font-mono text-xs text-gray-400">
                      {new Date(t.date).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-8 text-center text-sm text-gray-400 space-y-1">
            <p className="font-medium text-gray-600">No transactions recorded yet.</p>
            <p className="text-xs px-12">Click the Pos tab & log your first customer transaction or create a customized quote!</p>
          </div>
        )}
      </div>
    </div>
  );
}
