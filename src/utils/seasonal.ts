import type { BilingualText, ZoneId } from '../types/curriculum';

export type ElfMemberId = 'left' | 'center' | 'right';

export const ELF_MEMBERS: readonly ElfMemberId[] = ['left', 'center', 'right'];

export const ELF_NAME: BilingualText = {
  es: 'Los Duendes Traviesos',
  en: 'The Mischievous Elves',
};

/**
 * La temática "Elf on the Shelf" está activa automáticamente del 1 al 24 de diciembre
 * (en la hora local del dispositivo). A partir del 25 de diciembre se desactiva sola.
 */
export function isElfSeasonActive(date: Date = new Date()): boolean {
  const month = date.getMonth(); // 11 = diciembre
  const day = date.getDate(); // 1..31
  return month === 11 && day >= 1 && day <= 24;
}

/**
 * Devuelve cuántos días faltan para el 24 de diciembre (0 el mismo 24 de diciembre).
 * Devuelve null si estamos fuera de la temporada Elf on the Shelf.
 */
export function getDaysUntilChristmasEve(date: Date = new Date()): number | null {
  if (!isElfSeasonActive(date)) return null;
  return Math.max(0, 24 - date.getDate());
}

/**
 * Clave de fecha local YYYY-MM-DD para controlar hallazgos diarios de los duendes.
 */
export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Escoge en qué zona del mapa está escondido uno de los Duendes Traviesos según el día y
 * cuántas veces ya los encontraron (así cambian de escondite cada vez que los atrapan).
 */
export function getElfHidingZone(
  zones: readonly ZoneId[],
  date: Date = new Date(),
  findsOffset = 0
): ZoneId {
  if (zones.length === 0) return 'larcomar';
  const daySeed = date.getFullYear() * 31 + (date.getMonth() + 1) * 13 + date.getDate() * 7;
  const idx = Math.abs(daySeed + findsOffset * 5) % zones.length;
  return zones[idx];
}

/**
 * Turna a los 3 duendes individuales ('left', 'center', 'right') para que se roten
 * al esconderse en el mapa y al animar los retos navideños.
 */
export function getActiveElfVariant(date: Date = new Date(), offset = 0): ElfMemberId {
  const daySeed = date.getFullYear() * 17 + (date.getMonth() + 1) * 5 + date.getDate();
  const idx = Math.abs(daySeed + offset) % ELF_MEMBERS.length;
  return ELF_MEMBERS[idx];
}

export const ELF_CHALLENGE_NOTES: BilingualText[] = [
  {
    es: '🎄 Los Duendes Traviesos dejaron este reto mágico antes del 24 de diciembre.',
    en: '🎄 The Mischievous Elves left this holiday math puzzle before Dec 24!',
  },
  {
    es: '✨ ¡Psst! Uno de los Duendes Traviesos está mirando desde un estante cómo resuelves esto.',
    en: '✨ Psst! One of The Mischievous Elves is peeking from a shelf to watch you solve this!',
  },
  {
    es: '🎁 Los Duendes Traviesos escondieron estrellas navideñas dentro de este reto.',
    en: '🎁 The Mischievous Elves hid holiday stars inside this challenge!',
  },
  {
    es: '❄️ ¡Travesura navideña! Resuelve este reto para sorprender a los Duendes Traviesos.',
    en: '❄️ Holiday mischief! Solve this quest to impress The Mischievous Elves!',
  },
  {
    es: '🎅 Los Duendes Traviesos le contarán a Papá Noel tu súper talento matemático.',
    en: '🎅 The Mischievous Elves will tell Santa about your awesome math skills!',
  },
  {
    es: '⭐ Reto especial de diciembre: ¡los Duendes Traviesos saben que tú puedes lograrlo!',
    en: '⭐ December special quest: The Mischievous Elves know you can do it!',
  },
];

export const ELF_SPOTTED_MESSAGES: BilingualText[] = [
  {
    es: '¡Atrapaste a uno de los Duendes Traviesos! Se rió y otro duende corrió a esconderse en otra zona de Lima.',
    en: 'You spotted one of The Mischievous Elves! They giggled and another elf dashed off to hide in Lima.',
  },
  {
    es: '¡Jaja, me encontraste! Dejó un poquito de magia navideña y ahora le toca esconderse a otro duende.',
    en: 'Haha, you found me! They sprinkled holiday magic and now another elf took a turn hiding.',
  },
  {
    es: '¡Ojo de águila! El duende saltó de su estante y el trío cambió de escondite en el mapa.',
    en: 'Eagle eyes! The elf hopped off the shelf and the trio picked a new hiding spot on the map.',
  },
];

export const MAX_DAILY_ELF_BONUS_FINDS = 3;
export const ELF_FIND_BONUS_INTIS = 10;
export const ELF_FIND_BONUS_COMPANION_PTS = 10;
