import type {
  BadgeDefinition,
  BilingualText,
  CompanionId,
  ShopItem,
  ZoneDefinition,
} from '../types/curriculum';

export const COMPANIONS: Array<{
  id: CompanionId;
  name: BilingualText;
  species: BilingualText;
  bio: BilingualText;
}> = [
  {
    id: 'nikki',
    name: { es: 'Nikki', en: 'Nikki' },
    species: { es: 'Gatita Himalaya', en: 'Himalayan Cat' },
    bio: { es: 'Súper esponjosa y curiosa con los números', en: 'Super fluffy and curious about numbers' },
  },
  {
    id: 'mini',
    name: { es: 'Mini', en: 'Mini' },
    species: { es: 'Gatita Naranja', en: 'Fluffy Ginger Cat' },
    bio: { es: 'Juguetona, veloz y lista para cada reto', en: 'Playful, quick & ready for every quest' },
  },
  {
    id: 'penguin',
    name: { es: 'Pipo', en: 'Pipo' },
    species: { es: 'Pingüino de Humboldt', en: 'Humboldt Penguin' },
    bio: { es: 'Nada feliz en la Costa Verde', en: 'Loves swimming at Costa Verde' },
  },
  {
    id: 'fox',
    name: { es: 'Killa', en: 'Killa' },
    species: { es: 'Zorrito Costeño', en: 'Coastal Fox' },
    bio: { es: 'Súper ágil para el cálculo mental', en: 'Super sharp at mental math' },
  },
  {
    id: 'llama',
    name: { es: 'Inti', en: 'Inti' },
    species: { es: 'Llamita Exploradora', en: 'Explorer Llama' },
    bio: { es: 'Experta en canjes y monedas', en: 'Expert in regrouping and coins' },
  },
  {
    id: 'bear',
    name: { es: 'Ukuku', en: 'Ukuku' },
    species: { es: 'Oso de Anteojos', en: 'Spectacled Bear' },
    bio: { es: 'Resuelve misterios y fracciones', en: 'Solves word puzzles & fractions' },
  },
];

export const ZONES: ZoneDefinition[] = [
  {
    id: 'bodega',
    engine: 'bodega',
    emoji: '🏪',
    title: { es: 'La Bodega del Barrio', en: 'The Neighborhood Bodega' },
    subtitle: {
      es: 'Compra, paga exacto y da vuelto con Soles (S/)',
      en: 'Shop, pay exact amounts & give change in Soles (S/)',
    },
    locationTag: { es: 'Mercado y Bodega · Lima', en: 'Local Market · Lima' },
    gradient: 'from-amber-400 to-orange-500',
    borderColor: 'border-orange-300',
    badgeBg: 'bg-amber-100 text-amber-800',
    gradeTopics: {
      2: { es: 'Soles sin céntimos hasta S/ 50', en: 'Whole Soles up to S/ 50' },
      3: { es: 'Compras y vuelto hasta S/ 100', en: 'Shopping & change up to S/ 100' },
      4: { es: 'Vuelto con S/ y medios soles (S/ 0.50)', en: 'Change with S/ & half-soles (S/ 0.50)' },
      5: { es: 'Decimales hasta el centésimo (S/ y céntimos)', en: 'Decimals to hundredths (S/ & cents)' },
    },
  },
  {
    id: 'metropolitano',
    engine: 'base10',
    emoji: '🚌',
    title: { es: 'Estación Base Diez', en: 'Base-Ten Station' },
    subtitle: {
      es: 'Valor posicional, ceros intermedios y canje visual',
      en: 'Place value, zero placeholders & visual regrouping',
    },
    locationTag: { es: 'Ruta Metropolitano · Lima', en: 'Metropolitano Route · Lima' },
    gradient: 'from-sky-400 to-blue-600',
    borderColor: 'border-sky-300',
    badgeBg: 'bg-sky-100 text-sky-800',
    gradeTopics: {
      2: { es: 'Decenas, unidades y canje hasta 99', en: 'Tens, ones & regrouping up to 99' },
      3: { es: 'Centenas y canje hasta 999', en: 'Hundreds & regrouping up to 999' },
      4: { es: 'Unidades de millar y ceros intermedios', en: 'Thousands & zero placeholders' },
      5: { es: 'Números grandes y canjes combinados', en: 'Large numbers & multi-step regrouping' },
    },
  },
  {
    id: 'parque',
    engine: 'paev',
    emoji: '🦁',
    title: { es: 'Parque de las Leyendas', en: 'Parque de las Leyendas' },
    subtitle: {
      es: 'Historias PAEV con esquema de barras interactivo',
      en: 'Lima word problems with interactive bar models',
    },
    locationTag: { es: 'San Miguel · Lima', en: 'San Miguel · Lima' },
    gradient: 'from-emerald-400 to-teal-600',
    borderColor: 'border-emerald-300',
    badgeBg: 'bg-emerald-100 text-emerald-800',
    gradeTopics: {
      2: { es: 'PAEV Cambio y Combinación (2 cifras)', en: 'Change & Part-Whole problems (2-digit)' },
      3: { es: 'PAEV Comparación, Igualación y Multiplicación', en: 'Comparison, Equalization & Multiplication' },
      4: { es: 'PAEV complejos y comparación multiplicativa', en: 'Complex PAEV & multiplicative comparison' },
      5: { es: 'PAEV multietapa con 4 operaciones', en: 'Multi-step problems with 4 operations' },
    },
  },
  {
    id: 'cocina',
    engine: 'fractions_mental',
    emoji: '🥧',
    title: { es: 'La Cocina Limeña', en: 'Lima Kitchen Lab' },
    subtitle: {
      es: 'Fracciones visuales, tablas y cálculo mental ágil',
      en: 'Visual fractions, arrays & fast mental math',
    },
    locationTag: { es: 'Barranco y Miraflores · Lima', en: 'Barranco & Miraflores · Lima' },
    gradient: 'from-rose-400 to-pink-600',
    borderColor: 'border-rose-300',
    badgeBg: 'bg-rose-100 text-rose-800',
    gradeTopics: {
      2: { es: 'Doble, mitad y descomposición mental', en: 'Doubles, halves & mental splits' },
      3: { es: 'Arreglos de multiplicación y reparto exacto', en: 'Multiplication arrays & equal sharing' },
      4: { es: 'Fracciones parte-todo y comparación visual', en: 'Part-whole fractions & visual comparison' },
      5: { es: 'Fracciones equivalentes, múltiplos y primos', en: 'Equivalent fractions, multiples & primes' },
    },
  },
  {
    id: 'arenales',
    engine: 'paev',
    emoji: '🎮',
    title: { es: 'Centro Comercial Arenales', en: 'Centro Comercial Arenales' },
    subtitle: {
      es: 'Retos de mangas, arcade, coleccionables y compras en Soles',
      en: 'Manga, arcade, collectibles & Soles shopping quests',
    },
    locationTag: { es: 'Lince · Lima', en: 'Lince · Lima' },
    gradient: 'from-violet-500 to-indigo-600',
    borderColor: 'border-violet-300',
    badgeBg: 'bg-violet-100 text-violet-800',
    gradeTopics: {
      2: { es: 'Compras en Soles y retos de cartas y fichas', en: 'Soles shopping & card/token word problems' },
      3: { es: 'Vueltos, comparaciones y colecciones', en: 'Change, comparisons & collections' },
      4: { es: 'Compras con S/ 0.50 y retos multiplicativos', en: 'Half-soles shopping & multiplicative quests' },
      5: { es: 'Decimales en Soles y retos multietapa arcade', en: 'Soles decimals & multi-step arcade quests' },
    },
  },
  {
    id: 'jockey',
    engine: 'bodega',
    emoji: '🛍️',
    title: { es: 'Jockey Plaza', en: 'Jockey Plaza' },
    subtitle: {
      es: 'Compras en tiendas, cine, heladería y cálculo rápido',
      en: 'Mall shopping, cinema, ice cream & fast math',
    },
    locationTag: { es: 'Santiago de Surco · Lima', en: 'Surco · Lima' },
    gradient: 'from-cyan-500 to-teal-600',
    borderColor: 'border-cyan-300',
    badgeBg: 'bg-cyan-100 text-cyan-800',
    gradeTopics: {
      2: { es: 'Pagos exactos en Soles y cálculo mental', en: 'Exact Soles payments & mental math' },
      3: { es: 'Vueltos hasta S/ 100 y arreglos visuales', en: 'Change up to S/ 100 & visual arrays' },
      4: { es: 'Compras con S/ 0.50 y fracciones visuales', en: 'Half-soles shopping & visual fractions' },
      5: { es: 'Soles con céntimos, múltiplos y fracciones', en: 'Soles & cents, multiples & fractions' },
    },
  },
];

export const SHOP_ITEMS: ShopItem[] = [
  {
    id: 'none',
    name: { es: 'Sin accesorio', en: 'No accessory' },
    description: { es: 'Estilo clásico de explorador', en: 'Classic explorer look' },
    price: 0,
    emoji: '✨',
  },
  {
    id: 'chullo',
    name: { es: 'Chullo Andino', en: 'Andean Chullo' },
    description: { es: 'Gorro tejido súper colorido', en: 'Colorful woven Andean hat' },
    price: 40,
    emoji: '🧶',
  },
  {
    id: 'sunglasses',
    name: { es: 'Lentes de Sol', en: 'Costa Verde Shades' },
    description: { es: 'Listo para el sol limeño', en: 'Ready for sunny Lima skies' },
    price: 55,
    emoji: '🕶️',
  },
  {
    id: 'scarf',
    name: { es: 'Chalina de Invierno', en: 'Cozy Scarf' },
    description: { es: 'Para la garúa de invierno', en: 'Great for Lima winter mist' },
    price: 65,
    emoji: '🧣',
  },
  {
    id: 'backpack',
    name: { es: 'Mochila Viajera', en: 'Explorer Backpack' },
    description: { es: 'Lleva tus chapitas y cuadernos', en: 'Carries your math gear' },
    price: 80,
    emoji: '🎒',
  },
  {
    id: 'cape',
    name: { es: 'Capa de Super-Mate', en: 'Super-Math Cape' },
    description: { es: 'Para héroes del cálculo', en: 'For calculation heroes' },
    price: 110,
    emoji: '🦸',
  },
  {
    id: 'crown',
    name: { es: 'Corona de Oro', en: 'Golden Crown' },
    description: { es: 'Maestro de la aritmética', en: 'Master of arithmetic' },
    price: 150,
    emoji: '👑',
  },
];

export const BADGES: BadgeDefinition[] = [
  {
    id: 'first_mission',
    emoji: '🌟',
    title: { es: 'Primer Paso en Lima', en: 'First Step in Lima' },
    description: { es: 'Completaste tu primera misión.', en: 'Completed your very first quest.' },
    conditionText: { es: 'Completa 1 misión', en: 'Complete 1 quest' },
  },
  {
    id: 'bodega_master',
    emoji: '🪙',
    title: { es: 'Cajero Estrella', en: 'Star Cashier' },
    description: { es: 'Dominas las compras y vueltos en S/.', en: 'You master Soles shopping & change.' },
    conditionText: { es: '3 estrellas en La Bodega', en: '3 stars at The Bodega' },
  },
  {
    id: 'base10_master',
    emoji: '🧱',
    title: { es: 'Arquitecto Base Diez', en: 'Base-Ten Architect' },
    description: { es: 'Entiendes el valor posicional y el canje.', en: 'You master place value & regrouping.' },
    conditionText: { es: '3 estrellas en Estación Base Diez', en: '3 stars at Base-Ten Station' },
  },
  {
    id: 'paev_detective',
    emoji: '🔍',
    title: { es: 'Detective PAEV', en: 'Word Problem Detective' },
    description: { es: 'Resuelves historias limeñas sin caer en trampas.', en: 'You solve Lima stories with bar models.' },
    conditionText: { es: '3 estrellas en Parque de las Leyendas', en: '3 stars at Parque de las Leyendas' },
  },
  {
    id: 'kitchen_chef',
    emoji: '👩‍🍳',
    title: { es: 'Chef Matemático', en: 'Math Chef' },
    description: { es: 'Brillas en fracciones y cálculo mental.', en: 'You shine at fractions & mental math.' },
    conditionText: { es: '3 estrellas en La Cocina Limeña', en: '3 stars at Lima Kitchen Lab' },
  },
  {
    id: 'arenales_pro',
    emoji: '🎮',
    title: { es: 'Coleccionista de Arenales', en: 'Arenales Collector' },
    description: { es: 'Dominas las compras y retos de Arenales.', en: 'You master Arenales shopping & quests.' },
    conditionText: { es: '3 estrellas en Centro Comercial Arenales', en: '3 stars at Centro Comercial Arenales' },
  },
  {
    id: 'jockey_star',
    emoji: '🛍️',
    title: { es: 'Estrella del Jockey Plaza', en: 'Jockey Plaza Star' },
    description: { es: 'Brillas calculando compras y ofertas en el mall.', en: 'You shine calculating mall purchases & deals.' },
    conditionText: { es: '3 estrellas en Jockey Plaza', en: '3 stars at Jockey Plaza' },
  },
  {
    id: 'bilingual_hero',
    emoji: '🌎',
    title: { es: 'Explorador Bilingüe', en: 'Bilingual Explorer' },
    description: { es: 'Resolviste retos en español y en inglés.', en: 'Solved challenges in both Spanish & English.' },
    conditionText: { es: 'Juega en ES y EN', en: 'Play in both ES and EN' },
  },
  {
    id: 'lima_tour',
    emoji: '🏆',
    title: { es: 'Tour Completo por Lima', en: 'Complete Lima Tour' },
    description: { es: 'Completaste las 4 zonas de tu grado.', en: 'Completed all 4 zones in your grade.' },
    conditionText: { es: 'Completa las 4 zonas', en: 'Complete all 4 zones' },
  },
];
