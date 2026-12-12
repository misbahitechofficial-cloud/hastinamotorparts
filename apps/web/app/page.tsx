'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import Link from 'next/link';
import {
  Search,
  Copy,
  Plus,
  Check,
  CheckCircle2,
  X,
  ClipboardList,
  Send,
  Mail,
  MessageCircle,
  Phone,
  FileSpreadsheet,
  Trash2,
  ArrowRight,
  ShieldCheck,
  Package,
  Handshake,
  Globe2,
  Truck,
  Headphones,
  Car,
  Layers,
  Wrench,
  Disc,
  Cog,
  Boxes,
  LayoutGrid,
  List,
  ZoomIn,
  ZoomOut,
  Maximize2
} from 'lucide-react';
import { CATALOGUE_DB } from '@/lib/embeddedCatalogue';
import { useEnquiry } from '@/lib/enquiryContext';

// Compact DB row model
interface CatalogPart {
  id: number;
  modelCode: string;
  modelLabel: string;
  brand: string;
  fig: string;
  category: string;
  partNo: string;
  desc: string;
  qty: string;
  refNo: string;
  img: string;
  searchBlob: string;
}

export default function HomePage() {
  const { items, addItem, removeItem, updateQuantity, clearEnquiry, totalCount } = useEnquiry();

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchInput, setSearchInput] = useState<string>('');
  const [selectedModel, setSelectedModel] = useState<string>('ALL');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid'); // Default to Diagram Card Grid View
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(12);

  // Diagram Lightbox Modal State
  const [selectedDiagramPart, setSelectedDiagramPart] = useState<CatalogPart | null>(null);
  const [zoomLevel, setZoomLevel] = useState<number>(1);

  // UI Modals & Drawers
  const [isRfqDrawerOpen, setIsRfqDrawerOpen] = useState<boolean>(false);
  const [isQuoteModalOpen, setIsQuoteModalOpen] = useState<boolean>(false);
  const [quoteSubmitted, setQuoteSubmitted] = useState<boolean>(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Quote Form State
  const [quoteForm, setQuoteForm] = useState({
    name: '',
    company: '',
    email: '',
    phone: '',
    country: 'United Arab Emirates',
    type: 'Wholesale Supply',
    message: ''
  });

  // Expand compact DB for lightning fast search
  const allParts: CatalogPart[] = useMemo(() => {
    return CATALOGUE_DB.r.map((row, idx) => {
      const m = CATALOGUE_DB.m[row[0]];
      return {
        id: idx,
        modelCode: m.code,
        modelLabel: m.label,
        brand: m.brand,
        fig: row[1],
        category: CATALOGUE_DB.c[row[2]],
        partNo: row[3],
        desc: row[4],
        qty: String(row[5] || '1'),
        refNo: String(row[6] || ''),
        img: String(row[7] || ''),
        searchBlob: (
          m.brand + ' ' +
          m.code + ' ' +
          m.label + ' ' +
          row[1] + ' ' +
          CATALOGUE_DB.c[row[2]] + ' ' +
          row[3] + ' ' +
          row[4]
        ).toLowerCase()
      };
    });
  }, []);

  // Listen to custom header drawer event
  useEffect(() => {
    const handleOpenDrawer = () => setIsRfqDrawerOpen(true);
    window.addEventListener('open-rfq-drawer', handleOpenDrawer);
    return () => window.removeEventListener('open-rfq-drawer', handleOpenDrawer);
  }, []);

  // Show Toast notification
  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2500);
  };

  // Copy to clipboard helper
  const copyText = (text: string, successMsg: string) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast(successMsg)).catch(() => fallbackCopy(text, successMsg));
    } else {
      fallbackCopy(text, successMsg);
    }
  };

  const fallbackCopy = (text: string, successMsg: string) => {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast(successMsg);
    } catch {
      showToast('Unable to copy automatically');
    }
    document.body.removeChild(ta);
  };

  // Search filter
  const filteredParts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const tokens = q.split(/\s+/).filter(Boolean);
    return allParts.filter((p) => {
      if (selectedModel !== 'ALL' && p.modelCode !== selectedModel) return false;
      return tokens.every((t) => p.searchBlob.includes(t));
    });
  }, [allParts, selectedModel, searchQuery]);

  // Pagination calculation
  const total = filteredParts.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const pageItems = filteredParts.slice(startIdx, startIdx + pageSize);
  const showStart = total === 0 ? 0 : startIdx + 1;
  const showEnd = Math.min(startIdx + pageSize, total);

  // Cart lookup map
  const cartMap = useMemo(() => {
    const map = new Map<string, number>();
    items.forEach((it) => {
      map.set(it.partNumber.toLowerCase(), it.quantity);
    });
    return map;
  }, [items]);

  // Add to RFQ Basket
  const handleAddToRfq = (part: CatalogPart) => {
    addItem({
      partNumber: part.partNo,
      name: part.desc,
      grade: 'OEM Genuine',
      moq: parseInt(part.qty, 10) || 1
    }, 1);
    showToast(`Added ${part.partNo} to RFQ Basket`);
  };

  // Download CSV helper
  const downloadCsv = (filename: string, rows: (string | number)[][]) => {
    const csv = rows.map((r) => r.map((v) => '"' + String(v).replace(/"/g, '""') + '"').join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadRfqCsv = () => {
    if (items.length === 0) {
      showToast('RFQ Basket is empty');
      return;
    }
    const headers = ['Item No.', 'OEM Part Number', 'Description', 'Quantity Requested'];
    const rows = items.map((it, idx) => [idx + 1, it.partNumber, it.name, it.quantity]);
    downloadCsv('Hastina_RFQ_Quotation_Request.csv', [headers, ...rows]);
    showToast('Downloaded RFQ Basket CSV');
  };

  const formatRfqText = () => {
    if (items.length === 0) return 'No OEM parts in RFQ Basket.';
    return items.map((i, idx) =>
      `${idx + 1}. OEM: ${i.partNumber} | ${i.name} | Qty: ${i.quantity}`
    ).join('\n');
  };

  // Search submission
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchInput.trim()) {
      showToast('Please enter a part number, OEM or product name');
      return;
    }
    setSearchQuery(searchInput.trim());
    setCurrentPage(1);
    const searchTarget = document.getElementById('search');
    if (searchTarget) {
      searchTarget.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleClearSearch = () => {
    setSearchInput('');
    setSearchQuery('');
    setCurrentPage(1);
  };

  // Quote form submission
  const handleQuoteFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setQuoteSubmitted(true);
    try {
      await fetch('/api/admin/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: quoteForm.name,
          company: quoteForm.company,
          country: quoteForm.country,
          email: quoteForm.email,
          phone: quoteForm.phone,
          type: quoteForm.type,
          message: quoteForm.message,
          items: items.map((i) => ({
            partNumber: i.partNumber,
            name: i.name,
            quantity: i.quantity
          })),
          status: 'NEW'
        })
      });
    } catch (err) {
      console.error(err);
    }
    setTimeout(() => {
      setQuoteSubmitted(false);
      setIsQuoteModalOpen(false);
      clearEnquiry();
      showToast('Thank you! Your quotation request has been recorded in Hastina Portal.');
    }, 1500);
  };

  return (
    <div className="w-full bg-white text-[#10213a] font-sans antialiased selection:bg-[#f36b21]/20 selection:text-[#f36b21]">

      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed bottom-20 right-5 z-50 bg-[#226AB3] text-white text-xs sm:text-sm font-semibold px-4 py-3 rounded-xl shadow-2xl border border-white/20 flex items-center gap-2 animate-in fade-in slide-in-from-bottom-2">
          <CheckCircle2 className="w-4 h-4 text-[#f36b21]" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* =========================================================================
          1. HERO SECTION (#home)
      ========================================================================= */}
      <section
        id="home"
        className="relative min-h-[460px] md:min-h-[520px] bg-[#226AB3] text-white overflow-hidden flex items-center"
        style={{
          backgroundImage: `linear-gradient(90deg, rgba(24, 79, 136, 0.90) 0%, rgba(34, 106, 179, 0.62) 38%, rgba(34, 106, 179, 0.05) 72%), url('/images/hastina-hero-banner.jpg?v=2')`,
          backgroundPosition: 'center right',
          backgroundSize: 'cover',
          backgroundRepeat: 'no-repeat'
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-[#184f88]/45 via-transparent to-transparent pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 z-10 w-full">
          <div className="max-w-2xl">
            <div className="text-[11px] sm:text-xs font-black tracking-[4px] uppercase text-[#e3f0fc] mb-3">
              IMPORT &nbsp;|&nbsp; EXPORT &nbsp;|&nbsp; WHOLESALE SUPPLY
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-[54px] font-black uppercase tracking-tight leading-[1.08] mb-4">
              GLOBAL AUTOMOTIVE<br />
              PARTS <span className="text-[#ff853d]">SOURCING &amp; SUPPLY</span>
            </h1>

            <p className="text-sm sm:text-base lg:text-lg text-[#f0f6fd] leading-relaxed max-w-xl mb-6">
              Your Trusted Partner for Automotive Spare Parts Trading, International Sourcing and Global Supply Solutions.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 mb-8">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 bg-[#f36b21] hover:bg-[#db5b12] text-white font-bold text-sm px-6 py-3.5 rounded-xl transition-all shadow-md hover:-translate-y-0.5"
              >
                <span>Explore Products</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={() => setIsQuoteModalOpen(true)}
                className="inline-flex items-center gap-2 bg-transparent hover:bg-white hover:text-[#226AB3] text-white font-bold text-sm px-6 py-3.5 rounded-xl border border-white transition-all cursor-pointer"
              >
                <ClipboardList className="w-4 h-4" />
                <span>Request a Quote</span>
              </button>
            </div>

            {/* Carousel Dots */}
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#f36b21]" />
              <span className="w-2.5 h-2.5 rounded-full bg-white/70" />
              <span className="w-2.5 h-2.5 rounded-full bg-white/70" />
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          2. TRADE BAR (4-PILLAR STRIP)
      ========================================================================= */}
      <section className="bg-[#1A5591] text-white relative border-y border-[#3883CE]/40">
        {/* Angled orange chevron ends */}
        <div className="hidden lg:block absolute left-0 top-0 bottom-0 w-4 bg-[#f36b21] [clip-path:polygon(0_0,100%_0,0_100%)]" />
        <div className="hidden lg:block absolute right-0 top-0 bottom-0 w-4 bg-[#f36b21] [clip-path:polygon(100%_0,100%_100%,0_100%)]" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 divide-y lg:divide-y-0 lg:divide-x divide-white/15">
            {/* Pillar 1 */}
            <div className="flex items-center gap-3.5 px-2 sm:px-4 py-1">
              <span className="text-2xl sm:text-3xl text-[#ff853d] shrink-0 font-bold">▤</span>
              <div className="leading-tight">
                <strong className="block text-xs sm:text-sm font-bold text-white">International<br className="hidden sm:block" /> Sourcing</strong>
                <span className="text-[10px] sm:text-[11px] text-[#dcebfa] block mt-0.5">Reliable supply network</span>
              </div>
            </div>

            {/* Pillar 2 */}
            <div className="flex items-center gap-3.5 px-2 sm:px-4 py-1">
              <span className="text-2xl sm:text-3xl text-[#ff853d] shrink-0">📦</span>
              <div className="leading-tight">
                <strong className="block text-xs sm:text-sm font-bold text-white">Wholesale<br className="hidden sm:block" /> Supply</strong>
                <span className="text-[10px] sm:text-[11px] text-[#dcebfa] block mt-0.5">Bulk orders &amp; distribution</span>
              </div>
            </div>

            {/* Pillar 3 */}
            <div className="flex items-center gap-3.5 px-2 sm:px-4 py-1 pt-3 lg:pt-1">
              <span className="text-2xl sm:text-3xl text-[#ff853d] shrink-0">🚢</span>
              <div className="leading-tight">
                <strong className="block text-xs sm:text-sm font-bold text-white">Import &amp;<br className="hidden sm:block" /> Export</strong>
                <span className="text-[10px] sm:text-[11px] text-[#dcebfa] block mt-0.5">Global trade solutions</span>
              </div>
            </div>

            {/* Pillar 4 */}
            <div className="flex items-center gap-3.5 px-2 sm:px-4 py-1 pt-3 lg:pt-1">
              <span className="text-2xl sm:text-3xl text-[#ff853d] shrink-0">🚚</span>
              <div className="leading-tight">
                <strong className="block text-xs sm:text-sm font-bold text-white">Logistics<br className="hidden sm:block" /> Support</strong>
                <span className="text-[10px] sm:text-[11px] text-[#dcebfa] block mt-0.5">On-time &amp; secure delivery</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          3. "FIND THE RIGHT PART" SEARCH BAND & INTERACTIVE SEARCH
      ========================================================================= */}
      <section id="search" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="bg-[#edf3f9] rounded-2xl p-4 sm:p-6 lg:p-7 border border-[#d6e2ee] shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            {/* Left title */}
            <div className="md:col-span-4 lg:col-span-5">
              <h2 className="text-xl sm:text-2xl font-black text-[#226AB3] tracking-tight">
                Find the Right Part
              </h2>
              <p className="text-xs sm:text-sm text-[#44556c] mt-0.5 font-medium">
                Search by Part Number, OEM or Product Name
              </p>
            </div>

            {/* Right search input */}
            <div className="md:col-span-8 lg:col-span-7">
              <form onSubmit={handleSearchSubmit} className="flex bg-white rounded-xl border border-[#aebdce] shadow-xs overflow-hidden">
                <div className="relative flex-1 flex items-center">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5" />
                  <input
                    type="text"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="Enter Part Number / OEM / Product Name..."
                    className="w-full text-xs sm:text-sm text-[#226AB3] pl-10 pr-9 py-3 sm:py-3.5 bg-transparent border-0 outline-none focus:ring-0 placeholder:text-slate-400"
                  />
                  {searchInput && (
                    <button
                      type="button"
                      onClick={handleClearSearch}
                      className="absolute right-3 text-slate-400 hover:text-[#226AB3] p-1 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <button
                  type="submit"
                  className="bg-[#f36b21] hover:bg-[#db5b12] text-white font-bold text-xs sm:text-sm px-6 sm:px-8 py-3 sm:py-3.5 transition-colors cursor-pointer shrink-0"
                >
                  Search
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Live Search Results (Only shown when user actively searches) */}
        {searchQuery.trim() && (
          <div className="mt-6 space-y-4 animate-in fade-in duration-300">
            {/* Results Header / Stats */}
            <div className="bg-blue-50/90 border border-blue-200 text-blue-900 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-[#226AB3]">Search Results:</span>
                <span>Found <strong>{total}</strong> parts matching &quot;{searchQuery}&quot; (Showing {showStart}–{showEnd})</span>
              </div>

              <div className="flex items-center gap-3 flex-wrap">
                {/* View Mode Toggle: Grid vs Table */}
                <div className="inline-flex rounded-lg border border-blue-200 bg-white p-0.5 shadow-2xs">
                  <button
                    type="button"
                    onClick={() => setViewMode('grid')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-bold transition-all cursor-pointer ${viewMode === 'grid'
                        ? 'bg-[#226AB3] text-white shadow-2xs'
                        : 'text-slate-600 hover:text-[#226AB3]'
                      }`}
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                    <span>Diagrams</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('table')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-bold transition-all cursor-pointer ${viewMode === 'table'
                        ? 'bg-[#226AB3] text-white shadow-2xs'
                        : 'text-slate-600 hover:text-[#226AB3]'
                      }`}
                  >
                    <List className="w-3.5 h-3.5" />
                    <span>Table</span>
                  </button>
                </div>

                {/* Per page selector */}
                <div className="flex items-center gap-1.5 text-xs text-slate-600">
                  <span>Per page:</span>
                  <select
                    value={pageSize}
                    onChange={(e) => { setPageSize(Number(e.target.value)); setCurrentPage(1); }}
                    className="bg-white border border-slate-300 rounded px-2 py-1 text-xs font-bold text-[#226AB3] cursor-pointer"
                  >
                    <option value={12}>12</option>
                    <option value={24}>24</option>
                    <option value={48}>48</option>
                  </select>
                </div>

                <button
                  type="button"
                  onClick={handleClearSearch}
                  className="text-[#f36b21] hover:underline font-bold text-xs cursor-pointer ml-1"
                >
                  Clear Search
                </button>
              </div>
            </div>

            {/* Results Body: Diagrams Grid or Table */}
            {pageItems.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500">
                No spare parts matched &quot;{searchQuery}&quot;. Try searching another part number or explore categories below.
              </div>
            ) : viewMode === 'grid' ? (
              /* ================= DIAGRAM CARD GRID VIEW (MATCHES SCREENSHOT) ================= */
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {pageItems.map((p) => {
                  const inCartQty = cartMap.get(p.partNo.toLowerCase()) || 0;

                  return (
                    <div
                      key={p.id}
                      className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col justify-between shadow-xs hover:shadow-md hover:border-[#f36b21]/50 transition-all duration-300 group"
                    >
                      {/* 1. TOP DIAGRAM IMAGE AREA (Click to open zoom lightbox) */}
                      <div
                        onClick={() => { setSelectedDiagramPart(p); setZoomLevel(1); }}
                        className="relative h-44 sm:h-48 bg-white border-b border-slate-100 p-2.5 flex items-center justify-center overflow-hidden cursor-pointer group-hover:bg-slate-50/60 transition-colors"
                        title="Click to zoom exploded schematic diagram"
                      >
                        {p.img ? (
                          <img
                            src={p.img}
                            alt={p.desc}
                            loading="lazy"
                            className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-105"
                          />
                        ) : (
                          <div className="text-slate-300 flex flex-col items-center justify-center gap-1 py-8">
                            <Layers className="w-10 h-10 opacity-30" />
                            <span className="text-[10px] text-slate-400 font-medium">Technical Diagram</span>
                          </div>
                        )}

                        {/* Top-Left Badges: PLATE / FIG and REF # (Yellow/Amber) */}
                        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 flex-wrap max-w-[85%] z-10">
                          <span className="px-2 py-0.5 rounded-md bg-[#226AB3] text-white text-[10px] sm:text-[11px] font-bold shadow-2xs">
                            {p.fig}
                          </span>
                          {p.refNo && (
                            <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-950 border border-amber-300 text-[10px] sm:text-[11px] font-extrabold shadow-2xs">
                              REF #{p.refNo}
                            </span>
                          )}
                        </div>

                        {/* Top-Right Maximize Icon on hover */}
                        <div className="absolute top-2.5 right-2.5 opacity-0 group-hover:opacity-100 transition-opacity bg-white/90 p-1 rounded-md text-slate-700 shadow-xs">
                          <Maximize2 className="w-3.5 h-3.5" />
                        </div>

                        {/* Bottom-Right Qty Badge */}
                        <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-md bg-slate-100/95 text-slate-700 border border-slate-200/90 text-[10px] sm:text-[11px] font-bold shadow-2xs z-10">
                          Qty: {p.qty}
                        </span>
                      </div>

                      {/* 2. CARD CONTENT BODY */}
                      <div className="p-3.5 flex-1 flex flex-col justify-between gap-2.5">
                        <div>
                          {/* Category Title in Light Blue (matches user screenshot) */}
                          <div className="flex items-center justify-between gap-1 mb-1">
                            <span className="text-[11px] sm:text-xs font-semibold text-sky-600 truncate block">
                              {p.category}
                            </span>
                            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border shrink-0 ${p.brand === 'Bajaj'
                                ? 'bg-sky-50 text-sky-900 border-sky-200'
                                : 'bg-blue-50 text-blue-900 border-blue-200'
                              }`}>
                              {p.brand}
                            </span>
                          </div>

                          {/* Part Description / Name in bold */}
                          <h4 className="font-extrabold text-xs sm:text-sm text-[#226AB3] leading-snug line-clamp-2" title={p.desc}>
                            {p.desc}
                          </h4>
                        </div>

                        {/* 3. BOTTOM ROW: PART NUMBER + COPY + ADD RFQ */}
                        <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
                          <span className="font-mono text-xs sm:text-[13px] font-bold text-slate-900 tracking-tight">
                            {p.partNo}
                          </span>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={(e) => { e.stopPropagation(); copyText(p.partNo, `Copied ${p.partNo}`); }}
                              className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
                              title="Copy Part Number"
                            >
                              Copy
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                addItem({
                                  partNumber: p.partNo,
                                  name: p.desc,
                                  grade: 'OEM Genuine',
                                  moq: parseInt(p.qty, 10) || 1
                                }, 1);
                                showToast(`Added ${p.partNo} to RFQ Basket`);
                              }}
                              className={`px-2.5 py-1 rounded-md text-xs font-bold transition-all cursor-pointer ${inCartQty > 0
                                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                                  : 'bg-[#226AB3] hover:bg-[#f36b21] text-white'
                                }`}
                            >
                              {inCartQty > 0 ? `✓ (${inCartQty})` : '+ Add'}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              /* ================= TABLE LIST VIEW ================= */
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[700px]">
                    <thead>
                      <tr className="bg-[#226AB3] text-white text-xs uppercase tracking-wider font-bold">
                        <th className="py-3 px-3">Diagram</th>
                        <th className="py-3 px-4">Model</th>
                        <th className="py-3 px-4">Figure / Assembly</th>
                        <th className="py-3 px-4">OEM Part No.</th>
                        <th className="py-3 px-4">Description</th>
                        <th className="py-3 px-3 text-center">Std Qty</th>
                        <th className="py-3 px-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                      {pageItems.map((p) => {
                        const inCartQty = cartMap.get(p.partNo.toLowerCase()) || 0;
                        return (
                          <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                            <td className="py-2 px-3 w-14">
                              {p.img ? (
                                <div
                                  onClick={() => { setSelectedDiagramPart(p); setZoomLevel(1); }}
                                  className="w-12 h-12 bg-white rounded-lg border border-slate-200 p-1 flex items-center justify-center overflow-hidden cursor-pointer hover:border-[#f36b21]"
                                >
                                  <img src={p.img} alt={p.desc} className="max-h-full max-w-full object-contain" />
                                </div>
                              ) : (
                                <span className="text-slate-300 text-xs">—</span>
                              )}
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap">
                              <div className="flex items-center gap-1.5">
                                <span
                                  className={`inline-block text-[11px] font-bold px-2 py-0.5 rounded-md border ${p.brand === 'Bajaj'
                                      ? 'bg-sky-50 text-sky-900 border-sky-200'
                                      : 'bg-blue-50 text-blue-900 border-blue-200'
                                    }`}
                                >
                                  {p.brand}
                                </span>
                                <span className="text-xs font-semibold text-slate-700">
                                  {p.modelLabel}
                                </span>
                              </div>
                            </td>
                            <td className="py-3 px-4">
                              <div className="text-xs font-bold text-[#226AB3]">{p.fig}</div>
                              <div className="text-[11px] text-slate-500 truncate max-w-[170px]" title={p.category}>
                                {p.category}
                              </div>
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap">
                              <div className="inline-flex items-center gap-1.5">
                                <code className="font-mono text-xs font-bold bg-slate-100 text-[#226AB3] px-2 py-0.5 rounded border border-slate-200">
                                  {p.partNo}
                                </code>
                                <button
                                  type="button"
                                  onClick={() => copyText(p.partNo, `Copied ${p.partNo}`)}
                                  className="text-slate-400 hover:text-[#226AB3] p-0.5 cursor-pointer"
                                  title="Copy Part Number"
                                >
                                  <Copy className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                            <td className="py-3 px-4 font-semibold text-slate-800">{p.desc}</td>
                            <td className="py-3 px-3 text-center font-bold text-slate-600">{p.qty}</td>
                            <td className="py-3 px-4 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => {
                                  addItem({
                                    partNumber: p.partNo,
                                    name: p.desc,
                                    grade: 'OEM Genuine',
                                    moq: parseInt(p.qty, 10) || 1
                                  }, 1);
                                  showToast(`Added ${p.partNo} to RFQ Basket`);
                                }}
                                className={`inline-flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-lg transition-all cursor-pointer ${inCartQty > 0
                                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                                    : 'bg-[#226AB3] hover:bg-[#f36b21] text-white'
                                  }`}
                              >
                                {inCartQty > 0 ? (
                                  <>
                                    <Check className="w-3.5 h-3.5" />
                                    <span>In RFQ ({inCartQty})</span>
                                  </>
                                ) : (
                                  <>
                                    <Plus className="w-3.5 h-3.5" />
                                    <span>Add RFQ</span>
                                  </>
                                )}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Pagination controls */}
            <div className="bg-slate-50 px-4 py-3 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
              <span className="text-slate-600">
                Showing <strong>{showStart}–{showEnd}</strong> of <strong>{total}</strong> parts
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={safePage <= 1}
                  className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-[#226AB3] font-semibold hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  Previous
                </button>
                <span className="font-bold text-[#226AB3] px-2 font-mono">
                  Page {safePage} / {totalPages}
                </span>
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={safePage >= totalPages}
                  className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-[#226AB3] font-semibold hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* =========================================================================
          4. "AUTOMOTIVE SPARE PARTS CATEGORIES" (6 PHOTO CARDS)
      ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        {/* Section Title */}
        <div className="text-center mb-8">
          <div className="text-[11px] font-bold tracking-[3px] uppercase text-[#226AB3] mb-1.5">
            OUR PRODUCT RANGE
          </div>
          <div className="flex items-center justify-center gap-3 sm:gap-4">
            <span className="h-[2px] w-12 sm:w-16 bg-[#f36b21]" />
            <h2 className="text-2xl sm:text-3xl font-black text-[#226AB3] tracking-tight">
              Automotive Spare Parts Categories
            </h2>
            <span className="h-[2px] w-12 sm:w-16 bg-[#f36b21]" />
          </div>
        </div>

        {/* 6 Category Cards Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5 sm:gap-4">

          {/* Card 1: Scooters & Scooty */}
          <Link
            href="/brands?brand=suzuki#catalogue"
            className="group bg-white rounded-2xl overflow-hidden border border-[#e1e7ee] shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col"
          >
            <div className="relative h-28 sm:h-32 w-full overflow-hidden bg-slate-100">
              <img
                src="/images/categories/scooter.jpg"
                alt="Scooters & Scooty Parts"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>
            <div className="p-3 text-center flex-1 flex flex-col items-center">
              <span className="w-8 h-8 rounded-full bg-white border border-[#f3d8c6] text-[#f36b21] -mt-7 shadow-md flex items-center justify-center text-sm font-bold z-10">
                🛵
              </span>
              <h3 className="text-xs sm:text-sm font-black text-[#226AB3] mt-2 mb-1 group-hover:text-[#f36b21] transition-colors leading-tight">
                Scooters &amp; Scooty
              </h3>
              <p className="text-[10px] sm:text-[11px] text-[#627188] leading-tight">
                Access, Burgman, Vespa, Aprilia
              </p>
            </div>
          </Link>

          {/* Card 2: Motorcycles & Bikes */}
          <Link
            href="/brands?brand=suzuki#catalogue"
            className="group bg-white rounded-2xl overflow-hidden border border-[#e1e7ee] shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col"
          >
            <div className="relative h-28 sm:h-32 w-full overflow-hidden bg-slate-100">
              <img
                src="/images/categories/motorcycle.jpg"
                alt="Motorcycles & Bikes"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>
            <div className="p-3 text-center flex-1 flex flex-col items-center">
              <span className="w-8 h-8 rounded-full bg-white border border-[#f3d8c6] text-[#f36b21] -mt-7 shadow-md flex items-center justify-center text-sm font-bold z-10">
                🏍
              </span>
              <h3 className="text-xs sm:text-sm font-black text-[#226AB3] mt-2 mb-1 group-hover:text-[#f36b21] transition-colors leading-tight">
                Motorcycles &amp; Bikes
              </h3>
              <p className="text-[10px] sm:text-[11px] text-[#627188] leading-tight">
                Gixxer, Boxer, V-Strom, Intruder
              </p>
            </div>
          </Link>

          {/* Card 3: 3-Wheeler / Tuk-Tuk */}
          <Link
            href="/models/bajaj/bajaj-re-4s-4-stroke"
            className="group bg-white rounded-2xl overflow-hidden border border-[#e1e7ee] shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col"
          >
            <div className="relative h-28 sm:h-32 w-full overflow-hidden bg-slate-100">
              <img
                src="/images/categories/tuktuk.jpg"
                alt="3-Wheeler & Tuk-Tuk Parts"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>
            <div className="p-3 text-center flex-1 flex flex-col items-center">
              <span className="w-8 h-8 rounded-full bg-white border border-[#f3d8c6] text-[#f36b21] -mt-7 shadow-md flex items-center justify-center text-sm font-bold z-10">
                🛺
              </span>
              <h3 className="text-xs sm:text-sm font-black text-[#226AB3] mt-2 mb-1 group-hover:text-[#f36b21] transition-colors leading-tight">
                3-Wheeler / Tuk-Tuk
              </h3>
              <p className="text-[10px] sm:text-[11px] text-[#627188] leading-tight">
                Bajaj RE 4-Stroke Commercial
              </p>
            </div>
          </Link>

          {/* Card 4: Engine Components */}
          <Link
            href="/products?category=engine"
            className="group bg-white rounded-2xl overflow-hidden border border-[#e1e7ee] shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col"
          >
            <div className="relative h-28 sm:h-32 w-full overflow-hidden bg-slate-100">
              <img
                src="/images/categories/engine.jpg"
                alt="Engine Components"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>
            <div className="p-3 text-center flex-1 flex flex-col items-center">
              <span className="w-8 h-8 rounded-full bg-white border border-[#f3d8c6] text-[#f36b21] -mt-7 shadow-md flex items-center justify-center text-sm font-bold z-10">
                ⚙
              </span>
              <h3 className="text-xs sm:text-sm font-black text-[#226AB3] mt-2 mb-1 group-hover:text-[#f36b21] transition-colors leading-tight">
                Engine Components
              </h3>
              <p className="text-[10px] sm:text-[11px] text-[#627188] leading-tight">
                Cylinders, Pistons, Crankshafts
              </p>
            </div>
          </Link>

          {/* Card 5: Brake & Transmission */}
          <Link
            href="/products?category=brake"
            className="group bg-white rounded-2xl overflow-hidden border border-[#e1e7ee] shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col"
          >
            <div className="relative h-28 sm:h-32 w-full overflow-hidden bg-slate-100">
              <img
                src="/images/categories/brake.jpg"
                alt="Brake & Transmission System"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>
            <div className="p-3 text-center flex-1 flex flex-col items-center">
              <span className="w-8 h-8 rounded-full bg-white border border-[#f3d8c6] text-[#f36b21] -mt-7 shadow-md flex items-center justify-center text-sm font-bold z-10">
                🛑
              </span>
              <h3 className="text-xs sm:text-sm font-black text-[#226AB3] mt-2 mb-1 group-hover:text-[#f36b21] transition-colors leading-tight">
                Brake &amp; Transmission
              </h3>
              <p className="text-[10px] sm:text-[11px] text-[#627188] leading-tight">
                Discs, Pads, Shoes, Belts &amp; Clutch
              </p>
            </div>
          </Link>

          {/* Card 6: Suspension & Electrical */}
          <Link
            href="/products?category=suspension"
            className="group bg-white rounded-2xl overflow-hidden border border-[#e1e7ee] shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col"
          >
            <div className="relative h-28 sm:h-32 w-full overflow-hidden bg-slate-100">
              <img
                src="/images/categories/suspension.jpg"
                alt="Suspension & Electrical"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>
            <div className="p-3 text-center flex-1 flex flex-col items-center">
              <span className="w-8 h-8 rounded-full bg-white border border-[#f3d8c6] text-[#f36b21] -mt-7 shadow-md flex items-center justify-center text-sm font-bold z-10">
                🔧
              </span>
              <h3 className="text-xs sm:text-sm font-black text-[#226AB3] mt-2 mb-1 group-hover:text-[#f36b21] transition-colors leading-tight">
                Suspension &amp; Electrical
              </h3>
              <p className="text-[10px] sm:text-[11px] text-[#627188] leading-tight">
                Forks, Shocks, Starters, Harnesses
              </p>
            </div>
          </Link>

        </div>
      </section>

      {/* =========================================================================
          5. "WE SUPPLY LEADING AUTOMOTIVE BRANDS" (ONLY CATALOGUE BRANDS)
      ========================================================================= */}
      <section className="bg-[#f3f6fa] py-10 sm:py-14 border-y border-[#e2e8f0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Section Title */}
          <div className="text-center mb-8">
            <div className="text-[11px] font-bold tracking-[3px] uppercase text-[#226AB3] mb-1.5">
              BRANDS &amp; MANUFACTURERS
            </div>
            <div className="flex items-center justify-center gap-3 sm:gap-4">
              <span className="h-[2px] w-12 sm:w-16 bg-[#f36b21]" />
              <h2 className="text-2xl sm:text-3xl font-black text-[#226AB3] tracking-tight">
                We Supply Leading Automotive Brands
              </h2>
              <span className="h-[2px] w-12 sm:w-16 bg-[#f36b21]" />
            </div>
            <p className="text-xs sm:text-sm text-slate-500 font-medium max-w-xl mx-auto mt-2">
              Official catalogue spare parts coverage for premier Indian two-wheeler &amp; three-wheeler manufacturers
            </p>
          </div>

          {/* Catalogue & Sourcing Brands Grid (8 Original Brand Logos) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 sm:gap-4 max-w-6xl mx-auto">

            {/* 1. Suzuki */}
            <Link
              href="/brands?brand=suzuki#catalogue"
              className="group bg-white rounded-2xl border border-[#e1e6ed] p-4 sm:p-5 text-center shadow-xs hover:shadow-md hover:border-[#226AB3] hover:-translate-y-0.5 transition-all flex flex-col items-center justify-between gap-2.5 min-h-[120px]"
            >
              <div className="h-12 w-full flex items-center justify-center">
                <img
                  src="/images/brands/suzuki.png"
                  alt="Suzuki"
                  className="max-h-9 max-w-[140px] w-auto object-contain group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="min-h-[22px] flex items-center justify-center">
                <span className="text-[10px] font-semibold text-slate-600 bg-slate-100 group-hover:bg-[#226AB3]/10 group-hover:text-[#226AB3] px-2.5 py-0.5 rounded-full transition-colors">
                  9 Models • 10,950+ Parts
                </span>
              </div>
            </Link>

            {/* 2. Bajaj */}
            <Link
              href="/brands?brand=bajaj#catalogue"
              className="group bg-white rounded-2xl border border-[#e1e6ed] p-4 sm:p-5 text-center shadow-xs hover:shadow-md hover:border-[#226AB3] hover:-translate-y-0.5 transition-all flex flex-col items-center justify-between gap-2.5 min-h-[120px]"
            >
              <div className="h-12 w-full flex items-center justify-center">
                <img
                  src="/images/brands/bajaj.png"
                  alt="Bajaj"
                  className="max-h-9 max-w-[140px] w-auto object-contain group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="min-h-[22px] flex items-center justify-center">
                <span className="text-[10px] font-semibold text-slate-600 bg-slate-100 group-hover:bg-[#226AB3]/10 group-hover:text-[#226AB3] px-2.5 py-0.5 rounded-full transition-colors">
                  2 Models • 2,318+ Parts
                </span>
              </div>
            </Link>

            {/* 3. Aprilia */}
            <Link
              href="/brands?brand=aprilia#catalogue"
              className="group bg-white rounded-2xl border border-[#e1e6ed] p-4 sm:p-5 text-center shadow-xs hover:shadow-md hover:border-[#D31145] hover:-translate-y-0.5 transition-all flex flex-col items-center justify-between gap-2.5 min-h-[120px]"
            >
              <div className="h-12 w-full flex items-center justify-center">
                <img
                  src="/images/brands/aprilia.png"
                  alt="Aprilia"
                  className="max-h-10 max-w-[130px] w-auto object-contain group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="min-h-[22px] flex items-center justify-center">
                <span className="text-[10px] font-semibold text-slate-600 bg-slate-100 group-hover:bg-[#D31145]/10 group-hover:text-[#D31145] px-2.5 py-0.5 rounded-full transition-colors">
                  5 Models • 3,924+ Parts
                </span>
              </div>
            </Link>

            {/* 4. Vespa */}
            <Link
              href="/brands?brand=vespa#catalogue"
              className="group bg-white rounded-2xl border border-[#e1e6ed] p-4 sm:p-5 text-center shadow-xs hover:shadow-md hover:border-[#D31145] hover:-translate-y-0.5 transition-all flex flex-col items-center justify-between gap-2.5 min-h-[120px]"
            >
              <div className="h-12 w-full flex items-center justify-center">
                <img
                  src="/images/brands/vespa.png"
                  alt="Vespa"
                  className="max-h-10 max-w-[135px] w-auto object-contain group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="min-h-[22px] flex items-center justify-center">
                <span className="text-[10px] font-semibold text-slate-600 bg-slate-100 group-hover:bg-[#D31145]/10 group-hover:text-[#D31145] px-2.5 py-0.5 rounded-full transition-colors">
                  2 Models • 1,781+ Parts
                </span>
              </div>
            </Link>

            {/* 5. Yamaha */}
            <Link
              href="/brands?brand=yamaha#catalogue"
              className="group bg-white rounded-2xl border border-[#e1e6ed] p-4 sm:p-5 text-center shadow-xs hover:shadow-md hover:border-[#E60012] hover:-translate-y-0.5 transition-all flex flex-col items-center justify-between gap-2.5 min-h-[120px]"
            >
              <div className="h-12 w-full flex items-center justify-center">
                <img
                  src="/images/brands/yamaha.png"
                  alt="Yamaha"
                  className="max-h-9 max-w-[145px] w-auto object-contain group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="min-h-[22px] flex items-center justify-center">
                <span className="text-[10px] font-semibold text-slate-600 bg-slate-100 group-hover:bg-[#E60012]/10 group-hover:text-[#E60012] px-2.5 py-0.5 rounded-full transition-colors">
                  1 Model • 707+ Parts
                </span>
              </div>
            </Link>

            {/* 6. Hero (Badge kept clean/empty as requested) */}
            <Link
              href="/contact"
              className="group bg-white rounded-2xl border border-[#e1e6ed] p-4 sm:p-5 text-center shadow-xs hover:shadow-md hover:border-[#226AB3] hover:-translate-y-0.5 transition-all flex flex-col items-center justify-between gap-2.5 min-h-[120px]"
            >
              <div className="h-12 w-full flex items-center justify-center">
                <img
                  src="/images/brands/hero.png"
                  alt="Hero MotoCorp"
                  className="max-h-11 max-w-[120px] w-auto object-contain group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="min-h-[22px]" aria-hidden="true" />
            </Link>

            {/* 7. Royal Enfield (Badge kept clean/empty as requested) */}
            <Link
              href="/contact"
              className="group bg-white rounded-2xl border border-[#e1e6ed] p-4 sm:p-5 text-center shadow-xs hover:shadow-md hover:border-[#226AB3] hover:-translate-y-0.5 transition-all flex flex-col items-center justify-between gap-2.5 min-h-[120px]"
            >
              <div className="h-12 w-full flex items-center justify-center">
                <img
                  src="/images/brands/royal-enfield.png"
                  alt="Royal Enfield"
                  className="max-h-10 max-w-[135px] w-auto object-contain group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="min-h-[22px]" aria-hidden="true" />
            </Link>

            {/* 8. TVS (Badge kept clean/empty as requested) */}
            <Link
              href="/contact"
              className="group bg-white rounded-2xl border border-[#e1e6ed] p-4 sm:p-5 text-center shadow-xs hover:shadow-md hover:border-[#226AB3] hover:-translate-y-0.5 transition-all flex flex-col items-center justify-between gap-2.5 min-h-[120px]"
            >
              <div className="h-12 w-full flex items-center justify-center">
                <img
                  src="/images/brands/tvs.png"
                  alt="TVS Motor"
                  className="max-h-10 max-w-[125px] w-auto object-contain group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="min-h-[22px]" aria-hidden="true" />
            </Link>

          </div>
        </div>
      </section>

      {/* =========================================================================
          6. GLOBAL TRADE & SUPPLY ("FROM SOURCE TO GLOBAL MARKETS")
      ========================================================================= */}
      <section className="bg-[#226AB3] text-white overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[290px]">
          {/* Left: Port cargo terminal photo */}
          <div className="lg:col-span-5 min-h-[240px] lg:min-h-[300px] relative overflow-hidden bg-[#19528D]">
            <img
              src="/images/global-export-port-logistics.jpeg"
              alt="International cargo port and logistics"
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#226AB3]/85 via-transparent to-transparent lg:hidden" />
          </div>

          {/* Right: Royal Blue Content Box */}
          <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-center bg-gradient-to-br from-[#226AB3] to-[#19528D]">
            <div className="text-[11px] font-bold tracking-[3px] uppercase text-[#d8eafd] mb-2">
              GLOBAL TRADE &amp; SUPPLY
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight mb-3">
              From Source to Global Markets
            </h2>
            <p className="text-xs sm:text-sm text-[#e6f1fc] leading-relaxed max-w-xl mb-6">
              We connect quality automotive parts manufacturers with international buyers through reliable import-export, sourcing and distribution solutions.
            </p>
            <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-xs sm:text-sm font-bold text-white">
              <span className="inline-flex items-center gap-1.5">
                <span className="text-[#ff853d]">🌐</span>
                <span>Global Sourcing</span>
              </span>
              <span className="hidden sm:inline text-white/35">|</span>
              <span className="inline-flex items-center gap-1.5">
                <span className="text-[#ff853d]">📦</span>
                <span>Bulk Supply</span>
              </span>
              <span className="hidden sm:inline text-white/35">|</span>
              <span className="inline-flex items-center gap-1.5">
                <span className="text-[#ff853d]">🚢</span>
                <span>Export &amp; Distribution</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          7. "WHY CHOOSE HASTINA MOTOR PARTS?"
      ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="text-center mb-8">
          <div className="text-xs font-black tracking-[3px] uppercase text-[#226AB3]">
            WHY CHOOSE HASTINA MOTOR PARTS?
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">

          {/* Item 1 */}
          <div className="bg-[#f4f7fb] rounded-2xl p-4 sm:p-5 text-center flex flex-col items-center justify-center border border-slate-100 hover:shadow-md transition-shadow">
            <span className="text-3xl text-[#f36b21] mb-2 font-bold">♧</span>
            <strong className="text-xs sm:text-sm font-bold text-[#226AB3] leading-tight">
              Quality Assured Parts
            </strong>
          </div>

          {/* Item 2 */}
          <div className="bg-white rounded-2xl p-4 sm:p-5 text-center flex flex-col items-center justify-center border border-slate-200/80 hover:shadow-md transition-shadow">
            <span className="text-3xl text-[#f36b21] mb-2 font-bold">▣</span>
            <strong className="text-xs sm:text-sm font-bold text-[#226AB3] leading-tight">
              Wide Product Range
            </strong>
          </div>

          {/* Item 3 */}
          <div className="bg-[#f4f7fb] rounded-2xl p-4 sm:p-5 text-center flex flex-col items-center justify-center border border-slate-100 hover:shadow-md transition-shadow">
            <span className="text-3xl text-[#f36b21] mb-2 font-bold">🤝</span>
            <strong className="text-xs sm:text-sm font-bold text-[#226AB3] leading-tight">
              Trusted Trade Partner
            </strong>
          </div>

          {/* Item 4 */}
          <div className="bg-white rounded-2xl p-4 sm:p-5 text-center flex flex-col items-center justify-center border border-slate-200/80 hover:shadow-md transition-shadow">
            <span className="text-3xl text-[#f36b21] mb-2 font-bold">◎</span>
            <strong className="text-xs sm:text-sm font-bold text-[#226AB3] leading-tight">
              Global Supply Network
            </strong>
          </div>

          {/* Item 5 */}
          <div className="bg-[#f4f7fb] rounded-2xl p-4 sm:p-5 text-center flex flex-col items-center justify-center border border-slate-100 hover:shadow-md transition-shadow">
            <span className="text-3xl text-[#f36b21] mb-2 font-bold">🚚</span>
            <strong className="text-xs sm:text-sm font-bold text-[#226AB3] leading-tight">
              Reliable Logistics
            </strong>
          </div>

          {/* Item 6 */}
          <div className="bg-white rounded-2xl p-4 sm:p-5 text-center flex flex-col items-center justify-center border border-slate-200/80 hover:shadow-md transition-shadow">
            <span className="text-3xl text-[#f36b21] mb-2 font-bold">☏</span>
            <strong className="text-xs sm:text-sm font-bold text-[#226AB3] leading-tight">
              Responsive Support
            </strong>
          </div>

        </div>
      </section>

      {/* =========================================================================
          8. LOCATION MAP & DIRECT WHATSAPP EXPORT DESK
      ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 sm:pb-16">
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Left: Interactive Google Map */}
          <div className="lg:col-span-7 min-h-[280px] sm:min-h-[340px] bg-slate-100 relative">
            <iframe
              title="Hastina Motor Parts — Alisons General Trading LLP Headquarters"
              src="https://maps.google.com/maps?q=Living+Style+Mall,+Jasola,+New+Delhi+110025&t=&z=16&ie=UTF8&iwloc=&output=embed"
              width="100%"
              height="100%"
              style={{ border: 0, minHeight: '300px' }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>

          {/* Right: Location Info & Direct WhatsApp */}
          <div className="lg:col-span-5 p-6 sm:p-8 lg:p-10 flex flex-col justify-center space-y-5 bg-[#f7fafd]">
            <div>
              <div className="text-[11px] font-black tracking-[3px] uppercase text-[#f36b21] mb-1">
                VISIT OR CHAT DIRECTLY
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-[#226AB3] tracking-tight">
                Our Location &amp; Export Desk
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                Unit No. 43, Ground Floor, Living Style Mall, Jasola, New Delhi – 110025, India
              </p>
            </div>

            <div className="space-y-2.5 text-xs text-slate-700">
              <div className="flex items-center gap-2 font-semibold">
                <span className="text-[#f36b21]">☏</span>
                <a href="tel:+919717829768" className="hover:text-[#226AB3] transition-colors">
                  +91 97178 29768
                </a>
              </div>
              <div className="flex items-center gap-2 font-semibold">
                <span className="text-[#f36b21]">✉</span>
                <a href="mailto:contect@hastinamotorparts.in" className="hover:text-[#226AB3] transition-colors">
                  contect@hastinamotorparts.in
                </a>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="https://wa.me/919717829768?text=Hello%20Hastina%20Motor%20Parts%20(Alisons%20General%20Trading%20LLP)%2C%20I%20would%20like%20to%20inquire%20about%20automotive%20spare%20parts."
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#25D366] hover:bg-[#1ebe5d] text-white font-bold text-xs sm:text-sm px-5 py-3 rounded-xl shadow-md transition-all cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp Now</span>
              </a>
              <a
                href="https://maps.app.goo.gl/FfsYSQ6GjhPA49ZG9"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#226AB3] hover:bg-[#19528D] text-white font-bold text-xs sm:text-sm px-5 py-3 rounded-xl shadow-sm transition-all cursor-pointer"
              >
                <span>Open in Google Maps</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href="https://www.facebook.com/hastina.scooter.parts/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#1877F2] hover:bg-[#1462c4] text-white font-bold text-xs sm:text-sm px-4 py-3 rounded-xl shadow-sm transition-all cursor-pointer"
              >
                <span>Facebook</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          9. CTA BANNER ("LOOKING FOR AUTOMOTIVE SPARE PARTS IN BULK?")
      ========================================================================= */}
      <section className="bg-gradient-to-r from-[#f36b21] to-[#f58a26] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-9">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-5 text-center md:text-left">
              <span className="hidden sm:inline-block text-5xl opacity-80 shrink-0">
                📦
              </span>
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                  Looking for Automotive Spare Parts in Bulk?
                </h2>
                <p className="text-xs sm:text-sm text-[#fff6ed] mt-1 font-medium">
                  Get a competitive quotation for your import, export or wholesale requirements.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsQuoteModalOpen(true)}
              className="inline-flex items-center gap-2 bg-white hover:bg-[#226AB3] text-[#226AB3] hover:text-white font-black text-xs sm:text-sm px-6 py-3.5 rounded-xl shadow-lg transition-all cursor-pointer whitespace-nowrap"
            >
              <ClipboardList className="w-4 h-4 text-[#f36b21]" />
              <span>Request a Quote →</span>
            </button>
          </div>
        </div>
      </section>

      {/* =========================================================================
          9. REQUEST A QUOTATION MODAL
      ========================================================================= */}
      {isQuoteModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#103459]/75 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setIsQuoteModalOpen(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-xl w-full shadow-2xl overflow-hidden p-6 sm:p-8 animate-in zoom-in-95 duration-200 max-h-[92vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 mb-5">
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-[#226AB3]">Request a Quotation</h2>
                <p className="text-xs text-slate-500 mt-0.5">Submit your automotive spare parts requirement</p>
              </div>
              <button
                type="button"
                onClick={() => setIsQuoteModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-[#226AB3] flex items-center justify-center cursor-pointer font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleQuoteFormSubmit} className="space-y-4 text-xs sm:text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Full Name *</label>
                  <input
                    required
                    type="text"
                    value={quoteForm.name}
                    onChange={(e) => setQuoteForm({ ...quoteForm, name: e.target.value })}
                    placeholder="Your name"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 outline-none focus:ring-2 focus:ring-[#f36b21]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Company Name</label>
                  <input
                    type="text"
                    value={quoteForm.company}
                    onChange={(e) => setQuoteForm({ ...quoteForm, company: e.target.value })}
                    placeholder="Company or Dealership"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 outline-none focus:ring-2 focus:ring-[#f36b21]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Email *</label>
                  <input
                    required
                    type="email"
                    value={quoteForm.email}
                    onChange={(e) => setQuoteForm({ ...quoteForm, email: e.target.value })}
                    placeholder="name@example.com"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 outline-none focus:ring-2 focus:ring-[#f36b21]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Phone / WhatsApp *</label>
                  <input
                    required
                    type="text"
                    value={quoteForm.phone}
                    onChange={(e) => setQuoteForm({ ...quoteForm, phone: e.target.value })}
                    placeholder="Country code + number"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 outline-none focus:ring-2 focus:ring-[#f36b21]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Country</label>
                  <input
                    type="text"
                    value={quoteForm.country}
                    onChange={(e) => setQuoteForm({ ...quoteForm, country: e.target.value })}
                    placeholder="Destination Country"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 outline-none focus:ring-2 focus:ring-[#f36b21]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Requirement Type</label>
                  <select
                    value={quoteForm.type}
                    onChange={(e) => setQuoteForm({ ...quoteForm, type: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 outline-none focus:ring-2 focus:ring-[#f36b21] cursor-pointer"
                  >
                    <option>Import / Export</option>
                    <option>Wholesale Supply</option>
                    <option>Parts Sourcing</option>
                    <option>General Enquiry</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Parts / Product Requirements *</label>
                <textarea
                  required
                  rows={4}
                  value={quoteForm.message}
                  onChange={(e) => setQuoteForm({ ...quoteForm, message: e.target.value })}
                  placeholder="Part numbers, vehicle models, quantities or requirements..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 outline-none focus:ring-2 focus:ring-[#f36b21] resize-none"
                />
              </div>

              {quoteSubmitted && (
                <div className="bg-[#e8f7ee] text-[#17653b] p-3 rounded-xl text-xs font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Thank you! Your quotation enquiry has been submitted successfully.</span>
                </div>
              )}

              <button
                type="submit"
                disabled={quoteSubmitted}
                className="w-full bg-[#f36b21] hover:bg-[#db5b12] text-white font-bold py-3.5 rounded-xl transition-all shadow-md cursor-pointer disabled:opacity-50"
              >
                Submit Enquiry →
              </button>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
          10. RFQ BASKET SLIDE-OUT DRAWER
      ========================================================================= */}
      {isRfqDrawerOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#103459]/70 backdrop-blur-xs flex justify-end animate-in fade-in duration-200"
          onClick={() => setIsRfqDrawerOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="bg-[#226AB3] text-white px-5 py-4 flex items-center justify-between border-b border-[#19528D]">
              <div className="flex items-center gap-2.5">
                <ClipboardList className="w-5 h-5 text-[#f36b21]" />
                <div>
                  <h3 className="text-sm font-black">RFQ Quotation Basket</h3>
                  <span className="text-[11px] text-slate-300">{items.length} parts ({totalCount} pcs)</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsRfqDrawerOpen(false)}
                className="p-1 rounded-lg hover:bg-white/10 text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Items List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {items.length === 0 ? (
                <div className="text-center py-12 px-4">
                  <span className="text-4xl block mb-2 opacity-50">🛒</span>
                  <div className="text-sm font-bold text-[#226AB3]">Your RFQ Basket is empty</div>
                  <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
                    Search parts by part number or browse categories, then click &quot;+ Add RFQ&quot; to build your quotation list.
                  </p>
                </div>
              ) : (
                items.map((it) => (
                  <div key={it.partNumber} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <code className="font-mono text-xs font-bold text-[#226AB3] bg-white px-2 py-0.5 rounded border border-slate-200">
                          {it.partNumber}
                        </code>
                        <div className="text-xs font-bold text-slate-800 mt-1">{it.name}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(it.partNumber)}
                        className="text-slate-400 hover:text-red-600 p-1 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-200">
                      <div className="flex items-center gap-1.5">
                        <span className="text-slate-500">Qty:</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(it.partNumber, Math.max(1, it.quantity - 1))}
                          className="w-6 h-6 rounded bg-white border border-slate-300 font-bold flex items-center justify-center cursor-pointer hover:bg-slate-100"
                        >
                          -
                        </button>
                        <span className="font-bold text-[#226AB3] font-mono px-1">{it.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(it.partNumber, it.quantity + 1)}
                          className="w-6 h-6 rounded bg-white border border-slate-300 font-bold flex items-center justify-center cursor-pointer hover:bg-slate-100"
                        >
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => copyText(it.partNumber, `Copied ${it.partNumber}`)}
                        className="text-[11px] text-slate-500 hover:text-[#226AB3] font-medium flex items-center gap-1 cursor-pointer"
                      >
                        <Copy className="w-3 h-3 text-[#f36b21]" />
                        <span>Copy Code</span>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer Actions */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => copyText(formatRfqText(), 'Copied RFQ Basket')}
                  className="inline-flex items-center justify-center gap-1.5 text-xs font-bold bg-white hover:bg-slate-100 text-[#226AB3] border border-slate-300 py-2.5 rounded-xl cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5 text-[#f36b21]" />
                  <span>Copy List</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadRfqCsv}
                  className="inline-flex items-center justify-center gap-1.5 text-xs font-bold bg-white hover:bg-slate-100 text-[#226AB3] border border-slate-300 py-2.5 rounded-xl cursor-pointer"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-[#f36b21]" />
                  <span>Download CSV</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setQuoteForm((prev) => ({
                    ...prev,
                    message: prev.message ? `${prev.message}\n\n${formatRfqText()}` : formatRfqText()
                  }));
                  setIsRfqDrawerOpen(false);
                  setIsQuoteModalOpen(true);
                }}
                className="w-full inline-flex items-center justify-center gap-2 bg-[#f36b21] hover:bg-[#db5b12] text-white font-bold text-xs sm:text-sm py-3 rounded-xl transition-all cursor-pointer shadow-md"
              >
                <Send className="w-4 h-4" />
                <span>Submit RFQ Quotation Request</span>
              </button>

              <button
                type="button"
                onClick={clearEnquiry}
                className="w-full text-xs font-semibold text-slate-500 hover:text-red-600 py-1 cursor-pointer"
              >
                Clear Basket
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          DIAGRAM ZOOM & LIGHTBOX MODAL
      ========================================================================= */}
      {selectedDiagramPart && (
        <div
          className="fixed inset-0 z-50 bg-[#103459]/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200"
          onClick={() => setSelectedDiagramPart(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-4xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[92vh] animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="bg-[#226AB3] text-white px-5 py-4 flex items-center justify-between border-b border-[#19528D]">
              <div className="flex items-center gap-2.5 flex-wrap">
                <span className="px-2.5 py-0.5 rounded-md bg-[#f36b21] text-white text-xs font-bold">
                  {selectedDiagramPart.fig}
                </span>
                {selectedDiagramPart.refNo && (
                  <span className="px-2 py-0.5 rounded-md bg-amber-400 text-slate-950 text-xs font-extrabold">
                    REF #{selectedDiagramPart.refNo}
                  </span>
                )}
                <h3 className="text-sm sm:text-base font-bold text-white truncate max-w-md">
                  {selectedDiagramPart.category} · {selectedDiagramPart.modelLabel}
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setZoomLevel((z) => Math.max(0.75, z - 0.25))}
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                  title="Zoom Out"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <span className="text-xs font-mono font-bold text-slate-200 px-1">
                  {Math.round(zoomLevel * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setZoomLevel((z) => Math.min(2.5, z + 0.25))}
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                  title="Zoom In"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoomLevel(1)}
                  className="text-[11px] font-semibold px-2 py-1 rounded bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedDiagramPart(null)}
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-red-600 text-white cursor-pointer ml-1"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Modal Body: Zoomable Image */}
            <div className="relative flex-1 bg-slate-50 p-6 overflow-auto min-h-[320px] max-h-[60vh] flex items-center justify-center">
              {selectedDiagramPart.img ? (
                <div
                  className="transition-transform duration-150 origin-center select-none"
                  style={{ transform: `scale(${zoomLevel})` }}
                >
                  <img
                    src={selectedDiagramPart.img}
                    alt={selectedDiagramPart.desc}
                    className="max-h-[500px] w-auto object-contain mx-auto shadow-sm rounded-lg bg-white p-2"
                  />
                </div>
              ) : (
                <div className="text-slate-400 text-center py-12">
                  No technical schematic available for this part.
                </div>
              )}
            </div>

            {/* Modal Footer: Part Info + Actions */}
            <div className="bg-slate-50 px-6 py-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono text-sm sm:text-base font-extrabold text-[#226AB3] bg-white px-2.5 py-0.5 rounded border border-slate-300">
                    {selectedDiagramPart.partNo}
                  </span>
                  <button
                    type="button"
                    onClick={() => copyText(selectedDiagramPart.partNo, `Copied ${selectedDiagramPart.partNo}`)}
                    className="p-1 rounded hover:bg-slate-200 text-slate-500 cursor-pointer"
                    title="Copy Part Number"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs sm:text-sm font-bold text-slate-800">
                  {selectedDiagramPart.desc}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    addItem({
                      partNumber: selectedDiagramPart.partNo,
                      name: selectedDiagramPart.desc,
                      grade: 'OEM Genuine',
                      moq: parseInt(selectedDiagramPart.qty, 10) || 1
                    }, 1);
                    showToast(`Added ${selectedDiagramPart.partNo} to RFQ Basket`);
                  }}
                  className="inline-flex items-center gap-2 bg-[#f36b21] hover:bg-[#db5b12] text-white font-bold text-xs sm:text-sm px-5 py-2.5 rounded-xl transition-all cursor-pointer shadow-md"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add to RFQ Basket</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedDiagramPart(null)}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 font-bold text-xs sm:text-sm hover:bg-slate-100 cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
