import type { BilingualText, ZoneId } from '../types/curriculum';

export const ELF_NAME: BilingualText = {
  es: 'El Duende Travieso',
  en: 'The Mischievous Elf',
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
 * Clave de fecha local YYYY-MM-DD para controlar hallazgos diarios del duende.
 */
export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Escoge en qué zona del mapa está escondido el Duende Travieso según el día y
 * cuántas veces ya lo encontraron hoy (así cambia de escondite cada vez que lo atrapan).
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

export const ELF_CHALLENGE_NOTES: BilingualText[] = [
  {
    es: '🧝 El Duende Travieso dejó este reto mágico antes del 24 de diciembre.',
    en: '🧝 The Mischievous Elf left this holiday math puzzle before Dec 24!',
  },
  {
    es: '🎄 ¡Psst! El Duende Travieso está mirando desde un estante cómo resuelves esto.',
    en: '🎄 Psst! The Mischievous Elf is peeking from a shelf to watch you solve this!',
  },
  {
    es: '🎁 El Duende Travieso escondió estrellas navideñas dentro de este reto.',
    en: '🎁 The Mischievous Elf hid holiday stars inside this challenge!',
  },
  {
    es: '❄️ ¡Travesura navideña! Resuelve este reto para sorprender al Duende Travieso.',
    en: '❄️ Holiday mischief! Solve this quest to impress The Mischievous Elf!',
  },
  {
    es: '🎅 El Duende Travieso le contará a Papá Noel tu súper talento matemático.',
    en: '🎅 The Mischievous Elf will tell Santa about your awesome math skills!',
  },
  {
    es: '✨ Reto especial de diciembre: ¡el Duende Travieso dice que tú puedes lograrlo!',
    en: '✨ December special quest: The Mischievous Elf knows you can do it!',
  },
];

export const ELF_SPOTTED_MESSAGES: BilingualText[] = [
  {
    es: '¡Atrapaste al Duende Travieso! Se rió y salió corriendo a esconderse en otra zona de Lima.',
    en: 'You spotted The Mischievous Elf! He giggled and dashed off to hide in another Lima spot.',
  },
  {
    es: '¡Jaja, me encontraste! El Duende Travieso dejó un poquito de magia navideña y cambió de escondite.',
    en: 'Haha, you found me! The Mischievous Elf sprinkled some holiday magic and moved to a new hiding spot.',
  },
  {
    es: '¡Ojo de águila! El Duende Travieso saltó de su estante hacia otro lugar del mapa.',
    en: 'Eagle eyes! The Mischievous Elf hopped off his shelf to another spot on the map.',
  },
];

export const MAX_DAILY_ELF_BONUS_FINDS = 3;
export const ELF_FIND_BONUS_INTIS = 10;
export const ELF_FIND_BONUS_COMPANION_PTS = 10;
