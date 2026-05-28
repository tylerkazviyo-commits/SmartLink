export interface StationeryItem {
  id: string;
  name: string;
  category: string;
  desc: string;
  priceUSD: number;
  stock: number;
  minStock: number; // for reorder alert
  imageUrl?: string;
}

export interface ServiceItem {
  id: string;
  name: string;
  icon: string;
  category: 'printing' | 'digital' | 'finishing' | 'design' | 'video' | 'office';
  shortDesc: string;
  longDesc: string;
  defaultPriceUSD?: number;
  imageUrl?: string;
}

export interface SalesItem {
  type: 'stationery' | 'service';
  itemId: string;
  name: string;
  quantity: number;
  unitPriceUSD: number;
  totalPriceUSD: number;
  notes?: string;
}

export interface Transaction {
  id: string;
  invoiceNumber: string;
  date: string; // ISO string
  clientName: string;
  clientPhone: string;
  items: SalesItem[];
  type: 'sale' | 'quote';
  exchangeRate: number; // USD to ZWL
  paymentMethod: 'Cash USD' | 'EcoCash' | 'Swipe ZWL' | 'Bank Transfer' | 'Other';
  totalUSD: number;
  totalZWL: number;
  notes?: string;
  isVoided?: boolean;
}

export interface BusinessConfig {
  name: string;
  slogan: string;
  address: string;
  phone: string;
  alternativePhone: string;
  email: string;
  bankUSD: string;
  bankZWL: string;
  exchangeRate: number; // 1 USD = X ZWL
  workingHoursWeekday: string;
  workingHoursWeekend: string;
}
