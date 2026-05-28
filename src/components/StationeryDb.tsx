import React, { useState } from 'react';
import { StationeryItem } from '../types';
import { 
  Plus, 
  Search, 
  Trash2, 
  Edit3, 
  AlertTriangle, 
  X, 
  Check, 
  Filter, 
  ChevronDown, 
  ArrowUpDown,
  Archive,
  BookOpen
} from 'lucide-react';

interface StationeryDbProps {
  stationery: StationeryItem[];
  exchangeRate: number;
  onUpdateStationery: (newItems: StationeryItem[]) => void;
}

export default function StationeryDb({ stationery, exchangeRate, onUpdateStationery }: StationeryDbProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [filterLowStock, setFilterLowStock] = useState(false);
  const [editingItem, setEditingItem] = useState<StationeryItem | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  // Form states
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState('Paper');
  const [formDesc, setFormDesc] = useState('');
  const [formPrice, setFormPrice] = useState(1.00);
  const [formStock, setFormStock] = useState(50);
  const [formMinStock, setFormMinStock] = useState(10);

  // Categories list
  const categoriesList = ['All', ...Array.from(new Set(stationery.map(item => item.category)))];

  // Quick updates
  const handleStockAdj = (id: string, qty: number) => {
    const updated = stationery.map(item => {
      if (item.id === id) {
        const nextStock = Math.max(0, item.stock + qty);
        return { ...item, stock: nextStock };
      }
      return item;
    });
    onUpdateStationery(updated);
  };

  // Add Item
  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;

    const newItem: StationeryItem = {
      id: "p-" + Date.now(),
      name: formName,
      category: formCategory,
      desc: formDesc,
      priceUSD: formPrice,
      stock: formStock,
      minStock: formMinStock
    };

    const updated = [newItem, ...stationery];
    onUpdateStationery(updated);
    clearForm();
    setShowAddModal(false);
  };

  // Edit action
  const startEdit = (item: StationeryItem) => {
    setEditingItem(item);
    setFormName(item.name);
    setFormCategory(item.category);
    setFormDesc(item.desc);
    setFormPrice(item.priceUSD);
    setFormStock(item.stock);
    setFormMinStock(item.minStock);
    setShowAddModal(true);
  };

  // Save Edit
  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;

    const updated = stationery.map(item => {
      if (item.id === editingItem.id) {
        return {
          ...item,
          name: formName,
          category: formCategory,
          desc: formDesc,
          priceUSD: formPrice,
          stock: formStock,
          minStock: formMinStock
        };
      }
      return item;
    });

    onUpdateStationery(updated);
    clearForm();
    setEditingItem(null);
    setShowAddModal(false);
  };

  // Delete product
  const handleDeleteItem = (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete ${name} from the database?`)) {
      const updated = stationery.filter(item => item.id !== id);
      onUpdateStationery(updated);
    }
  };

  const clearForm = () => {
    setFormName('');
    setFormCategory('Paper');
    setFormDesc('');
    setFormPrice(1.00);
    setFormStock(50);
    setFormMinStock(10);
    setEditingItem(null);
  };

  // Filter items
  const filteredItems = stationery.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          item.desc.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesLowStock = !filterLowStock || item.stock <= item.minStock;

    return matchesSearch && matchesCategory && matchesLowStock;
  });

  return (
    <div className="space-y-6">
      {/* Title block */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between bg-white p-6 rounded-2xl border border-gray-100 shadow-xs gap-4">
        <div>
          <h2 className="text-xl font-bold font-sans text-gray-900 tracking-tight">Supplies Stock Management</h2>
          <p className="text-sm text-gray-500 mt-1">Manage, update pricing, and adjust stock quantities of direct-sale stationery.</p>
        </div>
        <div>
          <button 
            onClick={() => { clearForm(); setShowAddModal(true); }}
            className="flex items-center gap-2 bg-[#0b2b40] hover:bg-[#163a52] text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Stationery Item
          </button>
        </div>
      </div>

      {/* Database Filters Bar */}
      <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-80">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
            <Search className="w-4 h-4" />
          </span>
          <input 
            type="text" 
            placeholder="Search stationery items..." 
            className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-hidden focus:border-[#0b2b40]"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto justify-end">
          {/* Category Pill select */}
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Filter className="w-4 h-4 text-gray-400" />
            <span className="font-semibold text-xs">Category:</span>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-2.5 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs font-medium text-gray-700 focus:outline-hidden"
            >
              {categoriesList.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Quick toggle list alerts */}
          <button
            onClick={() => setFilterLowStock(!filterLowStock)}
            className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border transition cursor-pointer ${
              filterLowStock 
                ? 'bg-amber-50 border-amber-200 text-amber-700' 
                : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            Low Stock Alert
          </button>
        </div>
      </div>

      {/* Database Grid */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {filteredItems.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm font-sans divide-y divide-gray-100">
              <thead>
                <tr className="bg-gray-50 text-xs font-semibold text-gray-500 uppercase tracking-wider font-mono">
                  <th className="p-4">Item Details</th>
                  <th className="p-4">Category</th>
                  <th className="p-4 text-right">Standard Price (USD)</th>
                  <th className="p-4 text-right">ZWL Dual Price</th>
                  <th className="p-4 text-center">In Stock Level</th>
                  <th className="p-4 text-center">Quick Stock Adjust</th>
                  <th className="p-4 text-center rounded-r-lg">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredItems.map(item => {
                  const isLow = item.stock <= item.minStock;
                  const priceZWL = item.priceUSD * exchangeRate;

                  return (
                    <tr key={item.id} className="hover:bg-gray-50/50 transition">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          {item.imageUrl ? (
                            <img 
                              src={item.imageUrl} 
                              alt={item.name} 
                              className="w-10 h-10 rounded-lg object-cover border border-gray-100 flex-shrink-0"
                              referrerPolicy="no-referrer"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-400 flex-shrink-0 font-mono text-[10px] uppercase font-bold select-none">
                              {item.category.slice(0, 2)}
                            </div>
                          )}
                          <div>
                            <div className="font-bold text-gray-800">{item.name}</div>
                            <div className="text-xs text-gray-400 max-w-sm font-medium mt-0.5">{item.desc}</div>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className="text-xs font-semibold bg-gray-100 px-2.5 py-1 rounded-md text-gray-600 uppercase font-mono tracking-wider">
                          {item.category}
                        </span>
                      </td>
                      <td className="p-4 text-right font-bold font-mono text-gray-800">
                        ${item.priceUSD.toFixed(2)}
                      </td>
                      <td className="p-4 text-right font-medium font-mono text-indigo-600">
                        {priceZWL.toFixed(2)} ZWL
                      </td>
                      <td className="p-4 text-center">
                        <div className="flex flex-col items-center">
                          <span className={`text-sm font-mono font-extrabold px-3 py-1 rounded-lg ${
                            isLow ? 'bg-red-50 text-red-600 border border-red-100' : 'bg-emerald-50 text-emerald-800'
                          }`}>
                            {item.stock} Unit{item.stock !== 1 && 's'}
                          </span>
                          {isLow && (
                            <span className="text-[10px] text-amber-600 font-semibold flex items-center gap-0.5 mt-1">
                              <AlertTriangle className="w-3 h-3" />
                              Under {item.minStock} units
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="p-4 text-center">
                        <div className="inline-flex rounded-lg border border-gray-100 p-0.5 gap-1 bg-gray-50 max-w-xs justify-center mx-auto">
                          <button 
                            onClick={() => handleStockAdj(item.id, -10)}
                            className="text-xs hover:bg-white text-gray-500 hover:text-gray-900 border-none px-2 py-1 rounded-md transition font-semibold cursor-pointer"
                            title="-10"
                          >
                            -10
                          </button>
                          <button 
                            onClick={() => handleStockAdj(item.id, -1)}
                            className="text-xs hover:bg-white text-gray-500 hover:text-gray-900 border-none px-2 py-1 rounded-md transition font-semibold cursor-pointer"
                            title="-1"
                          >
                            -1
                          </button>
                          <button 
                            onClick={() => handleStockAdj(item.id, 1)}
                            className="text-xs hover:bg-white text-gray-500 hover:text-gray-900 border-none px-2 py-1 rounded-md transition font-semibold cursor-pointer"
                            title="+1"
                          >
                            +1
                          </button>
                          <button 
                            onClick={() => handleStockAdj(item.id, 10)}
                            className="text-xs hover:bg-white text-gray-500 hover:text-gray-900 border-none px-2 py-1 rounded-md transition font-semibold cursor-pointer"
                            title="+10"
                          >
                            +10
                          </button>
                        </div>
                      </td>
                      <td className="p-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button 
                            onClick={() => startEdit(item)}
                            className="p-1.5 text-gray-500 hover:text-[#0b2b40] hover:bg-gray-100 rounded-lg transition cursor-pointer"
                            title="Edit details"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => handleDeleteItem(item.id, item.name)}
                            className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                            title="Delete item"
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
          <div className="py-16 text-center text-gray-500 space-y-2">
            <Archive className="w-12 h-12 text-gray-300 mx-auto" />
            <p className="font-semibold text-gray-700">No stationery items found</p>
            <p className="text-xs text-gray-400">Try adjusting your filters, query strings or create a new stationery line!</p>
          </div>
        )}
      </div>

      {/* Add / Edit modal popup */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl overflow-hidden shadow-xl border border-gray-100 animate-in fade-in zoom-in-95 duration-250">
            <div className="bg-[#0b2b40] text-white p-5 flex items-center justify-between">
              <h3 className="font-bold text-lg font-sans">
                {editingItem ? 'Edit Stationery Specifications' : 'Add New Stationery Line'}
              </h3>
              <button 
                onClick={() => { clearForm(); setShowAddModal(false); }}
                className="text-white hover:text-gray-200 border-none cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={editingItem ? handleSaveEdit : handleAddItem} className="p-6 space-y-4 font-sans">
              {/* Product Title */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-500">Item Name</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Typek Bond Paper 80g"
                  className="w-full px-3.5 py-2 border border-gray-200 rounded-lg text-sm focus:outline-hidden focus:border-[#0b2b40]"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                />
              </div>

              {/* Product category & specifications */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-500">Category</label>
                  <select
                    className="w-full px-3.5 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-hidden"
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                  >
                    <option value="Paper">Paper</option>
                    <option value="Books">Books</option>
                    <option value="Writing Instruments">Writing Instruments</option>
                    <option value="Office Accessories">Office Accessories</option>
                    <option value="Classroom Supplies">Classroom Supplies</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500">Standard Price (USD)</label>
                  <input 
                    type="number" 
                    step="0.01"
                    min="0.01"
                    required
                    className="w-full px-3.5 py-2 border border-gray-200 rounded-lg text-sm focus:outline-hidden"
                    value={formPrice}
                    onChange={(e) => setFormPrice(parseFloat(e.target.value) || 0)}
                  />
                </div>
              </div>

              {/* Initial stock and reorder warnings limits */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-500">Qty In Stock</label>
                  <input 
                    type="number" 
                    min="0"
                    required
                    className="w-full px-3.5 py-2 border border-gray-200 rounded-lg text-sm focus:outline-hidden"
                    value={formStock}
                    onChange={(e) => setFormStock(parseInt(e.target.value) || 0)}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-500">Reorder Threshold</label>
                  <input 
                    type="number" 
                    min="1"
                    required
                    className="w-full px-3.5 py-2 border border-gray-200 rounded-lg text-sm focus:outline-hidden"
                    value={formMinStock}
                    onChange={(e) => setFormMinStock(parseInt(e.target.value) || 0)}
                  />
                </div>
              </div>

              {/* Product specifications desc instruction */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-500">Short Specification Description</label>
                <textarea 
                  rows={2}
                  placeholder="Describe sizes, sheets thickness, quality variants etc."
                  className="w-full px-3.5 py-2 border border-gray-200 rounded-lg text-sm focus:outline-hidden focus:border-[#0b2b40]"
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                />
              </div>

              {/* Form buttons */}
              <div className="pt-4 flex gap-3 justify-end font-sans">
                <button 
                  type="button" 
                  onClick={() => { clearForm(); setShowAddModal(false); }}
                  className="px-4 py-2 border border-gray-200 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2 bg-[#0b2b40] hover:bg-[#163a52] text-white rounded-xl text-sm font-bold transition flex items-center gap-1.5 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  {editingItem ? 'Save Specifications' : 'Insert Item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
