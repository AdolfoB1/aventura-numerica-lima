import type { AccessoryId, CompanionId } from '../types/curriculum';
import nikkiAvatar from '../assets/nikki-avatar.png';

interface AvatarBadgeProps {
  companion: CompanionId;
  accessory?: AccessoryId;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_MAP = {
  sm: 'w-11 h-11',
  md: 'w-20 h-20',
  lg: 'w-28 h-28',
};

export function AvatarBadge({
  companion,
  accessory = 'none',
  size = 'md',
  className = '',
}: AvatarBadgeProps) {
  return (
    <div
      className={`relative inline-flex items-center justify-center rounded-full bg-gradient-to-br from-sky-100 to-amber-100 border-4 border-white shadow-md select-none shrink-0 ${SIZE_MAP[size]} ${className}`}
    >
      <svg viewBox="0 0 100 100" className="w-full h-full overflow-visible">
        {/* Cape behind companion */}
        {accessory === 'cape' && (
          <path
            d="M22 60 Q10 88 26 95 L74 95 Q90 88 78 60 Z"
            fill="#ef4444"
            stroke="#b91c1c"
            strokeWidth="2.5"
          />
        )}

        {/* Backpack behind companion */}
        {accessory === 'backpack' && (
          <g>
            <rect x="14" y="54" width="16" height="28" rx="6" fill="#0d9488" stroke="#115e59" strokeWidth="2.5" />
            <rect x="70" y="54" width="16" height="28" rx="6" fill="#0d9488" stroke="#115e59" strokeWidth="2.5" />
          </g>
        )}

        {/* Companion Animals */}
        {companion === 'nikki' && (
          <image
            href={nikkiAvatar}
            x="6"
            y="10"
            width="88"
            height="88"
            preserveAspectRatio="xMidYMid meet"
            style={{ imageRendering: 'pixelated' }}
          />
        )}

        {companion === 'penguin' && (
          <g>
            <ellipse cx="50" cy="64" rx="28" ry="27" fill="#1e293b" />
            <ellipse cx="50" cy="68" rx="19" ry="21" fill="#f8fafc" />
            <circle cx="50" cy="42" r="21" fill="#1e293b" />
            <path d="M35 45 Q50 56 65 45 Q62 34 50 34 Q38 34 35 45 Z" fill="#f8fafc" />
            <circle cx="42" cy="40" r="3.5" fill="#0f172a" />
            <circle cx="58" cy="40" r="3.5" fill="#0f172a" />
            <circle cx="43.2" cy="39" r="1.2" fill="#ffffff" />
            <circle cx="59.2" cy="39" r="1.2" fill="#ffffff" />
            <polygon points="44,46 56,46 50,54" fill="#f59e0b" />
            <ellipse cx="38" cy="47" rx="3.5" ry="2" fill="#fda4af" opacity="0.7" />
            <ellipse cx="62" cy="47" rx="3.5" ry="2" fill="#fda4af" opacity="0.7" />
          </g>
        )}

        {companion === 'fox' && (
          <g>
            <polygon points="28,36 22,12 43,24" fill="#ea580c" />
            <polygon points="72,36 78,12 57,24" fill="#ea580c" />
            <polygon points="29,32 26,18 39,25" fill="#fed7aa" />
            <polygon points="71,32 74,18 61,25" fill="#fed7aa" />
            <ellipse cx="50" cy="70" rx="24" ry="21" fill="#f97316" />
            <ellipse cx="50" cy="74" rx="14" ry="15" fill="#fff7ed" />
            <ellipse cx="50" cy="45" rx="24" ry="20" fill="#f97316" />
            <path d="M29 50 Q50 66 71 50 Q62 44 50 52 Q38 44 29 50 Z" fill="#fff7ed" />
            <circle cx="41" cy="43" r="3.5" fill="#0f172a" />
            <circle cx="59" cy="43" r="3.5" fill="#0f172a" />
            <circle cx="42" cy="42" r="1.2" fill="#fff" />
            <circle cx="60" cy="42" r="1.2" fill="#fff" />
            <ellipse cx="50" cy="52" rx="4" ry="3" fill="#1e293b" />
          </g>
        )}

        {companion === 'llama' && (
          <g>
            <ellipse cx="38" cy="18" rx="5" ry="13" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
            <ellipse cx="62" cy="18" rx="5" ry="13" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
            <ellipse cx="38" cy="18" rx="2.5" ry="7" fill="#fda4af" />
            <ellipse cx="62" cy="18" rx="2.5" ry="7" fill="#fda4af" />
            <rect x="37" y="52" width="26" height="36" rx="12" fill="#fef3c7" />
            <ellipse cx="50" cy="42" rx="20" ry="18" fill="#fef3c7" stroke="#f59e0b" strokeWidth="1.5" />
            <ellipse cx="50" cy="49" rx="11" ry="8" fill="#fde68a" />
            <circle cx="42" cy="39" r="3.4" fill="#1e293b" />
            <circle cx="58" cy="39" r="3.4" fill="#1e293b" />
            <circle cx="43" cy="38" r="1.2" fill="#fff" />
            <circle cx="59" cy="38" r="1.2" fill="#fff" />
            <path d="M46 49 Q50 53 54 49" fill="none" stroke="#78350f" strokeWidth="2.2" strokeLinecap="round" />
            <ellipse cx="35" cy="46" rx="3.2" ry="2" fill="#fda4af" opacity="0.7" />
            <ellipse cx="65" cy="46" rx="3.2" ry="2" fill="#fda4af" opacity="0.7" />
          </g>
        )}

        {companion === 'bear' && (
          <g>
            <circle cx="30" cy="28" r="9" fill="#451a03" />
            <circle cx="70" cy="28" r="9" fill="#451a03" />
            <circle cx="30" cy="28" r="4.5" fill="#d97706" />
            <circle cx="70" cy="28" r="4.5" fill="#d97706" />
            <ellipse cx="50" cy="70" rx="25" ry="22" fill="#451a03" />
            <circle cx="50" cy="44" r="22" fill="#451a03" />
            {/* Spectacled bear golden eye rings! */}
            <circle cx="41" cy="42" r="7.5" fill="#fde68a" />
            <circle cx="59" cy="42" r="7.5" fill="#fde68a" />
            <circle cx="41" cy="42" r="3.5" fill="#0f172a" />
            <circle cx="59" cy="42" r="3.5" fill="#0f172a" />
            <circle cx="42" cy="41" r="1.2" fill="#fff" />
            <circle cx="60" cy="41" r="1.2" fill="#fff" />
            <ellipse cx="50" cy="52" rx="9" ry="7" fill="#fde68a" />
            <ellipse cx="50" cy="49" rx="4" ry="2.8" fill="#1c1917" />
            <path d="M46 54 Q50 57 54 54" fill="none" stroke="#1c1917" strokeWidth="2" strokeLinecap="round" />
          </g>
        )}

        {/* Scarf */}
        {accessory === 'scarf' && (
          <g>
            <rect x="28" y="56" width="44" height="10" rx="5" fill="#e11d48" />
            <rect x="33" y="56" width="8" height="10" fill="#fbbf24" />
            <rect x="55" y="56" width="8" height="10" fill="#fbbf24" />
            <rect x="57" y="64" width="11" height="17" rx="4" fill="#e11d48" />
          </g>
        )}

        {/* Sunglasses */}
        {accessory === 'sunglasses' && (
          <g>
            <rect x="31" y="36" width="17" height="11" rx="4" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
            <rect x="52" y="36" width="17" height="11" rx="4" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
            <line x1="48" y1="41" x2="52" y2="41" stroke="#38bdf8" strokeWidth="2.5" />
          </g>
        )}

        {/* Andean Chullo Hat */}
        {accessory === 'chullo' && (
          <g>
            <path d="M27 32 Q50 6 73 32 Z" fill="#dc2626" stroke="#991b1b" strokeWidth="2" />
            <rect x="26" y="27" width="48" height="7" rx="3" fill="#facc15" />
            <circle cx="50" cy="11" r="5" fill="#38bdf8" />
            <path d="M27 32 L23 48 Q27 51 31 46 Z" fill="#dc2626" />
            <path d="M73 32 L77 48 Q73 51 69 46 Z" fill="#dc2626" />
          </g>
        )}

        {/* Golden Crown */}
        {accessory === 'crown' && (
          <g>
            <polygon
              points="31,28 35,12 44,21 50,9 56,21 65,12 69,28"
              fill="#facc15"
              stroke="#ca8a04"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <circle cx="50" cy="21" r="2.6" fill="#ef4444" />
            <circle cx="39" cy="23" r="2" fill="#0ea5e9" />
            <circle cx="61" cy="23" r="2" fill="#10b981" />
          </g>
        )}
      </svg>
    </div>
  );
}
