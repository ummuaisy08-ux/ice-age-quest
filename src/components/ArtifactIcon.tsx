import React from 'react';
import { ArtifactItem, DialogueLine } from '../data/gameContent';

export const CrystalGemSvg: React.FC<{ color: string; collected: boolean; size?: number }> = ({
  color,
  collected,
  size = 24,
}) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
    <polygon
      points="16,3 26,14 16,29 6,14"
      fill={collected ? color : '#1e293b'}
      stroke={collected ? '#f0f9ff' : '#475569'}
      strokeWidth="1.8"
      opacity={collected ? 1 : 0.6}
    />
    {collected && (
      <polygon points="16,6 21,14 16,23 12,14" fill="#ffffff" opacity="0.45" />
    )}
  </svg>
);

export const SpeakerPortraitSvg: React.FC<{ portrait: DialogueLine['portrait'] }> = ({ portrait }) => {
  if (portrait === 'explorer') {
    return (
      <svg viewBox="0 0 64 64" className="w-14 h-14 shrink-0 rounded-xl bg-sky-950/90 border border-sky-400/30 p-1">
        <circle cx="32" cy="36" r="15" fill="#f4c59f" stroke="#0f172a" strokeWidth="2" />
        <path d="M16 32 C17 16, 47 16, 48 32 Z" fill="#0f766e" stroke="#0f172a" strokeWidth="2" />
        <circle cx="26" cy="23" r="5" fill="#fbbf24" stroke="#0f172a" strokeWidth="1.8" />
        <circle cx="38" cy="23" r="5" fill="#fbbf24" stroke="#0f172a" strokeWidth="1.8" />
        <circle cx="26" cy="23" r="2.7" fill="#7dd3fc" />
        <circle cx="38" cy="23" r="2.7" fill="#7dd3fc" />
        <circle cx="27" cy="36" r="2" fill="#0f172a" />
        <circle cx="37" cy="36" r="2" fill="#0f172a" />
        <path d="M27 43 Q32 47 37 43" stroke="#7c2d12" strokeWidth="2" fill="none" strokeLinecap="round" />
      </svg>
    );
  }
  if (portrait === 'maya') {
    return (
      <svg viewBox="0 0 64 64" className="w-14 h-14 shrink-0 rounded-xl bg-teal-950/90 border border-teal-400/30 p-1">
        <path d="M15 44 C14 14, 50 14, 49 44 Z" fill="#1e293b" />
        <circle cx="32" cy="34" r="14" fill="#f3c6a5" stroke="#0f172a" strokeWidth="2" />
        <rect x="20" y="30" width="10" height="7" rx="2" fill="none" stroke="#38bdf8" strokeWidth="2" />
        <rect x="34" y="30" width="10" height="7" rx="2" fill="none" stroke="#38bdf8" strokeWidth="2" />
        <line x1="30" y1="33" x2="34" y2="33" stroke="#38bdf8" strokeWidth="2" />
        <circle cx="25" cy="33.5" r="1.7" fill="#0f172a" />
        <circle cx="39" cy="33.5" r="1.7" fill="#0f172a" />
        <path d="M28 42 Q32 45 36 42" stroke="#7c2d12" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      </svg>
    );
  }
  if (portrait === 'human') {
    return (
      <svg viewBox="0 0 64 64" className="w-14 h-14 shrink-0 rounded-xl bg-amber-950/90 border border-amber-400/30 p-1">
        <circle cx="32" cy="35" r="15" fill="#d2956c" stroke="#1c1917" strokeWidth="2" />
        <path d="M15 34 C16 14, 48 14, 49 34 C44 26, 20 26, 15 34 Z" fill="#292524" />
        <circle cx="26" cy="35" r="2" fill="#0f172a" />
        <circle cx="38" cy="35" r="2" fill="#0f172a" />
        <path d="M26 44 Q32 41 38 44" stroke="#451a03" strokeWidth="2" fill="none" strokeLinecap="round" />
      </svg>
    );
  }
  if (portrait === 'guardian') {
    return (
      <svg viewBox="0 0 64 64" className="w-14 h-14 shrink-0 rounded-xl bg-amber-950/90 border border-amber-300/40 p-1">
        <circle cx="32" cy="32" r="22" fill="none" stroke="#fbbf24" strokeWidth="3" />
        <polygon points="32,12 42,32 32,52 22,32" fill="#38bdf8" stroke="#fef3c7" strokeWidth="2" />
        <circle cx="32" cy="32" r="6" fill="#fef3c7" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 64" className="w-14 h-14 shrink-0 rounded-xl bg-slate-900/95 border border-amber-400/35 p-1">
      <rect x="14" y="12" width="36" height="40" rx="5" fill="#fef3c7" stroke="#92400e" strokeWidth="2.5" />
      <line x1="21" y1="23" x2="43" y2="23" stroke="#78350f" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="21" y1="32" x2="43" y2="32" stroke="#78350f" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="21" y1="41" x2="35" y2="41" stroke="#b45309" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
};

export const ArtifactIconSvg: React.FC<{ iconKey: ArtifactItem['iconKey']; unlocked: boolean }> = ({
  iconKey,
  unlocked,
}) => {
  const stroke = unlocked ? '#f0f9ff' : '#475569';
  const accent = unlocked ? '#fbbf24' : '#334155';
  const ice = unlocked ? '#38bdf8' : '#1e293b';
  const emerald = unlocked ? '#10b981' : '#1e293b';

  return (
    <svg viewBox="0 0 64 64" className="w-14 h-14 shrink-0" aria-hidden="true">
      <rect
        x="4"
        y="4"
        width="56"
        height="56"
        rx="12"
        fill={unlocked ? 'rgba(14, 165, 233, 0.14)' : 'rgba(15, 23, 42, 0.7)'}
        stroke={unlocked ? 'rgba(56, 189, 248, 0.35)' : 'rgba(71, 85, 105, 0.35)'}
        strokeWidth="1.5"
      />
      {iconKey === 'meteor' && (
        <g>
          <polygon points="22,22 40,16 48,30 38,48 20,44 16,32" fill="#92400e" stroke={stroke} strokeWidth="2" />
          <circle cx="28" cy="30" r="3" fill={accent} />
          <circle cx="38" cy="37" r="2.5" fill={accent} />
        </g>
      )}
      {iconKey === 'pangea_tablet' && (
        <g>
          <rect x="16" y="14" width="32" height="36" rx="4" fill="#334155" stroke={stroke} strokeWidth="2" />
          <path d="M24 22 L38 24 L35 34 L40 42 L24 41 Z" fill={emerald} />
        </g>
      )}
      {iconKey === 'fossil_fern' && (
        <g>
          <circle cx="32" cy="32" r="17" fill="#78563a" stroke={stroke} strokeWidth="2" />
          <path d="M32 45 L32 20 M32 36 L24 31 M32 32 L40 27 M32 27 L25 23" stroke={emerald} strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}
      {iconKey === 'miocene_tooth' && (
        <path d="M22 18 Q32 14 42 18 L39 44 Q32 50 25 44 Z" fill="#fef3c7" stroke={stroke} strokeWidth="2" />
      )}
      {iconKey === 'ice_core' && (
        <g>
          <rect x="23" y="14" width="18" height="36" rx="8" fill={ice} stroke={stroke} strokeWidth="2" />
          <line x1="25" y1="26" x2="39" y2="26" stroke="#ffffff" strokeWidth="2" />
          <line x1="25" y1="36" x2="39" y2="36" stroke="#ffffff" strokeWidth="2" />
        </g>
      )}
      {iconKey === 'mammoth_tusk' && (
        <path d="M18 46 Q46 46 46 18 Q38 34 18 38 Z" fill="#fef3c7" stroke={stroke} strokeWidth="2" />
      )}
      {iconKey === 'glacial_boulder' && (
        <polygon points="16,44 22,22 38,18 48,30 44,46" fill="#64748b" stroke={ice} strokeWidth="2.2" />
      )}
      {iconKey === 'coastal_shell' && (
        <path d="M18 42 Q32 14 46 42 Q32 48 18 42 Z" fill={accent} stroke={stroke} strokeWidth="2" />
      )}
      {iconKey === 'lake_stone' && (
        <ellipse cx="32" cy="34" rx="18" ry="12" fill={ice} stroke={stroke} strokeWidth="2" />
      )}
      {iconKey === 'sunda_map' && (
        <g>
          <rect x="14" y="18" width="36" height="28" rx="3" fill="#0f766e" stroke={accent} strokeWidth="2" />
          <path d="M20 26 L30 24 L36 32 L44 28 L42 40 L24 38 Z" fill={emerald} />
        </g>
      )}
      {iconKey === 'niah_tool' && (
        <polygon points="32,14 44,34 36,48 28,48 20,34" fill="#94a3b8" stroke={stroke} strokeWidth="2" />
      )}
      {iconKey === 'river_pebble' && (
        <g>
          <ellipse cx="32" cy="34" rx="16" ry="11" fill="#475569" stroke={stroke} strokeWidth="2" />
          <path d="M20 34 Q32 28 44 34" stroke={ice} strokeWidth="2.5" fill="none" />
        </g>
      )}
      {iconKey === 'forest_seed' && (
        <path d="M32 48 C18 40, 18 22, 32 14 C46 22, 46 40, 32 48 Z" fill={emerald} stroke={stroke} strokeWidth="2" />
      )}
      {iconKey === 'solar_prism' && (
        <polygon points="32,14 48,46 16,46" fill={accent} stroke={stroke} strokeWidth="2" />
      )}
      {iconKey === 'time_gear' && (
        <g>
          <circle cx="32" cy="32" r="15" fill="none" stroke={accent} strokeWidth="5" strokeDasharray="6 4" />
          <circle cx="32" cy="32" r="7" fill={ice} stroke={stroke} strokeWidth="2" />
        </g>
      )}
    </svg>
  );
};
