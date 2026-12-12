import { motion } from 'framer-motion';

interface ElfCharacterProps {
  size?: 'sm' | 'md' | 'lg';
  peeking?: boolean;
  className?: string;
}

const SIZE_CLASS = {
  sm: 'w-9 h-9',
  md: 'w-14 h-14',
  lg: 'w-20 h-20',
};

/**
 * Ilustración SVG original y amigable de "El Duende Travieso" (Elf on the Shelf)
 * para el banner de temporada, las tarjetas del mapa y los retos navideños.
 */
export function ElfCharacter({ size = 'md', peeking = false, className = '' }: ElfCharacterProps) {
  return (
    <motion.svg
      viewBox="0 0 100 100"
      className={`${SIZE_CLASS[size]} shrink-0 overflow-visible select-none ${className}`}
      animate={
        peeking
          ? { y: [0, -3, 0], rotate: [-4, 4, -4] }
          : { y: [0, -2, 0] }
      }
      transition={{ duration: peeking ? 2.1 : 3, repeat: Infinity, ease: 'easeInOut' }}
      aria-hidden="true"
    >
      {/* Elf Ears */}
      <polygon points="24,52 10,44 26,62" fill="#fed7aa" stroke="#ea580c" strokeWidth="1.5" strokeLinejoin="round" />
      <polygon points="76,52 90,44 74,62" fill="#fed7aa" stroke="#ea580c" strokeWidth="1.5" strokeLinejoin="round" />

      {/* Festive Green Collar / Tunic */}
      <path d="M26 76 Q50 94 74 76 L78 96 L22 96 Z" fill="#dc2626" />
      <polygon
        points="26,74 35,86 44,76 50,87 56,76 65,86 74,74 68,69 32,69"
        fill="#16a34a"
        stroke="#15803d"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* Golden Collar Bell */}
      <circle cx="50" cy="84" r="4" fill="#facc15" stroke="#ca8a04" strokeWidth="1.5" />

      {/* Head */}
      <circle cx="50" cy="54" r="23" fill="#ffedd5" stroke="#fdba74" strokeWidth="1.5" />

      {/* Hair Tufts */}
      <path d="M30 43 Q37 35 45 41 Q53 33 62 41 Q68 37 71 45" fill="#92400e" />

      {/* Eyes & Rosy Cheeks */}
      <circle cx="42" cy="53" r="3.2" fill="#0f172a" />
      <circle cx="58" cy="53" r="3.2" fill="#0f172a" />
      <circle cx="43.1" cy="51.9" r="1.1" fill="#ffffff" />
      <circle cx="59.1" cy="51.9" r="1.1" fill="#ffffff" />
      <ellipse cx="35" cy="59" rx="4" ry="2.4" fill="#fb7185" opacity="0.7" />
      <ellipse cx="65" cy="59" rx="4" ry="2.4" fill="#fb7185" opacity="0.7" />

      {/* Playful Smile */}
      <path d="M43 62 Q50 69 57 62" fill="none" stroke="#9a3412" strokeWidth="2.5" strokeLinecap="round" />

      {/* Iconic Red Pointed Elf Hat with White Trim & Bell */}
      <path
        d="M25 42 Q42 8 76 14 Q65 24 75 42 Z"
        fill="#dc2626"
        stroke="#991b1b"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Green Stripe on Hat */}
      <path d="M34 32 Q50 22 68 29" fill="none" stroke="#16a34a" strokeWidth="4.5" strokeLinecap="round" />
      {/* White Fluffy Trim */}
      <rect x="23" y="37" width="54" height="9" rx="4.5" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1.5" />
      {/* Golden Pom/Bell at Hat Tip */}
      <circle cx="77" cy="14" r="5.5" fill="#facc15" stroke="#ca8a04" strokeWidth="1.6" />
      <circle cx="75.5" cy="12.5" r="1.5" fill="#fef9c3" />
    </motion.svg>
  );
}
