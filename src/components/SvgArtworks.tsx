import React from 'react';
import { RoleTeam } from '../types';
import { assetUrl } from '../utils/assetPath';

/**
 * 1. Official Spy Party Crest Emblem (Matching uploaded Screenshot 3)
 * Multi-layered vector emblem with Detective Fedora, Trenchcoat, Magnifying Glass, and Gold Frame.
 */
export const SpyPartyCrestSVG: React.FC<{ className?: string }> = ({ className = 'w-36 h-36' }) => (
  <svg viewBox="0 0 240 240" className={className} aria-hidden="true">
    <defs>
      <radialGradient id="spyBg" cx="50%" cy="40%" r="55%">
        <stop offset="0%" stopColor="#1F6E46" />
        <stop offset="70%" stopColor="#0D3622" />
        <stop offset="100%" stopColor="#071D12" />
      </radialGradient>
      <linearGradient id="spyGold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFF0B8" />
        <stop offset="45%" stopColor="#D4AF37" />
        <stop offset="100%" stopColor="#8B6914" />
      </linearGradient>
      <linearGradient id="spyCoat" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#184D32" />
        <stop offset="100%" stopColor="#092014" />
      </linearGradient>
    </defs>

    {/* Outer Shield & Double Gold Ring */}
    <circle cx="120" cy="112" r="94" fill="url(#spyBg)" stroke="url(#spyGold)" strokeWidth="6" />
    <circle cx="120" cy="112" r="85" fill="none" stroke="url(#spyGold)" strokeWidth="1.5" strokeDasharray="6 3" />

    {/* Background Clues (Question card & Magnifier) */}
    <g transform="translate(38, 66) rotate(-14)">
      <rect x="0" y="0" width="28" height="36" rx="4" fill="#F6F4EC" stroke="url(#spyGold)" strokeWidth="2" />
      <text x="14" y="26" textAnchor="middle" fill="#115738" fontSize="22" fontWeight="900">?</text>
    </g>
    <g transform="translate(166, 62) rotate(18)">
      <circle cx="16" cy="16" r="14" fill="#185C3B" stroke="url(#spyGold)" strokeWidth="3.5" />
      <line x1="26" y1="26" x2="38" y2="38" stroke="url(#spyGold)" strokeWidth="5" strokeLinecap="round" />
    </g>

    {/* Detective Trenchcoat Silhouette */}
    <path
      d="M58 185 C64 138, 86 120, 120 120 C154 120, 176 138, 182 185 Z"
      fill="url(#spyCoat)"
      stroke="url(#spyGold)"
      strokeWidth="3"
    />
    {/* Coat Lapels */}
    <path d="M92 122 L120 162 L148 122 L134 116 L120 142 L106 116 Z" fill="#0B2618" stroke="url(#spyGold)" strokeWidth="1.5" />

    {/* Mysterious Shadowed Face & Glowing Eyes */}
    <path d="M94 86 C94 114, 146 114, 146 86 Z" fill="#08120D" />
    <path d="M102 95 L115 98 L104 101 Z" fill="#FCE79C" />
    <path d="M138 95 L125 98 L136 101 Z" fill="#FCE79C" />

    {/* Detective Fedora Hat */}
    <path
      d="M84 78 C90 48, 104 42, 120 45 C136 42, 150 48, 156 78 Z"
      fill="#123824"
      stroke="url(#spyGold)"
      strokeWidth="2.5"
    />
    {/* Gold Hat Ribbon */}
    <path d="M85 72 Q120 79 155 72 L156 78 Q120 85 84 78 Z" fill="url(#spyGold)" />
    {/* Fedora Brim */}
    <path
      d="M58 82 Q120 68 182 82 Q120 96 58 82 Z"
      fill="#0D2A1B"
      stroke="url(#spyGold)"
      strokeWidth="3"
    />

    {/* Bottom Ribbon Plaque: SPY PARTY */}
    <path
      d="M28 164 L212 164 L200 204 L120 222 L40 204 Z"
      fill="#0A2115"
      stroke="url(#spyGold)"
      strokeWidth="4"
    />
    <text
      x="120"
      y="194"
      textAnchor="middle"
      fill="url(#spyGold)"
      fontSize="26"
      fontWeight="900"
      letterSpacing="1.5"
      style={{ fontFamily: 'system-ui, sans-serif' }}
    >
      SPY PARTY
    </text>
    <circle cx="120" cy="212" r="5" fill="url(#spyGold)" />
  </svg>
);

/**
 * 2. Pantomime Theater Stage & Golden Comedy/Tragedy Masks SVG
 */
export const PantomimeCrestSVG: React.FC<{ className?: string }> = ({ className = 'w-28 h-28' }) => (
  <svg viewBox="0 0 220 220" className={className} aria-hidden="true">
    <defs>
      <radialGradient id="pantoBg" cx="50%" cy="45%" r="55%">
        <stop offset="0%" stopColor="#6D28D9" />
        <stop offset="70%" stopColor="#3B0764" />
        <stop offset="100%" stopColor="#1E0536" />
      </radialGradient>
      <linearGradient id="pantoGold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFF3C4" />
        <stop offset="50%" stopColor="#D4AF37" />
        <stop offset="100%" stopColor="#926F14" />
      </linearGradient>
    </defs>

    <circle cx="110" cy="110" r="95" fill="url(#pantoBg)" stroke="url(#pantoGold)" strokeWidth="5" />
    {/* Stage Velvet Curtains */}
    <path d="M35 55 Q70 95 45 165" fill="none" stroke="#9333EA" strokeWidth="10" strokeLinecap="round" opacity="0.45" />
    <path d="M185 55 Q150 95 175 165" fill="none" stroke="#9333EA" strokeWidth="10" strokeLinecap="round" opacity="0.45" />

    {/* Comedy Mask (Left, Tilted) */}
    <g transform="translate(46, 56) rotate(-10)">
      <path
        d="M10 15 Q40 0 70 15 L65 65 Q40 95 15 65 Z"
        fill="url(#pantoGold)"
        stroke="#1E0536"
        strokeWidth="3"
      />
      <path d="M22 32 Q30 22 36 32" fill="none" stroke="#1E0536" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M46 32 Q54 22 60 32" fill="none" stroke="#1E0536" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M24 52 Q40 72 56 52 Z" fill="#1E0536" />
    </g>

    {/* Dramatic Mask (Right, Tilted) */}
    <g transform="translate(102, 72) rotate(12)">
      <path
        d="M10 15 Q40 0 70 15 L65 65 Q40 95 15 65 Z"
        fill="#F6F4EC"
        stroke="url(#pantoGold)"
        strokeWidth="3.5"
      />
      <circle cx="28" cy="34" r="5" fill="#3B0764" />
      <circle cx="52" cy="34" r="5" fill="#3B0764" />
      <path d="M26 62 Q40 46 54 62" fill="none" stroke="#3B0764" strokeWidth="4" strokeLinecap="round" />
    </g>
  </svg>
);

/**
 * 3. Dowr Time-Bomb & Circular Rotation Crest SVG
 * Used on Hub Card and animated during Dowr Classic Bomb mode.
 */
export const DowrBombSVG: React.FC<{
  className?: string;
  isUrgent?: boolean;
  isExploded?: boolean;
}> = ({ className = 'w-28 h-28', isUrgent = false, isExploded = false }) => (
  <svg
    viewBox="0 0 220 220"
    className={`${className} ${isUrgent && !isExploded ? 'animate-bomb-shake' : ''}`}
    aria-hidden="true"
  >
    <defs>
      <radialGradient id="bombBody" cx="38%" cy="35%" r="60%">
        <stop offset="0%" stopColor={isUrgent ? '#EF4444' : '#475569'} />
        <stop offset="55%" stopColor={isUrgent ? '#991B1B' : '#1E293B'} />
        <stop offset="100%" stopColor="#090D16" />
      </radialGradient>
      <linearGradient id="bombGold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FDE68A" />
        <stop offset="50%" stopColor="#D4AF37" />
        <stop offset="100%" stopColor="#92400E" />
      </linearGradient>
    </defs>

    {isExploded ? (
      <g>
        {/* Explosion Starburst */}
        <polygon
          points="110,10 132,62 188,35 162,88 210,115 158,138 182,192 128,165 105,212 84,162 28,186 58,134 10,108 62,84 36,32 90,60"
          fill="#DC2626"
          stroke="#FBBF24"
          strokeWidth="5"
        />
        <polygon
          points="110,38 126,75 168,58 148,96 182,115 144,132 160,168 122,148 106,182 92,146 54,162 74,126 40,108 78,92 62,56 96,74"
          fill="#F59E0B"
        />
        <circle cx="110" cy="112" r="34" fill="#FEF08A" />
      </g>
    ) : (
      <g>
        {/* Outer Circular Rotation Arrows */}
        <path
          d="M 32 115 A 78 78 0 0 1 180 80"
          fill="none"
          stroke="url(#bombGold)"
          strokeWidth="3.5"
          strokeDasharray="8 6"
          opacity="0.7"
        />
        <path
          d="M 188 115 A 78 78 0 0 1 40 150"
          fill="none"
          stroke="url(#bombGold)"
          strokeWidth="3.5"
          strokeDasharray="8 6"
          opacity="0.7"
        />

        {/* Fuse Cap */}
        <rect
          x="96"
          y="48"
          width="28"
          height="18"
          rx="4"
          fill="url(#bombGold)"
          stroke="#0F172A"
          strokeWidth="2.5"
        />

        {/* Burning Fuse Cord */}
        <path
          d="M 110 48 C 110 26, 142 20, 156 34"
          fill="none"
          stroke="#D97706"
          strokeWidth="6"
          strokeLinecap="round"
        />

        {/* Animated Spark at Fuse Tip */}
        <g transform="translate(158, 34)">
          <circle cx="0" cy="0" r={isUrgent ? '16' : '11'} fill="#EF4444" opacity="0.4" />
          <polygon
            points="0,-14 4,-4 14,-4 6,3 9,13 0,7 -9,13 -6,3 -14,-4 -4,-4"
            fill="#FBBF24"
            stroke="#FEF08A"
            strokeWidth="1.5"
          />
          <circle cx="0" cy="0" r="4" fill="#FFFFFF" />
        </g>

        {/* Main 3D Bomb Sphere */}
        <circle
          cx="110"
          cy="124"
          r="64"
          fill="url(#bombBody)"
          stroke="url(#bombGold)"
          strokeWidth="4"
        />

        {/* Specular Highlight */}
        <path
          d="M 74 92 A 44 44 0 0 1 102 74"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="6"
          strokeLinecap="round"
          opacity="0.35"
        />

        {/* Inner Clock Face / Danger Ring */}
        <circle
          cx="110"
          cy="124"
          r="28"
          fill="#0F172A"
          stroke={isUrgent ? '#EF4444' : 'url(#bombGold)'}
          strokeWidth="3"
        />
        <line x1="110" y1="124" x2="110" y2="105" stroke="#F8FAFC" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="110" y1="124" x2="126" y2="124" stroke="#EF4444" strokeWidth="3" strokeLinecap="round" />
        <circle cx="110" cy="124" r="4" fill="#D4AF37" />
      </g>
    )}
  </svg>
);

/**
 * 4. Realistic Cross-Hatched Comic Character & Scenario Portrait Component
 * Uses the user-provided realistic character portraits from /assets/roles/<id>.jpg and /assets/scenarios/<id>.jpg
 * with an instant vector fallback so there is never a broken image.
 */
export const RolePortraitSVG: React.FC<{
  roleId: string;
  team: RoleTeam | 'scenario';
  className?: string;
}> = ({ roleId, team, className = 'w-full h-full' }) => {
  const [imgFailed, setImgFailed] = React.useState(false);

  const imgSrc =
    team === 'scenario'
      ? assetUrl(`assets/scenarios/${roleId}.jpg`)
      : assetUrl(`assets/roles/${roleId}.jpg`);

  if (!imgFailed) {
    return (
      <div className={`relative overflow-hidden select-none bg-[#121614] ${className}`}>
        <img
          src={imgSrc}
          alt=""
          loading="lazy"
          decoding="async"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover object-top block"
        />
      </div>
    );
  }

  const palette = {
    citizen: {
      bg1: '#1D4238',
      bg2: '#0E241E',
      swirl: '#4E7A6D',
      accent: '#34D399',
    },
    spy: {
      bg1: '#591820',
      bg2: '#2B090D',
      swirl: '#9E3744',
      accent: '#F87171',
    },
    independent: {
      bg1: '#8A6714',
      bg2: '#423005',
      swirl: '#D4AF37',
      accent: '#FBBF24',
    },
    scenario: {
      bg1: '#371F5E',
      bg2: '#1A0D30',
      swirl: '#6B48A3',
      accent: '#C084FC',
    },
  }[team];

  const patternId = `arabesque_${roleId}_${team}`;

  return (
    <svg viewBox="0 0 240 280" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={`grad_${patternId}`} cx="50%" cy="40%" r="65%">
          <stop offset="0%" stopColor={palette.bg1} />
          <stop offset="100%" stopColor={palette.bg2} />
        </radialGradient>
        <pattern id={patternId} width="60" height="60" patternUnits="userSpaceOnUse">
          <path
            d="M 0 30 Q 15 0 30 30 T 60 30 M 30 0 Q 60 15 30 30 T 30 60"
            fill="none"
            stroke={palette.swirl}
            strokeWidth="3.5"
            opacity="0.38"
          />
          <circle cx="30" cy="30" r="10" fill="none" stroke={palette.swirl} strokeWidth="2" opacity="0.3" />
        </pattern>
      </defs>

      {/* Background Fill & Arabesque Swirl Pattern */}
      <rect width="240" height="280" fill={`url(#grad_${patternId})`} />
      <rect width="240" height="280" fill={`url(#${patternId})`} />

      {/* Vintage Cross-hatch vignette overlay */}
      <circle cx="120" cy="130" r="95" fill="none" stroke="#D4AF37" strokeWidth="1.5" opacity="0.35" />

      {/* Role-Specific Character Illustration */}
      {roleId === 'citizen_tabar' ? (
        /* Axe with Red Ribbon (Matches Screenshot 10) */
        <g transform="translate(55, 35)">
          {/* Wooden handle */}
          <path
            d="M 62 35 C 62 95, 72 150, 52 215 L 74 215 C 90 150, 82 95, 82 35 Z"
            fill="#854D0E"
            stroke="#271403"
            strokeWidth="3.5"
          />
          {/* Steel Axe Blade */}
          <path
            d="M 65 40 L 8 18 C -2 52, -2 86, 8 118 L 65 88 Z"
            fill="#94A3B8"
            stroke="#1E293B"
            strokeWidth="3.5"
          />
          <path d="M 12 24 C 4 52, 4 82, 12 110" fill="none" stroke="#E2E8F0" strokeWidth="4" />
          {/* Red Bow Ribbon */}
          <path d="M 68 105 L 25 85 L 32 130 Z" fill="#DC2626" stroke="#450A0A" strokeWidth="2.5" />
          <path d="M 74 105 L 115 85 L 108 130 Z" fill="#DC2626" stroke="#450A0A" strokeWidth="2.5" />
          <path d="M 65 112 L 42 155 L 60 148 Z" fill="#B91C1C" stroke="#450A0A" strokeWidth="2" />
          <path d="M 76 112 L 98 155 L 80 148 Z" fill="#B91C1C" stroke="#450A0A" strokeWidth="2" />
          <rect x="60" y="96" width="22" height="20" rx="5" fill="#EF4444" stroke="#450A0A" strokeWidth="2.5" />
        </g>
      ) : roleId === 'citizen_takavar' ? (
        /* Commando with Military Cap, Tactical Vest & Rifle (Matches Screenshot 8) */
        <g transform="translate(20, 30)">
          {/* Shoulders & Tactical Vest */}
          <path d="M 20 240 C 25 165, 55 145, 100 145 C 145 145, 175 165, 180 240 Z" fill="#3F4E2A" stroke="#1A2210" strokeWidth="3.5" />
          <rect x="62" y="160" width="76" height="70" rx="6" fill="#2E3B1E" stroke="#1A2210" strokeWidth="2.5" />
          <line x1="62" y1="182" x2="138" y2="182" stroke="#1A2210" strokeWidth="2.5" />
          <line x1="62" y1="204" x2="138" y2="204" stroke="#1A2210" strokeWidth="2.5" />
          {/* Head & Stern Face */}
          <rect x="74" y="55" width="52" height="72" rx="22" fill="#C6935B" stroke="#2D1D0E" strokeWidth="3" />
          {/* Eyes & Brows */}
          <line x1="82" y1="80" x2="96" y2="83" stroke="#2D1D0E" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="118" y1="80" x2="104" y2="83" stroke="#2D1D0E" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="89" cy="88" r="3.5" fill="#1E130A" />
          <circle cx="111" cy="88" r="3.5" fill="#1E130A" />
          <path d="M 90 112 L 110 112" stroke="#2D1D0E" strokeWidth="3" strokeLinecap="round" />
          {/* Military Cap */}
          <path d="M 70 62 L 74 36 Q 100 28 126 36 L 130 62 Z" fill="#3F4E2A" stroke="#1A2210" strokeWidth="3" />
          <path d="M 64 62 Q 100 54 136 62 Q 100 68 64 62 Z" fill="#2E3B1E" stroke="#1A2210" strokeWidth="2.5" />
          {/* Assault Rifle Silhouette */}
          <line x1="42" y1="95" x2="72" y2="230" stroke="#1E293B" strokeWidth="8" strokeLinecap="round" />
          <rect x="48" y="140" width="18" height="45" transform="rotate(-12 48 140)" fill="#0F172A" />
        </g>
      ) : roleId === 'citizen_bazjoo' ? (
        /* Interrogator with Bald Head, Suit & Clenched Fist (Matches Screenshot 9) */
        <g transform="translate(20, 35)">
          <path d="M 15 235 C 25 160, 55 140, 100 140 C 145 140, 175 160, 185 235 Z" fill="#452B14" stroke="#1C1006" strokeWidth="3.5" />
          {/* Tie */}
          <polygon points="100,145 92,195 100,215 108,195" fill="#291809" />
          {/* Bald Stern Head */}
          <ellipse cx="100" cy="88" rx="34" ry="42" fill="#B88046" stroke="#261607" strokeWidth="3" />
          <path d="M 78 76 L 95 84 M 122 76 L 105 84" stroke="#261607" strokeWidth="4" strokeLinecap="round" />
          <circle cx="87" cy="88" r="3.5" fill="#1C1006" />
          <circle cx="113" cy="88" r="3.5" fill="#1C1006" />
          <path d="M 86 112 Q 100 102 114 112" fill="none" stroke="#261607" strokeWidth="3.5" strokeLinecap="round" />
          {/* Raised Fist */}
          <rect x="28" y="110" width="32" height="36" rx="10" fill="#B88046" stroke="#261607" strokeWidth="3" />
          <circle cx="38" cy="118" r="8" fill="#991B1B" opacity="0.65" />
        </g>
      ) : roleId === 'spy_terrorist' ? (
        /* Masked Terrorist (Matches Screenshot 16) */
        <g transform="translate(20, 32)">
          <path d="M 20 240 C 28 165, 58 145, 100 145 C 142 145, 172 165, 180 240 Z" fill="#27241D" stroke="#0F0E0B" strokeWidth="3.5" />
          <polygon points="85,145 100,195 115,145" fill="#991B1B" />
          {/* Wrapped Head */}
          <ellipse cx="100" cy="88" rx="33" ry="42" fill="#A68B5B" stroke="#292012" strokeWidth="3" />
          {/* Eye slit */}
          <rect x="74" y="72" width="52" height="20" rx="8" fill="#785C32" stroke="#292012" strokeWidth="2" />
          <circle cx="88" cy="82" r="4" fill="#0F0E0B" />
          <circle cx="112" cy="82" r="4" fill="#0F0E0B" />
          {/* Wrap lines */}
          <path d="M 68 62 Q 100 70 132 62 M 67 98 Q 100 108 133 98 M 72 114 Q 100 122 128 114" fill="none" stroke="#4A3B22" strokeWidth="2.5" />
        </g>
      ) : roleId === 'ind_joker' ? (
        /* Joker with Red Hat, Glasses & Clown Nose (Matches Screenshot 17) */
        <g transform="translate(20, 28)">
          <path d="M 20 245 C 28 165, 58 148, 100 148 C 142 148, 172 165, 180 245 Z" fill="#B45309" stroke="#271202" strokeWidth="3.5" />
          <polygon points="86,148 100,205 114,148" fill="#15803D" />
          <polygon points="100,152 94,195 100,210 106,195" fill="#DC2626" />
          {/* Head */}
          <ellipse cx="100" cy="94" rx="32" ry="40" fill="#D9A76A" stroke="#271202" strokeWidth="3" />
          {/* Big Grin */}
          <path d="M 80 108 Q 100 132 120 108 Z" fill="#DC2626" stroke="#271202" strokeWidth="2.5" />
          <path d="M 85 112 Q 100 124 115 112 Z" fill="#FEF3C7" />
          {/* Red Clown Nose & Glasses */}
          <circle cx="100" cy="96" r="10" fill="#DC2626" stroke="#271202" strokeWidth="2.5" />
          <circle cx="84" cy="84" r="11" fill="none" stroke="#1E293B" strokeWidth="3.5" />
          <circle cx="116" cy="84" r="11" fill="none" stroke="#1E293B" strokeWidth="3.5" />
          <line x1="95" y1="84" x2="105" y2="84" stroke="#1E293B" strokeWidth="3.5" />
          {/* Bowler Hat */}
          <path d="M 68 62 C 70 32, 130 32, 132 62 Z" fill="#B91C1C" stroke="#271202" strokeWidth="3" />
          <path d="M 54 62 Q 100 54 146 62 Q 100 70 54 62 Z" fill="#991B1B" stroke="#271202" strokeWidth="3" />
        </g>
      ) : roleId === 'ind_fereshteh' ? (
        /* Half-Angel / Half-Demon Dual Face (Matches Screenshot 6 top-left) */
        <g transform="translate(20, 28)">
          {/* Angel Wing Left */}
          <path d="M 15 95 Q 35 60 55 115 L 40 190 Q 15 150 15 95 Z" fill="#E2C792" stroke="#3D2E10" strokeWidth="2.5" />
          {/* Shoulders */}
          <path d="M 25 245 C 32 170, 60 150, 100 150 L 100 245 Z" fill="#D6C4A0" stroke="#292010" strokeWidth="3" />
          <path d="M 100 150 C 140 150, 168 170, 175 245 L 100 245 Z" fill="#7F1D1D" stroke="#290909" strokeWidth="3" />
          {/* Split Head */}
          <path d="M 100 52 C 75 52, 68 72, 68 94 C 68 118, 78 134, 100 134 Z" fill="#D9A76A" stroke="#292010" strokeWidth="3" />
          <path d="M 100 52 C 125 52, 132 72, 132 94 C 132 118, 122 134, 100 134 Z" fill="#B91C1C" stroke="#290909" strokeWidth="3" />
          {/* Halo & Horn */}
          <ellipse cx="88" cy="36" rx="22" ry="6" fill="none" stroke="#FBBF24" strokeWidth="4" />
          <path d="M 122 56 Q 142 38 136 22 Q 124 34 114 52 Z" fill="#991B1B" stroke="#290909" strokeWidth="2.5" />
          <circle cx="86" cy="88" r="3.5" fill="#1E1B18" />
          <circle cx="114" cy="88" r="3.5" fill="#FEF08A" />
        </g>
      ) : (
        /* Classic Vintage Detective / Operative Portrait with Hat, Suit & Badge */
        <g transform="translate(20, 30)">
          {/* Coat & Suit */}
          <path
            d="M 22 242 C 30 165, 58 145, 100 145 C 142 145, 170 165, 178 242 Z"
            fill={team === 'spy' ? '#3B1219' : team === 'independent' ? '#4A3712' : '#26382E'}
            stroke="#141413"
            strokeWidth="3.5"
          />
          <polygon points="84,145 100,198 116,145" fill="#D6C7A9" />
          <polygon points="100,152 94,192 100,206 106,192" fill={palette.accent} />

          {/* Character Head */}
          <ellipse cx="100" cy="92" rx="31" ry="39" fill="#C89662" stroke="#24170B" strokeWidth="3" />

          {/* Sunglasses for Spies / Glasses for Detective & Judge */}
          {team === 'spy' || roleId.includes('karagah') || roleId.includes('mohaghegh') ? (
            <g>
              <circle
                cx="86"
                cy="86"
                r="10"
                fill={team === 'spy' ? '#111827' : 'none'}
                stroke="#111827"
                strokeWidth="3"
              />
              <circle
                cx="114"
                cy="86"
                r="10"
                fill={team === 'spy' ? '#111827' : 'none'}
                stroke="#111827"
                strokeWidth="3"
              />
              <line x1="96" y1="86" x2="104" y2="86" stroke="#111827" strokeWidth="3" />
            </g>
          ) : (
            <g>
              <circle cx="87" cy="86" r="3.5" fill="#1C130B" />
              <circle cx="113" cy="86" r="3.5" fill="#1C130B" />
              <path d="M 79 78 Q 87 74 94 79 M 106 79 Q 113 74 121 78" fill="none" stroke="#1C130B" strokeWidth="2.5" />
            </g>
          )}

          {/* Mustache / Mouth */}
          {roleId === 'spy_boss' || roleId === 'citizen_karagah' || roleId === 'spy_tabarkesh' ? (
            <path d="M 84 108 Q 100 98 116 108 Q 100 105 84 108 Z" fill="#27190C" stroke="#27190C" strokeWidth="3" />
          ) : (
            <path d="M 90 110 Q 100 115 110 110" fill="none" stroke="#27190C" strokeWidth="3" strokeLinecap="round" />
          )}

          {/* Hat or Hair */}
          {team === 'spy' || roleId === 'citizen_karagah' || roleId === 'citizen_rooznamenegar' ? (
            <g>
              <path
                d="M 68 62 C 72 32, 128 32, 132 62 Z"
                fill={team === 'spy' ? '#7F1D1D' : '#854D0E'}
                stroke="#1C130B"
                strokeWidth="3"
              />
              <path
                d="M 52 62 Q 100 54 148 62 Q 100 70 52 62 Z"
                fill={team === 'spy' ? '#591313' : '#713F12'}
                stroke="#1C130B"
                strokeWidth="3"
              />
            </g>
          ) : (
            <path
              d="M 69 78 C 68 48, 132 48, 131 78 C 122 58, 78 58, 69 78 Z"
              fill={roleId === 'citizen_shahrdar' || roleId === 'citizen_ghazi' ? '#E2E8F0' : '#291B0E'}
              stroke="#1C130B"
              strokeWidth="2.5"
            />
          )}

          {/* Number 001 stamp for Motaham / Hamband */}
          {(roleId === 'ind_motaham' || roleId === 'spy_hamband') && (
            <text x="72" y="188" fill="#1C1917" fontSize="18" fontWeight="900" opacity="0.75">
              001
            </text>
          )}
        </g>
      )}
    </svg>
  );
};

/**
 * 5. Team Avatar Emblem SVGs for Pantomime & Players
 */
export const TeamEmblemSVG: React.FC<{ emblemId: number; className?: string }> = ({
  emblemId,
  className = 'w-10 h-10',
}) => {
  const colors = ['#115738', '#7C3AED', '#DC2626', '#D97706', '#0284C7', '#BE185D'];
  const color = colors[emblemId % colors.length];

  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <circle cx="32" cy="32" r="29" fill={color} stroke="#D4AF37" strokeWidth="3" />
      {emblemId % 6 === 0 && (
        /* Crown */
        <polygon points="16,44 14,24 24,32 32,18 40,32 50,24 48,44" fill="#FCE79C" />
      )}
      {emblemId % 6 === 1 && (
        /* Lightning Bolt */
        <polygon points="36,12 18,34 30,34 26,52 46,28 34,28" fill="#FCE79C" />
      )}
      {emblemId % 6 === 2 && (
        /* Flame Shield */
        <path d="M32 12 L48 20 V34 C48 44 32 52 32 52 C32 52 16 44 16 34 V20 Z" fill="#FCE79C" />
      )}
      {emblemId % 6 === 3 && (
        /* Star */
        <polygon points="32,12 37,25 51,25 40,34 44,48 32,39 20,48 24,34 13,25 27,25" fill="#FCE79C" />
      )}
      {emblemId % 6 === 4 && (
        /* Diamond Gem */
        <polygon points="22,16 42,16 52,28 32,50 12,28" fill="#FCE79C" />
      )}
      {emblemId % 6 === 5 && (
        /* Trophy Cup */
        <path d="M20 16 H44 V28 C44 36 32 40 32 40 C32 40 20 36 20 28 Z M28 40 H36 V48 H28 Z M22 48 H42 V52 H22 Z" fill="#FCE79C" />
      )}
    </svg>
  );
};

/**
 * 6. Official Codenames (اسم رمز) Tactical 5x5 Key-Card & Red/Blue Spymaster Crest SVG
 */
export const CodenamesCrestSVG: React.FC<{ className?: string }> = ({ className = 'w-28 h-28' }) => (
  <svg viewBox="0 0 220 220" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="cnSplitBg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#991B1B" />
        <stop offset="48%" stopColor="#450A0A" />
        <stop offset="52%" stopColor="#0C4A6E" />
        <stop offset="100%" stopColor="#0284C7" />
      </linearGradient>
      <linearGradient id="cnGold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFF0B8" />
        <stop offset="50%" stopColor="#D4AF37" />
        <stop offset="100%" stopColor="#8B6914" />
      </linearGradient>
    </defs>

    {/* Outer Shield */}
    <circle cx="110" cy="110" r="95" fill="url(#cnSplitBg)" stroke="url(#cnGold)" strokeWidth="5.5" />
    <circle cx="110" cy="110" r="85" fill="none" stroke="url(#cnGold)" strokeWidth="1.5" strokeDasharray="5 4" />

    {/* 5x5 Key Card Frame inside */}
    <rect
      x="52"
      y="46"
      width="116"
      height="116"
      rx="14"
      fill="#0F172A"
      stroke="url(#cnGold)"
      strokeWidth="3.5"
    />

    {/* Corner team indicator lights */}
    <circle cx="110" cy="46" r="5" fill="#EF4444" stroke="#FFF" strokeWidth="1.5" />
    <circle cx="110" cy="162" r="5" fill="#EF4444" stroke="#FFF" strokeWidth="1.5" />
    <circle cx="52" cy="104" r="5" fill="#38BDF8" stroke="#FFF" strokeWidth="1.5" />
    <circle cx="168" cy="104" r="5" fill="#38BDF8" stroke="#FFF" strokeWidth="1.5" />

    {/* 5x5 Mini Grid Cells */}
    {[0, 1, 2, 3, 4].map((row) =>
      [0, 1, 2, 3, 4].map((col) => {
        const idx = row * 5 + col;
        const x = 62 + col * 20;
        const y = 56 + row * 20;
        // Sample realistic key card pattern
        const roleColors = [
          '#DC2626', '#0284C7', '#D6C7A9', '#DC2626', '#0284C7',
          '#D6C7A9', '#DC2626', '#0284C7', '#D6C7A9', '#DC2626',
          '#0284C7', '#D6C7A9', '#111827', '#0284C7', '#D6C7A9',
          '#DC2626', '#0284C7', '#DC2626', '#D6C7A9', '#0284C7',
          '#D6C7A9', '#DC2626', '#0284C7', '#DC2626', '#0284C7',
        ];
        const fill = roleColors[idx];
        const isAssassin = idx === 12;
        return (
          <g key={idx}>
            <rect
              x={x}
              y={y}
              width="16"
              height="16"
              rx="3"
              fill={fill}
              stroke={isAssassin ? '#FBBF24' : '#1E293B'}
              strokeWidth={isAssassin ? '1.8' : '1'}
            />
            {isAssassin && (
              <path
                d={`M ${x + 4} ${y + 4} L ${x + 12} ${y + 12} M ${x + 12} ${y + 4} L ${x + 4} ${y + 12}`}
                stroke="#EF4444"
                strokeWidth="2"
                strokeLinecap="round"
              />
            )}
          </g>
        );
      })
    )}

    {/* Bottom Ribbon Banner */}
    <path
      d="M 42 158 L 178 158 L 168 188 L 110 200 L 52 188 Z"
      fill="#091526"
      stroke="url(#cnGold)"
      strokeWidth="3.5"
    />
    <text
      x="110"
      y="181"
      textAnchor="middle"
      fill="url(#cnGold)"
      fontSize="18"
      fontWeight="900"
      letterSpacing="1.5"
      style={{ fontFamily: 'system-ui, sans-serif' }}
    >
      CODENAMES
    </text>
  </svg>
);

