import { StationeryItem, ServiceItem, Transaction, BusinessConfig } from './types';

// Import custom generated mock images
import smartlinkLogo from './assets/images/smartlink_logo_1779985621018.png';
import receiptBooks from './assets/images/receipt_books_1779985647443.png';
import schoolBooks from './assets/images/school_books_1779985666267.png';
import tshirtPrinting from './assets/images/tshirt_printing_1779985684532.png';
import graphicsDesign from './assets/images/graphics_design_1779985704912.png';
import officeSupplies from './assets/images/office_supplies_1779985722522.png';

export const DEFAULT_BUSINESS_CONFIG: BusinessConfig = {
  name: "SmartLink Solutions",
  slogan: "Give & Blessed | Printing, Designing, Stationery & Office Supplies",
  address: "Hauna Growth Point, Women Development Bank, No 212",
  phone: "0785109560",
  alternativePhone: "0771157111 | 0780257546",
  email: "smartlink@gmail.com",
  bankUSD: "CABS USD: 1130289761",
  bankZWL: "CABS ZWL: 1130289435",
  exchangeRate: 13.5, // 1 USD = 13.5 ZWL / ZiG or customized
  workingHoursWeekday: "Mon-Fri: 7am - 6pm",
  workingHoursWeekend: "Sat-Sun: 8am - 5pm"
};

export const INITIAL_SERVICES: ServiceItem[] = [
  {
    id: "s1",
    name: "School Books printing",
    icon: "BookOpen",
    category: "printing",
    shortDesc: "Notebooks, textbooks, exercise books, report books",
    longDesc: "High-quality school books custom printing: custom exercise books, revision pads, and reports with durable binding, white covers or full-color covers, clear prints. Recommended for schools, academies, private tutors.",
    defaultPriceUSD: 1.50,
    imageUrl: "images/exercise bk.webp"
  },
  {
    id: "s2",
    name: "Receipt, Invoice & Quotation Books",
    icon: "FileText",
    category: "printing",
    shortDesc: "Customized, duplicate carbonless / triplicate receipt books",
    longDesc: "Professional company invoice and receipt books. Customized logo printing, numbered lines, clean templates, standard duplicate (duplicate pads) or triplicate setups. Essential for verified shop and business tracking.",
    defaultPriceUSD: 5.00,
    imageUrl: "images/printed receipt bks.webp"
  },
  {
    id: "s3",
    name: "Emailing Services",
    icon: "Mail",
    category: "digital",
    shortDesc: "Corporate setups, bulk e-mails, digital letters",
    longDesc: "Expert creation and sending of bulk commercial e-mails, business email setups for staff, secure configuration, digital cover letters for CVs, online document applications etc.",
    defaultPriceUSD: 1.00,
    imageUrl: "images/emailing.jpg"
  },
  {
    id: "s4",
    name: "Binding & Laminating",
    icon: "Layers",
    category: "finishing",
    shortDesc: "Spiral binding, wire binding, thermal sealing, sheet laminations",
    longDesc: "Sturdy multi-document binding styles (spiral, comb, steel channel) and full protection overlays (A3/A4 laminate thickness) to give folders and certifications long durations.",
    defaultPriceUSD: 2.00,
    imageUrl: "images/binding_laminating.jpg"
  },
  {
    id: "s5",
    name: "School Report Books",
    icon: "GraduationCap",
    category: "printing",
    shortDesc: "Custom progress cards & scholastic registers",
    longDesc: "Full-scale custom student reports and grading books designed to order. Neat grids, high print clarity, sturdiness for parents to browse.",
    defaultPriceUSD: 1.20,
    imageUrl: "images/report.webp"
  },
  {
    id: "s6",
    name: "Graphics Designing",
    icon: "Palette",
    category: "design",
    shortDesc: "Unique custom logos, banners, event flyers, letterheads",
    longDesc: "Modern, professional design solutions (corporate visual profiles, business banners, elegant cards, letterheads, flyer assets). Customized revisions matching brand identity.",
    defaultPriceUSD: 10.00,
    imageUrl: "images/graphics.jpg"
  },
  {
    id: "s7",
    name: "Video Shooting & Editing",
    icon: "Video",
    category: "video",
    shortDesc: "Event recording, weddings, corporate clip assembly & sounds",
    longDesc: "Capturing clear footage with advanced cameras at events and assembling polished clips (full edits, color balancing, voice overlays, noise reduction) on high-spec software.",
    defaultPriceUSD: 50.00,
    imageUrl: "images/video shooting.jpeg"
  },
  {
    id: "s8",
    name: "Scan Documents",
    icon: "Scan",
    category: "office",
    shortDesc: "High-speed sheet scan to digital PDF formats",
    longDesc: "Immediate digitization of contracts, certifications and registers into search-friendly PDF or JPEG file archives.",
    defaultPriceUSD: 0.50,
    imageUrl: "https://images.unsplash.com/photo-1562564055-71e051d33c19?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "s9",
    name: "Photocopying Services",
    icon: "Copy",
    category: "office",
    shortDesc: "High-resolution color & black/white copies",
    longDesc: "Instant, crisp duplication of pamphlets, school papers, ID cards and documents. Major price breaks for bulk volume orders.",
    defaultPriceUSD: 0.20,
    imageUrl: "images/photocopying.jpg"
  },
  {
    id: "s10",
    name: "T-Shirt & Mug printing",
    icon: "Shirt",
    category: "printing",
    shortDesc: "Direct-to-Film (DTF), heat presses & custom prints",
    longDesc: "Premium wearable brand creation. Sublimation techniques on apparel, sports jerseys, printed caps and custom mugs for anniversary gifts or company wear.",
    defaultPriceUSD: 8.00,
    imageUrl: "images/printed cup.jpg"
  },
  {
    id: "s11",
    name: "Typing Documents",
    icon: "Keyboard",
    category: "office",
    shortDesc: "Professional typing: CVs, formal letters, reports",
    longDesc: "Highly accurate and fast transcription service. We type out handwritten memoirs, create polished curricula vitae, draft official letters, and design word reports.",
    defaultPriceUSD: 1.50,
    imageUrl: "images/typing.jpg"
  },
  {
    id: "s12",
    name: "WhatsApp Services",
    icon: "WhatsApp",
    category: "digital",
    shortDesc: "Business profile activation, online updates, downloads",
    longDesc: "Technical workspace support. Setup of business catalogs, automated quick replies, engaging updates, application downloads, and digital marketing setups.",
    defaultPriceUSD: 1.00,
    imageUrl: "images/whatsapp.png"
  }
];

export const INITIAL_STATIONERY: StationeryItem[] = [
  { id: "p1", name: "Exercise Books", category: "Books", desc: "A4 & A5 lined/plain, premium student paper", priceUSD: 0.33, stock: 450, minStock: 50, imageUrl: "images/exercise bk.webp" },
  { id: "p2", name: "Bond Paper (Standard A4 Ream)", category: "Paper", desc: "80gsm white printing bond reams (Typek equivalent)", priceUSD: 5.00, stock: 120, minStock: 15, imageUrl: "images/bond.webp" },
  { id: "p3", name: "Picture Frames", category: "Office Accessories", desc: "Classic wood or polymer backing frames, multiple sizes", priceUSD: 2.50, stock: 40, minStock: 8, imageUrl: "images/frames.jpg" },
  { id: "p4", name: "Dustless Chalks (Kores Box)", category: "Classroom Supplies", desc: "White & assorted color dust-free chalkboard chalks", priceUSD: 1.00, stock: 85, minStock: 10, imageUrl: "images/chalk.webp" },
  { id: "p5", name: "Ballpoint Pens", category: "Writing Instruments", desc: "Smooth black, blue, and red ballpoint ink pens", priceUSD: 0.25, stock: 680, minStock: 100, imageUrl: "images/pens.webp" },
  { id: "p6", name: "Binding Tapes", category: "Office Accessories", desc: "Strong cloth binding tapes, colored rolls (25mm/50mm)", priceUSD: 5.00, stock: 35, minStock: 6, imageUrl: "images/tapes.jpg" },
  { id: "p7", name: "Glossy Photo Paper", category: "Paper", desc: "Glossy photo sheets, standard A4 pack or 4x6 sizes", priceUSD: 3.00, stock: 60, minStock: 12, imageUrl: "images/gloss.webp" },
  { id: "p8", name: "Staplers & Pins", category: "Office Accessories", desc: "Standard office desktop staplers & heavy duty stapler pin packets", priceUSD: 5.00, stock: 24, minStock: 5, imageUrl: "images/stappler.jpg" },
  { id: "p9", name: "Paper Glue", category: "Classroom Supplies", desc: "Liquid water glues & clean school paper glue sticks", priceUSD: 1.50, stock: 95, minStock: 15, imageUrl: "images/glue.webp" },
  { id: "p10", name: "Manila Files", category: "Office Accessories", desc: "Durable manila files, plastic clip organizers, school project sheets", priceUSD: 0.50, stock: 320, minStock: 40, imageUrl: "images/files.webp" },
  { id: "p11", name: "Rulers, Rubber Erasers & Pencils", category: "Writing Instruments", desc: "12-inch clear plastic rulers, HB pencils & quality rubbers", priceUSD: 0.50, stock: 240, minStock: 30, imageUrl: "images/ruler.webp" },
  { id: "p12", name: "Scissors", category: "Office Accessories", desc: "Comfort-grip office craft cutters & student safety scissors", priceUSD: 2.00, stock: 38, minStock: 8, imageUrl: "images/scissors.jpg" },
  { id: "p13", name: "Envelopes", category: "Paper", desc: "Various envelopes (DL size, C4 size brown wrapping packs)", priceUSD: 0.40, stock: 500, minStock: 50, imageUrl: "images/envelops.jpg" },
  { id: "p14", name: "Markers & Highlighters", category: "Writing Instruments", desc: "Permanent markers & vibrant colored layout highlighters", priceUSD: 0.50, stock: 150, minStock: 25, imageUrl: "images/markers.jpg" },
  { id: "p15", name: "Correction Fluids (Tipex Pen)", category: "Writing Instruments", desc: "Instant-dry white corrective fluids, pen tip applicator", priceUSD: 1.00, stock: 75, minStock: 15, imageUrl: "images/fluid.jpg" },
  { id: "p16", name: "Paper Clips & Fasteners", category: "Office Accessories", desc: "Boxes of metallic wire clips & brass document fasteners", priceUSD: 0.50, stock: 180, minStock: 20, imageUrl: "images/clips.webp" },
  { id: "p17", name: "Calculators (Casio Scientific)", category: "Office Accessories", desc: "Dual solar desk calculators & primary scientific calculators", priceUSD: 8.00, stock: 18, minStock: 4, imageUrl: "images/calculators.png" },
  { id: "p18", name: "Printer Ink Bottles", category: "Office Accessories", desc: "Refill dye inks (Cyan, Magenta, Yellow, Black) for inkjet systems", priceUSD: 3.00, stock: 55, minStock: 10, imageUrl: "images/ink.webp" }
];

export const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: "tx-1",
    invoiceNumber: "SL-2026-001",
    date: "2026-05-25T10:30:00Z",
    clientName: "Hauna Primary School",
    clientPhone: "0771 234 567",
    type: "sale",
    exchangeRate: 13.5,
    paymentMethod: "Bank Transfer",
    items: [
      { type: "stationery", itemId: "p1", name: "Exercise Books", quantity: 150, unitPriceUSD: 0.33, totalPriceUSD: 49.50 },
      { type: "stationery", itemId: "p2", name: "Bond Paper (Standard A4 Ream)", quantity: 10, unitPriceUSD: 5.00, totalPriceUSD: 50.00 },
      { type: "service", itemId: "s5", name: "School Report Books", quantity: 100, unitPriceUSD: 1.20, totalPriceUSD: 120.00 }
    ],
    totalUSD: 219.50,
    totalZWL: 2963.25,
    notes: "Ordered for Term 2 registers. Delivered successfully.",
  },
  {
    id: "tx-2",
    invoiceNumber: "SL-2026-002",
    date: "2026-05-27T14:15:00Z",
    clientName: "Tendai Maposa",
    clientPhone: "0778 987 654",
    type: "quote",
    exchangeRate: 13.5,
    paymentMethod: "Cash USD",
    items: [
      { type: "service", itemId: "s10", name: "T-Shirt & Mug printing", quantity: 10, unitPriceUSD: 8.00, totalPriceUSD: 80.00, notes: "Size M & L white tshirts" },
      { type: "service", itemId: "s6", name: "Graphics Designing", quantity: 1, unitPriceUSD: 10.00, totalPriceUSD: 10.00, notes: "Custom text design" }
    ],
    totalUSD: 90.00,
    totalZWL: 1215.00,
    notes: "Draft quote requested on WhatsApp. Valid for 30 days."
  }
];

// Active State Local Storage Sync Tools
const LS_KEYS = {
  CONFIG: "smartlink_config",
  SERVICES: "smartlink_services",
  STATIONERY: "smartlink_stationery",
  TRANSACTIONS: "smartlink_transactions"
};

export function getOfflineConfig(): BusinessConfig {
  const v = localStorage.getItem(LS_KEYS.CONFIG);
  if (!v) {
    localStorage.setItem(LS_KEYS.CONFIG, JSON.stringify(DEFAULT_BUSINESS_CONFIG));
    return DEFAULT_BUSINESS_CONFIG;
  }
  try {
    const parsed = JSON.parse(v);
    if (parsed.phone === "0776 646 137" || parsed.email === "tkprinterz@gmail.com") {
      const migrated = {
        ...parsed,
        phone: DEFAULT_BUSINESS_CONFIG.phone,
        alternativePhone: DEFAULT_BUSINESS_CONFIG.alternativePhone,
        email: DEFAULT_BUSINESS_CONFIG.email
      };
      localStorage.setItem(LS_KEYS.CONFIG, JSON.stringify(migrated));
      return migrated;
    }
    return parsed;
  } catch (e) {
    return DEFAULT_BUSINESS_CONFIG;
  }
}

export function saveOfflineConfig(cfg: BusinessConfig): void {
  localStorage.setItem(LS_KEYS.CONFIG, JSON.stringify(cfg));
}

export function getOfflineServices(): ServiceItem[] {
  const v = localStorage.getItem(LS_KEYS.SERVICES);
  if (!v) {
    localStorage.setItem(LS_KEYS.SERVICES, JSON.stringify(INITIAL_SERVICES));
    return INITIAL_SERVICES;
  }
  try {
    const loaded: ServiceItem[] = JSON.parse(v);
    const migrated = loaded.map(item => {
      if (item.id === 's4') {
        item.imageUrl = "images/binding_laminating.jpg";
      }
      const fresh = INITIAL_SERVICES.find(x => x.id === item.id);
      if (fresh && (
        !item.imageUrl || 
        item.imageUrl.startsWith('http') || 
        item.imageUrl.includes('school_books') || 
        item.imageUrl.includes('office_supplies') ||
        item.id === 's4' ||
        item.id === 's8' || 
        item.id === 's12' ||
        item.icon !== fresh.icon
      )) {
        return { ...item, imageUrl: fresh.imageUrl, icon: fresh.icon };
      }
      return item;
    });
    localStorage.setItem(LS_KEYS.SERVICES, JSON.stringify(migrated));
    return migrated;
  } catch (e) {
    return INITIAL_SERVICES;
  }
}

export function saveOfflineServices(srvs: ServiceItem[]): void {
  localStorage.setItem(LS_KEYS.SERVICES, JSON.stringify(srvs));
}

export function getOfflineStationery(): StationeryItem[] {
  const v = localStorage.getItem(LS_KEYS.STATIONERY);
  if (!v) {
    localStorage.setItem(LS_KEYS.STATIONERY, JSON.stringify(INITIAL_STATIONERY));
    return INITIAL_STATIONERY;
  }
  try {
    const loaded: StationeryItem[] = JSON.parse(v);
    const migrated = loaded.map(item => {
      const fresh = INITIAL_STATIONERY.find(x => x.id === item.id);
      if (fresh && (!item.imageUrl || item.imageUrl.startsWith('http') || item.imageUrl.includes('school_books') || item.imageUrl.includes('office_supplies'))) {
        return { ...item, imageUrl: fresh.imageUrl };
      }
      return item;
    });
    return migrated;
  } catch (e) {
    return INITIAL_STATIONERY;
  }
}

export function saveOfflineStationery(items: StationeryItem[]): void {
  localStorage.setItem(LS_KEYS.STATIONERY, JSON.stringify(items));
}

export function getOfflineTransactions(): Transaction[] {
  const v = localStorage.getItem(LS_KEYS.TRANSACTIONS);
  if (!v) {
    localStorage.setItem(LS_KEYS.TRANSACTIONS, JSON.stringify(INITIAL_TRANSACTIONS));
    return INITIAL_TRANSACTIONS;
  }
  return JSON.parse(v);
}

export function saveOfflineTransactions(txs: Transaction[]): void {
  localStorage.setItem(LS_KEYS.TRANSACTIONS, JSON.stringify(txs));
}

export function resetDatabaseToDefault(): void {
  localStorage.setItem(LS_KEYS.CONFIG, JSON.stringify(DEFAULT_BUSINESS_CONFIG));
  localStorage.setItem(LS_KEYS.SERVICES, JSON.stringify(INITIAL_SERVICES));
  localStorage.setItem(LS_KEYS.STATIONERY, JSON.stringify(INITIAL_STATIONERY));
  localStorage.setItem(LS_KEYS.TRANSACTIONS, JSON.stringify(INITIAL_TRANSACTIONS));
}

export interface FullBackup {
  config: BusinessConfig;
  services: ServiceItem[];
  stationery: StationeryItem[];
  transactions: Transaction[];
}

export function getFullDatabaseBackup(): FullBackup {
  return {
    config: getOfflineConfig(),
    services: getOfflineServices(),
    stationery: getOfflineStationery(),
    transactions: getOfflineTransactions()
  };
}

export function restoreFullDatabaseBackup(backup: FullBackup): boolean {
  try {
    if (backup.config && backup.services && backup.stationery && backup.transactions) {
      localStorage.setItem(LS_KEYS.CONFIG, JSON.stringify(backup.config));
      localStorage.setItem(LS_KEYS.SERVICES, JSON.stringify(backup.services));
      localStorage.setItem(LS_KEYS.STATIONERY, JSON.stringify(backup.stationery));
      localStorage.setItem(LS_KEYS.TRANSACTIONS, JSON.stringify(backup.transactions));
      return true;
    }
    return false;
  } catch (e) {
    return false;
  }
}
