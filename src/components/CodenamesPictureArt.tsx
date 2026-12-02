import React from 'react';
import { CodenamesCardRole } from '../types';
import { assetUrl } from '../utils/assetPath';

export interface AgentAvatarOption {
  id: number;
  nameFa: string;
  roleLabelFa: string;
  teamStyle: 'blue' | 'red' | 'neutral';
  tileImg: string;
  circleBlueImg: string;
  circleRedImg: string;
  bustBlueImg: string;
  bustRedImg: string;
  unlocked: boolean;
}

/**
 * The 6 Official Characters cropped directly from the user's CGE Codenames Digital screenshots:
 * - `tileImg`: White-background square character tiles (`6f4bd962.jpg`, `3dbb9eef.jpg`) used in the Character Selection Picker.
 * - `circleBlueImg` / `circleRedImg`: Circular Blue and Red background portraits (`b232314a.jpg`, `30f14c2a.jpg`, `bd712436.jpg`, `55fabab9.jpg`, `8b60d379.jpg`, `3dbb9eef.jpg`) used for Blue/Red Operative circles.
 * - `bustBlueImg` / `bustRedImg`: Large half-body Blue and Red Spymaster busts used at the bottom-left and bottom-right corners.
 */
export const CODENAMES_AGENT_AVATARS: AgentAvatarOption[] = [
  {
    id: 0,
    nameFa: 'مأمور ارشد',
    roleLabelFa: 'سرگروه / مأمور',
    teamStyle: 'blue',
    tileImg: assetUrl('assets/codenames/white_tile_0.jpg'),
    circleBlueImg: assetUrl('assets/codenames/blue_circle_0.jpg'),
    circleRedImg: assetUrl('assets/codenames/red_circle_0.jpg'),
    bustBlueImg: assetUrl('assets/codenames/blue_bust_0.jpg'),
    bustRedImg: assetUrl('assets/codenames/red_bust_0.jpg'),
    unlocked: true,
  },
  {
    id: 1,
    nameFa: 'افسر اطلاعاتی',
    roleLabelFa: 'سرگروه / مأمور',
    teamStyle: 'blue',
    tileImg: assetUrl('assets/codenames/white_tile_1.jpg'),
    circleBlueImg: assetUrl('assets/codenames/blue_circle_1.jpg'),
    circleRedImg: assetUrl('assets/codenames/red_circle_1.jpg'),
    bustBlueImg: assetUrl('assets/codenames/blue_bust_1.jpg'),
    bustRedImg: assetUrl('assets/codenames/red_bust_1.jpg'),
    unlocked: true,
  },
  {
    id: 2,
    nameFa: 'مأمور عملیاتی',
    roleLabelFa: 'سرگروه / مأمور',
    teamStyle: 'blue',
    tileImg: assetUrl('assets/codenames/white_tile_2.jpg'),
    circleBlueImg: assetUrl('assets/codenames/blue_circle_2.jpg'),
    circleRedImg: assetUrl('assets/codenames/red_circle_2.jpg'),
    bustBlueImg: assetUrl('assets/codenames/blue_bust_2.jpg'),
    bustRedImg: assetUrl('assets/codenames/red_bust_2.jpg'),
    unlocked: true,
  },
  {
    id: 3,
    nameFa: 'تحلیلگر رمز',
    roleLabelFa: 'سرگروه / مأمور',
    teamStyle: 'red',
    tileImg: assetUrl('assets/codenames/white_tile_3.jpg'),
    circleBlueImg: assetUrl('assets/codenames/blue_circle_3.jpg'),
    circleRedImg: assetUrl('assets/codenames/red_circle_3.jpg'),
    bustBlueImg: assetUrl('assets/codenames/blue_bust_3.jpg'),
    bustRedImg: assetUrl('assets/codenames/red_bust_3.jpg'),
    unlocked: true,
  },
  {
    id: 4,
    nameFa: 'مأمور ویژه',
    roleLabelFa: 'سرگروه / مأمور',
    teamStyle: 'red',
    tileImg: assetUrl('assets/codenames/white_tile_4.jpg'),
    circleBlueImg: assetUrl('assets/codenames/blue_circle_4.jpg'),
    circleRedImg: assetUrl('assets/codenames/red_circle_4.jpg'),
    bustBlueImg: assetUrl('assets/codenames/blue_bust_4.jpg'),
    bustRedImg: assetUrl('assets/codenames/red_bust_4.jpg'),
    unlocked: true,
  },
  {
    id: 5,
    nameFa: 'فرمانده میدان',
    roleLabelFa: 'سرگروه / مأمور',
    teamStyle: 'blue',
    tileImg: assetUrl('assets/codenames/white_tile_5.jpg'),
    circleBlueImg: assetUrl('assets/codenames/blue_circle_5.jpg'),
    circleRedImg: assetUrl('assets/codenames/red_circle_5.jpg'),
    bustBlueImg: assetUrl('assets/codenames/blue_bust_5.jpg'),
    bustRedImg: assetUrl('assets/codenames/red_bust_5.jpg'),
    unlocked: true,
  },
];

/**
 * Helper to get the locked silhouette image path for slots 6..27 in the 4x7 Character Grid (`432eb2b0.jpg`).
 */
export function getLockedCharacterTilePath(slotIndex: number): string {
  const safeIndex = Math.max(6, Math.min(27, slotIndex));
  return assetUrl(`assets/codenames/locked_tile_${safeIndex}.jpg`);
}

/**
 * Circular Operative Avatar using the real cropped Blue / Red circular portraits from the screenshots.
 */
export const CodenamesSpyAvatarSVG: React.FC<{
  avatarId: number;
  team?: 'red' | 'blue' | 'neutral';
  className?: string;
}> = ({ avatarId, team = 'neutral', className = 'w-14 h-14' }) => {
  const index = Math.abs(avatarId) % CODENAMES_AGENT_AVATARS.length;
  const char = CODENAMES_AGENT_AVATARS[index];

  const imgSrc =
    team === 'blue'
      ? char.circleBlueImg
      : team === 'red'
        ? char.circleRedImg
        : char.tileImg;

  const ringClass =
    team === 'blue'
      ? 'border-[#7DD3FC] bg-[#0B3B68] shadow-[0_6px_16px_rgba(2,132,199,0.55)]'
      : team === 'red'
        ? 'border-[#FDBA74] bg-[#7F1D1D] shadow-[0_6px_16px_rgba(220,38,38,0.55)]'
        : 'border-white bg-slate-800 shadow-md';

  return (
    <div
      className={`rounded-full overflow-hidden border-[3px] shrink-0 select-none ${ringClass} ${className}`}
    >
      <img
        src={imgSrc}
        alt={char.nameFa}
        loading="lazy"
        decoding="async"
        draggable={false}
        className="w-full h-full object-cover object-center scale-[1.08]"
      />
    </div>
  );
};

/**
 * Half-Body Spymaster Bust using the real cropped Blue / Red bottom-corner busts from the screenshots.
 */
export const CodenamesHalfBodyBustSVG: React.FC<{
  avatarId: number;
  team: 'blue' | 'red';
  className?: string;
}> = ({ avatarId, team, className = 'w-32 h-36' }) => {
  const index = Math.abs(avatarId) % CODENAMES_AGENT_AVATARS.length;
  const char = CODENAMES_AGENT_AVATARS[index];
  const imgSrc = team === 'blue' ? char.bustBlueImg : char.bustRedImg;

  const borderClass =
    team === 'blue'
      ? 'border-[#7DD3FC]/80 bg-[#0A365A]'
      : 'border-[#FDBA74]/80 bg-[#691B10]';

  return (
    <div
      className={`rounded-3xl overflow-hidden border-[3px] shadow-2xl select-none ${borderClass} ${className}`}
    >
      <img
        src={imgSrc}
        alt={char.nameFa}
        loading="lazy"
        decoding="async"
        draggable={false}
        className="w-full h-full object-cover object-top"
      />
    </div>
  );
};

/**
 * Female Tutorial Instructor Portrait cropped directly from `a5712923.jpg`.
 */
export const CodenamesInstructorAvatarSVG: React.FC<{ className?: string }> = ({
  className = 'w-20 h-20',
}) => (
  <div
    className={`rounded-full overflow-hidden border-[3px] border-sky-200 bg-sky-900 shadow-xl shrink-0 select-none ${className}`}
  >
    <img
      src={assetUrl('assets/codenames/instructor_circle.jpg')}
      alt="مربی آموزش"
      loading="lazy"
      decoding="async"
      draggable={false}
      className="w-full h-full object-cover object-top"
    />
  </div>
);

/**
 * Small Agent Silhouette Icon shown in the top-right header strip of every unrevealed Codenames word card (`fa4d7a25.jpg`, `7f48c3c2.jpg`).
 */
export const CodenamesCardAgentSilhouetteSVG: React.FC<{
  className?: string;
}> = ({ className = 'w-3.5 h-3.5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M12 3C9.5 3 7.8 4.8 7.8 7.3c0 1.6.7 3 1.7 3.8-.3.5-.7.9-1.3 1.2l-3.6 1.5C3.4 14.3 2.5 15.6 2.5 17v4h19v-4c0-1.4-.9-2.7-2.1-3.2l-3.6-1.5c-.6-.3-1-.7-1.3-1.2 1-.8 1.7-2.2 1.7-3.8C16.2 4.8 14.5 3 12 3z" />
  </svg>
);

const BLUE_REVEALED_CARDS = [
  assetUrl('assets/codenames/card_blue_1.jpg'),
  assetUrl('assets/codenames/card_blue_2.jpg'),
  assetUrl('assets/codenames/card_blue_3.jpg'),
  assetUrl('assets/codenames/card_blue_4.jpg'),
  assetUrl('assets/codenames/card_blue_5.jpg'),
  assetUrl('assets/codenames/card_blue_6.jpg'),
  assetUrl('assets/codenames/card_blue_7.jpg'),
  assetUrl('assets/codenames/card_blue_8.jpg'),
  assetUrl('assets/codenames/card_blue_9.jpg'),
  assetUrl('assets/codenames/card_blue_10.jpg'),
  assetUrl('assets/codenames/card_blue_11.jpg'),
  assetUrl('assets/codenames/card_blue_12.jpg'),
];

const RED_REVEALED_CARDS = [
  assetUrl('assets/codenames/card_red_1.jpg'),
  assetUrl('assets/codenames/card_red_2.jpg'),
  assetUrl('assets/codenames/card_red_3.jpg'),
  assetUrl('assets/codenames/card_red_4.jpg'),
  assetUrl('assets/codenames/card_red_5.jpg'),
  assetUrl('assets/codenames/card_red_6.jpg'),
];

const NEUTRAL_REVEALED_CARDS = [
  assetUrl('assets/codenames/card_neutral_1.jpg'),
  assetUrl('assets/codenames/card_neutral_2.jpg'),
  assetUrl('assets/codenames/card_neutral_3.jpg'),
  assetUrl('assets/codenames/card_neutral_4.jpg'),
];

/**
 * Revealed Card Cover Art on the Board — uses the exact cropped Blue Agents (12 variants), Red Agents (6 variants),
 * Neutral Bystanders (4 variants: Man with Book, Kid with Sunglasses, Waving Mustache Man, Grandmother with Pie),
 * and Noir Streetlight Assassin (`card_assassin.jpg`) from `9dbe9dac.jpg`, `b3af5121.jpg`, `bb8f3d6e.jpg`.
 */
export const CodenamesRevealedCoverSVG: React.FC<{
  role: CodenamesCardRole;
  variant?: number;
  className?: string;
}> = ({ role, variant = 0, className = 'w-full h-full' }) => {
  let imgSrc = NEUTRAL_REVEALED_CARDS[0];

  if (role === 'blue' || role === 'green') {
    imgSrc = BLUE_REVEALED_CARDS[Math.abs(variant) % BLUE_REVEALED_CARDS.length];
  } else if (role === 'red') {
    imgSrc = RED_REVEALED_CARDS[Math.abs(variant) % RED_REVEALED_CARDS.length];
  } else if (role === 'assassin') {
    imgSrc = assetUrl('assets/codenames/card_assassin.jpg');
  } else {
    imgSrc = NEUTRAL_REVEALED_CARDS[Math.abs(variant) % NEUTRAL_REVEALED_CARDS.length];
  }

  return (
    <img
      src={imgSrc}
      alt="کارت آشکارشده"
      loading="lazy"
      decoding="async"
      draggable={false}
      className={`object-cover object-center select-none ${className}`}
    />
  );
};

/**
 * Shattered Glass Screen Overlay when the Black Assassin card is touched (`b47c5cbf.jpg`).
 */
export const ShatteredGlassOverlaySVG: React.FC<{ className?: string }> = ({
  className = 'w-full h-full',
}) => (
  <svg
    viewBox="0 0 800 500"
    className={className}
    fill="none"
    preserveAspectRatio="none"
    aria-hidden="true"
  >
    <g stroke="#E0F2FE" strokeOpacity="0.85" strokeLinecap="round">
      <path d="M320 140 L120 20" strokeWidth="3.5" />
      <path d="M320 140 L40 160" strokeWidth="2.5" />
      <path d="M320 140 L90 360" strokeWidth="4" />
      <path d="M320 140 L210 470" strokeWidth="3" />
      <path d="M320 140 L380 485" strokeWidth="4.5" />
      <path d="M320 140 L580 440" strokeWidth="3" />
      <path d="M320 140 L740 240" strokeWidth="2.5" />
      <path d="M320 140 L640 30" strokeWidth="3.5" />
      <path d="M320 140 L350 10" strokeWidth="3" />
      <path d="M250 95 L290 70 L355 85 L385 145 L335 215 L255 190 L225 140 Z" strokeWidth="2" />
      <path d="M190 60 L270 30 L420 55 L475 160 L415 295 L230 275 L155 150 Z" strokeWidth="1.8" />
    </g>
    <polygon points="75,90 105,120 85,165 60,130" fill="#BAE6FD" fillOpacity="0.65" />
    <polygon points="560,115 595,140 615,215 575,180" fill="#BAE6FD" fillOpacity="0.6" />
    <polygon points="480,360 430,475 455,485 505,380" fill="#BAE6FD" fillOpacity="0.55" />
    <polygon points="220,390 295,435 285,448 205,402" fill="#BAE6FD" fillOpacity="0.5" />
  </svg>
);
