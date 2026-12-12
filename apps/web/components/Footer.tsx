'use client';

import React from 'react';
import Link from 'next/link';

export default function Footer() {
  return (
    <footer id="contact" className="bg-gradient-to-b from-[#226AB3] to-[#1A5591] text-[#eef5fc] text-xs selection:bg-[#f36b21]/30">
      {/* Main 5-Column Sitemap Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-6">
          
          {/* Column 1: Brand & Description (4 cols) */}
          <div className="lg:col-span-4 space-y-3">
            <Link href="/" className="inline-flex items-center gap-2.5 group">
              <div className="w-10 h-10 rounded-full border-[3px] border-white flex items-center justify-center font-black text-xl text-white relative">
                <span>⚙</span>
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-[#f36b21] rounded-full" />
              </div>
              <div className="leading-tight">
                <div className="text-lg font-black tracking-tight text-white">
                  HASTINA <span className="text-[#f36b21]">MOTOR PARTS</span>
                </div>
                <div className="text-[10px] font-semibold tracking-wider text-[#d5e7fa] uppercase">
                  ALISONS GENERAL TRADING LLP
                </div>
              </div>
            </Link>
            <p className="text-[11px] text-[#dcebfa] leading-relaxed max-w-sm">
              Global automotive spare parts trading company, specializing in import, export, sourcing and wholesale supply.
            </p>
            <div className="flex items-center gap-3 text-slate-300 font-bold text-xs pt-1">
              <a
                href="https://www.facebook.com/hastina.scooter.parts/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-[#1877F2] text-white px-2.5 py-1 rounded-md transition-colors"
                aria-label="Facebook"
              >
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
                  <path d="M22.675 0h-21.35C.595 0 0 .593 0 1.326v21.348C0 23.407.595 24 1.325 24H12.82v-9.294H9.692v-3.622h3.128V8.413c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12V24h6.116c.73 0 1.323-.593 1.323-1.326V1.326C24 .593 23.405 0 22.675 0z" />
                </svg>
                <span className="text-[11px]">Facebook</span>
              </a>
              <a href="#" className="hover:text-[#f36b21] transition-colors" aria-label="LinkedIn">in</a>
              <a href="#" className="hover:text-[#f36b21] transition-colors" aria-label="Instagram">◎</a>
              <a href="#" className="hover:text-[#f36b21] transition-colors" aria-label="YouTube">▶</a>
            </div>
          </div>

          {/* Column 2: Quick Links (2 cols) */}
          <div className="lg:col-span-2 space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              Quick Links
            </h3>
            <ul className="space-y-1.5 text-[11px] text-[#dcebfa]">
              <li>
                <Link href="/" className="hover:text-[#f36b21] transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/products" className="hover:text-[#f36b21] transition-colors">
                  Products
                </Link>
              </li>
              <li>
                <Link href="/brands" className="hover:text-[#f36b21] transition-colors">
                  Brands
                </Link>
              </li>
              <li>
                <Link href="/markets" className="hover:text-[#f36b21] transition-colors">
                  Global Trade
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#f36b21] transition-colors">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Products (2 cols) */}
          <div className="lg:col-span-2 space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              Products
            </h3>
            <ul className="space-y-1.5 text-[11px] text-[#dcebfa]">
              <li>
                <Link href="/products" className="hover:text-[#f36b21] transition-colors">
                  All Products
                </Link>
              </li>
              <li>
                <Link href="/products#categories" className="hover:text-[#f36b21] transition-colors">
                  Product Categories
                </Link>
              </li>
              <li>
                <Link href="/#search" className="hover:text-[#f36b21] transition-colors">
                  Parts Search
                </Link>
              </li>
              <li>
                <Link href="/products" className="hover:text-[#f36b21] transition-colors">
                  Full Catalogue
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Company (2 cols) */}
          <div className="lg:col-span-2 space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              Company
            </h3>
            <ul className="space-y-1.5 text-[11px] text-[#dcebfa]">
              <li>
                <Link href="/about" className="hover:text-[#f36b21] transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/about#mission" className="hover:text-[#f36b21] transition-colors">
                  Our Vision &amp; Mission
                </Link>
              </li>
              <li>
                <Link href="/about#quality" className="hover:text-[#f36b21] transition-colors">
                  Quality Commitment
                </Link>
              </li>
              <li>
                <Link href="/about#why-choose-us" className="hover:text-[#f36b21] transition-colors">
                  Why Choose Us
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[#f36b21] transition-colors">
                  Export Policy &amp; Terms
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 5: Get in Touch (2 cols) */}
          <div className="lg:col-span-2 space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              Get in Touch
            </h3>
            <div className="space-y-1.5 text-[11px] text-[#dcebfa]">
              <p>☏ &nbsp;<a href="tel:+919717829768" className="hover:text-white transition-colors">+91 97178 29768</a></p>
              <p>
                <a href="mailto:contect@hastinamotorparts.in" className="hover:text-[#f36b21] transition-colors">
                  ✉ &nbsp;contect@hastinamotorparts.in
                </a>
              </p>
              <p>⌖ &nbsp;Unit No. 43, Jasola, New Delhi, India</p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center bg-[#f36b21] hover:bg-[#db5b12] text-white font-bold text-xs px-3.5 py-2 rounded-lg transition-all shadow-xs"
                >
                  Business Enquiry
                </Link>
                <a
                  href="https://wa.me/919717829768?text=Hello%20Hastina%20Motor%20Parts%2C%20I%20would%20like%20to%20inquire%20about%20spare%20parts."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center bg-[#25D366] hover:bg-[#1ebe5d] text-white font-bold text-xs px-3.5 py-2 rounded-lg transition-all shadow-xs"
                >
                  WhatsApp
                </a>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div className="border-t border-white/15 py-4 bg-[#15477A]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-3 text-[11px] text-[#d5e7fa]">
          <div>
            © 2026 Hastina Motor Parts | Alisons General Trading LLP. All Rights Reserved.
          </div>
          <div className="text-center font-medium">
            Website designed &amp; powered by:{' '}
            <a
              href="https://misbahitech.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-[#ff8a47] hover:text-white hover:underline transition-colors"
            >
              Misbahi Tech
            </a>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/privacy" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <span className="text-white/30">|</span>
            <Link href="/terms" className="hover:text-white transition-colors">
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
