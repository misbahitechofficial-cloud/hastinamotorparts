'use client';

import React from 'react';

const WHATSAPP_NUMBER = '919717829768';
const DEFAULT_MESSAGE =
  'Hello Hastina Motor Parts (Alisons General Trading LLP), I would like to inquire about automotive spare parts export.';

export default function WhatsAppFloatingButton() {
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(DEFAULT_MESSAGE)}`;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      title="Chat directly on WhatsApp (+91 97178 29768)"
      className="fixed bottom-5 right-5 z-40 group flex items-center gap-2.5 bg-[#25D366] hover:bg-[#1ebe5d] text-white font-bold text-xs sm:text-sm px-4 py-3 rounded-full shadow-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-0.5 border border-white/25"
    >
      <span className="relative flex h-6 w-6 items-center justify-center shrink-0">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white/40 opacity-75" />
        <svg
          viewBox="0 0 32 32"
          className="relative w-6 h-6 fill-current"
          aria-hidden="true"
        >
          <path d="M16.004 2.667C8.64 2.667 2.671 8.636 2.671 16c0 2.35.614 4.644 1.78 6.666L2.667 29.333l6.835-1.792A13.27 13.27 0 0 0 16.004 29.333c7.363 0 13.332-5.97 13.332-13.333S23.367 2.667 16.004 2.667zm7.775 18.894c-.324.912-1.883 1.744-2.61 1.855-.672.1-1.522.142-2.456-.155-.568-.18-1.298-.421-2.236-.826-3.935-1.698-6.504-5.656-6.701-5.918-.196-.262-1.6-2.128-1.6-4.058 0-1.931 1.012-2.88 1.371-3.273.36-.393.784-.491 1.046-.491.262 0 .523.003.752.014.242.012.566-.092.885.676.327.786 1.112 2.716 1.21 2.912.098.196.164.426.033.688-.131.262-.196.426-.393.655-.196.229-.413.512-.589.688-.196.196-.401.409-.172.802.229.393 1.019 1.681 2.189 2.724 1.504 1.34 2.771 1.756 3.164 1.953.393.196.622.164.851-.098.229-.262.982-1.146 1.244-1.539.262-.393.524-.327.884-.196.36.131 2.292 1.081 2.685 1.277.393.196.655.294.753.458.098.164.098.95-.226 1.862z" />
        </svg>
      </span>
      <span className="hidden sm:inline tracking-wide">WhatsApp Chat</span>
    </a>
  );
}
