import React from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  FileText,
  CheckCircle2,
  ChevronRight,
  Globe2,
  ArrowRight,
  Scale
} from 'lucide-react';

const EXPORT_TERMS = [
  {
    num: '1',
    title: 'Minimum Export Order Value',
    body: 'All export orders must meet a minimum total order value of USD 1,000.00 (One Thousand US Dollars). Orders below this threshold will not be accepted or processed.'
  },
  {
    num: '2',
    title: 'Order Acceptance – Mandatory OEM Part Numbers',
    body: 'All orders are accepted and processed strictly against Original Equipment Manufacturer (OEM) Part Numbers. Buyers must provide accurate and valid OEM part numbers for every item ordered to ensure precise product identification, compatibility, and fulfillment. Orders submitted without valid OEM part numbers will not be accepted.'
  },
  {
    num: '3',
    title: 'Order Confirmation',
    body: 'All export orders are subject to product availability, final price confirmation, and formal written order acceptance by the company.'
  },
  {
    num: '4',
    title: 'Payment Terms',
    body: 'Advance payments, balance payments, and any other mutually agreed payment terms must be fulfilled in full prior to shipment, strictly as specified in the Proforma Invoice.'
  },
  {
    num: '5',
    title: 'Product Quality & Specifications',
    body: 'All products will be supplied in accordance with mutually agreed specifications, descriptions, and quality standards confirmed at the time of order acceptance.'
  },
  {
    num: '6',
    title: 'Shipping, Delivery & Risk Transfer',
    body: 'Shipment arrangements, delivery schedules, freight charges, and the transfer of risk shall strictly follow the mutually agreed Incoterms® conditions stated in the commercial agreement or Proforma Invoice.'
  },
  {
    num: '7',
    title: 'Export Documentation',
    body: 'The company will provide all standard and applicable export documentation as required for the shipment, including:',
    bullets: [
      'Commercial Invoice',
      'Packing List',
      'Shipping Bill',
      'Certificate of Origin (where applicable)',
      'Other mutually agreed export documents'
    ]
  },
  {
    num: '8',
    title: 'Customs Clearance & Duties',
    body: 'Export customs clearance in India and import customs clearance, duties, and taxes at the destination country shall be handled by the respective parties in accordance with the agreed delivery terms (Incoterms®).'
  },
  {
    num: '9',
    title: 'Destination Import Regulations',
    body: 'Buyers are solely responsible for ensuring that the ordered products comply with the import regulations, technical standards, certifications, and legal requirements of their destination country.'
  },
  {
    num: '10',
    title: 'Claims, Shortages & Replacements',
    body: 'Any claim regarding shortage, transit damage, or product discrepancy must be reported promptly upon receipt of the shipment, accompanied by supporting photographs, unboxing proof (where applicable), and relevant shipping documents for review and resolution.'
  },
  {
    num: '11',
    title: 'Force Majeure',
    body: 'The company shall not be held liable for any delay or failure in performance resulting from circumstances beyond its reasonable control, including but not limited to natural disasters, port congestion, strikes, regulatory changes, or global supply chain disruptions.'
  }
];

export default function TermsPage() {
  return (
    <div className="w-full min-h-screen bg-[#F8F9FB] px-4 sm:px-8 lg:px-12 xl:px-16 py-10 sm:py-16 space-y-12">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-semibold text-slate-500 max-w-5xl mx-auto">
        <Link href="/" className="hover:text-brand-orange transition-colors">Home</Link>
        <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
        <Link href="/about" className="hover:text-brand-orange transition-colors">Company</Link>
        <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
        <span className="text-navy-900 font-bold">Export Policy &amp; Terms of Trade</span>
      </nav>

      {/* Header & Official Logo */}
      <div className="text-center max-w-3xl mx-auto space-y-3.5">
        <div className="flex justify-center mb-2">
          <img
            src="/hastina-logo.svg"
            alt="Hastina Motor Parts — Alisons General Trading LLP"
            className="h-20 sm:h-24 w-auto object-contain"
          />
        </div>

        <span className="text-[11px] font-black uppercase tracking-[2.5px] text-brand-orange bg-orange-50 border border-orange-200/80 px-4 py-1.5 rounded-full inline-block">
          IMPORT &nbsp;|&nbsp; EXPORT &nbsp;|&nbsp; WHOLESALE SUPPLY
        </span>

        <h1 className="text-3xl sm:text-5xl font-black text-navy-900 tracking-tight">
          Export Policy &amp; Terms of Trade
        </h1>

        <p className="text-base sm:text-lg font-bold text-brand-orange">
          Global Automotive Parts Sourcing &amp; Supply
        </p>

        <div className="text-xs sm:text-sm font-bold tracking-wide text-navy-900 bg-white border border-slate-200/90 rounded-xl py-2 px-4 inline-block shadow-2xs">
          Motorcycles &nbsp;|&nbsp; Scooters &nbsp;|&nbsp; Three-Wheelers &nbsp;|&nbsp; Passenger &amp; Commercial Vehicles
        </div>

        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-2xl mx-auto pt-1">
          Your trusted partner in automotive spare parts trading, international sourcing, and comprehensive supply solutions for global markets. All international transactions and export orders are governed by the following terms and conditions:
        </p>
      </div>

      {/* 11 Policy Clauses */}
      <div className="max-w-5xl mx-auto bg-white rounded-3xl p-6 sm:p-10 lg:p-12 border border-slate-200/90 shadow-sm space-y-5">
        <div className="flex items-center justify-between flex-wrap gap-2 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-navy-900">
            <Scale className="w-4 h-4 text-brand-orange" />
            <span>ALISONS GENERAL TRADING LLP — Official Terms &amp; Conditions</span>
          </div>
          <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5 text-navy-900" />
            11 Mandatory Trade Clauses
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {EXPORT_TERMS.map((item) => (
            <section
              key={item.num}
              className="p-5 sm:p-6 rounded-2xl bg-slate-50/80 border border-slate-200/80 hover:border-[#226AB3]/40 hover:bg-white transition-all space-y-2.5"
            >
              <div className="flex items-start gap-3">
                <span className="w-7 h-7 rounded-lg bg-[#226AB3] text-white text-xs font-black flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
                  {item.num}
                </span>
                <div className="space-y-2 flex-1">
                  <h2 className="text-sm sm:text-base font-black text-navy-900">
                    {item.num}. {item.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {item.body}
                  </p>
                  {item.bullets && (
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1.5">
                      {item.bullets.map((b, i) => (
                        <li key={i} className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-700 bg-white px-3 py-2 rounded-xl border border-slate-200/70">
                          <CheckCircle2 className="w-4 h-4 text-brand-orange shrink-0" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </section>
          ))}
        </div>
      </div>

      {/* Our Commitment Box */}
      <section className="max-w-5xl mx-auto bg-gradient-to-br from-[#226AB3] to-[#19528D] text-white rounded-3xl p-8 sm:p-12 shadow-xl space-y-5 text-center">
        <div className="inline-flex items-center gap-2 bg-white/15 border border-white/20 px-3.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider text-white">
          <ShieldCheck className="w-4 h-4 text-[#ff853d]" />
          <span>Our Commitment</span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
          Our Commitment
        </h2>

        <p className="text-xs sm:text-base text-[#e6f1fc] leading-relaxed max-w-2xl mx-auto">
          We are committed to delivering reliable global sourcing, competitive wholesale pricing, strict quality assurance, and professional international supply services to every partner worldwide.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 bg-[#f36b21] hover:bg-[#db5b12] text-white font-bold text-xs sm:text-sm px-6 py-3 rounded-xl transition-all shadow-md"
          >
            <span>Request Export Quotation</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/products"
            className="inline-flex items-center gap-2 bg-white/10 hover:bg-white hover:text-[#226AB3] text-white font-bold text-xs sm:text-sm px-6 py-3 rounded-xl border border-white/30 transition-all"
          >
            <Globe2 className="w-4 h-4" />
            <span>Browse OEM Catalogue</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
