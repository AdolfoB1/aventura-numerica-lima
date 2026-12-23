import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { AccessoryId, CompanionId } from '../types/curriculum';
import nikkiAvatar from '../assets/nikki-avatar.png';
import nikkiCelebrate from '../assets/nikki-celebrate.png';
import miniAvatar from '../assets/mini-avatar.png';
import miniCelebrate from '../assets/mini-celebrate.png';

export type AvatarMood = 'idle' | 'celebrate';

interface AvatarBadgeProps {
  companion: CompanionId;
  accessory?: AccessoryId;
  size?: 'sm' | 'md' | 'lg';
  mood?: AvatarMood;
  /** Incrementing this counter triggers a temporary celebratory burst (~1.8s). */
  celebrateTrigger?: number;
  /** Allow tapping/clicking the avatar to trigger a celebratory burst. */
  interactive?: boolean;
  onCelebrate?: () => void;
  className?: string;
}

const SIZE_MAP = {
  sm: 'w-11 h-11',
  md: 'w-20 h-20',
  lg: 'w-28 h-28',
};

const SPARKLES = [
  { id: 's1', cx: 10, cy: 18, color: '#facc15', scale: 1.05, delay: 0, dx: -5, dy: -9 },
  { id: 's2', cx: 90, cy: 16, color: '#f472b6', scale: 0.95, delay: 0.18, dx: 5, dy: -10 },
  { id: 's3', cx: 50, cy: 4, color: '#38bdf8', scale: 0.9, delay: 0.34, dx: 0, dy: -9 },
  { id: 's4', cx: 6, cy: 52, color: '#34d399', scale: 0.75, delay: 0.26, dx: -6, dy: -5 },
  { id: 's5', cx: 95, cy: 50, color: '#fb923c', scale: 0.78, delay: 0.12, dx: 6, dy: -6 },
];

export function AvatarBadge({
  companion,
  accessory = 'none',
  size = 'md',
  mood = 'idle',
  celebrateTrigger = 0,
  interactive = false,
  onCelebrate,
  className = '',
}: AvatarBadgeProps) {
  const prefersReducedMotion = useReducedMotion();
  const [bursting, setBursting] = useState(false);
  const burstTimerRef = useRef<number | null>(null);

  const scheduleBurstStop = () => {
    if (burstTimerRef.current !== null) {
      window.clearTimeout(burstTimerRef.current);
    }
    burstTimerRef.current = window.setTimeout(() => {
      setBursting(false);
      burstTimerRef.current = null;
    }, 1850);
  };

  useEffect(() => {
    return () => {
      if (burstTimerRef.current !== null) {
        window.clearTimeout(burstTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (celebrateTrigger <= 0) return;
    setBursting(true);
    scheduleBurstStop();
  }, [celebrateTrigger]);

  const isCelebrating = mood === 'celebrate' || bursting;

  const triggerManualCelebration = () => {
    if (!interactive) return;
    setBursting(true);
    onCelebrate?.();
    scheduleBurstStop();
  };

  return (
    <div
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      aria-label={interactive ? 'Celebrate' : undefined}
      onClick={interactive ? triggerManualCelebration : undefined}
      onKeyDown={
        interactive
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                triggerManualCelebration();
              }
            }
          : undefined
      }
      className={`relative inline-flex items-center justify-center rounded-full border-4 shadow-md select-none shrink-0 transition-all duration-300 ${
        isCelebrating
          ? 'bg-gradient-to-br from-amber-100 via-yellow-50 to-sky-100 border-amber-300 ring-4 ring-amber-200/80'
          : 'bg-gradient-to-br from-sky-100 to-amber-100 border-white'
      } ${interactive ? 'cursor-pointer hover:scale-105 active:scale-95' : ''} ${SIZE_MAP[size]} ${className}`}
    >
      <svg viewBox="0 0 100 100" className="w-full h-full overflow-visible">
        {/* Animated celebration sparkles & stars around badge */}
        {isCelebrating && (
          <g className="pointer-events-none">
            {SPARKLES.map((sp) => (
              <motion.g
                key={sp.id}
                initial={{ opacity: prefersReducedMotion ? 1 : 0, scale: prefersReducedMotion ? sp.scale : 0.3, x: 0, y: 0 }}
                animate={
                  prefersReducedMotion
                    ? { opacity: 1, scale: sp.scale }
                    : {
                        opacity: [0, 1, 1, 0],
                        scale: [0.35, sp.scale * 1.15, sp.scale, 0.3],
                        x: [0, sp.dx * 0.6, sp.dx],
                        y: [0, sp.dy * 0.6, sp.dy],
                        rotate: [0, 25, 45],
                      }
                }
                transition={{
                  duration: 1.15,
                  delay: sp.delay,
                  repeat: Infinity,
                  repeatDelay: 0.25,
                  ease: 'easeOut',
                }}
                style={{ transformOrigin: `${sp.cx}px ${sp.cy}px` }}
              >
                <path
                  d={`M ${sp.cx} ${sp.cy - 6} L ${sp.cx + 1.8} ${sp.cy - 1.8} L ${sp.cx + 6} ${sp.cy} L ${sp.cx + 1.8} ${sp.cy + 1.8} L ${sp.cx} ${sp.cy + 6} L ${sp.cx - 1.8} ${sp.cy + 1.8} L ${sp.cx - 6} ${sp.cy} L ${sp.cx - 1.8} ${sp.cy - 1.8} Z`}
                  fill={sp.color}
                  stroke="#ffffff"
                  strokeWidth="0.9"
                />
              </motion.g>
            ))}
          </g>
        )}

        {/* Character + equipped accessories animate together so accessories stay aligned */}
        <motion.g
          animate={
            isCelebrating && !prefersReducedMotion
              ? {
                  y: [0, -7, 0, -4, 0],
                  rotate: [0, -5, 5, -3, 3, 0],
                  scaleY: [1, 1.05, 0.96, 1.03, 1],
                  scaleX: [1, 0.97, 1.04, 0.99, 1],
                }
              : { y: 0, rotate: 0, scaleY: 1, scaleX: 1 }
          }
          transition={
            isCelebrating && !prefersReducedMotion
              ? {
                  duration: 0.95,
                  repeat: Infinity,
                  repeatDelay: 0.4,
                  ease: 'easeInOut',
                }
              : { duration: 0.2 }
          }
          style={{ transformOrigin: '50px 86px' }}
        >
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
              href={isCelebrating ? nikkiCelebrate : nikkiAvatar}
              x="6"
              y="10"
              width="88"
              height="88"
              preserveAspectRatio="xMidYMid meet"
              style={{ imageRendering: 'pixelated' }}
            />
          )}

          {companion === 'mini' && (
            <image
              href={isCelebrating ? miniCelebrate : miniAvatar}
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
              {/* Happy flapping flippers when celebrating */}
              {isCelebrating && (
                <>
                  <motion.ellipse
                    cx="21"
                    cy="62"
                    rx="7"
                    ry="14"
                    fill="#1e293b"
                    animate={prefersReducedMotion ? { rotate: -38 } : { rotate: [-22, -55, -22] }}
                    transition={{ duration: 0.35, repeat: Infinity, ease: 'easeInOut' }}
                    style={{ transformOrigin: '27px 62px' }}
                  />
                  <motion.ellipse
                    cx="79"
                    cy="62"
                    rx="7"
                    ry="14"
                    fill="#1e293b"
                    animate={prefersReducedMotion ? { rotate: 38 } : { rotate: [22, 55, 22] }}
                    transition={{ duration: 0.35, repeat: Infinity, ease: 'easeInOut' }}
                    style={{ transformOrigin: '73px 62px' }}
                  />
                </>
              )}
              <ellipse cx="50" cy="64" rx="28" ry="27" fill="#1e293b" />
              <ellipse cx="50" cy="68" rx="19" ry="21" fill="#f8fafc" />
              <circle cx="50" cy="42" r="21" fill="#1e293b" />
              <path d="M35 45 Q50 56 65 45 Q62 34 50 34 Q38 34 35 45 Z" fill="#f8fafc" />
              {isCelebrating ? (
                <>
                  <path d="M38 41 Q42 35 46 41" fill="none" stroke="#0f172a" strokeWidth="2.8" strokeLinecap="round" />
                  <path d="M54 41 Q58 35 62 41" fill="none" stroke="#0f172a" strokeWidth="2.8" strokeLinecap="round" />
                  <polygon points="44,45 56,45 50,51" fill="#f59e0b" />
                  <path d="M46 48 Q50 56 54 48 Z" fill="#fb7185" stroke="#d97706" strokeWidth="1.2" />
                  <ellipse cx="36" cy="46" rx="4.2" ry="2.6" fill="#fb7185" opacity="0.85" />
                  <ellipse cx="64" cy="46" rx="4.2" ry="2.6" fill="#fb7185" opacity="0.85" />
                </>
              ) : (
                <>
                  <circle cx="42" cy="40" r="3.5" fill="#0f172a" />
                  <circle cx="58" cy="40" r="3.5" fill="#0f172a" />
                  <circle cx="43.2" cy="39" r="1.2" fill="#ffffff" />
                  <circle cx="59.2" cy="39" r="1.2" fill="#ffffff" />
                  <polygon points="44,46 56,46 50,54" fill="#f59e0b" />
                  <ellipse cx="38" cy="47" rx="3.5" ry="2" fill="#fda4af" opacity="0.7" />
                  <ellipse cx="62" cy="47" rx="3.5" ry="2" fill="#fda4af" opacity="0.7" />
                </>
              )}
            </g>
          )}

          {companion === 'fox' && (
            <g>
              <motion.g
                animate={isCelebrating && !prefersReducedMotion ? { rotate: [0, -6, 4, 0] } : { rotate: 0 }}
                transition={{ duration: 0.55, repeat: Infinity, repeatDelay: 0.25 }}
                style={{ transformOrigin: '33px 30px' }}
              >
                <polygon points="28,36 22,12 43,24" fill="#ea580c" />
                <polygon points="29,32 26,18 39,25" fill="#fed7aa" />
              </motion.g>
              <motion.g
                animate={isCelebrating && !prefersReducedMotion ? { rotate: [0, 6, -4, 0] } : { rotate: 0 }}
                transition={{ duration: 0.55, repeat: Infinity, repeatDelay: 0.25 }}
                style={{ transformOrigin: '67px 30px' }}
              >
                <polygon points="72,36 78,12 57,24" fill="#ea580c" />
                <polygon points="71,32 74,18 61,25" fill="#fed7aa" />
              </motion.g>
              <ellipse cx="50" cy="70" rx="24" ry="21" fill="#f97316" />
              <ellipse cx="50" cy="74" rx="14" ry="15" fill="#fff7ed" />
              <ellipse cx="50" cy="45" rx="24" ry="20" fill="#f97316" />
              <path d="M29 50 Q50 66 71 50 Q62 44 50 52 Q38 44 29 50 Z" fill="#fff7ed" />
              {isCelebrating ? (
                <>
                  <path d="M37 44 Q41 38 45 44" fill="none" stroke="#0f172a" strokeWidth="2.8" strokeLinecap="round" />
                  <path d="M55 44 Q59 38 63 44" fill="none" stroke="#0f172a" strokeWidth="2.8" strokeLinecap="round" />
                  <ellipse cx="35" cy="49" rx="4" ry="2.4" fill="#fb7185" opacity="0.8" />
                  <ellipse cx="65" cy="49" rx="4" ry="2.4" fill="#fb7185" opacity="0.8" />
                  <ellipse cx="50" cy="51" rx="3.8" ry="2.6" fill="#1e293b" />
                  <path d="M44 54 Q50 62 56 54 Z" fill="#fb7185" stroke="#7c2d12" strokeWidth="1.6" strokeLinejoin="round" />
                </>
              ) : (
                <>
                  <circle cx="41" cy="43" r="3.5" fill="#0f172a" />
                  <circle cx="59" cy="43" r="3.5" fill="#0f172a" />
                  <circle cx="42" cy="42" r="1.2" fill="#fff" />
                  <circle cx="60" cy="42" r="1.2" fill="#fff" />
                  <ellipse cx="50" cy="52" rx="4" ry="3" fill="#1e293b" />
                </>
              )}
            </g>
          )}

          {companion === 'llama' && (
            <g>
              <motion.g
                animate={isCelebrating && !prefersReducedMotion ? { rotate: [0, -8, 5, 0] } : { rotate: 0 }}
                transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 0.3 }}
                style={{ transformOrigin: '38px 28px' }}
              >
                <ellipse cx="38" cy="18" rx="5" ry="13" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
                <ellipse cx="38" cy="18" rx="2.5" ry="7" fill="#fda4af" />
              </motion.g>
              <motion.g
                animate={isCelebrating && !prefersReducedMotion ? { rotate: [0, 8, -5, 0] } : { rotate: 0 }}
                transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 0.3 }}
                style={{ transformOrigin: '62px 28px' }}
              >
                <ellipse cx="62" cy="18" rx="5" ry="13" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
                <ellipse cx="62" cy="18" rx="2.5" ry="7" fill="#fda4af" />
              </motion.g>
              <rect x="37" y="52" width="26" height="36" rx="12" fill="#fef3c7" />
              <ellipse cx="50" cy="42" rx="20" ry="18" fill="#fef3c7" stroke="#f59e0b" strokeWidth="1.5" />
              <ellipse cx="50" cy="49" rx="11" ry="8" fill="#fde68a" />
              {isCelebrating ? (
                <>
                  <path d="M38 40 Q42 34 46 40" fill="none" stroke="#1e293b" strokeWidth="2.8" strokeLinecap="round" />
                  <path d="M54 40 Q58 34 62 40" fill="none" stroke="#1e293b" strokeWidth="2.8" strokeLinecap="round" />
                  <path d="M44 48 Q50 56 56 48 Z" fill="#fb7185" stroke="#78350f" strokeWidth="1.8" strokeLinejoin="round" />
                  <ellipse cx="34" cy="46" rx="4" ry="2.5" fill="#fb7185" opacity="0.85" />
                  <ellipse cx="66" cy="46" rx="4" ry="2.5" fill="#fb7185" opacity="0.85" />
                </>
              ) : (
                <>
                  <circle cx="42" cy="39" r="3.4" fill="#1e293b" />
                  <circle cx="58" cy="39" r="3.4" fill="#1e293b" />
                  <circle cx="43" cy="38" r="1.2" fill="#fff" />
                  <circle cx="59" cy="38" r="1.2" fill="#fff" />
                  <path d="M46 49 Q50 53 54 49" fill="none" stroke="#78350f" strokeWidth="2.2" strokeLinecap="round" />
                  <ellipse cx="35" cy="46" rx="3.2" ry="2" fill="#fda4af" opacity="0.7" />
                  <ellipse cx="65" cy="46" rx="3.2" ry="2" fill="#fda4af" opacity="0.7" />
                </>
              )}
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
              <ellipse cx="50" cy="52" rx="9" ry="7" fill="#fde68a" />
              <ellipse cx="50" cy="49" rx="4" ry="2.8" fill="#1c1917" />
              {isCelebrating ? (
                <>
                  <path d="M37 43 Q41 37 45 43" fill="none" stroke="#0f172a" strokeWidth="2.8" strokeLinecap="round" />
                  <path d="M55 43 Q59 37 63 43" fill="none" stroke="#0f172a" strokeWidth="2.8" strokeLinecap="round" />
                  <ellipse cx="35" cy="49" rx="3.6" ry="2.2" fill="#fb7185" opacity="0.85" />
                  <ellipse cx="65" cy="49" rx="3.6" ry="2.2" fill="#fb7185" opacity="0.85" />
                  <path d="M44 53 Q50 60 56 53 Z" fill="#fb7185" stroke="#1c1917" strokeWidth="1.6" strokeLinejoin="round" />
                </>
              ) : (
                <>
                  <circle cx="41" cy="42" r="3.5" fill="#0f172a" />
                  <circle cx="59" cy="42" r="3.5" fill="#0f172a" />
                  <circle cx="42" cy="41" r="1.2" fill="#fff" />
                  <circle cx="60" cy="41" r="1.2" fill="#fff" />
                  <path d="M46 54 Q50 57 54 54" fill="none" stroke="#1c1917" strokeWidth="2" strokeLinecap="round" />
                </>
              )}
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

          {/* Elf on the Shelf Pointed Hat */}
          {accessory === 'elf_hat' && (
            <g>
              <path
                d="M25 30 Q43 0 77 7 Q66 17 75 30 Z"
                fill="#dc2626"
                stroke="#991b1b"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path d="M34 21 Q51 12 67 18" fill="none" stroke="#16a34a" strokeWidth="4" strokeLinecap="round" />
              <rect x="23" y="25" width="54" height="8" rx="4" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1.5" />
              <circle cx="78" cy="7" r="4.8" fill="#facc15" stroke="#ca8a04" strokeWidth="1.5" />
            </g>
          )}

          {/* Peruvian Escarapela Pin */}
          {accessory === 'escarapela' && (
            <g>
              <circle cx="65" cy="64" r="9" fill="#dc2626" stroke="#991b1b" strokeWidth="1.5" />
              <circle cx="65" cy="64" r="5.6" fill="#ffffff" />
              <circle cx="65" cy="64" r="2.8" fill="#dc2626" />
              <path d="M61 72 L58 82 L64 78 Z" fill="#dc2626" />
              <path d="M69 72 L72 82 L66 78 Z" fill="#dc2626" />
            </g>
          )}

          {/* Andean Poncho */}
          {accessory === 'poncho' && (
            <g>
              <path
                d="M23 58 L77 58 L83 84 L50 93 L17 84 Z"
                fill="#b91c1c"
                stroke="#7f1d1d"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path d="M24 67 L76 67" stroke="#facc15" strokeWidth="4" />
              <path d="M21 76 L79 76" stroke="#0ea5e9" strokeWidth="3.5" />
            </g>
          )}

          {/* Olympiad Laurel Wreath */}
          {accessory === 'laurel' && (
            <g>
              <path
                d="M26 32 Q22 14 42 12"
                fill="none"
                stroke="#16a34a"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <path
                d="M74 32 Q78 14 58 12"
                fill="none"
                stroke="#16a34a"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <circle cx="50" cy="11" r="4" fill="#facc15" stroke="#ca8a04" strokeWidth="1.5" />
            </g>
          )}

          {/* Starlight Shades */}
          {accessory === 'star_glasses' && (
            <g>
              <polygon
                points="40,33 42.5,38 48,38.5 43.8,42 45,47.5 40,44.5 35,47.5 36.2,42 32,38.5 37.5,38"
                fill="#facc15"
                stroke="#7c3aed"
                strokeWidth="1.8"
              />
              <polygon
                points="60,33 62.5,38 68,38.5 63.8,42 65,47.5 60,44.5 55,47.5 56.2,42 52,38.5 57.5,38"
                fill="#facc15"
                stroke="#7c3aed"
                strokeWidth="1.8"
              />
              <line x1="47" y1="41" x2="53" y2="41" stroke="#7c3aed" strokeWidth="2.5" />
            </g>
          )}

          {/* Graduation Cap */}
          {accessory === 'grad_cap' && (
            <g>
              <polygon
                points="50,7 80,19 50,31 20,19"
                fill="#1e293b"
                stroke="#0f172a"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <rect x="34" y="22" width="32" height="9" rx="3" fill="#334155" />
              <line x1="74" y1="21" x2="78" y2="35" stroke="#facc15" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="78" cy="36" r="3" fill="#facc15" />
            </g>
          )}
        </motion.g>
      </svg>
    </div>
  );
}
