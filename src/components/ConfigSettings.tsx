import React, { useState, useRef } from 'react';
import { BusinessConfig } from '../types';
import { 
  Save, 
  RefreshCw, 
  Download, 
  Upload, 
  TrendingUp, 
  Building, 
  Clock, 
  Check, 
  AlertTriangle,
  RotateCcw
} from 'lucide-react';
import { getFullDatabaseBackup, restoreFullDatabaseBackup, resetDatabaseToDefault } from '../database';

interface ConfigSettingsProps {
  config: BusinessConfig;
  onUpdateConfig: (cfg: BusinessConfig) => void;
  onRefreshDatabase: () => void;
}

export default function ConfigSettings({ config, onUpdateConfig, onRefreshDatabase }: ConfigSettingsProps) {
  const [formName, setFormName] = useState(config.name);
  const [formSlogan, setFormSlogan] = useState(config.slogan);
  const [formAddress, setFormAddress] = useState(config.address);
  const [formPhone, setFormPhone] = useState(config.phone);
  const [formAltPhone, setFormAltPhone] = useState(config.alternativePhone);
  const [formEmail, setFormEmail] = useState(config.email);
  const [formBankUSD, setFormBankUSD] = useState(config.bankUSD);
  const [formBankZWL, setFormBankZWL] = useState(config.bankZWL);
  const [formRate, setFormRate] = useState(config.exchangeRate);
  const [formHoursWeekday, setFormHoursWeekday] = useState(config.workingHoursWeekday);
  const [formHoursWeekend, setFormHoursWeekend] = useState(config.workingHoursWeekend);

  const [notification, setNotification] = useState<{msg: string, type: 'success' | 'err'} | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();

    const updated: BusinessConfig = {
      name: formName,
      slogan: formSlogan,
      address: formAddress,
      phone: formPhone,
      alternativePhone: formAltPhone,
      email: formEmail,
      bankUSD: formBankUSD,
      bankZWL: formBankZWL,
      exchangeRate: formRate,
      workingHoursWeekday: formHoursWeekday,
      workingHoursWeekend: formHoursWeekend
    };

    onUpdateConfig(updated);
    showNotice("Business configuration saved successfully!", "success");
  };

  const showNotice = (msg: string, type: 'success' | 'err') => {
    setNotification({ msg, type });
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  // Full database export action (creates and downloads a .json file)
  const handleExportBackup = () => {
    try {
      const dbBackup = getFullDatabaseBackup();
      const stringified = JSON.stringify(dbBackup, null, 2);
      const blob = new Blob([stringified], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      
      const a = document.createElement('a');
      a.href = url;
      a.download = `smartlink_solutions_db_backup_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      showNotice("Offline backup file downloaded successfully!", "success");
    } catch (e) {
      showNotice("Failed to generate offline database backup.", "err");
    }
  };

  // Import Database backup event trigger
  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        const success = restoreFullDatabaseBackup(parsed);

        if (success) {
          showNotice("Database Backup restored successfully! Refreshing active state...", "success");
          setTimeout(() => {
            onRefreshDatabase();
          }, 1500);
        } else {
          showNotice("Invalid backup file layout format. Restoration aborted.", "err");
        }
      } catch (err) {
        showNotice("Failed to parse JSON file structure.", "err");
      }
    };
    reader.readAsText(file);
  };

  // Full reset (caution)
  const handleFactoryReset = () => {
    if (confirm("CRITICAL CRITICAL WARNING: This will DESTRUCT the entire current offline database (invocies list, low stock, config values, customized products catalog) and reload default setup.\n\nType 'RESET' if you wish to run the standard layout details.")) {
      resetDatabaseToDefault();
      showNotice("Database fully wiped. Injecting factory presets...", "success");
      setTimeout(() => {
        onRefreshDatabase();
      }, 1500);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 font-sans">
      {/* Notifications header bar */}
      {notification && (
        <div className={`lg:col-span-3 p-4 rounded-xl text-sm font-semibold flex items-center gap-2 animate-in fade-in slide-in-from-top-1 px-5 ${
          notification.type === 'success' ? 'bg-emerald-50 text-emerald-800 border-l-4 border-emerald-500' : 'bg-red-50 text-red-800 border-l-4 border-red-500'
        }`}>
          {notification.type === 'success' ? <Check className="w-5 h-5 text-emerald-600" /> : <AlertTriangle className="w-5 h-5 text-red-650" />}
          {notification.msg}
        </div>
      )}

      {/* LEFT & CENTER BOXES: Configuration specs forms */}
      <div className="lg:col-span-2 space-y-6">
        <form onSubmit={handleSaveConfig} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs space-y-6">
          <div className="flex items-center gap-2 pb-4 border-b border-gray-150">
            <Building className="w-5 h-5 text-[#0b2b40]" />
            <h3 className="font-bold text-gray-900 text-base">Metadata & Business Profile Settings</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-500">Business Name</label>
              <input 
                type="text" 
                required
                className="w-full px-3.5 py-2 border border-gray-200 rounded-lg text-sm bg-gray-50 font-bold focus:outline-hidden text-gray-850"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-500">Business Slogan / Header</label>
              <input 
                type="text" 
                required
                className="w-full px-3.5 py-2 border border-gray-200 rounded-lg text-sm bg-gray-50 focus:outline-hidden"
                value={formSlogan}
                onChange={(e) => setFormSlogan(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-gray-400">Physical Address (Will print as invoice letterhead)</label>
            <textarea 
              rows={2}
              required
              className="w-full px-3.5 py-2 border border-gray-200 rounded-lg text-sm bg-gray-50 focus:outline-hidden"
              value={formAddress}
              onChange={(e) => setFormAddress(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-500">Cell Contact Number</label>
              <input 
                type="text" 
                required
                className="w-full px-3.5 py-2 border border-gray-200 rounded-lg text-sm bg-gray-50 focus:outline-[#0b2b40] font-mono"
                value={formPhone}
                onChange={(e) => setFormPhone(e.target.value)}
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-500">Landline / Alternative Phone</label>
              <input 
                type="text" 
                required
                className="w-full px-3.5 py-2 border border-gray-200 rounded-lg text-sm bg-gray-50 focus:outline-hidden font-mono"
                value={formAltPhone}
                onChange={(e) => setFormAltPhone(e.target.value)}
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-500">Inquire Email Catalog</label>
              <input 
                type="email" 
                required
                className="w-full px-3.5 py-2 border border-gray-200 rounded-lg text-sm bg-gray-50 focus:outline-hidden"
                value={formEmail}
                onChange={(e) => setFormEmail(e.target.value)}
              />
            </div>
          </div>

          {/* Cash bank collections accounts */}
          <div className="space-y-4 pt-4 border-t border-gray-100">
            <h4 className="text-xs font-bold text-[#0b2b40] uppercase tracking-wider font-mono">Invoice Billing Bank Credentials</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-500">CABS USD Account details</label>
                <input 
                  type="text" 
                  required
                  placeholder="Institution Account: 123456"
                  className="w-full px-3.5 py-2 border border-gray-200 rounded-lg text-sm bg-gray-50 focus:outline-hidden font-mono text-gray-700"
                  value={formBankUSD}
                  onChange={(e) => setFormBankUSD(e.target.value)}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-400">CABS ZWL Account details</label>
                <input 
                  type="text" 
                  required
                  placeholder="Institution Account: 123456"
                  className="w-full px-3.5 py-2 border border-gray-200 rounded-lg text-sm bg-gray-50 focus:outline-hidden font-mono text-gray-700"
                  value={formBankZWL}
                  onChange={(e) => setFormBankZWL(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Opening Working Hours */}
          <div className="space-y-4 pt-4 border-t border-gray-100">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#0b2b40] uppercase tracking-wider font-mono">
              <Clock className="w-4 h-4 text-gray-500" />
              Working Business Hours
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-500">Weekdays Duration</label>
                <input 
                  type="text" 
                  required
                  className="w-full px-3.5 py-2 border border-gray-200 rounded-lg text-sm bg-gray-50 focus:outline-hidden"
                  value={formHoursWeekday}
                  onChange={(e) => setFormHoursWeekday(e.target.value)}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-500">Weekends Duration</label>
                <input 
                  type="text" 
                  required
                  className="w-full px-3.5 py-2 border border-gray-200 rounded-lg text-sm bg-gray-50 focus:outline-hidden"
                  value={formHoursWeekend}
                  onChange={(e) => setFormHoursWeekend(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Form Save Button bar */}
          <div className="pt-4 border-t border-gray-100 flex justify-end">
            <button
              type="submit"
              className="px-5 py-2.5 bg-[#0b2b40] hover:bg-[#163a52] text-white text-sm font-semibold rounded-xl transition flex items-center gap-2 cursor-pointer shadow-xs"
            >
              <Save className="w-4 h-4" />
              Save Layout Profile
            </button>
          </div>
        </form>
      </div>

      {/* RIGHT SIDEBAR: Exchange Rate & Database Backup Restore Actions */}
      <div className="space-y-6">
        {/* Exchange Rate Box Card */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
            <TrendingUp className="w-5 h-5 text-indigo-600" />
            <h3 className="font-extrabold text-[#0b2b40] text-sm font-sans tracking-tight">Active Currency Exchange</h3>
          </div>

          <div className="space-y-3">
            <p className="text-xs text-gray-400 font-semibold leading-relaxed">
              Define the exchange rate for USD to local currency conversions, calculated dynamically for client receipts and WhatsApp quotes.
            </p>

            <div className="space-y-1 bg-gray-50 p-4 rounded-xl border border-gray-100">
              <label className="text-[10px] font-bold text-gray-400 uppercase font-mono tracking-wider">Formula Base Rate</label>
              <div className="flex items-center gap-2 font-mono mt-1">
                <span className="text-sm font-extrabold text-gray-605">1 USD =</span>
                <input 
                  type="number" 
                  step="0.1"
                  min="0.1"
                  required
                  className="w-24 px-3 py-1 font-bold text-indigo-700 bg-white border border-gray-200 text-sm rounded-lg focus:outline-[#0b2b40]"
                  value={formRate}
                  onChange={(e) => setFormRate(parseFloat(e.target.value) || 1)}
                />
                <span className="text-xs text-gray-500 font-bold">ZWL / ZiG</span>
              </div>
            </div>
            
            <button
              type="button"
              onClick={handleSaveConfig}
              className="w-full py-2 bg-indigo-50 border border-indigo-100 text-indigo-700 rounded-xl text-xs font-bold transition hover:bg-indigo-100 cursor-pointer text-center"
            >
              Update Conversion Rate
            </button>
          </div>
        </div>

        {/* Database backup card actions */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs space-y-4">
          <h3 className="font-extrabold text-[#0b2b40] text-sm pb-2 border-b border-gray-150">Offline Backup & Recovery</h3>

          <div className="space-y-3">
            <p className="text-xs text-gray-400 font-medium leading-relaxed">
              Since this is an offline-first browser system, the data resides primarily in your device. Use these tools to download backups or restore past files.
            </p>

            {/* Export trigger key */}
            <button 
              type="button"
              onClick={handleExportBackup}
              className="w-full flex items-center justify-center gap-2 py-2 bg-[#0b2b40] hover:bg-[#163a52] text-white text-xs font-bold rounded-xl transition cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Export Full Database (.json)
            </button>

            {/* Import trigger key */}
            <div className="relative">
              <input 
                type="file" 
                accept=".json"
                ref={fileInputRef}
                className="hidden" 
                onChange={handleImportBackup}
              />
              <button 
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full flex items-center justify-center gap-2 py-2 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-xs font-bold rounded-xl transition cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                Import Past Backup File
              </button>
            </div>
          </div>
        </div>

        {/* Extreme Danger Reset options card */}
        <div className="bg-red-50/20 p-5 rounded-xl border border-red-50 space-y-3">
          <span className="text-[10px] font-bold text-red-600 uppercase font-mono tracking-widest block font-sans">Danger Zone Actions</span>
          <p className="text-[11px] text-gray-400 font-medium leading-relaxed">
            Wiping the operational data deletes your past invoice ledger logs and stock tweaks, resetting all catalogs back to early live-website presets.
          </p>
          <button 
            type="button"
            onClick={handleFactoryReset}
            className="w-full py-2 bg-red-100 hover:bg-red-200 text-red-600 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer border-none"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Wipe & Restore Factory Presets
          </button>
        </div>
      </div>
    </div>
  );
}
