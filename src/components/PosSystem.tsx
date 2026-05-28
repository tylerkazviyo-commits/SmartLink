import React, { useState } from 'react';
import { StationeryItem, ServiceItem, SalesItem, Transaction, BusinessConfig } from '../types';
import { 
  ShoppingCart, 
  Trash2, 
  Plus, 
  Minus, 
  Scan, 
  Printer, 
  Send, 
  X, 
  Check, 
  MessageSquare,
  DollarSign,
  User,
  Phone,
  Layers,
  FileCheck2,
  AlertCircle
} from 'lucide-react';

interface PosSystemProps {
  stationery: StationeryItem[];
  services: ServiceItem[];
  businessConfig: BusinessConfig;
  onCheckout: (tx: Transaction) => void;
  onUpdateStationery: (items: StationeryItem[]) => void;
}

export default function PosSystem({ stationery, services, businessConfig, onCheckout, onUpdateStationery }: PosSystemProps) {
  const [cart, setCart] = useState<SalesItem[]>([]);
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<Transaction['paymentMethod']>('Cash USD');
  const [checkoutType, setCheckoutType] = useState<'sale' | 'quote'>('sale');
  const [customNotes, setCustomNotes] = useState('');
  const [activeCatalogTab, setActiveCatalogTab] = useState<'stationery' | 'services'>('stationery');

  // Completed transaction view receipt modal state
  const [lastTxReceipt, setLastTxReceipt] = useState<Transaction | null>(null);

  // Search input inside POS catalog browser
  const [posSearchQuery, setPosSearchQuery] = useState('');

  // Cart Management
  const addToCart = (type: 'stationery' | 'service', id: string, name: string, price: number, stockLimit?: number) => {
    const existing = cart.find(item => item.itemId === id && item.type === type);

    if (existing) {
      if (type === 'stationery' && stockLimit !== undefined && existing.quantity >= stockLimit) {
        alert(`Warning: Limit reached! Only ${stockLimit} units of ${name} are available in the stationery database.`);
        return;
      }
      const updated = cart.map(item => {
        if (item.itemId === id && item.type === type) {
          const nextQty = item.quantity + 1;
          return {
            ...item,
            quantity: nextQty,
            totalPriceUSD: nextQty * item.unitPriceUSD
          };
        }
        return item;
      });
      setCart(updated);
    } else {
      if (type === 'stationery' && stockLimit !== undefined && stockLimit <= 0) {
        alert(`Warning: ${name} is fully out of stock at this moment.`);
        return;
      }
      const newItem: SalesItem = {
        type,
        itemId: id,
        name,
        quantity: 1,
        unitPriceUSD: price,
        totalPriceUSD: price
      };
      setCart([...cart, newItem]);
    }
  };

  const updateCartQty = (id: string, type: 'stationery' | 'service', delta: number, stockLimit?: number) => {
    const updated = cart.map(item => {
      if (item.itemId === id && item.type === type) {
        const nextQty = item.quantity + delta;
        if (nextQty <= 0) return null;
        if (type === 'stationery' && stockLimit !== undefined && nextQty > stockLimit) {
          alert(`Warning: Only ${stockLimit} units in stock.`);
          return item;
        }
        return {
          ...item,
          quantity: nextQty,
          totalPriceUSD: nextQty * item.unitPriceUSD
        };
      }
      return item;
    }).filter(Boolean) as SalesItem[];

    setCart(updated);
  };

  const updateCartItemNote = (id: string, type: 'stationery' | 'service', notes: string) => {
    setCart(cart.map(item => {
      if (item.itemId === id && item.type === type) {
        return { ...item, notes };
      }
      return item;
    }));
  };

  const updateCartItemPrice = (id: string, type: 'stationery' | 'service', customPrice: number) => {
    setCart(cart.map(item => {
      if (item.itemId === id && item.type === type) {
        return { 
          ...item, 
          unitPriceUSD: customPrice,
          totalPriceUSD: item.quantity * customPrice
        };
      }
      return item;
    }));
  };

  const removeFromCart = (id: string, type: 'stationery' | 'service') => {
    setCart(cart.filter(item => !(item.itemId === id && item.type === type)));
  };

  // Sums calculations
  const totalUSD = cart.reduce((acc, curr) => acc + curr.totalPriceUSD, 0);
  const totalZWL = totalUSD * businessConfig.exchangeRate;

  // Checkout submission
  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) {
      alert("Error: Shopping cart is empty.");
      return;
    }

    // Verify stock availability if checkout type is 'sale'
    if (checkoutType === 'sale') {
      for (const item of cart) {
        if (item.type === 'stationery') {
          const dbItem = stationery.find(p => p.id === item.itemId);
          if (dbItem && dbItem.stock < item.quantity) {
            alert(`Stock allocation error: Not enough stock of ${item.name}. Available: ${dbItem.stock}, Request: ${item.quantity}.`);
            return;
          }
        }
      }

      // Deduct stock limits in Database
      const updatedStationery = stationery.map(p => {
        const cartItem = cart.find(c => c.itemId === p.id && c.type === 'stationery');
        if (cartItem) {
          return { ...p, stock: Math.max(0, p.stock - cartItem.quantity) };
        }
        return p;
      });
      onUpdateStationery(updatedStationery);
    }

    // Generate Transaction Record
    const txNumber = "SL-" + new Date().getFullYear() + "-" + Math.floor(1000 + Math.random() * 9000);
    const newTx: Transaction = {
      id: "tx-" + Date.now(),
      invoiceNumber: txNumber,
      date: new Date().toISOString(),
      clientName: clientName.trim() || "Walk-in Customer",
      clientPhone: clientPhone.trim(),
      items: cart,
      type: checkoutType,
      exchangeRate: businessConfig.exchangeRate,
      paymentMethod: checkoutType === 'quote' ? 'Cash USD' : paymentMethod,
      totalUSD,
      totalZWL,
      notes: customNotes.trim()
    };

    onCheckout(newTx);
    setLastTxReceipt(newTx); // Launch Printable Receipt Overlay!

    // ClearPOS State variables
    setCart([]);
    setClientName('');
    setClientPhone('');
    setCustomNotes('');
  };

  // Generate WhatsApp text details URL for instant quotes / delivery confirmations
  const constructWhatsAppLink = (tx: Transaction) => {
    const isQuote = tx.type === 'quote';
    const defaultShopPhone = businessConfig.phone.replace(/[\s\-\+\(\)]/g, '');
    const defaultFormatted = defaultShopPhone.startsWith('0') ? '263' + defaultShopPhone.slice(1) : defaultShopPhone;
    const cleanPhone = tx.clientPhone.replace(/\D/g, '') || defaultFormatted;
    
    let text = `*SMARTLINK SOLUTIONS* 📄\n_Give & Blessed | Hauna Growth Point_\n\n`;
    text += `*${isQuote ? 'FORMAL QUOTATION' : 'CASH RECEIPT'}*\n`;
    text += `*Date:* ${new Date(tx.date).toLocaleDateString()}\n`;
    text += `*No:* ${tx.invoiceNumber}\n`;
    text += `*Client Name:* ${tx.clientName}\n`;
    text += `------------------------------------\n\n`;

    tx.items.forEach((item, index) => {
      text += `*${index + 1}. ${item.name}*\n`;
      text += `   Qty: ${item.quantity} x $${item.unitPriceUSD.toFixed(2)}\n`;
      if (item.notes) text += `   _Details: ${item.notes}_\n`;
      text += `   Subtotal: *$${item.totalPriceUSD.toFixed(2)} USD*\n\n`;
    });

    text += `------------------------------------\n`;
    text += `*TOTAL (USD):* *$${tx.totalUSD.toFixed(2)}*\n`;
    text += `*TOTAL (ZWL):* *${tx.totalZWL.toLocaleString(undefined, { maximumFractionDigits: 1 })} ZWL*\n`;
    text += `Rate: 1 USD = ${tx.exchangeRate} ZWL\n\n`;

    if (!isQuote) {
      text += `*Payment Mode:* ${tx.paymentMethod}\n`;
    }

    if (tx.notes) {
      text += `*Memo:* ${tx.notes}\n\n`;
    }

    text += `*Bank Accounts Details (CABS):*\n`;
    text += `• USD: 1130289761\n`;
    text += `• ZWL: 1130289435\n\n`;
    text += `Thank you for doing business with SmartLink Solutions! Quality prints, stationery & creative solutions.`;

    const encoded = encodeURIComponent(text);
    return `https://wa.me/${cleanPhone.startsWith('0') ? '263' + cleanPhone.substring(1) : cleanPhone}?text=${encoded}`;
  };

  // Filter Catalog
  const filteredStationery = stationery.filter(p => 
    p.name.toLowerCase().includes(posSearchQuery.toLowerCase()) ||
    p.category.toLowerCase().includes(posSearchQuery.toLowerCase())
  );

  const filteredServices = services.filter(s => 
    s.name.toLowerCase().includes(posSearchQuery.toLowerCase()) ||
    s.category.toLowerCase().includes(posSearchQuery.toLowerCase())
  );

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 font-sans">
      {/* LEFT COLUMN: Catalog Browser grid */}
      <div className="xl:col-span-2 space-y-4">
        {/* Navigation catalog tabs and search line */}
        <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="flex gap-1.5 bg-gray-100 p-1 rounded-lg w-full sm:w-auto">
            <button
              onClick={() => setActiveCatalogTab('stationery')}
              className={`flex-1 sm:flex-none px-4 py-2 rounded-md text-xs font-bold uppercase transition tracking-wider whitespace-nowrap cursor-pointer ${
                activeCatalogTab === 'stationery' ? 'bg-[#0b2b40] text-white' : 'text-gray-500 hover:text-gray-950'
              }`}
            >
              Stationery Supplies
            </button>
            <button
              onClick={() => setActiveCatalogTab('services')}
              className={`flex-1 sm:flex-none px-4 py-2 rounded-md text-xs font-bold uppercase transition tracking-wider whitespace-nowrap cursor-pointer ${
                activeCatalogTab === 'services' ? 'bg-[#0b2b40] text-white' : 'text-gray-500 hover:text-gray-950'
              }`}
            >
              Services List
            </button>
          </div>

          <div className="relative w-full sm:w-64">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
              <Scan className="w-4 h-4" />
            </span>
            <input 
              type="text" 
              placeholder={`Search ${activeCatalogTab === 'stationery' ? 'stationery...' : 'services...'}`}
              value={posSearchQuery}
              onChange={(e) => setPosSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-hidden"
            />
          </div>
        </div>

        {/* Catalog items scroll grid rendering */}
        <div className="max-h-[60vh] overflow-y-auto pr-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {activeCatalogTab === 'stationery' ? (
            filteredStationery.map(item => {
              const outOfStock = item.stock <= 0;
              const isLow = item.stock <= item.minStock;

              return (
                <div 
                  key={item.id} 
                  className={`bg-white rounded-xl border p-4 space-y-3 cursor-pointer select-none transition ${
                    outOfStock 
                      ? 'border-gray-100 opacity-60' 
                      : 'border-gray-200 hover:border-[#0b2b40] hover:shadow-xs'
                  }`}
                  onClick={() => !outOfStock && addToCart('stationery', item.id, item.name, item.priceUSD, item.stock)}
                >
                  <div className="space-y-1">
                    <span className="text-[9px] font-bold font-mono text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded-sm uppercase tracking-wider">
                      {item.category}
                    </span>
                    <h4 className="font-bold text-gray-800 text-sm leading-tight line-clamp-1">{item.name}</h4>
                    <p className="text-[10px] text-gray-400 line-clamp-2">{item.desc}</p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-gray-50">
                    <span className="font-mono text-xs font-bold text-gray-900">${item.priceUSD.toFixed(2)}</span>
                    <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                      outOfStock 
                        ? 'bg-red-100 text-red-600' 
                        : isLow 
                          ? 'bg-amber-100 text-amber-700' 
                          : 'bg-emerald-100 text-emerald-800'
                    }`}>
                      {outOfStock ? 'Sold Out' : `${item.stock} left`}
                    </span>
                  </div>
                </div>
              );
            })
          ) : (
            filteredServices.map(srv => {
              return (
                <div 
                  key={srv.id} 
                  className="bg-white rounded-xl border border-gray-200 p-4 space-y-3 cursor-pointer select-none hover:border-[#0b2b40] hover:shadow-xs transition"
                  onClick={() => addToCart('service', srv.id, srv.name, srv.defaultPriceUSD || 1.00)}
                >
                  <div className="space-y-1">
                    <span className="text-[9px] font-mono font-bold text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded-sm uppercase tracking-wider">
                      {srv.category}
                    </span>
                    <h4 className="font-bold text-[#0b2b40] text-sm leading-tight line-clamp-1">{srv.name}</h4>
                    <p className="text-[10px] text-gray-400 line-clamp-2">{srv.shortDesc}</p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-gray-50 text-xs">
                    <span className="text-gray-400">Default Price Rate</span>
                    <span className="font-mono font-bold text-gray-900">${(srv.defaultPriceUSD || 0).toFixed(2)}</span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* RIGHT COLUMN: Interactive Checkout Register Cart Panel */}
      <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-md flex flex-col justify-between min-h-[550px]">
        <div>
          {/* Cart Header block */}
          <div className="flex items-center justify-between pb-3 border-b border-gray-100">
            <h3 className="font-bold text-gray-900 flex items-center gap-1.5">
              <ShoppingCart className="w-5 h-5 text-[#0b2b40]" />
              Client Order Desk
            </h3>
            <span className="text-xs bg-[#0b2b40] text-white font-mono font-semibold px-2.5 py-1 rounded-full">
              {cart.length} lines
            </span>
          </div>

          {/* Cart list layout render */}
          {cart.length > 0 ? (
            <div className="space-y-3 divide-y divide-gray-100 max-h-[250px] overflow-y-auto pr-1">
              {cart.map((item, index) => {
                const isStationery = item.type === 'stationery';
                const dbProduct = isStationery ? stationery.find(p => p.id === item.itemId) : null;
                const stockLimit = dbProduct ? dbProduct.stock : undefined;

                return (
                  <div key={`${item.type}-${item.itemId}`} className={`pt-3 space-y-2 ${index === 0 && 'pt-1'}`}>
                    <div className="flex items-start justify-between">
                      <div className="max-w-[70%]">
                        <div className="font-semibold text-[#0b2b40] text-xs leading-tight line-clamp-2">{item.name}</div>
                        <span className="text-[9px] font-bold text-gray-400 uppercase font-mono tracking-wider bg-gray-50 px-1.5 py-0.5 rounded-sm inline-block mt-0.5">
                          {item.type}
                        </span>
                      </div>
                      <button 
                        onClick={() => removeFromCart(item.itemId, item.type)}
                        className="text-gray-300 hover:text-red-500 p-1 border-none cursor-pointer"
                        title="Delete line"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between text-xs pt-1">
                      {/* Qty edit keys */}
                      <div className="flex items-center gap-1.5 bg-gray-100 rounded-md p-0.5">
                        <button 
                          onClick={() => updateCartQty(item.itemId, item.type, -1, stockLimit)} 
                          className="p-1 hover:bg-white text-gray-500 rounded-sm cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="font-mono font-bold text-gray-800 text-xs px-1.5">{item.quantity}</span>
                        <button 
                          onClick={() => updateCartQty(item.itemId, item.type, 1, stockLimit)} 
                          className="p-1 hover:bg-white text-gray-500 rounded-sm cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      {/* Customized pricing and total displays */}
                      <div className="flex items-center gap-2">
                        {/* Custom price inputs for services primarily */}
                        <div className="flex items-center gap-1 font-mono">
                          <span className="text-gray-400 font-semibold">$</span>
                          <input 
                            type="number" 
                            step="0.01"
                            className="w-12 px-1 text-right bg-gray-50 border border-gray-200 rounded-sm text-xs font-bold focus:outline-hidden text-gray-800"
                            value={item.unitPriceUSD}
                            onChange={(e) => updateCartItemPrice(item.itemId, item.type, parseFloat(e.target.value) || 0)}
                          />
                        </div>
                        <span className="text-xs font-mono font-bold text-gray-800">${item.totalPriceUSD.toFixed(2)}</span>
                      </div>
                    </div>

                    {/* Single line optional details (shirt sizes, colors etc) */}
                    <input 
                      type="text" 
                      placeholder="Add line specifications (color, dimensions, custom requests)..."
                      className="w-full text-[10px] px-2 py-1 bg-gray-50 border border-gray-200 rounded-md text-gray-600 focus:outline-hidden"
                      value={item.notes || ''}
                      onChange={(e) => updateCartItemNote(item.itemId, item.type, e.target.value)}
                    />
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-20 text-center text-sm text-gray-400 space-y-2">
              <Layers className="w-10 h-10 text-gray-300 mx-auto" />
              <p className="font-semibold text-gray-600">POS cart is empty</p>
              <p className="text-xs text-gray-400 px-6">Click on stationery blocks or services list to compile customer itemizations.</p>
            </div>
          )}
        </div>

        {/* Totals Summary and Payment Selection Form */}
        <form onSubmit={handleCheckoutSubmit} className="pt-4 border-t border-gray-100 space-y-3 font-sans">
          {/* Invoiced Type selection */}
          <div className="grid grid-cols-2 gap-2 bg-gray-100 p-1 rounded-lg">
            <button
              type="button"
              onClick={() => setCheckoutType('sale')}
              className={`py-1.5 rounded-md text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                checkoutType === 'sale' ? 'bg-white text-emerald-800 shadow-xs' : 'text-gray-500'
              }`}
            >
              Log Sales Receipt
            </button>
            <button
              type="button"
              onClick={() => setCheckoutType('quote')}
              className={`py-1.5 rounded-md text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                checkoutType === 'quote' ? 'bg-white text-blue-700 shadow-xs' : 'text-gray-500'
              }`}
            >
              Generate Quote
            </button>
          </div>

          {/* Customer Details info block */}
          <div className="space-y-2">
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-2.5 text-gray-400">
                <User className="w-3.5 h-3.5" />
              </span>
              <input 
                type="text" 
                placeholder="Client Name (e.g. Hauna High School)"
                className="w-full pl-8 pr-3 py-1.5 border border-gray-200 bg-gray-50 text-xs rounded-lg focus:outline-hidden"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
              />
            </div>

            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-2.5 text-gray-400">
                <Phone className="w-3.5 h-3.5" />
              </span>
              <input 
                type="text" 
                placeholder="Client WhatsApp Cell Phone ... (Optional)"
                className="w-full pl-8 pr-3 py-1.5 border border-gray-200 bg-gray-50 text-xs rounded-lg focus:outline-hidden"
                value={clientPhone}
                onChange={(e) => setClientPhone(e.target.value)}
              />
            </div>
          </div>

          {/* Sale details selection */}
          {checkoutType === 'sale' && (
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-400 uppercase font-mono">Payment Mode</label>
              <select
                className="w-full px-2.5 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs font-bold text-gray-700 focus:outline-hidden"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as any)}
              >
                <option value="Cash USD">Cash USD</option>
                <option value="EcoCash">EcoCash / Mobile ZWL</option>
                <option value="Swipe ZWL">Swipe ZWL</option>
                <option value="Bank Transfer">Bank Transfer (CABS)</option>
                <option value="Other">Other / Mixed</option>
              </select>
            </div>
          )}

          {/* Memo notes input */}
          <input 
            type="text" 
            placeholder="Add invoice message memo, terms, or reference..."
            value={customNotes}
            onChange={(e) => setCustomNotes(e.target.value)}
            className="w-full text-xs px-3 py-1.5 border border-gray-200 bg-gray-50 rounded-lg focus:outline-hidden"
          />

          {/* Final Summary price blocks */}
          <div className="bg-gray-50 p-3.5 rounded-xl border border-gray-100 space-y-1 font-sans">
            <div className="flex items-center justify-between text-xs text-gray-400 font-semibold font-mono">
              <span>USD Base Code</span>
              <span className="text-gray-900 font-bold font-mono text-sm">${totalUSD.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between text-xs text-gray-400 font-semibold font-mono">
              <span>ZWL Conv. Equivalent</span>
              <span className="text-indigo-700 font-extrabold font-mono text-sm">
                {totalZWL.toLocaleString(undefined, { maximumFractionDigits: 1 })} ZWL
              </span>
            </div>
          </div>

          {/* Big Checkout buttons */}
          <button
            type="submit"
            disabled={cart.length === 0}
            className={`w-full py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition cursor-pointer ${
              cart.length === 0 
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                : checkoutType === 'sale' 
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs' 
                  : 'bg-blue-600 hover:bg-[#0b2b40] text-white shadow-xs'
            }`}
          >
            <Check className="w-4 h-4" />
            {checkoutType === 'sale' ? 'Process Payment' : 'Build Quote Document'}
          </button>
        </form>
      </div>

      {/* RENDER INVOICE RECEIPT MODAL overlay */}
      {lastTxReceipt && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white w-full max-w-2xl rounded-2xl overflow-hidden shadow-2xl border border-gray-100 my-8 animate-in fade-in zoom-in-95 duration-250">
            {/* Modal header actions */}
            <div className="bg-[#0b2b40] text-white p-5 flex items-center justify-between sticky top-0 z-10 print:hidden">
              <h3 className="font-extrabold text-white text-md tracking-tight font-sans flex items-center gap-2">
                <FileCheck2 className="w-5 h-5" />
                Receipt Vouchers Builder
              </h3>
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => window.print()}
                  className="flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white text-xs px-3 py-1.5 rounded-lg border-none cursor-pointer font-semibold transition"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print Receipt / Save PDF
                </button>
                <a 
                  href={constructWhatsAppLink(lastTxReceipt)}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 bg-[#25D366] hover:bg-[#1ebd5d] text-white text-xs px-3 py-1.5 rounded-lg border-none cursor-pointer font-semibold transition"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  Send to Client WhatsApp
                </a>
                <button 
                  onClick={() => setLastTxReceipt(null)}
                  className="text-white hover:text-gray-200 border-none bg-none cursor-pointer p-1"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* RAW PRINTABLE INVOICE SHEET AREA */}
            <div id="print-area" className="p-8 space-y-6 font-sans text-gray-800 print:p-0 print:text-black bg-white">
              {/* Vouchers Header branding block */}
              <div className="flex justify-between items-start border-b-2 border-[#0b2b40] pb-6">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <div className="w-10 h-10 rounded-full bg-[#0b2b40] flex items-center justify-center text-white font-extrabold text-md border border-gray-200">
                      SL
                    </div>
                    <h1 className="text-xl font-extrabold tracking-tight text-[#0b2b40]">SMARTLINK SOLUTIONS</h1>
                  </div>
                  <p className="text-[10px] text-gray-400 font-bold uppercase font-mono tracking-wider ml-0.5">
                    {businessConfig.slogan}
                  </p>
                  <p className="text-xs text-gray-500 max-w-sm mt-2">{businessConfig.address}</p>
                </div>

                <div className="text-right space-y-2">
                  <div className={`inline-block px-3 py-1.5 rounded-lg text-xs font-black uppercase font-mono tracking-wider ${
                    lastTxReceipt.type === 'sale' ? 'bg-emerald-50 text-emerald-800 border-emerald-100 border' : 'bg-blue-50 text-blue-800 border-blue-100 border'
                  }`}>
                    {lastTxReceipt.type === 'quote' ? 'Official Quotation' : 'Cash Receipt'}
                  </div>
                  <div className="text-xs text-gray-500 font-mono">
                    <div>*No:* <span className="font-bold text-gray-900">{lastTxReceipt.invoiceNumber}</span></div>
                    <div>*Date:* {new Date(lastTxReceipt.date).toLocaleDateString()}</div>
                    {!lastTxReceipt.isVoided && <div>*Payment Mode:* {lastTxReceipt.paymentMethod}</div>}
                  </div>
                </div>
              </div>

              {/* Client specifications lines */}
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div className="space-y-1 border-r border-gray-100 pr-4">
                  <div className="text-[10px] font-bold text-gray-400 font-mono uppercase">Invoiced Client Recipient</div>
                  <div className="font-extrabold text-[#0b2b40] text-sm mt-0.5">{lastTxReceipt.clientName}</div>
                  {lastTxReceipt.clientPhone && (
                    <div className="text-gray-500 font-mono">Cell: {lastTxReceipt.clientPhone}</div>
                  )}
                </div>

                <div className="space-y-1 pl-4">
                  <div className="text-[10px] font-bold text-gray-400 font-mono uppercase">Voucher Supplier Details</div>
                  <div className="font-bold text-gray-900">SmartLink Solutions Studio</div>
                  <div className="text-gray-500 font-mono">Phone: {businessConfig.phone} | {businessConfig.alternativePhone}</div>
                  <div className="text-gray-500">Email: {businessConfig.email}</div>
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
                  <tbody className="divide-y divide-gray-100">
                    {lastTxReceipt.items.map((item, index) => (
                      <tr key={index} className="hover:bg-gray-50">
                        <td className="p-3">
                          <div className="font-extrabold text-gray-900">{item.name}</div>
                          {item.notes && (
                            <div className="text-[10px] text-gray-500 font-medium italic mt-0.5">Note: {item.notes}</div>
                          )}
                        </td>
                        <td className="p-3 capitalize text-[10px] font-semibold text-gray-400 font-mono">{item.type}</td>
                        <td className="p-3 text-center font-bold font-mono text-gray-850">{item.quantity}</td>
                        <td className="p-3 text-right font-mono text-gray-550">${item.unitPriceUSD.toFixed(2)}</td>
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
                  {lastTxReceipt.notes && (
                    <div className="bg-gray-50 p-3 rounded-xl">
                      <span className="font-bold text-gray-500">Invoice Notes / Instructions:</span>
                      <p className="text-gray-600 mt-0.5">{lastTxReceipt.notes}</p>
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
                    <span className="text-gray-500 uppercase">Subtotal USD:</span>
                    <span className="font-bold text-gray-900">${lastTxReceipt.totalUSD.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between font-semibold border-b border-gray-200/50 pb-2">
                    <span className="text-gray-500 uppercase">VAT Summary:</span>
                    <span className="text-gray-400">Zero-rated</span>
                  </div>
                  <div className="flex justify-between items-baseline pt-1">
                    <span className="text-xs font-bold text-gray-700 uppercase">TOTAL (USD):</span>
                    <span className="text-xl font-black text-[#0b2b40]">${lastTxReceipt.totalUSD.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between font-semibold pt-1 text-xs border-t border-gray-200/50">
                    <span className="text-gray-500 uppercase">TOTAL (ZWL):</span>
                    <span className="font-extrabold text-indigo-700">
                      {lastTxReceipt.totalZWL.toLocaleString(undefined, { maximumFractionDigits: 1 })} ZWL
                    </span>
                  </div>
                  <div className="text-[10px] text-gray-400 text-right pt-0.5">
                    @ Rate: 1.00 USD = {lastTxReceipt.exchangeRate} ZWL
                  </div>
                </div>
              </div>

              {/* Friendly customer guarantees footer */}
              <div className="text-center pt-8 border-t border-gray-100 text-[10px] text-gray-400 leading-relaxed font-mono">
                <p>SmartLink Solutions • Hauna Growth Point • Phone: {businessConfig.phone} {businessConfig.alternativePhone ? `| ${businessConfig.alternativePhone}` : ''}</p>
                <p className="mt-0.5">Thank you for your business! Quality printing & graphics designing solutions in Hauna Growth Point.</p>
              </div>
            </div>
            
            {/* Vouchers Modal footer actions */}
            <div className="p-4 bg-gray-50 border-t border-gray-100 flex justify-end gap-3 font-sans print:hidden">
              <button 
                onClick={() => setLastTxReceipt(null)}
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
