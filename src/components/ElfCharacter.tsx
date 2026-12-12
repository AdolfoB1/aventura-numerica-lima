import { motion, useReducedMotion } from 'framer-motion';
import elfCenter from '../assets/elf-center.png';
import elfLeft from '../assets/elf-left.png';
import elfRight from '../assets/elf-right.png';
import elfTrio from '../assets/elf-trio.png';

export type ElfMemberId = 'left' | 'center' | 'right';
export type ElfVariant = 'trio' | ElfMemberId;

interface ElfCharacterProps {
  variant?: ElfVariant;
  size?: 'sm' | 'md' | 'lg';
  peeking?: boolean;
  className?: string;
}

const ELF_SPRITES: Record<ElfVariant, string> = {
  trio: elfTrio,
  left: elfLeft,
  center: elfCenter,
  right: elfRight,
};

const INDIVIDUAL_SIZE_CLASS: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'w-11 h-11',
  md: 'w-16 h-16',
  lg: 'w-24 h-24',
};

const TRIO_SIZE_CLASS: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'h-10 w-auto',
  md: 'h-16 sm:h-20 w-auto',
  lg: 'h-24 sm:h-28 w-auto',
};

/**
 * Sprites en pixel art de "Los Duendes Traviesos" (Elf on the Shelf)
 * para el banner navideño (trío completo), escondites en el mapa y retos festivos.
 */
export function ElfCharacter({
  variant = 'center',
  size = 'md',
  peeking = false,
  className = '',
}: ElfCharacterProps) {
  const prefersReducedMotion = useReducedMotion();
  const sizeClass = variant === 'trio' ? TRIO_SIZE_CLASS[size] : INDIVIDUAL_SIZE_CLASS[size];

  return (
    <motion.img
      src={ELF_SPRITES[variant]}
      alt=""
      draggable={false}
      style={{ imageRendering: 'pixelated' }}
      className={`${sizeClass} shrink-0 object-contain select-none drop-shadow-xs ${className}`}
      animate={
        prefersReducedMotion
          ? undefined
          : peeking
            ? { y: [0, -3, 0], rotate: [-3.5, 3.5, -3.5] }
            : { y: [0, -2, 0] }
      }
      transition={{ duration: peeking ? 2.1 : 3, repeat: Infinity, ease: 'easeInOut' }}
      aria-hidden="true"
    />
  );
}
