import React, { useState } from 'react';
import { ServiceItem } from '../types';
import { 
  Plus, 
  Trash2, 
  Edit3, 
  X, 
  Check, 
  BookOpen, 
  Hash, 
  Laptop, 
  Printer, 
  Palette, 
  Video, 
  Keyboard 
} from 'lucide-react';

interface ServicesDbProps {
  services: ServiceItem[];
  exchangeRate: number;
  onUpdateServices: (newServices: ServiceItem[]) => void;
}

export default function ServicesDb({ services, exchangeRate, onUpdateServices }: ServicesDbProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [editingService, setEditingService] = useState<ServiceItem | null>(null);
  const [showModal, setShowModal] = useState(false);

  // Form states
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState<'printing' | 'digital' | 'finishing' | 'design' | 'video' | 'office'>('printing');
  const [formShortDesc, setFormShortDesc] = useState('');
  const [formLongDesc, setFormLongDesc] = useState('');
  const [formPrice, setFormPrice] = useState(1.00);

  // Categories mapping to icons for aesthetic presentation
  const getCategoryIconDetails = (cat: string) => {
    switch(cat) {
      case 'printing':
        return { icon: Printer, style: 'bg-indigo-50 text-indigo-700' };
      case 'digital':
        return { icon: Laptop, style: 'bg-blue-50 text-blue-700' };
      case 'design':
        return { icon: Palette, style: 'bg-emerald-50 text-emerald-700' };
      case 'video':
        return { icon: Video, style: 'bg-rose-50 text-rose-700' };
      case 'office':
        return { icon: Keyboard, style: 'bg-amber-50 text-amber-700' };
      default:
        return { icon: BookOpen, style: 'bg-gray-50 text-gray-700' };
    }
  };

  // Add/Save action
  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;

    if (editingService) {
      const updated = services.map(s => {
        if (s.id === editingService.id) {
          return {
            ...s,
            name: formName,
            category: formCategory,
            shortDesc: formShortDesc,
            longDesc: formLongDesc,
            defaultPriceUSD: formPrice
          };
        }
        return s;
      });
      onUpdateServices(updated);
    } else {
      const newSrv: ServiceItem = {
        id: "s-" + Date.now(),
        name: formName,
        icon: getIconFromCategory(formCategory),
        category: formCategory,
        shortDesc: formShortDesc,
        longDesc: formLongDesc,
        defaultPriceUSD: formPrice
      };
      onUpdateServices([newSrv, ...services]);
    }

    clearForm();
    setShowModal(false);
  };

  const getIconFromCategory = (cat: string) => {
    switch (cat) {
      case 'printing': return 'Printer';
      case 'digital': return 'Laptop';
      case 'design': return 'Palette';
      case 'video': return 'Video';
      case 'office': return 'Keyboard';
      default: return 'BookOpen';
    }
  };

  const startEdit = (srv: ServiceItem) => {
    setEditingService(srv);
    setFormName(srv.name);
    setFormCategory(srv.category);
    setFormShortDesc(srv.shortDesc);
    setFormLongDesc(srv.longDesc);
    setFormPrice(srv.defaultPriceUSD || 1.00);
    setShowModal(true);
  };

  const handleDelete = (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete the business service: ${name}?`)) {
      onUpdateServices(services.filter(s => s.id !== id));
    }
  };

  const clearForm = () => {
    setFormName('');
    setFormCategory('printing');
    setFormShortDesc('');
    setFormLongDesc('');
    setFormPrice(1.00);
    setEditingService(null);
  };

  // Filter list
  const filteredServices = selectedCategory === 'All' 
    ? services 
    : services.filter(s => s.category === selectedCategory);

  const categories = ['All', 'printing', 'digital', 'finishing', 'design', 'video', 'office'];

  return (
    <div className="space-y-6">
      {/* Title block */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between bg-white p-6 rounded-2xl border border-gray-100 shadow-xs gap-4">
        <div>
          <h2 className="text-xl font-bold font-sans text-gray-900 tracking-tight">Services Catalog</h2>
          <p className="text-sm text-gray-500 mt-1">Configure printing tasks, video editing guidelines, layouts, and document services offered.</p>
        </div>
        <div>
          <button 
            onClick={() => { clearForm(); setShowModal(true); }}
            className="flex items-center gap-2 bg-[#0b2b40] hover:bg-[#163a52] text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Custom Service
          </button>
        </div>
      </div>

      {/* Tabs category selector bar */}
      <div className="flex overflow-x-auto gap-2 p-1 bg-gray-100 rounded-xl max-w-max scrollbar-thin">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 rounded-lg text-xs font-bold uppercase transition tracking-wider whitespace-nowrap cursor-pointer ${
              selectedCategory === cat 
                ? 'bg-[#0b2b40] text-white' 
                : 'text-gray-500 hover:text-gray-950 hover:bg-gray-200/50'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid rendering catalog service blocks */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredServices.map(srv => {
          const catDetails = getCategoryIconDetails(srv.category);
          const CatIcon = catDetails.icon;
          const zwlPrice = (srv.defaultPriceUSD || 0) * exchangeRate;

          return (
            <div key={srv.id} className="bg-white rounded-2xl border border-gray-100 shadow-xs overflow-hidden flex flex-col justify-between hover:shadow-md transition duration-200">
              {srv.imageUrl && (
                <div className="h-44 w-full overflow-hidden relative bg-gray-50 border-b border-gray-100">
                  <img 
                    src={srv.imageUrl} 
                    alt={srv.name} 
                    className="w-full h-full object-cover" 
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-3 left-3">
                    <div className={`p-2 rounded-lg bg-white/95 backdrop-blur-md shadow-xs ${catDetails.style}`}>
                      <CatIcon className="w-4 h-4" />
                    </div>
                  </div>
                </div>
              )}
              
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-4">
                  {/* Header info */}
                  {!srv.imageUrl && (
                    <div className="flex items-start justify-between">
                      <div className={`p-2.5 rounded-xl ${catDetails.style}`}>
                        <CatIcon className="w-5 h-5" />
                      </div>
                      <span className="text-[10px] font-bold tracking-widest font-mono text-gray-400 uppercase bg-gray-100 px-2 py-0.5 rounded-sm">
                        {srv.category}
                      </span>
                    </div>
                  )}
                  {srv.imageUrl && (
                    <div className="flex items-start justify-between">
                      <span className="text-[10px] font-bold tracking-widest font-mono text-gray-400 uppercase bg-gray-100 px-2 py-0.5 rounded-sm">
                        {srv.category}
                      </span>
                    </div>
                  )}

                  {/* Main titles info */}
                  <div className="space-y-1.5">
                    <h3 className="font-extrabold text-[#0b2b40] text-md tracking-tight font-sans line-clamp-1">
                      {srv.name}
                    </h3>
                    <p className="text-xs text-gray-400 font-semibold leading-relaxed line-clamp-2">
                      {srv.shortDesc}
                    </p>
                  </div>

                  {/* Long description explanation detail */}
                  <div className="text-xs text-gray-600 bg-gray-50 p-3 rounded-xl border border-gray-50 leading-relaxed font-sans font-medium line-clamp-3">
                    {srv.longDesc}
                  </div>
                </div>
              </div>

              {/* Bottom footer pricing indicators & action keys */}
              <div className="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between text-xs">
                <div>
                  <div className="text-[10px] font-semibold text-gray-400 uppercase font-mono tracking-wider">Default Pricing GUIDELINE</div>
                  <div className="mt-0.5 flex items-baseline gap-1.5">
                    <span className="font-bold font-mono text-gray-900">${(srv.defaultPriceUSD || 0).toFixed(2)} USD</span>
                    <span className="text-gray-400 font-medium pb-px font-mono">/ ~ {zwlPrice.toFixed(0)} ZWL</span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button 
                    onClick={() => startEdit(srv)}
                    className="p-2 bg-white text-gray-600 hover:text-[#0b2b40] hover:bg-gray-100 border border-gray-200 rounded-lg transition cursor-pointer"
                    title="Edit Service Details"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button 
                    onClick={() => handleDelete(srv.id, srv.name)}
                    className="p-2 bg-white text-gray-600 hover:text-red-500 hover:bg-red-50 border border-gray-200 rounded-lg transition cursor-pointer"
                    title="Delete Service"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add / Edit modal popup form */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl overflow-hidden shadow-xl border border-gray-100 animate-in fade-in zoom-in-95 duration-250">
            <div className="bg-[#0b2b40] text-white p-5 flex items-center justify-between">
              <h3 className="font-bold text-lg font-sans">
                {editingService ? 'Edit Service Catalog' : 'Add New Custom Service'}
              </h3>
              <button 
                onClick={() => { clearForm(); setShowModal(false); }}
                className="text-white hover:text-gray-200 border-none cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4 font-sans">
              {/* Product Title */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-500">Service Label / Name</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Spiral Binding • Heavy duty"
                  className="w-full px-3.5 py-2 border border-gray-200 rounded-lg text-sm focus:outline-hidden focus:border-[#0b2b40]"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                />
              </div>

              {/* Product category & specifications */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-500">Main Category</label>
                  <select
                    className="w-full px-3.5 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-hidden"
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as any)}
                  >
                    <option value="printing">Printing Services</option>
                    <option value="digital">Digital / Emailing</option>
                    <option value="finishing">Laminations / Binding</option>
                    <option value="design">Graphics Design</option>
                    <option value="video">Videography</option>
                    <option value="office">Typing & Scans</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-500">Default Price (USD Guide)</label>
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

              {/* Short Specifications summary */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-500">Teaser / Short Summary Description</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Customize paper bound sizes, color duplicates"
                  className="w-full px-3.5 py-2 border border-gray-200 rounded-lg text-sm focus:outline-hidden focus:border-[#0b2b40]"
                  value={formShortDesc}
                  onChange={(e) => setFormShortDesc(e.target.value)}
                />
              </div>

              {/* Product specifications desc instruction */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-500">Full Service Offering Details</label>
                <textarea 
                  rows={4}
                  placeholder="Detail the materials used, turnaround time, high/low volume price breaks, or software applications used."
                  className="w-full px-3.5 py-2 border border-gray-200 rounded-lg text-sm focus:outline-hidden focus:border-[#0b2b40]"
                  value={formLongDesc}
                  onChange={(e) => setFormLongDesc(e.target.value)}
                />
              </div>

              {/* Form buttons */}
              <div className="pt-4 flex gap-3 justify-end font-sans">
                <button 
                  type="button" 
                  onClick={() => { clearForm(); setShowModal(false); }}
                  className="px-4 py-2 border border-gray-200 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-5 py-2 bg-[#0b2b40] hover:bg-[#163a52] text-white rounded-xl text-sm font-bold transition flex items-center gap-1.5 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  Save Service
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
