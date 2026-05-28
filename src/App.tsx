import React, { useState, useEffect } from 'react';
import { 
  getOfflineConfig, saveOfflineConfig,
  getOfflineServices, saveOfflineServices,
  getOfflineStationery, saveOfflineStationery,
  getOfflineTransactions, saveOfflineTransactions
} from './database';
import { BusinessConfig, StationeryItem, ServiceItem, Transaction } from './types';
import Dashboard from './components/Dashboard';
import StationeryDb from './components/StationeryDb';
import ServicesDb from './components/ServicesDb';
import PosSystem from './components/PosSystem';
import InvoicesLog from './components/InvoicesLog';
import ConfigSettings from './components/ConfigSettings';
import SmartImage from './components/SmartImage';

// Slides data for slideshow
const HERO_SLIDES = [
  { img: 'images/slide1.webp', title: 'Carbonless Receipt Books', desc: 'Customized duplicate and triplicate receipt books with company brand logos.' },
  { img: 'images/slide2.jpg', title: 'Stationery & Office Supplies', desc: 'A4 printing bond sheets, textbooks, highlighters, and classroom supplies.' },
  { img: 'images/slide3.jpg', title: 'Apparel & Fabric Heat Press', desc: 'Direct-To-Film (DTF) sports apparel printing and anniversary printed mugs.' },
  { img: 'images/slide4.png', title: 'Modern Graphics Solutions', desc: 'Professional custom logo layouts, wedding greeting cards, and banners.' },
  { img: 'images/emailing.jpg', title: 'Digital Corporate Emailing', desc: 'Setting up corporate staff mailboxes and bulk transactional messaging.' }
];

// Helper to translate database icon names to Font Awesome 6 classes
const getFaIcon = (lucideName: string) => {
  const map: Record<string, string> = {
    BookOpen: 'fas fa-book-open',
    FileText: 'fas fa-receipt',
    Mail: 'fas fa-envelope',
    Layers: 'fas fa-layer-group',
    GraduationCap: 'fas fa-graduation-cap',
    Palette: 'fas fa-paint-brush',
    Video: 'fas fa-video',
    Scan: 'fas fa-expand',
    Copy: 'fas fa-copy',
    Shirt: 'fas fa-tshirt',
    Keyboard: 'fas fa-keyboard',
    WhatsApp: 'fab fa-whatsapp text-emerald-500 font-bold'
  };
  return map[lucideName] || 'fas fa-concierge-bell';
};

export default function App() {
  // Navigation tabs (home, services, stationery, gallery, contact, about, privacy, admin)
  const [activePage, setActivePage] = useState<string>('home');
  // Admin selected view tab
  const [adminTab, setAdminTab] = useState<string>('dashboard');

  // Core database state variables
  const [businessConfig, setBusinessConfig] = useState<BusinessConfig | null>(null);
  const [stationery, setStationery] = useState<StationeryItem[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  // Mobile navigation state
  const [showMobileMenu, setShowMobileMenu] = useState<boolean>(false);

  // Hero slideshow auto state
  const [currentSlide, setCurrentSlide] = useState<number>(0);

  // Modal active states
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<StationeryItem | null>(null);

  // Modal inputs states
  const [inquiryQty, setInquiryQty] = useState<number>(10);
  const [inquiryNote, setInquiryNote] = useState<string>('');
  const [prodInquiryQty, setProdInquiryQty] = useState<number>(1);
  const [prodInquiryNote, setProdInquiryNote] = useState<string>('');

  // Core offline database loading state
  const loadDatabaseState = () => {
    setBusinessConfig(getOfflineConfig());
    setStationery(getOfflineStationery());
    setServices(getOfflineServices());
    setTransactions(getOfflineTransactions());
  };

  // Initial loading effect
  useEffect(() => {
    loadDatabaseState();
  }, []);

  // Hero slideshow timer
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const handleUpdateConfig = (cfg: BusinessConfig) => {
    setBusinessConfig(cfg);
    saveOfflineConfig(cfg);
  };

  const handleUpdateStationery = (items: StationeryItem[]) => {
    setStationery(items);
    saveOfflineStationery(items);
  };

  const handleUpdateServices = (srvs: ServiceItem[]) => {
    setServices(srvs);
    saveOfflineServices(srvs);
  };

  const handleUpdateTransactions = (txs: Transaction[]) => {
    setTransactions(txs);
    saveOfflineTransactions(txs);
  };

  const handleAddTransactionAndProcess = (tx: Transaction) => {
    const nextTxList = [tx, ...transactions];
    setTransactions(nextTxList);
    saveOfflineTransactions(nextTxList);
  };

  if (!businessConfig) {
    return (
      <div className="min-h-screen bg-[#0b2b40] flex items-center justify-center font-sans text-white">
        <div className="text-center space-y-4">
          <i className="fas fa-print fa-spin text-4xl text-[#f4c542]" />
          <p className="text-sm font-bold font-mono tracking-widest text-[#f4c542]/85">LOADING SMARTLINK DATABASES...</p>
        </div>
      </div>
    );
  }

  // Stock alert counters for standard dashboard notifications
  const lowStockCount = stationery.filter(p => p.stock <= p.minStock).length;

  const navigateToPage = (pageName: string) => {
    setActivePage(pageName);
    setShowMobileMenu(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // WhatsApp click triggers
  const sendServiceWhatsAppQuote = () => {
    if (!selectedService) return;
    let rawPhone = businessConfig.phone.replace(/[\s\-\+\(\)]/g, '');
    if (rawPhone.startsWith('0')) {
      rawPhone = '263' + rawPhone.slice(1);
    }
    const message = `Hello SmartLink Solutions! I'm interested in *${selectedService.name}*.%0AQuantity: ${inquiryQty}%0ADetails/Note: ${inquiryNote}%0A--- Please provide pricing details and delivery times.`;
    window.open(`https://wa.me/${rawPhone}?text=${message}`, '_blank');
    setSelectedService(null);
  };

  const sendProductInquiryQuote = () => {
    if (!selectedProduct) return;
    let rawPhone = businessConfig.phone.replace(/[\s\-\+\(\)]/g, '');
    if (rawPhone.startsWith('0')) {
      rawPhone = '263' + rawPhone.slice(1);
    }
    const message = `Hello SmartLink Solutions! I'm interested in *${selectedProduct.name}*.%0AQuantity: ${prodInquiryQty}%0AAdditional Info: ${prodInquiryNote}%0A--- Please confirm stock price and availability.`;
    window.open(`https://wa.me/${rawPhone}?text=${message}`, '_blank');
    setSelectedProduct(null);
  };

  return (
    <div className="original-html-wrapper flex flex-col min-h-screen">
      {/* Dynamic Header Layout mirroring their precise HTML structure */}
      <header className="bg-[#0b2b40] text-white py-4 sticky top-0 z-[1001] shadow-md border-b border-[#143d56] print:hidden">
        <div className="container flex items-center justify-between flex-wrap gap-4">
          <div className="logo-area" onClick={() => navigateToPage('home')} style={{ cursor: 'pointer' }}>
            <div className="logo-icon">
              <img src="images/log2.jpeg" alt="SmartLink Solutions Logo" onError={(e) => {
                e.currentTarget.src = 'https://images.unsplash.com/photo-1561070791-26c113006238?auto=format&fit=crop&w=150&q=80';
              }} />
            </div>
            <div className="logo-text">
              <h1 className="text-xl md:text-2xl font-black font-sans tracking-tight">{businessConfig.name}</h1>
              <span className="text-xs text-gray-300 font-medium tracking-wide">Printing | Designing | Stationery & Office Supplies</span>
            </div>
          </div>

          <nav className="main-nav hidden lg:block">
            <ul className="flex gap-6 list-none font-semibold text-sm">
              <li><a className={activePage === 'home' ? 'text-[#f4c542]' : 'text-white hover:text-[#f4c542]'} onClick={() => navigateToPage('home')}>Home</a></li>
              <li><a className={activePage === 'services' ? 'text-[#f4c542]' : 'text-white hover:text-[#f4c542]'} onClick={() => navigateToPage('services')}>Services</a></li>
              <li><a className={activePage === 'stationery' ? 'text-[#f4c542]' : 'text-white hover:text-[#f4c542]'} onClick={() => navigateToPage('stationery')}>Stationery</a></li>
              <li><a className={activePage === 'gallery' ? 'text-[#f4c542]' : 'text-white hover:text-[#f4c542]'} onClick={() => navigateToPage('gallery')}>Gallery</a></li>
              <li><a className={activePage === 'contact' ? 'text-[#f4c542]' : 'text-white hover:text-[#f4c542]'} onClick={() => navigateToPage('contact')}>Contact</a></li>
              <li><a className={activePage === 'about' ? 'text-[#f4c542]' : 'text-white hover:text-[#f4c542]'} onClick={() => navigateToPage('about')}>About</a></li>
              <li><a className={activePage === 'privacy' ? 'text-[#f4c542]' : 'text-white hover:text-[#f4c542]'} onClick={() => navigateToPage('privacy')}>Privacy</a></li>
              <li>
                <a 
                  className="bg-[#143d56] py-1 px-3.5 rounded-full text-xs font-bold border border-[#f4c542]/40 text-[#f4c542] hover:bg-[#f4c542] hover:text-[#0b2b40] hover:border-[#f4c542] transition duration-200" 
                  onClick={() => navigateToPage('admin')}
                >
                  <i className="fas fa-database mr-1" /> Database Admin
                </a>
              </li>
            </ul>
          </nav>

          <div className="lg:hidden mobile-menu-btn text-white text-2xl cursor-pointer" onClick={() => setShowMobileMenu(!showMobileMenu)}>
            <i className={showMobileMenu ? 'fas fa-times' : 'fas fa-bars'} />
          </div>
        </div>

        {/* Responsive Mobile Drawer */}
        {showMobileMenu && (
          <div className="lg:hidden bg-[#092233] border-t border-[#143d56] w-full mt-4 flex flex-col items-center gap-4 py-6 font-semibold shadow-inner">
            <a className={`py-1 text-md ${activePage === 'home' ? 'text-[#f4c542]' : 'text-white'}`} onClick={() => navigateToPage('home')}>Home</a>
            <a className={`py-1 text-md ${activePage === 'services' ? 'text-[#f4c542]' : 'text-white'}`} onClick={() => navigateToPage('services')}>Services</a>
            <a className={`py-1 text-md ${activePage === 'stationery' ? 'text-[#f4c542]' : 'text-white'}`} onClick={() => navigateToPage('stationery')}>Stationery</a>
            <a className={`py-1 text-md ${activePage === 'gallery' ? 'text-[#f4c542]' : 'text-white'}`} onClick={() => navigateToPage('gallery')}>Gallery</a>
            <a className={`py-1 text-md ${activePage === 'contact' ? 'text-[#f4c542]' : 'text-white'}`} onClick={() => navigateToPage('contact')}>Contact</a>
            <a className={`py-1 text-md ${activePage === 'about' ? 'text-[#f4c542]' : 'text-white'}`} onClick={() => navigateToPage('about')}>About</a>
            <a className={`py-1 text-md ${activePage === 'privacy' ? 'text-[#f4c542]' : 'text-white'}`} onClick={() => navigateToPage('privacy')}>Privacy</a>
            <a 
              className="mt-2 bg-[#f4c542] text-[#0b2b40] py-2 px-6 rounded-full font-black text-sm flex items-center gap-2 tracking-wide" 
              onClick={() => navigateToPage('admin')}
            >
              <i className="fas fa-database" /> Database Admin
            </a>
          </div>
        )}
      </header>

      {/* Primary Customer-Facing UI Pages Container */}
      <main className="flex-1 flex flex-col bg-white">
        
        {/* PAGE: HOME */}
        {activePage === 'home' && (
          <div className="flex flex-col flex-1">
            {/* Dynamic Slider Slide-Deck and Overlay */}
            <div className="hero min-h-[60vh] md:min-h-[65vh]">
              {HERO_SLIDES.map((slide, idx) => (
                <div 
                  key={idx} 
                  className={`hero-slide ${idx === currentSlide ? 'active' : ''}`}
                  style={{ backgroundImage: `url('${slide.img}')` }}
                />
              ))}
              <div className="hero-overlay" />
              <div className="container hero-content">
                <h2 className="text-3xl md:text-5xl font-extrabold text-[#4dd9f0] tracking-tight mb-2">
                  SmartLink Solutions <span className="text-base md:text-lg block md:inline font-normal text-[#f4c542] italic md:ml-3">Give &amp; Blessed</span>
                </h2>
                <p className="text-md md:text-xl text-gray-200 max-w-2xl mx-auto font-medium mt-1 mb-8 leading-snug">
                  Printing | Photocopying | Graphics Designing | Video Shooting | Stationery &amp; Office Supplies
                </p>
                <div className="hero-buttons flex items-center justify-center gap-2 flex-wrap">
                  <a className="btn-primary" onClick={() => navigateToPage('contact')}>
                    <i className="fab fa-whatsapp mr-1.5" /> Contact Us
                  </a>
                  <a className="btn-secondary" onClick={() => navigateToPage('services')}>
                    All Services
                  </a>
                </div>
              </div>
            </div>

            <div className="container py-12 md:py-16">
              <div className="section-title">
                <h3>Our Services</h3>
                <p className="text-sm font-semibold text-gray-400 mt-1 uppercase tracking-wider">Click any service card for details &amp; instant WhatsApp quote</p>
              </div>

              {/* Dynamic Services grid retrieved from database state */}
              <div className="services-home-grid">
                {services.map((srv) => (
                  <div 
                    key={srv.id} 
                    className="service-tab flex flex-col"
                    onClick={() => {
                      setSelectedService(srv);
                      setInquiryQty(10);
                      setInquiryNote('');
                    }}
                  >
                    <SmartImage 
                      src={srv.imageUrl || 'images/images.jpg'} 
                      alt={srv.name} 
                      fallbackType="school"
                      className="service-tab-img h-44 w-full object-cover"
                    />
                    <div className="service-tab-content">
                      <h3>
                        <i className={`${getFaIcon(srv.icon)} mr-2`} />
                        {srv.name}
                      </h3>
                      <p className="line-clamp-2 md:line-clamp-3 leading-relaxed mt-1 text-gray-500">{srv.shortDesc}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Stationery promotional card */}
              <div className="stationery-teaser flex flex-col md:flex-row items-center justify-between p-8 bg-[#f9f5e8] rounded-3xl mt-6 border border-[#f1ebd8] gap-6">
                <div className="space-y-2 text-center md:text-left">
                  <h3>
                    <i className="fas fa-pencil-alt text-[#f4c542] mr-2" />
                    Stationery &amp; Office Supplies
                  </h3>
                  <p className="text-sm text-gray-600 max-w-2xl leading-relaxed font-medium">
                    We stock a wide range of quality products: high-grade exercise books, white bond reams, writing instruments, school reports, files, tapes, and more. Visit our Hauna Growth Point store or order via WhatsApp!
                  </p>
                </div>
                <a className="btn-outline shrink-0 mt-4 md:mt-0 font-bold" onClick={() => navigateToPage('stationery')}>
                  <i className="fas fa-arrow-right mr-1.5" /> View All Stationery
                </a>
              </div>

              <div className="section-title mt-16">
                <h4>Popular Stationery Items</h4>
              </div>

              {/* Popular Products preview list from database state */}
              <div className="products-grid">
                {stationery.slice(0, 6).map((item) => (
                  <div 
                    key={item.id} 
                    className="product-card flex flex-col"
                    onClick={() => {
                      setSelectedProduct(item);
                      setProdInquiryQty(1);
                      setProdInquiryNote('');
                    }}
                  >
                    <SmartImage 
                      src={item.imageUrl || 'images/office_supplies.png'} 
                      alt={item.name} 
                      fallbackType="office"
                      className="product-card-img h-36 w-full object-cover bg-gray-50"
                    />
                    <div className="product-card-content flex-1 flex flex-col justify-between">
                      <div>
                        <h4>{item.name}</h4>
                        <p className="line-clamp-2 text-gray-400 mt-1">{item.desc}</p>
                      </div>
                      <div className="product-price font-bold text-[#f57912] mt-3">${item.priceUSD.toFixed(2)}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* PAGE: SERVICES */}
        {activePage === 'services' && (
          <div className="container py-12 md:py-16">
            <div className="section-title">
              <h3>All Services at a Glance</h3>
              <p className="text-gray-400 font-semibold mt-1">Full-suite digital and offset print solutions powered by SmartLink creative studio</p>
            </div>

            {/* Services catalog displayed cleanly with details */}
            <div className="services-home-grid">
              {services.map((srv) => (
                <div 
                  key={srv.id} 
                  className="service-tab flex flex-col"
                  onClick={() => {
                    setSelectedService(srv);
                    setInquiryQty(10);
                    setInquiryNote('');
                  }}
                >
                  <SmartImage 
                    src={srv.imageUrl || 'images/images.jpg'} 
                    alt={srv.name} 
                    fallbackType="school"
                    className="service-tab-img h-44 w-full object-cover"
                  />
                  <div className="service-tab-content">
                    <h3>
                      <i className={`${getFaIcon(srv.icon)} mr-2`} />
                      {srv.name}
                    </h3>
                    <p className="leading-relaxed mt-1 text-gray-500 mb-3">{srv.shortDesc}</p>
                    <div className="text-xs bg-slate-50 border border-slate-100 p-2.5 rounded-lg text-gray-600 line-clamp-3 mb-1">
                      {srv.longDesc}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* PAGE: STATIONERY CATALOG */}
        {activePage === 'stationery' && (
          <div className="container py-12 md:py-16">
            <div className="section-title">
              <h3>
                <i className="fas fa-box-open text-[#f4c542] mr-2" />
                Stationery &amp; Office Accessories
              </h3>
              <p className="text-gray-400 font-semibold mt-1">Quality products for school, office, and home – available in‑store and for bulk orders</p>
            </div>

            {/* Full dynamic products inventory grid */}
            <div className="products-grid">
              {stationery.map((item) => (
                <div 
                  key={item.id} 
                  className="product-card flex flex-col"
                  onClick={() => {
                    setSelectedProduct(item);
                    setProdInquiryQty(1);
                    setProdInquiryNote('');
                  }}
                >
                  <SmartImage 
                    src={item.imageUrl || 'images/office_supplies.png'} 
                    alt={item.name} 
                    fallbackType="office"
                    className="product-card-img h-36 w-full object-cover bg-gray-50"
                  />
                  <div className="product-card-content flex-1 flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{item.category}</span>
                      <h4 className="mt-1">{item.name}</h4>
                      <p className="line-clamp-2 text-gray-400 mt-1">{item.desc}</p>
                    </div>
                    <div>
                      <div className="product-price font-bold text-[#f57912] mt-2">${item.priceUSD.toFixed(2)}</div>
                      <span className={`text-[10px] font-bold block mt-1 ${item.stock > 10 ? 'text-emerald-500' : 'text-orange-500'}`}>
                        {item.stock > 0 ? `${item.stock} Available` : 'Out of stock'}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="text-center mt-8">
              <a className="btn-primary" onClick={() => navigateToPage('contact')}>
                <i className="fab fa-whatsapp mr-1.5" /> Inquire About Bulk Orders
              </a>
            </div>
          </div>
        )}

        {/* PAGE: GALLERY PORTFOLIO */}
        {activePage === 'gallery' && (
          <div className="container py-12 md:py-16">
            <div className="section-title">
              <h3>Our Work Gallery</h3>
              <p className="text-gray-400 font-semibold mt-1">Authentic photos of layout projects, printed corporate uniforms, duplicate pads, and registers</p>
            </div>

            <div className="gallery-grid">
              {[
                { img: 'images/binded bkss.jpg', title: 'Spiral Bindings' },
                { img: 'images/dtf printing.jpg', title: 'DTF Printing Machines' },
                { img: 'images/flyer3.jpeg', title: 'Branding Flyers' },
                { img: 'images/printed cup.jpg', title: 'Sublimation Mugs' },
                { img: 'images/printed cups.jpg', title: 'Anniversary Gift Cups' },
                { img: 'images/printed receipt bks.webp', title: 'Invoice Books Stack' },
                { img: 'images/flyer.jpeg', title: 'Creative Banner Flyers' },
                { img: 'images/flyer2.jpeg', title: 'Commercial Promotion Flyers' },
                { img: 'images/invoice printed.jpg', title: 'Custom Printed Invoices' },
                { img: 'images/owner.jpeg', title: 'TK Printerz Workspace Office' }
              ].map((item, idx) => (
                <div key={idx} className="flex flex-col gap-2">
                  <div className="gallery-img-container">
                    <SmartImage 
                      src={item.img} 
                      alt={item.title} 
                      fallbackType="generic"
                      className="gallery-img"
                    />
                  </div>
                  <span className="text-xs font-bold text-gray-600 block pl-1">{item.title}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* PAGE: CONTACT */}
        {activePage === 'contact' && (
          <div className="container py-12 md:py-16">
            <div className="section-title">
              <h3>Get In Touch</h3>
              <p className="text-gray-400 font-semibold mt-1">Visit our Hauna offices or write to us on WhatsApp for same-day operations</p>
            </div>

            <div className="contact-grid">
              <div className="space-y-6">
                <div>
                  <h4 className="flex items-center gap-2.5 text-md font-bold text-[#0b2b40] mb-1">
                    <i className="fas fa-map-marker-alt text-[#f4c542]" /> Address
                  </h4>
                  <p className="text-gray-600 font-medium pl-6">{businessConfig.address}</p>
                </div>

                <div>
                  <h4 className="flex items-center gap-2.5 text-md font-bold text-[#0b2b40] mb-1">
                    <i className="fas fa-phone-alt text-[#f4c542]" /> Phone
                  </h4>
                  <p className="text-gray-600 font-medium pl-6">Cell: {businessConfig.phone}</p>
                  <p className="text-gray-600 font-medium pl-6">Landline: {businessConfig.alternativePhone}</p>
                </div>

                <div>
                  <h4 className="flex items-center gap-2.5 text-md font-bold text-[#0b2b40] mb-1">
                    <i className="fas fa-envelope text-[#f4c542]" /> Email
                  </h4>
                  <p className="text-gray-600 font-medium pl-6">
                    <a href={`mailto:${businessConfig.email}`} className="text-cyan-600 hover:underline">{businessConfig.email}</a>
                  </p>
                </div>

                {/* Bank Account Details */}
                <div className="bank-details space-y-2">
                  <h4 className="flex items-center gap-2 text-sm font-extrabold pb-1 border-b border-gray-200">
                    <i className="fas fa-university" /> Bank Accounts (CABS)
                  </h4>
                  <p className="text-xs text-slate-700 font-bold font-mono">
                    USD Account: <span className="text-[#0b2b40] font-black">{businessConfig.bankUSD.split(':').pop()?.trim()}</span>
                  </p>
                  <p className="text-xs text-slate-700 font-bold font-mono">
                    ZWL Account: <span className="text-[#0b2b40] font-black">{businessConfig.bankZWL.split(':').pop()?.trim()}</span>
                  </p>
                </div>

                <a 
                  href={`https://wa.me/${businessConfig.phone.replace(/[\s\-\+\(\)]/g, '').startsWith('0') ? '263' + businessConfig.phone.replace(/[\s\-\+\(\)]/g, '').slice(1) : businessConfig.phone.replace(/[\s\-\+\(\)]/g, '')}`} 
                  target="_blank" 
                  rel="noreferrer" 
                  className="btn-primary mt-4 flex items-center gap-2 justify-center py-3 w-52 font-black tracking-wide"
                >
                  <i className="fab fa-whatsapp text-lg" /> WhatsApp Now
                </a>
              </div>

              <div>
                <h4 className="font-extrabold text-[#0b2b40] text-sm uppercase mb-1">Working Hours</h4>
                <p className="text-gray-600 font-medium text-xs mb-4">
                  {businessConfig.workingHoursWeekday} <br />
                  {businessConfig.workingHoursWeekend}
                </p>

                <h4 className="font-extrabold text-[#0b2b40] text-sm uppercase mb-2">Location Map</h4>
                <iframe 
                  src="https://maps.google.com/?q=Hauna+Growth+Point+Zimbabwe&output=embed" 
                  height="250" 
                  title="SmartLink Location Map"
                  allowFullScreen
                />
              </div>
            </div>
          </div>
        )}

        {/* PAGE: ABOUT */}
        {activePage === 'about' && (
          <div className="container py-12 md:py-16">
            <div className="section-title">
              <h3>About SmartLink Solutions</h3>
              <p className="text-gray-400 font-semibold mt-1">Pristine creative workspace in the heart of Hauna growth point</p>
            </div>

            <p className="text-md leading-relaxed text-gray-600 max-w-3xl mx-auto text-center font-medium">
              SmartLink Solutions is a premier printing and creative studio based in Hauna Growth Point. We deliver high-quality printing, graphic design, video production, and document services. <strong>We also stock a wide range of stationery and office supplies</strong> – exercise books, bond paper, pens, binding tapes, picture frames, and more. Fast turnaround, competitive prices, and customer satisfaction guaranteed.
            </p>

            <div className="flex justify-center gap-12 mt-12 flex-wrap text-center">
              <div className="p-4">
                <i className="fas fa-check-circle text-[#f4c542] text-3xl mb-2" />
                <p className="font-bold text-gray-800 text-sm">500+ Projects</p>
              </div>
              <div className="p-4">
                <i className="fas fa-clock text-[#f4c542] text-3xl mb-2" />
                <p className="font-bold text-gray-800 text-sm">Same-Day Service</p>
              </div>
              <div className="p-4">
                <i className="fas fa-star text-[#f4c542] text-3xl mb-2" />
                <p className="font-bold text-gray-800 text-sm">Premium Quality</p>
              </div>
            </div>
          </div>
        )}

        {/* PAGE: PRIVACY POLICY */}
        {activePage === 'privacy' && (
          <div className="container py-12 md:py-16">
            <div className="section-title">
              <h3>Privacy Policy</h3>
              <p className="text-gray-400 font-semibold mt-1">Our commitments regarding customer documentation data safety</p>
            </div>

            <div className="max-w-3xl mx-auto space-y-6 text-gray-600 leading-relaxed font-medium">
              <div>
                <span className="text-xs text-gray-400 uppercase font-bold font-mono">Effective Date: 2025 / 2026</span>
                <p className="mt-2 text-md">
                  At SmartLink Solutions, we value your privacy. This policy explains how we collect, use, and protect your personal information.
                </p>
              </div>

              <div>
                <h4 className="font-bold text-[#0b2b40] text-lg">Information Collection</h4>
                <p className="text-sm mt-1">We collect name, phone, email, and address when you place an order or request a quote. Payments via bank transfer are secure.</p>
              </div>

              <div>
                <h4 className="font-bold text-[#0b2b40] text-lg">Use of Information</h4>
                <p className="text-sm mt-1">We use data to process orders, communicate, and improve services. We never sell or share your data.</p>
              </div>

              <div>
                <h4 className="font-bold text-[#0b2b40] text-lg">Cookies</h4>
                <p className="text-sm mt-1">Only essential cookies for navigation and user session records.</p>
              </div>

              <div>
                <h4 className="font-bold text-[#0b2b40] text-lg">Data Security</h4>
                <p className="text-sm mt-1">We implement reasonable security measures. Physical print documents are securely disposed of, and storage disks are fully cleared of draft designs periodically.</p>
              </div>

              <div>
                <h4 className="font-bold text-[#0b2b40] text-lg">Your Rights</h4>
                <p className="text-sm mt-1">Request access, correction, or deletion by emailing us at <span className="font-bold">{businessConfig.email}</span>.</p>
              </div>
            </div>
          </div>
        )}

        {/* PAGE: DATABASE ADMIN CONSOLE PORTAL */}
        {activePage === 'admin' && (
          <div className="bg-slate-50/50 flex-1 flex flex-col p-4 md:p-6 print:bg-white print:p-0">
            {/* Header Control banner linking back */}
            <div className="max-w-7xl mx-auto w-full flex flex-col md:flex-row md:items-center md:justify-between pb-5 border-b border-slate-200 gap-4 mb-4 select-none print:hidden">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-lg font-black text-[#0b2b40] tracking-tight">Database Administration Core</span>
                  <span className="text-[10px] text-indigo-600 font-bold font-mono bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-md uppercase tracking-wide">
                    SECURED PORTAL
                  </span>
                </div>
                <p className="text-xs text-gray-500 font-medium">
                  Standard Conversion rate is set to: <strong className="text-indigo-600">1 USD = {businessConfig.exchangeRate} ZWL / ZiG</strong>
                </p>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <button 
                  onClick={() => navigateToPage('home')} 
                  className="bg-white hover:bg-slate-100 border border-slate-200 py-2 px-4 rounded-xl text-xs font-bold text-gray-700 cursor-pointer flex items-center gap-1.5 transition"
                >
                  <i className="fas fa-home" /> Back to Storefront
                </button>
                <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 py-1.5 px-3.5 rounded-xl">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Offline SQLite/JSON State Synced
                </div>
              </div>
            </div>

            {/* Navigation control tabs within database area */}
            <div className="max-w-7xl mx-auto w-full flex items-center overflow-x-auto gap-2 p-1.5 bg-white rounded-xl border border-gray-150 shadow-xs max-w-max select-none mb-6 scrollbar-thin print:hidden">
              <button
                onClick={() => setAdminTab('dashboard')}
                className={`flex items-center gap-1.5 px-4.5 py-2.5 rounded-lg text-xs font-black uppercase tracking-wider transition cursor-pointer whitespace-nowrap ${
                  adminTab === 'dashboard' ? 'bg-[#0b2b40] text-white' : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100/50'
                }`}
              >
                <i className="fas fa-chart-line" /> Control Deck
              </button>

              <button
                onClick={() => setAdminTab('inventory')}
                className={`flex items-center gap-1.5 px-4.5 py-2.5 rounded-lg text-xs font-black uppercase tracking-wider transition cursor-pointer whitespace-nowrap ${
                  adminTab === 'inventory' ? 'bg-[#0b2b40] text-white' : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100/50'
                }`}
              >
                <i className="fas fa-boxes" /> Stationery Stock
                {lowStockCount > 0 && (
                  <span className="text-[10px] bg-red-500 text-white font-mono font-bold px-1.5 py-0.5 rounded-full flex items-center gap-0.5">
                    {lowStockCount}
                  </span>
                )}
              </button>

              <button
                onClick={() => setAdminTab('services')}
                className={`flex items-center gap-1.5 px-4.5 py-2.5 rounded-lg text-xs font-black uppercase tracking-wider transition cursor-pointer whitespace-nowrap ${
                  adminTab === 'services' ? 'bg-[#0b2b40] text-white' : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100/50'
                }`}
              >
                <i className="fas fa-layer-group" /> Services DB
              </button>

              <button
                onClick={() => setAdminTab('pos')}
                className={`flex items-center gap-1.5 px-4.5 py-2.5 rounded-lg text-xs font-black uppercase tracking-wider transition cursor-pointer whitespace-nowrap ${
                  adminTab === 'pos' ? 'bg-[#0b2b40] text-white' : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100/50'
                }`}
              >
                <i className="fas fa-cash-register" /> POS Checkout
              </button>

              <button
                onClick={() => setAdminTab('logs')}
                className={`flex items-center gap-1.5 px-4.5 py-2.5 rounded-lg text-xs font-black uppercase tracking-wider transition cursor-pointer whitespace-nowrap ${
                  adminTab === 'logs' ? 'bg-[#0b2b40] text-white' : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100/50'
                }`}
              >
                <i className="fas fa-history" /> Invoices Log
              </button>

              <button
                onClick={() => setAdminTab('settings')}
                className={`flex items-center gap-1.5 px-4.5 py-2.5 rounded-lg text-xs font-black uppercase tracking-wider transition cursor-pointer whitespace-nowrap ${
                  adminTab === 'settings' ? 'bg-[#0b2b40] text-white' : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100/50'
                }`}
              >
                <i className="fas fa-sliders-h" /> Configurations
              </button>
            </div>

            {/* Render Administrative core DB Views inside same page scope */}
            <div className="max-w-7xl mx-auto w-full print:p-0">
              {adminTab === 'dashboard' && (
                <Dashboard 
                  stationery={stationery}
                  services={services}
                  transactions={transactions}
                  exchangeRate={businessConfig.exchangeRate}
                  onNavigate={(tab) => setAdminTab(tab)}
                />
              )}

              {adminTab === 'inventory' && (
                <StationeryDb 
                  stationery={stationery}
                  exchangeRate={businessConfig.exchangeRate}
                  onUpdateStationery={handleUpdateStationery}
                />
              )}

              {adminTab === 'services' && (
                <ServicesDb 
                  services={services}
                  exchangeRate={businessConfig.exchangeRate}
                  onUpdateServices={handleUpdateServices}
                />
              )}

              {adminTab === 'pos' && (
                <PosSystem 
                  stationery={stationery}
                  services={services}
                  businessConfig={businessConfig}
                  onCheckout={handleAddTransactionAndProcess}
                  onUpdateStationery={handleUpdateStationery}
                />
              )}

              {adminTab === 'logs' && (
                <InvoicesLog 
                  transactions={transactions}
                  stationery={stationery}
                  businessConfig={businessConfig}
                  onUpdateTransactions={handleUpdateTransactions}
                  onUpdateStationery={handleUpdateStationery}
                />
              )}

              {adminTab === 'settings' && (
                <ConfigSettings 
                  config={businessConfig}
                  onUpdateConfig={handleUpdateConfig}
                  onRefreshDatabase={loadDatabaseState}
                />
              )}
            </div>
          </div>
        )}

      </main>

      {/* Dynamic contact strip across bottom matching HTML design */}
      <div className="contact-strip text-xs md:text-sm select-none print:hidden">
        <div className="container strip-flex">
          <span>
            <i className="fas fa-map-marker-alt mr-2 text-[#f4c542]" />
            {businessConfig.address}
          </span>
          <span>
            <i className="fas fa-phone-alt mr-2 text-[#f4c542]" />
            {businessConfig.phone} | {businessConfig.alternativePhone}
          </span>
          <span>
            <i className="fas fa-envelope mr-2 text-[#f4c542]" />
            {businessConfig.email}
          </span>
        </div>
      </div>

      {/* Core Footer mirroring original design exactly */}
      <footer className="print:hidden">
        <div className="container footer-grid">
          <div className="footer-col">
            <h4><i className="fas fa-print mr-1.5" /> {businessConfig.name}</h4>
            <p className="text-sm leading-relaxed mb-4 text-slate-400">Premium printing, creative solutions &amp; office stationery supplies in Hauna Growth Point.</p>
            <div className="social-icons">
              <a href={`https://wa.me/${businessConfig.phone.replace(/[\s\-\+\(\)]/g, '').startsWith('0') ? '263' + businessConfig.phone.replace(/[\s\-\+\(\)]/g, '').slice(1) : businessConfig.phone.replace(/[\s\-\+\(\)]/g, '')}`} target="_blank" rel="noreferrer"><i className="fab fa-whatsapp" /></a>
              <a href="#facebook"><i className="fab fa-facebook" /></a>
              <a href="#instagram"><i className="fab fa-instagram" /></a>
              <a href="#twitter"><i className="fab fa-twitter" /></a>
            </div>
          </div>
          <div className="footer-col">
            <h4>Quick Links</h4>
            <ul className="text-sm space-y-2">
              <li><a onClick={() => navigateToPage('services')}>All Services</a></li>
              <li><a onClick={() => navigateToPage('stationery')}>Stationery</a></li>
              <li><a onClick={() => navigateToPage('gallery')}>Portfolio</a></li>
              <li><a onClick={() => navigateToPage('privacy')}>Privacy Policy</a></li>
            </ul>
          </div>
          <div className="footer-col">
            <h4>Contact Info</h4>
            <p className="text-sm text-slate-400 mb-2"><i className="fas fa-map-pin mr-2 text-[#f4c542]" /> {businessConfig.address}</p>
            <p className="text-sm text-slate-400 mb-2"><i className="fas fa-mobile-alt mr-2 text-[#f4c542]" /> Cell: {businessConfig.phone}</p>
            <p className="text-sm text-slate-400 mb-2"><i className="fas fa-phone mr-2 text-[#f4c542]" /> Landline: {businessConfig.alternativePhone}</p>
            <p className="text-sm text-slate-400"><i className="fas fa-envelope mr-2 text-[#f4c542]" /> {businessConfig.email}</p>
          </div>
          <div className="footer-col">
            <h4>Bank Accounts</h4>
            <p className="text-xs text-slate-400 leading-snug"><strong>CABS (USD)</strong><br />{businessConfig.bankUSD}</p>
            <p className="text-xs text-slate-400 leading-snug mt-3"><strong>CABS (ZWL)</strong><br />{businessConfig.bankZWL}</p>
            <p className="text-sm text-[#f4c542] mt-4 font-bold"><i className="fas fa-clock mr-1.5" /> Everyday: 7am - 6pm</p>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} SmartLink Solutions — All rights reserved. | Quality prints, stationery &amp; corporate creative solutions</p>
        </div>
      </footer>

      {/* MODAL FOR SERVICES - Populated and interactive dynamically in React */}
      {selectedService && (
        <div className="modal">
          <div className="modal-content">
            <span className="close-modal" onClick={() => setSelectedService(null)}>&times;</span>
            <div>
              <h2><i className="fas fa-print mr-2 text-[#f4c542]" /> {selectedService.name}</h2>
              <SmartImage 
                src={selectedService.imageUrl || 'images/images.jpg'} 
                alt={selectedService.name} 
                fallbackType="school"
              />
              <p className="text-sm text-slate-700 font-medium leading-relaxed my-3 mb-4">
                <strong>Service Details:</strong> {selectedService.longDesc}
              </p>
              <hr className="border-gray-100" />
              <p className="text-xs text-emerald-600 font-bold mt-3 mb-1">
                <i className="fas fa-lock mr-1.5" /> Same-Day Printing | Competitive Rates | High-Resolution Quality Guaranteed
              </p>
            </div>

            <div className="space-y-4 shadow-2xs mt-4">
              <div>
                <label htmlFor="modalQty" className="font-semibold block mb-1 text-xs text-gray-700">Quantity / Copies / Packs</label>
                <input 
                  type="number" 
                  id="modalQty" 
                  className="w-full bg-slate-50 border border-slate-200 outline-none p-3.5 rounded-xl text-sm"
                  placeholder="e.g. 50" 
                  value={inquiryQty}
                  onChange={(e) => setInquiryQty(Math.max(1, parseInt(e.target.value) || 1))}
                />
              </div>

              <div>
                <label htmlFor="modalNote" className="font-semibold block mb-1 text-xs text-gray-700">Special instructions (size, paper quality, binding layout, details...)</label>
                <textarea 
                  id="modalNote" 
                  rows={3} 
                  className="w-full bg-slate-50 border border-slate-200 outline-none p-3.5 rounded-xl text-sm"
                  placeholder="Tell us your printing specifications..."
                  value={inquiryNote}
                  onChange={(e) => setInquiryNote(e.target.value)}
                />
              </div>

              <button 
                onClick={sendServiceWhatsAppQuote}
                className="btn-primary w-full tracking-wide py-4.5"
              >
                <i className="fab fa-whatsapp mr-2" /> Request Quote via WhatsApp
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL FOR PRODUCT INQUIRY - Populated and interactive dynamically in React */}
      {selectedProduct && (
        <div className="modal">
          <div className="modal-content">
            <span className="close-modal" onClick={() => setSelectedProduct(null)}>&times;</span>
            <div>
              <h2><i className="fas fa-box-open mr-2 text-[#f4c542]" /> {selectedProduct.name}</h2>
              <SmartImage 
                src={selectedProduct.imageUrl || 'images/office_supplies.png'} 
                alt={selectedProduct.name} 
                fallbackType="office"
              />
              <p className="text-sm text-slate-700 font-semibold my-2">{selectedProduct.desc}</p>
              <p className="font-black text-2xl text-[#f57912] my-3">${selectedProduct.priceUSD.toFixed(2)}</p>
              <div className="flex items-center gap-2 p-3 bg-emerald-50 border border-emerald-100 rounded-xl text-xs text-emerald-800 font-bold mb-4">
                <i className="fas fa-check-circle" /> {selectedProduct.stock > 0 ? `In stock (${selectedProduct.stock} available)` : 'In stock / available for fast bulk logistics'}
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label htmlFor="productQty" className="font-semibold block mb-1 text-xs text-gray-700">Required Quantity</label>
                <input 
                  type="number" 
                  id="productQty" 
                  className="w-full bg-slate-50 border border-slate-200 outline-none p-3.5 rounded-xl text-sm"
                  placeholder="How many?" 
                  value={prodInquiryQty}
                  onChange={(e) => setProdInquiryQty(Math.max(1, parseInt(e.target.value) || 1))}
                />
              </div>

              <div>
                <label htmlFor="productNote" className="font-semibold block mb-1 text-xs text-gray-700">Additional specifications or delivery details</label>
                <textarea 
                  id="productNote" 
                  rows={2} 
                  className="w-full bg-slate-50 border border-slate-200 outline-none p-3.5 rounded-xl text-sm"
                  placeholder="Any details, school requirements, or delivery location..."
                  value={prodInquiryNote}
                  onChange={(e) => setProdInquiryNote(e.target.value)}
                />
              </div>

              <button 
                onClick={sendProductInquiryQuote}
                className="btn-primary w-full tracking-wide py-4.5"
              >
                <i className="fab fa-whatsapp mr-2" /> Inquire via WhatsApp
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
