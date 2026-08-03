import React from 'react';

interface PemdaLogoProps {
  className?: string;
  size?: number;
}

export default function PemdaLogo({ className = 'w-10 h-10', size }: PemdaLogoProps) {
  const style = size ? { width: size, height: size } : undefined;

  return (
    <svg
      viewBox="0 0 100 120"
      className={`${className} select-none shrink-0`}
      style={style}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        {/* Gold/Yellow gradient */}
        <linearGradient id="pemda-gold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFEAA7" />
          <stop offset="50%" stopColor="#FACC15" />
          <stop offset="100%" stopColor="#CA8A04" />
        </linearGradient>

        {/* Silver/Gray gradient for borders */}
        <linearGradient id="pemda-silver" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F1F5F9" />
          <stop offset="50%" stopColor="#94A3B8" />
          <stop offset="100%" stopColor="#475569" />
        </linearGradient>

        {/* Water wave pattern/gradient */}
        <linearGradient id="pemda-water" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#0284C7" />
        </linearGradient>

        {/* Ribbon path for "TULUNGAGUNG" text */}
        <path
          id="pemda-ribbon-path"
          d="M 18 102 Q 50 114 82 102"
          fill="none"
        />
      </defs>

      {/* 1. Shield (Perisai) - Outer Silver Border */}
      <path
        d="M 50 6 L 90 22 L 90 78 C 90 98 50 114 50 114 C 50 114 10 98 10 78 L 10 22 Z"
        fill="#FFFFFF"
        stroke="url(#pemda-silver)"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />

      {/* Shield Background - Split Left Black / Right Yellow */}
      {/* Left Half (Black) */}
      <path
        d="M 50 8 L 12 23 L 12 77 C 12 95 48 110 50 111 Z"
        fill="#000000"
      />
      {/* Right Half (Yellow/Gold) */}
      <path
        d="M 50 8 L 88 23 L 88 77 C 88 95 52 110 50 111 Z"
        fill="url(#pemda-gold)"
      />

      {/* 2. Spear (Tombak/Suku) & Star (Bintang) in Background */}
      {/* Star Rays / Black lines behind Star */}
      <line x1="50" y1="14" x2="38" y2="6" stroke="#000000" strokeWidth="1.2" strokeLinecap="round" />
      <line x1="50" y1="14" x2="62" y2="6" stroke="#000000" strokeWidth="1.2" strokeLinecap="round" />
      <line x1="50" y1="14" x2="38" y2="22" stroke="#000000" strokeWidth="1.2" strokeLinecap="round" />
      <line x1="50" y1="14" x2="62" y2="22" stroke="#000000" strokeWidth="1.2" strokeLinecap="round" />

      {/* Spear shaft */}
      <line x1="50" y1="20" x2="50" y2="60" stroke="#78350F" strokeWidth="1.8" strokeLinecap="round" />
      {/* Spear neck */}
      <polygon points="48.5,22 51.5,22 50.8,17 49.2,17" fill="#B45309" />
      {/* Spear head (black/white) */}
      <path d="M 50 12 C 48.5 16 48.5 22 50 22 C 51.5 22 51.5 16 50 12" fill="#FFFFFF" stroke="#000000" strokeWidth="0.8" />
      <path d="M 50 12 C 48.5 16 48.5 22 50 22 Z" fill="#1E293B" />

      {/* Gold Star at the very top */}
      <polygon
        points="50,6 52.2,10.5 57,11.2 53.5,14.6 54.3,19.4 50,17.1 45.7,19.4 46.5,14.6 43,11.2 47.8,10.5"
        fill="url(#pemda-gold)"
        stroke="#CA8A04"
        strokeWidth="0.5"
      />

      {/* 3. Rice & Cotton Wreath (Padi & Kapas) */}
      {/* Rice Stalk (Left Side) - Gold Curved Stem and Grains */}
      <path d="M 50 82 C 22 82 14 56 16 34" fill="none" stroke="#CA8A04" strokeWidth="1" strokeLinecap="round" />
      {/* Grains */}
      <circle cx="16" cy="38" r="1.5" fill="#FBBF24" stroke="#D97706" strokeWidth="0.3" />
      <circle cx="17.5" cy="42" r="1.5" fill="#FBBF24" stroke="#D97706" strokeWidth="0.3" />
      <circle cx="19" cy="46" r="1.5" fill="#FBBF24" stroke="#D97706" strokeWidth="0.3" />
      <circle cx="21" cy="50" r="1.5" fill="#FBBF24" stroke="#D97706" strokeWidth="0.3" />
      <circle cx="23" cy="54" r="1.5" fill="#FBBF24" stroke="#D97706" strokeWidth="0.3" />
      <circle cx="25.5" cy="58" r="1.5" fill="#FBBF24" stroke="#D97706" strokeWidth="0.3" />
      <circle cx="28" cy="62" r="1.5" fill="#FBBF24" stroke="#D97706" strokeWidth="0.3" />
      <circle cx="31" cy="66" r="1.5" fill="#FBBF24" stroke="#D97706" strokeWidth="0.3" />
      <circle cx="34" cy="70" r="1.5" fill="#FBBF24" stroke="#D97706" strokeWidth="0.3" />
      <circle cx="38" cy="73" r="1.5" fill="#FBBF24" stroke="#D97706" strokeWidth="0.3" />
      <circle cx="42" cy="76" r="1.5" fill="#FBBF24" stroke="#D97706" strokeWidth="0.3" />

      {/* Cotton Stalk (Right Side) - Green Stem and White/Green Cotton */}
      <path d="M 50 82 C 78 82 86 56 84 34" fill="none" stroke="#16A34A" strokeWidth="1" strokeLinecap="round" />
      {/* Cotton Buds (Green leaves with white center) */}
      <g stroke="#15803D" strokeWidth="0.4">
        <circle cx="84" cy="38" r="1.8" fill="#FFFFFF" />
        <path d="M 82.5 38 Q 84 40 85.5 38" fill="none" stroke="#16A34A" />
        
        <circle cx="82.5" cy="43" r="1.8" fill="#FFFFFF" />
        <path d="M 81 43 Q 82.5 45 84 43" fill="none" stroke="#16A34A" />
        
        <circle cx="80.5" cy="48" r="1.8" fill="#FFFFFF" />
        <circle cx="78" cy="53" r="1.8" fill="#FFFFFF" />
        <circle cx="75" cy="58" r="1.8" fill="#FFFFFF" />
        <circle cx="72" cy="63" r="1.8" fill="#FFFFFF" />
        <circle cx="68" cy="67" r="1.8" fill="#FFFFFF" />
        <circle cx="64" cy="71" r="1.8" fill="#FFFFFF" />
        <circle cx="59" cy="75" r="1.8" fill="#FFFFFF" />
      </g>

      {/* Stalk Crossing at Bottom */}
      <line x1="45" y1="81" x2="55" y2="85" stroke="#CA8A04" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="55" y1="81" x2="45" y2="85" stroke="#16A34A" strokeWidth="1.5" strokeLinecap="round" />

      {/* 4. Center Circular Emblem */}
      {/* Outer Blue Ring */}
      <circle cx="50" cy="46" r="26" fill="none" stroke="#1D4ED8" strokeWidth="1.2" />
      {/* Outer White Ring */}
      <circle cx="50" cy="46" r="25" fill="#FFFFFF" stroke="#000000" strokeWidth="0.6" />
      {/* Center Black Inner Ring */}
      <circle cx="50" cy="46" r="21.5" fill="#FFFFFF" stroke="#000000" strokeWidth="0.6" />
      {/* Ring background */}
      <circle cx="50" cy="46" r="21" fill="#FFFFFF" />

      {/* Inside Circular Emblem: Tree, Gate, Waves */}
      {/* Blue Water Waves (Bottom half of inner circle) */}
      <path
        d="M 29.5 48 C 35 45, 40 50, 50 48 C 60 46, 65 50, 70.5 48 L 70.5 63 C 70.5 63, 50 71, 29.5 63 Z"
        fill="url(#pemda-water)"
      />
      {/* Wave detail lines */}
      <path d="M 29.5 53 Q 40 55 50 52 Q 60 50 70.5 53" fill="none" stroke="#FFFFFF" strokeWidth="0.5" opacity="0.7" />
      <path d="M 31 58 Q 42 59 50 57 Q 58 55 69 58" fill="none" stroke="#FFFFFF" strokeWidth="0.5" opacity="0.7" />

      {/* Gate (Candi Bentar) - Left and Right White Pillars */}
      {/* Left Pillar */}
      <path
        d="M 41 33 L 44 33 L 44 48 L 38 48 L 38 46 L 41 44 L 41 40 L 39 38 L 41 36 Z"
        fill="#FFFFFF"
        stroke="#1E293B"
        strokeWidth="0.5"
      />
      {/* Right Pillar */}
      <path
        d="M 59 33 L 56 33 L 56 48 L 62 48 L 62 46 L 59 44 L 59 40 L 61 38 L 59 36 Z"
        fill="#FFFFFF"
        stroke="#1E293B"
        strokeWidth="0.5"
      />

      {/* Green Tree (Beringin) in center behind gate */}
      <path
        d="M 50 25 C 43 25 39 31 43 36 C 45 38 47 38 50 38 C 53 38 55 38 57 36 C 61 31 57 25 50 25"
        fill="#15803D"
        stroke="#14532D"
        strokeWidth="0.5"
      />
      <path
        d="M 50 28 C 46 28 44 31 46 34 C 47 35 48 35 50 35 C 52 35 53 35 54 34 C 56 31 54 28 50 28"
        fill="#22C55E"
        opacity="0.6"
      />

      {/* Center White Kendi/Lotus sphere at the very bottom center of emblem */}
      <circle cx="50" cy="56" r="3.5" fill="#FFFFFF" stroke="#000000" strokeWidth="0.6" />
      <path d="M 48 53.5 Q 50 51 52 53.5 Z" fill="#FFFFFF" stroke="#000000" strokeWidth="0.6" />

      {/* Chain (Rantai) detail at the bottom inside of the circle */}
      <path
        d="M 31 50 Q 50 66 69 50"
        fill="none"
        stroke="#1E293B"
        strokeWidth="1.2"
        strokeDasharray="2, 2.2"
        strokeLinecap="round"
      />

      {/* 5. Ribbon at the Bottom for "TULUNGAGUNG" */}
      {/* Behind the ribbon tails */}
      <polygon points="10,95 20,90 20,102 10,105" fill="#CBD5E1" stroke="#475569" strokeWidth="0.8" />
      <polygon points="90,95 80,90 80,102 90,105" fill="#CBD5E1" stroke="#475569" strokeWidth="0.8" />

      {/* Main white ribbon body */}
      <path
        d="M 12 94 Q 50 108 88 94 L 84 106 Q 50 120 16 106 Z"
        fill="#F8FAFC"
        stroke="url(#pemda-silver)"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />

      {/* Curved Text: "TULUNGAGUNG" */}
      <text fill="#000000" fontSize="7.8" fontWeight="900" fontFamily="'Inter', 'Arial Black', sans-serif" letterSpacing="0.4">
        <textPath href="#pemda-ribbon-path" startOffset="50%" textAnchor="middle">
          TULUNGAGUNG
        </textPath>
      </text>
    </svg>
  );
}
