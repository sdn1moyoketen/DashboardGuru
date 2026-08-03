import React from 'react';

interface SchoolLogoProps {
  className?: string;
  size?: number;
}

export default function SchoolLogo({ className = 'w-10 h-10', size }: SchoolLogoProps) {
  const style = size ? { width: size, height: size } : undefined;

  return (
    <svg
      viewBox="0 0 100 100"
      className={`${className} select-none shrink-0`}
      style={style}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        {/* Shiny gold gradient for borders and accents */}
        <linearGradient id="school-gold-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFE47E" />
          <stop offset="35%" stopColor="#E5BA35" />
          <stop offset="70%" stopColor="#C99B16" />
          <stop offset="100%" stopColor="#8A6400" />
        </linearGradient>

        {/* Realistic hot torch fire gradient */}
        <linearGradient id="school-fire-grad" x1="0%" y1="100%" x2="0%" y2="0%">
          <stop offset="0%" stopColor="#DC2626" />
          <stop offset="50%" stopColor="#F97316" />
          <stop offset="100%" stopColor="#FACC15" />
        </linearGradient>

        {/* Circular text paths */}
        {/* Top arc (Left to Right) for "SD NEGERI 1 MOYOKETEN" */}
        <path
          id="school-text-path-top"
          d="M 12 50 A 38 38 0 0 1 88 50"
          fill="none"
        />
        {/* Bottom arc (Right to Left) for "KAB. TULUNGAGUNG" so the text remains upright */}
        <path
          id="school-text-path-bottom"
          d="M 88 50 A 38 38 0 0 1 12 50"
          fill="none"
        />
      </defs>

      {/* 1. Outer Shiny Gold Circle */}
      <circle cx="50" cy="50" r="48" fill="none" stroke="url(#school-gold-grad)" strokeWidth="3" />

      {/* 2. Deep Green Ring for Text */}
      <circle cx="50" cy="50" r="45" fill="#045F3F" />

      {/* 3. Gold Separator Border */}
      <circle cx="50" cy="50" r="34" fill="none" stroke="url(#school-gold-grad)" strokeWidth="1.2" />

      {/* 4. Center Cream/Off-white Circle */}
      <circle cx="50" cy="50" r="33" fill="#FCFBF7" />

      {/* 5. Curved White Text */}
      <text fill="#FFFFFF" fontSize="6.2" fontWeight="800" fontFamily="'Inter', sans-serif" letterSpacing="0.18">
        <textPath href="#school-text-path-top" startOffset="50%" textAnchor="middle">
          SD NEGERI 1 MOYOKETEN
        </textPath>
      </text>

      <text fill="#FFFFFF" fontSize="5.8" fontWeight="800" fontFamily="'Inter', sans-serif" letterSpacing="0.12">
        <textPath href="#school-text-path-bottom" startOffset="50%" textAnchor="middle">
          KAB. TULUNGAGUNG
        </textPath>
      </text>

      {/* 6. Center Icons & Drawings */}

      {/* A. Left Paddy (Padi) - Curved Gold Stalk */}
      <path
        d="M 31.5 66 C 24.5 59 26.5 43.5 32 35.5"
        fill="none"
        stroke="#D4AF37"
        strokeWidth="0.85"
        strokeLinecap="round"
      />
      {/* Paddy grains */}
      <circle cx="28.5" cy="59" r="1.1" fill="#FBBF24" />
      <circle cx="27" cy="54" r="1.1" fill="#FBBF24" />
      <circle cx="28" cy="49" r="1.1" fill="#FBBF24" />
      <circle cx="30" cy="44" r="1.1" fill="#FBBF24" />
      <circle cx="32" cy="40" r="1.1" fill="#FBBF24" />

      {/* B. Right Cotton (Kapas) - Curved Green Stalk with Cotton flowers */}
      <path
        d="M 68.5 66 C 75.5 59 73.5 43.5 68 35.5"
        fill="none"
        stroke="#10B981"
        strokeWidth="0.85"
        strokeLinecap="round"
      />
      {/* Cotton flower balls */}
      <circle cx="71.5" cy="59" r="1.5" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="0.5" />
      <circle cx="73" cy="54" r="1.5" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="0.5" />
      <circle cx="72" cy="49" r="1.5" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="0.5" />
      <circle cx="70" cy="44" r="1.5" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="0.5" />

      {/* C. Open Book at the Bottom */}
      {/* Book base/cover shadow */}
      <path d="M 37 72 Q 50 69 63 72 L 63 64.5 Q 50 61.5 37 64.5 Z" fill="#E2E8F0" />
      {/* Left Page */}
      <path
        d="M 37.5 71.5 Q 43.7 69.5 50 71.5 L 50 64 Q 43.7 62 37.5 64 Z"
        fill="#FFFFFF"
        stroke="#1E293B"
        strokeWidth="0.8"
        strokeLinejoin="round"
      />
      {/* Right Page */}
      <path
        d="M 62.5 71.5 Q 56.3 69.5 50 71.5 L 50 64 Q 56.3 62 62.5 64 Z"
        fill="#FFFFFF"
        stroke="#1E293B"
        strokeWidth="0.8"
        strokeLinejoin="round"
      />
      {/* Page detail lines */}
      <path d="M 40.5 66 Q 44.5 65 47.5 66 M 40.5 68.5 Q 44.5 67.5 47.5 68.5" fill="none" stroke="#475569" strokeWidth="0.5" />
      <path d="M 59.5 66 Q 55.5 65 52.5 66 M 59.5 68.5 Q 55.5 67.5 52.5 68.5" fill="none" stroke="#475569" strokeWidth="0.5" />

      {/* D. Torch (Obor) Standing Centered */}
      {/* Handle */}
      <polygon points="48.5,64 51.5,64 51,52 49,52" fill="#334155" stroke="#1E293B" strokeWidth="0.5" />
      {/* Handle detail */}
      <line x1="50" y1="52" x2="50" y2="64" stroke="#475569" strokeWidth="0.4" />
      {/* Top gold torch cup */}
      <polygon points="46.5,52 53.5,52 52.5,48.5 47.5,48.5" fill="url(#school-gold-grad)" stroke="#8A6400" strokeWidth="0.55" />
      
      {/* E. Five Interlocking Olympic Rings (centered, below flame, on top of torch neck) */}
      {/* Rings layer (R=2.4) at Y=54.5 */}
      {/* Blue */}
      <circle cx="44.2" cy="54.2" r="2.4" fill="none" stroke="#2563EB" strokeWidth="0.75" />
      {/* Black */}
      <circle cx="50" cy="54.2" r="2.4" fill="none" stroke="#1E293B" strokeWidth="0.75" />
      {/* Red */}
      <circle cx="55.8" cy="54.2" r="2.4" fill="none" stroke="#DC2626" strokeWidth="0.75" />
      {/* Yellow */}
      <circle cx="47.1" cy="56.5" r="2.4" fill="none" stroke="#EAB308" strokeWidth="0.75" />
      {/* Green */}
      <circle cx="52.9" cy="56.5" r="2.4" fill="none" stroke="#059669" strokeWidth="0.75" />

      {/* F. Bright Torch Flame */}
      {/* Outer red/orange hot flame */}
      <path
        d="M 50 30 C 44 36.5 47.5 47 50 47 C 52.5 47 56 36.5 50 30"
        fill="url(#school-fire-grad)"
        stroke="#B91C1C"
        strokeWidth="0.3"
      />
      {/* Inner yellow hot core */}
      <path
        d="M 50 35.5 C 46.5 39.5 48.2 46.2 50 46.2 C 51.8 46.2 53.5 39.5 50 35.5"
        fill="#FEF08A"
      />
    </svg>
  );
}
