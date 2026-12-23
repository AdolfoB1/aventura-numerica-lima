import type {
  BalanceWeightChip,
  Base10Challenge,
  BilingualText,
  BodegaCatalogItem,
  BodegaChallenge,
  BucketSortItem,
  FractionMentalChallenge,
  Grade,
  MathChallenge,
  MatificLabChallenge,
  PaevBarSlotSpec,
  PaevChallenge,
  PaevEquationSpec,
  PaevOperator,
  ZoneId,
} from '../types/curriculum';
import { formatSoles } from '../i18n/translations';
import { ELF_CHALLENGE_NOTES, isElfSeasonActive } from '../utils/seasonal';
import { generateRegularidadChallenge } from './generatorsRegularidad';
import { generateFormaChallenge } from './generatorsForma';
import { generateDatosChallenge } from './generatorsDatos';

export type Rng = () => number;

export const DEFAULT_MISSION_LENGTH = 10;

function randInt(min: number, max: number, rng: Rng): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}

function pick<T>(arr: readonly T[], rng: Rng): T {
  return arr[Math.floor(rng() * arr.length)];
}

function shuffle<T>(arr: readonly T[], rng: Rng): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function makeUniqueOptions(correct: number, candidates: number[], rng: Rng): number[] {
  const set = new Set<number>([correct]);
  for (const c of candidates) {
    if (c > 0 && Number.isInteger(c)) {
      set.add(c);
    }
    if (set.size === 4) break;
  }
  let step = 1;
  while (set.size < 4) {
    const delta = step % 2 === 0 ? step : -step;
    const val = correct + delta;
    if (val > 0) set.add(val);
    step++;
  }
  return shuffle(Array.from(set), rng);
}

/**
 * Convierte un número natural (1..9999) a palabras claras en español e inglés
 * para reforzar la lectura de valor posicional y ceros intermedios (UMC).
 */
export function numberToWords(n: number): BilingualText {
  const unitsEs = [
    '',
    'uno',
    'dos',
    'tres',
    'cuatro',
    'cinco',
    'seis',
    'siete',
    'ocho',
    'nueve',
  ];
  const teensEs = [
    'diez',
    'once',
    'doce',
    'trece',
    'catorce',
    'quince',
    'dieciséis',
    'diecisiete',
    'dieciocho',
    'diecinueve',
  ];
  const twentiesEs = [
    'veinte',
    'veintiuno',
    'veintidós',
    'veintitrés',
    'veinticuatro',
    'veinticinco',
    'veintiséis',
    'veintisiete',
    'veintiocho',
    'veintinueve',
  ];
  const tensEs = [
    '',
    '',
    '',
    'treinta',
    'cuarenta',
    'cincuenta',
    'sesenta',
    'setenta',
    'ochenta',
    'noventa',
  ];
  const hundredsEs = [
    '',
    'ciento',
    'doscientos',
    'trescientos',
    'cuatrocientos',
    'quinientos',
    'seiscientos',
    'setecientos',
    'ochocientos',
    'novecientos',
  ];

  const toEsUnder100 = (x: number): string => {
    if (x < 10) return unitsEs[x];
    if (x < 20) return teensEs[x - 10];
    if (x < 30) return twentiesEs[x - 20];
    const t = Math.floor(x / 10);
    const u = x % 10;
    return u === 0 ? tensEs[t] : `${tensEs[t]} y ${unitsEs[u]}`;
  };

  const toEsUnder1000 = (x: number): string => {
    if (x === 100) return 'cien';
    const h = Math.floor(x / 100);
    const rem = x % 100;
    const hStr = hundredsEs[h];
    if (rem === 0) return hStr;
    return h === 0 ? toEsUnder100(rem) : `${hStr} ${toEsUnder100(rem)}`;
  };

  const toEs = (x: number): string => {
    if (x === 0) return 'cero';
    const th = Math.floor(x / 1000);
    const rem = x % 1000;
    if (th === 0) return toEsUnder1000(rem);
    const thStr = th === 1 ? 'mil' : `${unitsEs[th]} mil`;
    return rem === 0 ? thStr : `${thStr} ${toEsUnder1000(rem)}`;
  };

  const unitsEn = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
  const teensEn = [
    'ten',
    'eleven',
    'twelve',
    'thirteen',
    'fourteen',
    'fifteen',
    'sixteen',
    'seventeen',
    'eighteen',
    'nineteen',
  ];
  const tensEn = [
    '',
    '',
    'twenty',
    'thirty',
    'forty',
    'fifty',
    'sixty',
    'seventy',
    'eighty',
    'ninety',
  ];

  const toEnUnder100 = (x: number): string => {
    if (x < 10) return unitsEn[x];
    if (x < 20) return teensEn[x - 10];
    const t = Math.floor(x / 10);
    const u = x % 10;
    return u === 0 ? tensEn[t] : `${tensEn[t]}-${unitsEn[u]}`;
  };

  const toEnUnder1000 = (x: number): string => {
    const h = Math.floor(x / 100);
    const rem = x % 100;
    if (h === 0) return toEnUnder100(rem);
    const hStr = `${unitsEn[h]} hundred`;
    return rem === 0 ? hStr : `${hStr} ${toEnUnder100(rem)}`;
  };

  const toEn = (x: number): string => {
    if (x === 0) return 'zero';
    const th = Math.floor(x / 1000);
    const rem = x % 1000;
    if (th === 0) return toEnUnder1000(rem);
    const thStr = `${unitsEn[th]} thousand`;
    return rem === 0 ? thStr : `${thStr} ${toEnUnder1000(rem)}`;
  };

  return { es: toEs(n), en: toEn(n) };
}

let challengeCounter = 1;
function nextId(prefix: string): string {
  challengeCounter += 1;
  return `${prefix}-${Date.now()}-${challengeCounter}`;
}

function makeCardPool(required: number[], candidateDistractors: number[], distractorCount: number, rng: Rng): number[] {
  const forbidden = new Set<number>(required);
  const chosen: number[] = [];
  for (const cand of candidateDistractors) {
    if (cand >= 0 && !forbidden.has(cand) && !chosen.includes(cand)) {
      chosen.push(cand);
      if (chosen.length === distractorCount) break;
    }
  }
  return shuffle([...required, ...chosen], rng);
}

function makeUniqueDistractor(avoid: number[], candidates: number[]): number {
  for (const c of candidates) {
    if (c > 0 && !avoid.includes(c)) return c;
  }
  let v = Math.max(...avoid) + 1;
  while (avoid.includes(v)) v++;
  return v;
}

/* ============================================================================
 * 1. MOTOR BASE DIEZ Y CANJE (Valor posicional, ceros intermedios y canje)
 * ========================================================================== */
export function generateBase10Challenge(
  grade: Grade,
  difficulty: 1 | 2 | 3,
  indexInMission: number,
  rng: Rng = Math.random,
  forcedMode?: Base10Challenge['mode']
): Base10Challenge {
  const modeCycle: Base10Challenge['mode'][] = ['build', 'regroup_add', 'regroup_sub', 'decompose_cards'];
  const mode = forcedMode || modeCycle[indexInMission % modeCycle.length];

  if (mode === 'decompose_cards') {
    if (grade <= 2) {
      const d = grade === 1 ? randInt(1, 4, rng) : randInt(2, 9, rng);
      const u = randInt(1, 9, rng);
      const target = d * 10 + u;
      const words = numberToWords(target);
      const pool = makeCardPool(
        [d * 10, u],
        [u * 10, d, ((d % 9) + 1) * 10, (u % 9) + 1, 0],
        2,
        rng
      );
      return {
        id: nextId('b10-dc'),
        grade,
        zoneId: 'metropolitano',
        engine: 'base10',
        interaction: 'drag_drop',
        difficulty,
        mode: 'decompose_cards',
        maxPlace: 'D',
        targetNumber: target,
        cardPool: pool,
        capacity: 'comunica',
        umcFocus: 'valor_posicional',
        mineduCode: `C3-${grade}G-VP-DESC`,
        prompt: {
          es: `El bus lleva "${words.es}" (${target}) pasajeros. Arrastra las tarjetas de valor posicional para descomponerlo.`,
          en: `The bus carries "${words.en}" (${target}) riders. Drag the place-value cards to decompose it.`,
        },
        hint1: {
          es: `El dígito ${d} está en las Decenas, así que vale ${d * 10}.`,
          en: `The digit ${d} is in the Tens place, so it is worth ${d * 10}.`,
        },
        hint2: {
          es: `Coloca ${d * 10} en Decenas (D) y ${u} en Unidades (U).`,
          en: `Place ${d * 10} in Tens (D) and ${u} in Ones (U).`,
        },
        explanation: {
          es: `¡Excelente! ${target} = ${d * 10} + ${u}.`,
          en: `Excellent! ${target} = ${d * 10} + ${u}.`,
        },
      };
    }

    if (grade === 3) {
      const useZeroMid = rng() > 0.35;
      const c = randInt(1, 8, rng);
      const d = useZeroMid ? 0 : randInt(1, 8, rng);
      const u = randInt(1, 9, rng);
      const target = c * 100 + d * 10 + u;
      const words = numberToWords(target);
      const exactCards = [c * 100, d * 10, u];
      const pool = makeCardPool(
        exactCards,
        [u * 10, c * 10, u * 100, ((c % 8) + 1) * 100, 0],
        2,
        rng
      );
      return {
        id: nextId('b10-dc'),
        grade,
        zoneId: 'metropolitano',
        engine: 'base10',
        interaction: 'drag_drop',
        difficulty,
        mode: 'decompose_cards',
        maxPlace: 'C',
        targetNumber: target,
        highlightsZeroPlaceholder: useZeroMid,
        cardPool: pool,
        capacity: 'comunica',
        umcFocus: 'valor_posicional',
        mineduCode: 'C4-3G-VP-DESC',
        prompt: {
          es: `Descompón "${words.es}" arrastrando cada tarjeta a Centenas, Decenas y Unidades.`,
          en: `Decompose "${words.en}" by dragging each card into Hundreds, Tens, and Ones.`,
        },
        hint1: {
          es: useZeroMid
            ? `¡Ojo! Si no se nombran decenas, arrastra el 0 a la columna de Decenas.`
            : `Separa el número en Centenas (${c * 100}), Decenas (${d * 10}) y Unidades (${u}).`,
          en: useZeroMid
            ? `Watch out! If no tens are spoken, drag 0 into the Tens column.`
            : `Split the number into Hundreds (${c * 100}), Tens (${d * 10}), and Ones (${u}).`,
        },
        hint2: {
          es: `Usa ${c * 100}, ${d * 10} y ${u} para formar ${target}.`,
          en: `Use ${c * 100}, ${d * 10}, and ${u} to make ${target}.`,
        },
        explanation: {
          es: `¡Exacto! "${words.es}" es ${target} = ${c * 100} + ${d * 10} + ${u}.`,
          en: `Spot on! "${words.en}" is ${target} = ${c * 100} + ${d * 10} + ${u}.`,
        },
      };
    }

    // Grades 4, 5 & 6: Thousands with zero placeholders
    const um = randInt(1, grade === 4 ? 5 : grade === 5 ? 8 : 9, rng);
    const zeroKind = pick(['c_zero', 'd_zero', 'both_zero'] as const, rng);
    const c = zeroKind === 'c_zero' || zeroKind === 'both_zero' ? 0 : randInt(1, 8, rng);
    const d = zeroKind === 'd_zero' || zeroKind === 'both_zero' ? 0 : randInt(1, 8, rng);
    const u = randInt(1, 9, rng);
    const target = um * 1000 + c * 100 + d * 10 + u;
    const words = numberToWords(target);
    const exactCards = [um * 1000, c * 100, d * 10, u];
    const pool = makeCardPool(
      exactCards,
      [u * 100, um * 100, u * 10, ((um % 8) + 1) * 1000, (c + 1) * 100, (d + 1) * 10],
      2,
      rng
    );
    return {
      id: nextId('b10-dc'),
      grade,
      zoneId: 'metropolitano',
      engine: 'base10',
      interaction: 'drag_drop',
      difficulty,
      mode: 'decompose_cards',
      maxPlace: 'UM',
      targetNumber: target,
      highlightsZeroPlaceholder: true,
      cardPool: pool,
      capacity: 'comunica',
      umcFocus: 'valor_posicional',
      mineduCode: grade === 4 ? 'C4-4G-VP-DESC' : `C5-${grade}G-VP-DESC`,
      prompt: {
        es: `El contador marcó "${words.es}" viajes. Arrastra las tarjetas de valor posicional a cada columna (¡no olvides los ceros!).`,
        en: `The counter showed "${words.en}" trips. Drag the place-value cards into each column (watch the zeros!).`,
      },
      hint1: {
        es: `Los miles valen ${um * 1000}. Si una posición no se nombra, lleva tarjeta 0.`,
        en: `Thousands equal ${um * 1000}. Any silent place value takes a 0 card.`,
      },
      hint2: {
        es: `Coloca ${um * 1000} (UM), ${c * 100} (C), ${d * 10} (D) y ${u} (U) para armar ${target}.`,
        en: `Place ${um * 1000} (UM), ${c * 100} (C), ${d * 10} (D), and ${u} (U) to build ${target}.`,
      },
      explanation: {
        es: `¡Súper! "${words.es}" = ${target} (${um * 1000} + ${c * 100} + ${d * 10} + ${u}).`,
        en: `Super! "${words.en}" = ${target} (${um * 1000} + ${c * 100} + ${d * 10} + ${u}).`,
      },
    };
  }

  if (mode === 'build') {
    if (grade <= 2) {
      const target =
        grade === 1
          ? difficulty === 1
            ? randInt(11, 29, rng)
            : randInt(21, 49, rng)
          : difficulty === 1
            ? randInt(14, 49, rng)
            : randInt(51, 98, rng);
      const d = Math.floor(target / 10);
      const u = target % 10;
      const words = numberToWords(target);
      return {
        id: nextId('b10'),
        grade,
        zoneId: 'metropolitano',
        engine: 'base10',
        interaction: 'drag_drop',
        difficulty,
        mode: 'build',
        maxPlace: 'D',
        targetNumber: target,
        capacity: 'comunica',
        umcFocus: 'valor_posicional',
        mineduCode: `C3-${grade}G-VP`,
        prompt: {
          es: `El bus del Metropolitano lleva "${words.es}" pasajeros. Arrastra bloques Base Diez para armar el ${target}.`,
          en: `The Metropolitano bus carries "${words.en}" passengers. Drag Base-Ten blocks to build ${target}.`,
        },
        hint1: {
          es: `Recuerda: 1 barra de Decena vale 10 Unidades.`,
          en: `Remember: 1 Ten rod equals 10 Ones.`,
        },
        hint2: {
          es: `Necesitas ${d} decenas y ${u} unidades para formar ${target}.`,
          en: `You need ${d} tens and ${u} ones to build ${target}.`,
        },
        explanation: {
          es: `¡Genial! ${d} decenas (${d * 10}) + ${u} unidades = ${target}.`,
          en: `Great! ${d} tens (${d * 10}) + ${u} ones = ${target}.`,
        },
      };
    }

    if (grade === 3) {
      const useZeroMid = difficulty >= 2 || rng() > 0.4;
      const c = randInt(1, 6, rng);
      const d = useZeroMid ? 0 : randInt(1, 8, rng);
      const u = randInt(1, 9, rng);
      const target = c * 100 + d * 10 + u;
      const words = numberToWords(target);
      return {
        id: nextId('b10'),
        grade,
        zoneId: 'metropolitano',
        engine: 'base10',
        interaction: 'drag_drop',
        difficulty,
        mode: 'build',
        maxPlace: 'C',
        targetNumber: target,
        highlightsZeroPlaceholder: useZeroMid,
        capacity: 'comunica',
        umcFocus: 'valor_posicional',
        mineduCode: 'C4-3G-VP',
        prompt: {
          es: `En la estación entraron "${words.es}" viajeros. Arrastra los bloques Base Diez para armar este número.`,
          en: `"${words.en}" travelers entered the station. Drag Base-Ten blocks to build this number.`,
        },
        hint1: {
          es: useZeroMid
            ? `¡Ojo con el cero! Si no escuchas decenas, esa columna queda en 0.`
            : `Separa el número en Centenas (100), Decenas (10) y Unidades (1).`,
          en: useZeroMid
            ? `Watch the zero! When there are no tens, keep the tens column at 0.`
            : `Split the number into Hundreds (100), Tens (10), and Ones (1).`,
        },
        hint2: {
          es: `Coloca ${c} centenas, ${d} decenas y ${u} unidades.`,
          en: `Place ${c} hundreds, ${d} tens, and ${u} ones.`,
        },
        explanation: {
          es: `¡Exacto! "${words.es}" se escribe ${target} (${c}C + ${d}D + ${u}U).`,
          en: `Spot on! "${words.en}" is written ${target} (${c}H + ${d}T + ${u}O).`,
        },
      };
    }

    const um = randInt(1, grade === 4 ? 4 : grade === 5 ? 6 : 9, rng);
    const zeroPattern = pick(['c_and_d', 'only_c', 'only_d'] as const, rng);
    const c = zeroPattern === 'c_and_d' || zeroPattern === 'only_c' ? 0 : randInt(1, 7, rng);
    const d = zeroPattern === 'c_and_d' || zeroPattern === 'only_d' ? 0 : randInt(1, 8, rng);
    const u = randInt(1, 9, rng);
    const target = um * 1000 + c * 100 + d * 10 + u;
    const words = numberToWords(target);
    return {
      id: nextId('b10'),
      grade,
      zoneId: 'metropolitano',
      engine: 'base10',
      interaction: 'drag_drop',
      difficulty,
      mode: 'build',
      maxPlace: 'UM',
      targetNumber: target,
      highlightsZeroPlaceholder: true,
      capacity: 'comunica',
      umcFocus: 'valor_posicional',
      mineduCode: grade === 4 ? 'C4-4G-VP' : `C5-${grade}G-VP`,
      prompt: {
        es: `El tablero anuncia "${words.es}" boletos vendidos hoy. Arrastra bloques sin olvidar las posiciones vacías.`,
        en: `The board announces "${words.en}" tickets sold today. Drag blocks carefully with zero placeholders.`,
      },
      hint1: {
        es: `Los miles van en la columna UM. Si no se nombran centenas o decenas, valen 0.`,
        en: `Thousands go in the Thousands column. Any place not spoken stays 0.`,
      },
      hint2: {
        es: `Usa ${um} UM, ${c} C, ${d} D y ${u} U para formar ${target}.`,
        en: `Use ${um} Thousands, ${c} Hundreds, ${d} Tens, and ${u} Ones to make ${target}.`,
      },
      explanation: {
        es: `¡Muy bien! "${words.es}" es ${target}. Respetaste cada valor posicional.`,
        en: `Well done! "${words.en}" is ${target}. You kept every place value right.`,
      },
    };
  }

  if (mode === 'regroup_add') {
    if (grade <= 2) {
      const aTens = grade === 1 ? randInt(1, 2, rng) : randInt(1, 4, rng);
      const bTens = grade === 1 ? randInt(0, 1, rng) : randInt(1, 3, rng);
      const aOnes = grade === 1 ? randInt(2, 6, rng) : randInt(5, 9, rng);
      const bOnes = grade === 1 ? randInt(2, 5, rng) : randInt(11 - aOnes, 9, rng);
      const a = aTens * 10 + aOnes;
      const b = bTens * 10 + bOnes;
      const target = a + b;
      return {
        id: nextId('b10'),
        grade,
        zoneId: 'metropolitano',
        engine: 'base10',
        interaction: 'drag_drop',
        difficulty,
        mode: 'regroup_add',
        maxPlace: 'D',
        operandA: a,
        operandB: b,
        targetNumber: target,
        capacity: 'estrategias',
        umcFocus: 'canje',
        mineduCode: `C3-${grade}G-CANJE-ADD`,
        prompt: {
          es: `Subieron ${a} personas en la estación Central y luego ${b} en Javier Prado. Arrastra bloques para calcular ${a} + ${b}.`,
          en: `${a} riders boarded at Central station and ${b} more at Javier Prado. Drag blocks to find ${a} + ${b}.`,
        },
        hint1: {
          es: `Suma primero las unidades: ${aOnes} + ${bOnes} = ${aOnes + bOnes}. Como pasa de 10, ¡canjea 10 U por 1 D!`,
          en: `Add the ones first: ${aOnes} + ${bOnes} = ${aOnes + bOnes}. Since it's 10 or more, regroup 10 ones into 1 ten!`,
        },
        hint2: {
          es: `Con el canje tendrás ${Math.floor(target / 10)} decenas y ${target % 10} unidades.`,
          en: `After regrouping, you have ${Math.floor(target / 10)} tens and ${target % 10} ones.`,
        },
        explanation: {
          es: `¡Brillante canje! ${a} + ${b} = ${target} porque 10 unidades se transforman en 1 decena.`,
          en: `Awesome regrouping! ${a} + ${b} = ${target} because 10 ones trade for 1 ten.`,
        },
      };
    }

    if (grade === 3) {
      const aC = randInt(1, 3, rng);
      const bC = randInt(1, 3, rng);
      const aD = randInt(4, 8, rng);
      const bD = randInt(10 - aD, 8, rng);
      const aU = randInt(4, 9, rng);
      const bU = randInt(10 - aU, 9, rng);
      const a = aC * 100 + aD * 10 + aU;
      const b = bC * 100 + bD * 10 + bU;
      const target = a + b;
      return {
        id: nextId('b10'),
        grade,
        zoneId: 'metropolitano',
        engine: 'base10',
        interaction: 'drag_drop',
        difficulty,
        mode: 'regroup_add',
        maxPlace: 'C',
        operandA: a,
        operandB: b,
        targetNumber: target,
        capacity: 'estrategias',
        umcFocus: 'canje',
        mineduCode: 'C4-3G-CANJE-ADD',
        prompt: {
          es: `En la mañana viajaron ${a} escolares y en la tarde ${b}. Arma el resultado de ${a} + ${b} arrastrando bloques.`,
          en: `${a} students rode in the morning and ${b} in the afternoon. Build ${a} + ${b} by dragging Base-Ten blocks.`,
        },
        hint1: {
          es: `Suma unidades (${aU}+${bU}), canjea 10 U por 1 D, y luego canjea 10 D por 1 C.`,
          en: `Add ones (${aU}+${bU}), trade 10 ones for 1 ten, then trade 10 tens for 1 hundred.`,
        },
        hint2: {
          es: `El total tiene ${Math.floor(target / 100)} centenas, ${Math.floor((target % 100) / 10)} decenas y ${target % 10} unidades.`,
          en: `The sum has ${Math.floor(target / 100)} hundreds, ${Math.floor((target % 100) / 10)} tens, and ${target % 10} ones.`,
        },
        explanation: {
          es: `¡Excelente! ${a} + ${b} = ${target}. Dominas el doble canje.`,
          en: `Excellent! ${a} + ${b} = ${target}. You nailed double regrouping.`,
        },
      };
    }

    const a = randInt(640, 1850, rng);
    const b = randInt(475, 1385, rng);
    const target = a + b;
    return {
      id: nextId('b10'),
      grade,
      zoneId: 'metropolitano',
      engine: 'base10',
      interaction: 'drag_drop',
      difficulty,
      mode: 'regroup_add',
      maxPlace: 'UM',
      operandA: a,
      operandB: b,
      targetNumber: target,
      capacity: 'estrategias',
      umcFocus: 'canje',
      mineduCode: grade === 4 ? 'C4-4G-CANJE-ADD' : `C5-${grade}G-CANJE-ADD`,
      prompt: {
        es: `Dos rutas de Lima transportaron ${a} y ${b} pasajeros. Arrastra bloques para armar el total (${a} + ${b}).`,
        en: `Two Lima bus lines carried ${a} and ${b} riders. Drag blocks to build the total (${a} + ${b}).`,
      },
      hint1: {
        es: `Descompón cada número por columnas (UM, C, D, U) y recuerda canjear al llegar a 10.`,
        en: `Add column by column (Thousands, Hundreds, Tens, Ones) and regroup whenever a column reaches 10.`,
      },
      hint2: {
        es: `Piensa en ${a} + ${Math.floor(b / 100) * 100} = ${a + Math.floor(b / 100) * 100}, y luego suma ${b % 100}.`,
        en: `Try ${a} + ${Math.floor(b / 100) * 100} = ${a + Math.floor(b / 100) * 100}, then add ${b % 100}.`,
      },
      explanation: {
        es: `¡Súper! ${a} + ${b} = ${target}.`,
        en: `Super! ${a} + ${b} = ${target}.`,
      },
    };
  }

  // mode === 'regroup_sub'
  if (grade <= 2) {
    const aT = grade === 1 ? randInt(2, 4, rng) : randInt(4, 8, rng);
    const bT = grade === 1 ? randInt(0, 1, rng) : randInt(1, aT - 2, rng);
    const aU = grade === 1 ? randInt(3, 8, rng) : randInt(0, 4, rng);
    const bU = grade === 1 ? randInt(1, Math.max(1, aU - 1), rng) : randInt(aU + 2, 9, rng);
    const a = aT * 10 + aU;
    const b = bT * 10 + bU;
    const target = a - b;
    return {
      id: nextId('b10'),
      grade,
      zoneId: 'metropolitano',
      engine: 'base10',
      interaction: 'drag_drop',
      difficulty,
      mode: 'regroup_sub',
      maxPlace: 'D',
      operandA: a,
      operandB: b,
      targetNumber: target,
      capacity: 'estrategias',
      umcFocus: 'canje',
      mineduCode: `C3-${grade}G-CANJE-SUB`,
      prompt: {
        es: `Había ${a} pasajeros en el bus y bajaron ${b}. Arma con bloques cuántos quedan (${a} − ${b}).`,
        en: `There were ${a} passengers on the bus and ${b} got off. Build with blocks how many remain (${a} − ${b}).`,
      },
      hint1: {
        es: `No podemos quitar ${bU} a ${aU} directo. Canjea 1 Decena de ${a} en 10 Unidades: ahora tienes ${10 + aU} U.`,
        en: `We can't take ${bU} from ${aU} directly. Trade 1 Ten from ${a} into 10 Ones: now you have ${10 + aU} ones.`,
      },
      hint2: {
        es: `${10 + aU} − ${bU} = ${target % 10} unidades, y (${aT - 1} − ${bT}) = ${Math.floor(target / 10)} decenas.`,
        en: `${10 + aU} − ${bU} = ${target % 10} ones, and (${aT - 1} − ${bT}) = ${Math.floor(target / 10)} tens.`,
      },
      explanation: {
        es: `¡Genial! ${a} − ${b} = ${target}. Desagrupar 1 decena en 10 unidades lo hace fácil.`,
        en: `Awesome! ${a} − ${b} = ${target}. Breaking 1 ten into 10 ones makes it easy.`,
      },
    };
  }

  if (grade === 3) {
    const a = pick([300, 400, 500, 320, 410], rng);
    const b = randInt(125, a - 85, rng);
    const target = a - b;
    return {
      id: nextId('b10'),
      grade,
      zoneId: 'metropolitano',
      engine: 'base10',
      interaction: 'drag_drop',
      difficulty,
      mode: 'regroup_sub',
      maxPlace: 'C',
      operandA: a,
      operandB: b,
      targetNumber: target,
      capacity: 'estrategias',
      umcFocus: 'canje',
      mineduCode: 'C4-3G-CANJE-SUB',
      prompt: {
        es: `La estación tenía ${a} tarjetas y se vendieron ${b}. Arma con bloques cuántas quedan (${a} − ${b}).`,
        en: `The station had ${a} transit cards and sold ${b}. Build with blocks how many are left (${a} − ${b}).`,
      },
      hint1: {
        es: `Recuerda que 1 Centena se canjea por 10 Decenas, y 1 Decena por 10 Unidades.`,
        en: `Remember 1 Hundred trades for 10 Tens, and 1 Ten trades for 10 Ones.`,
      },
      hint2: {
        es: `También puedes comprobar al revés: ¿cuánto le falta a ${b} para llegar a ${a}? Son ${target}.`,
        en: `You can also count up: how much from ${b} to reach ${a}? It is ${target}.`,
      },
      explanation: {
        es: `¡Exacto! ${a} − ${b} = ${target} (y ${target} + ${b} = ${a}).`,
        en: `Exact! ${a} − ${b} = ${target} (and ${target} + ${b} = ${a}).`,
      },
    };
  }

  const a = pick(grade === 4 ? [1000, 2000, 3000] : grade === 5 ? [2000, 3000, 4000] : [3000, 4000, 5000], rng);
  const b = randInt(325, a - 415, rng);
  const target = a - b;
  return {
    id: nextId('b10'),
    grade,
    zoneId: 'metropolitano',
    engine: 'base10',
    interaction: 'drag_drop',
    difficulty,
    mode: 'regroup_sub',
    maxPlace: 'UM',
    operandA: a,
    operandB: b,
    targetNumber: target,
    highlightsZeroPlaceholder: true,
    capacity: 'argumenta',
    umcFocus: 'canje',
    mineduCode: grade === 4 ? 'C4-4G-CANJE-ZERO' : `C5-${grade}G-CANJE-ZERO`,
    prompt: {
      es: `Reto maestro del canje con ceros: calcula ${a} − ${b} y arma el resultado arrastrando bloques.`,
      en: `Master zero-regrouping challenge: calculate ${a} − ${b} and build the answer with Base-Ten blocks.`,
    },
    hint1: {
      es: `Truco pro: piensa en ${a} como (${a - 1} + 1). Resta ${a - 1} − ${b} sin prestar, y luego suma 1.`,
      en: `Pro trick: think of ${a} as (${a - 1} + 1). Subtract ${a - 1} − ${b} with zero borrowing, then add 1 back!`,
    },
    hint2: {
      es: `${a - 1} − ${b} = ${a - 1 - b}. Al sumar 1 obtienes ${target}.`,
      en: `${a - 1} − ${b} = ${a - 1 - b}. Adding 1 back gives ${target}.`,
    },
    explanation: {
      es: `¡Impresionante! ${a} − ${b} = ${target}. Superaste el reto clásico de los ceros.`,
      en: `Impressive! ${a} − ${b} = ${target}. You mastered subtracting across zeros.`,
    },
  };
}

/* ============================================================================
 * 2. MOTOR PAEV CONTEXTUALIZADO EN LIMA (Barras DnD, Ecuación DnD y Keypad)
 * ========================================================================== */
function attachPaevInteraction(
  base: PaevChallenge,
  preferredMode: PaevChallenge['interactionMode'],
  eqSpec: PaevEquationSpec | undefined,
  rng: Rng
): PaevChallenge {
  // Build bar_builder slots if the bar model has exactly 2 parts with distinct values
  const canBarBuild =
    base.barModel.parts.length === 2 &&
    new Set([
      base.barModel.topValue,
      base.barModel.parts[0].value,
      base.barModel.parts[1].value,
    ]).size === 3;

  if (preferredMode === 'bar_builder' && canBarBuild) {
    const barSlots: PaevBarSlotSpec[] = [
      {
        slotId: 'top',
        label: base.barModel.topLabel,
        expectedValue: base.barModel.topValue,
        color: 'slate',
        isTop: true,
      },
      {
        slotId: 'p0',
        label: base.barModel.parts[0].label,
        expectedValue: base.barModel.parts[0].value,
        color: base.barModel.parts[0].color,
      },
      {
        slotId: 'p1',
        label: base.barModel.parts[1].label,
        expectedValue: base.barModel.parts[1].value,
        color: base.barModel.parts[1].color,
      },
    ];
    const barTokens = shuffle(
      barSlots.map((s) => s.expectedValue),
      rng
    );
    return {
      ...base,
      interaction: 'drag_drop',
      interactionMode: 'bar_builder',
      barSlots,
      barTokens,
    };
  }

  if (preferredMode === 'equation_builder' && eqSpec) {
    return {
      ...base,
      interaction: 'drag_drop',
      interactionMode: 'equation_builder',
      equationSpec: {
        ...eqSpec,
        numberChoices: shuffle(eqSpec.numberChoices, rng),
      },
    };
  }

  if (preferredMode === 'choice') {
    return {
      ...base,
      interaction: 'choice',
      interactionMode: 'choice',
    };
  }

  return {
    ...base,
    interaction: 'keypad',
    interactionMode: 'keypad',
  };
}

function makeOperatorChoices(grade: Grade): PaevOperator[] {
  if (grade <= 2) return ['+', '−'];
  if (grade === 3 || grade === 4) return ['+', '−', '×'];
  return ['+', '−', '×', '÷'];
}

export function generatePaevChallenge(
  grade: Grade,
  difficulty: 1 | 2 | 3,
  indexInMission: number,
  rng: Rng = Math.random,
  forcedInteraction?: PaevChallenge['interactionMode']
): PaevChallenge {
  const names = shuffle(['Mateo', 'Sofía', 'Camila', 'Diego', 'Valentina', 'Lucas', 'Renata', 'Thiago'], rng);
  const n1 = names[0];
  const n2 = names[1];
  const interactionCycle: Array<PaevChallenge['interactionMode']> = [
    'bar_builder',
    'equation_builder',
    'keypad',
    'bar_builder',
    'equation_builder',
    'choice',
  ];
  const chosenMode = forcedInteraction || interactionCycle[indexInMission % interactionCycle.length];

  if (grade <= 2) {
    const variant = indexInMission % 3;
    if (variant === 0) {
      const a = grade === 1 ? randInt(4, 11, rng) : randInt(14, 38, rng);
      const b = grade === 1 ? randInt(3, 9, rng) : randInt(12, 35, rng);
      const ans = a + b;
      const base: PaevChallenge = {
        id: nextId('paev'),
        grade,
        zoneId: 'parque',
        engine: 'paev',
        difficulty,
        paevCategory: 'combinacion',
        capacity: 'traduce',
        umcFocus: 'paev',
        mineduCode: `C3-${grade}G-PAEV-COMB`,
        prompt: {
          es: 'Lee la historia del Parque de las Leyendas y resuelve.',
          en: 'Read the Parque de las Leyendas story and solve.',
        },
        story: {
          es: `En la zona Selva del Parque de las Leyendas, ${n1} contó ${a} monos y ${b} guacamayos.`,
          en: `In the Jungle zone of Parque de las Leyendas, ${n1} counted ${a} monkeys and ${b} macaws.`,
        },
        question: {
          es: '¿Cuántos animales contó en total?',
          en: 'How many animals did they count in total?',
        },
        barModel: {
          type: 'part_whole',
          topLabel: { es: 'Total de animales', en: 'Total animals' },
          topValue: '?',
          parts: [
            { label: { es: 'Monos', en: 'Monkeys' }, value: `${a}`, color: 'sky' },
            { label: { es: 'Guacamayos', en: 'Macaws' }, value: `${b}`, color: 'emerald' },
          ],
        },
        correctAnswer: ans,
        unit: { es: 'animales', en: 'animals' },
        options: makeUniqueOptions(ans, [Math.abs(a - b), ans + 10, ans - 10], rng),
        operationLabel: `${a} + ${b} = ${ans}`,
        hint1: {
          es: 'Estamos juntando dos partes (monos y guacamayos) para saber el total.',
          en: 'We are combining two parts (monkeys and macaws) to find the whole.',
        },
        hint2: {
          es: `Junta ${a} + ${b}.`,
          en: `Add ${a} + ${b}.`,
        },
        explanation: {
          es: `¡Muy bien! Juntamos ambas partes: ${a} + ${b} = ${ans} animales.`,
          en: `Well done! Combining both parts: ${a} + ${b} = ${ans} animals.`,
        },
      };
      return attachPaevInteraction(
        base,
        chosenMode,
        {
          left: a,
          operator: '+',
          right: b,
          commutative: true,
          numberChoices: [a, b, makeUniqueDistractor([a, b], [Math.abs(a - b), a + 10, b + 5])],
          operatorChoices: makeOperatorChoices(grade),
        },
        rng
      );
    }

    if (variant === 1) {
      const start = randInt(35, 78, rng);
      const lost = randInt(12, start - 11, rng);
      const ans = start - lost;
      const base: PaevChallenge = {
        id: nextId('paev'),
        grade,
        zoneId: 'parque',
        engine: 'paev',
        difficulty,
        paevCategory: 'cambio',
        capacity: 'traduce',
        umcFocus: 'paev',
        mineduCode: 'C3-2G-PAEV-CAMB',
        prompt: {
          es: 'Resuelve este problema de cambio en el parque.',
          en: 'Solve this change problem at the park.',
        },
        story: {
          es: `${n1} llevó ${start} figuritas de animales peruanos al parque y regaló ${lost} a sus amigos.`,
          en: `${n1} brought ${start} Peruvian animal stickers to the park and gave ${lost} to friends.`,
        },
        question: {
          es: '¿Cuántas figuritas le quedan ahora?',
          en: 'How many stickers are left now?',
        },
        barModel: {
          type: 'part_whole',
          topLabel: { es: 'Al inicio', en: 'At the start' },
          topValue: `${start}`,
          parts: [
            { label: { es: 'Regaló', en: 'Gave away' }, value: `${lost}`, color: 'rose' },
            { label: { es: 'Quedan', en: 'Left' }, value: '?', isUnknown: true, color: 'amber' },
          ],
        },
        correctAnswer: ans,
        unit: { es: 'figuritas', en: 'stickers' },
        options: makeUniqueOptions(ans, [start + lost, ans + 10, ans - 2], rng),
        operationLabel: `${start} − ${lost} = ${ans}`,
        hint1: {
          es: 'Tenía una cantidad inicial y disminuyó al regalar algunas.',
          en: 'They started with a total and it decreased after giving some away.',
        },
        hint2: {
          es: `Al total ${start} quítale ${lost}.`,
          en: `Subtract ${lost} from ${start}.`,
        },
        explanation: {
          es: `¡Correcto! ${start} − ${lost} = ${ans} figuritas.`,
          en: `Correct! ${start} − ${lost} = ${ans} stickers.`,
        },
      };
      return attachPaevInteraction(
        base,
        chosenMode,
        {
          left: start,
          operator: '−',
          right: lost,
          commutative: false,
          numberChoices: [start, lost, makeUniqueDistractor([start, lost], [start + 10, lost + 10])],
          operatorChoices: makeOperatorChoices(grade),
        },
        rng
      );
    }

    const baseVal = randInt(18, 42, rng);
    const diff = randInt(7, 19, rng);
    const ans = baseVal + diff;
    const base: PaevChallenge = {
      id: nextId('paev'),
      grade,
      zoneId: 'parque',
      engine: 'paev',
      difficulty,
      paevCategory: 'comparacion',
      capacity: 'traduce',
      umcFocus: 'paev',
      mineduCode: 'C3-2G-PAEV-COMP',
      prompt: {
        es: 'Compara las dos cantidades con ayuda del esquema.',
        en: 'Compare the two amounts using the bar model.',
      },
      story: {
        es: `${n1} tomó ${baseVal} fotos de pingüinos. ${n2} tomó ${diff} fotos más que ${n1}.`,
        en: `${n1} took ${baseVal} penguin photos. ${n2} took ${diff} more photos than ${n1}.`,
      },
      question: {
        es: `¿Cuántas fotos tomó ${n2}?`,
        en: `How many photos did ${n2} take?`,
      },
      barModel: {
        type: 'comparison',
        topLabel: { es: `Fotos de ${n2}`, en: `${n2}'s photos` },
        topValue: '?',
        parts: [
          { label: { es: `Igual que ${n1}`, en: `Same as ${n1}` }, value: `${baseVal}`, color: 'sky' },
          { label: { es: 'Más que', en: 'More than' }, value: `+${diff}`, color: 'emerald' },
        ],
      },
      correctAnswer: ans,
      unit: { es: 'fotos', en: 'photos' },
      options: makeUniqueOptions(ans, [baseVal - diff, ans + 10, ans - 1], rng),
      operationLabel: `${baseVal} + ${diff} = ${ans}`,
      hint1: {
        es: `${n2} tomó más fotos que ${n1}, así que su barra es más larga.`,
        en: `${n2} took more photos than ${n1}, so their bar is longer.`,
      },
      hint2: {
        es: `Suma la barra de ${n1} (${baseVal}) más la diferencia (${diff}).`,
        en: `Add ${n1}'s bar (${baseVal}) plus the extra (${diff}).`,
      },
      explanation: {
        es: `¡Excelente! ${baseVal} + ${diff} = ${ans} fotos.`,
        en: `Excellent! ${baseVal} + ${diff} = ${ans} photos.`,
      },
    };
    return attachPaevInteraction(
      base,
      chosenMode,
      {
        left: baseVal,
        operator: '+',
        right: diff,
        commutative: true,
        numberChoices: [baseVal, diff, makeUniqueDistractor([baseVal, diff], [Math.abs(baseVal - diff), baseVal + 10])],
        operatorChoices: makeOperatorChoices(grade),
      },
      rng
    );
  }

  if (grade === 3) {
    const variant = indexInMission % 3;
    if (variant === 0) {
      const small = randInt(28, 65, rng);
      const diff = randInt(14, 32, rng);
      const big = small + diff;
      const base: PaevChallenge = {
        id: nextId('paev'),
        grade,
        zoneId: 'parque',
        engine: 'paev',
        difficulty,
        paevCategory: 'igualacion',
        capacity: 'traduce',
        umcFocus: 'paev',
        mineduCode: 'C4-3G-PAEV-IGUAL',
        prompt: {
          es: 'Reto de igualación: ¿cuánto falta para tener lo mismo?',
          en: 'Equalization quest: how much is needed to match?',
        },
        story: {
          es: `${n1} juntó ${small} chapitas para reciclar en su colegio de Lima y ${n2} juntó ${big}.`,
          en: `${n1} collected ${small} bottle caps for school recycling in Lima and ${n2} collected ${big}.`,
        },
        question: {
          es: `¿Cuántas chapitas le faltan a ${n1} para tener tantas como ${n2}?`,
          en: `How many more bottle caps does ${n1} need to have as many as ${n2}?`,
        },
        barModel: {
          type: 'comparison',
          topLabel: { es: `Meta (${n2})`, en: `Goal (${n2})` },
          topValue: `${big}`,
          parts: [
            { label: { es: `Tiene ${n1}`, en: `${n1} has` }, value: `${small}`, color: 'sky' },
            { label: { es: 'Le faltan', en: 'Needs' }, value: '?', isUnknown: true, color: 'amber' },
          ],
        },
        correctAnswer: diff,
        unit: { es: 'chapitas', en: 'bottle caps' },
        options: makeUniqueOptions(diff, [big + small, diff + 10, diff - 4], rng),
        operationLabel: `${big} − ${small} = ${diff}`,
        hint1: {
          es: 'Queremos saber la diferencia que le falta a la barra corta para alcanzar a la larga.',
          en: 'We want the gap needed for the shorter bar to match the longer bar.',
        },
        hint2: {
          es: `Resta ${big} − ${small} (o cuenta cuánto falta desde ${small} hasta ${big}).`,
          en: `Subtract ${big} − ${small} (or count up from ${small} to ${big}).`,
        },
        explanation: {
          es: `¡Genial! ${big} − ${small} = ${diff} chapitas faltan para igualar.`,
          en: `Awesome! ${big} − ${small} = ${diff} more caps to match.`,
        },
      };
      return attachPaevInteraction(
        base,
        chosenMode,
        {
          left: big,
          operator: '−',
          right: small,
          commutative: false,
          numberChoices: [big, small, small + 10],
          operatorChoices: makeOperatorChoices(grade),
        },
        rng
      );
    }

    if (variant === 1) {
      const boxes = randInt(4, 9, rng);
      const perBox = randInt(4, 9, rng);
      const ans = boxes * perBox;
      const base: PaevChallenge = {
        id: nextId('paev'),
        grade,
        zoneId: 'parque',
        engine: 'paev',
        difficulty,
        paevCategory: 'multiplicativo',
        capacity: 'traduce',
        umcFocus: 'paev',
        mineduCode: 'C4-3G-PAEV-MULT',
        prompt: {
          es: 'Grupos iguales en el zoológico.',
          en: 'Equal groups at the zoo.',
        },
        story: {
          es: `En el Parque de las Leyendas hay ${boxes} canastas con ${perBox} plátanos cada una para los monos.`,
          en: `At Parque de las Leyendas there are ${boxes} baskets with ${perBox} bananas each for the monkeys.`,
        },
        question: {
          es: '¿Cuántos plátanos hay en total?',
          en: 'How many bananas are there in total?',
        },
        barModel: {
          type: 'equal_groups',
          topLabel: { es: 'Total de plátanos', en: 'Total bananas' },
          topValue: '?',
          parts: Array.from({ length: Math.min(boxes, 4) }, (_, idx) => ({
            label:
              idx === 3 && boxes > 4
                ? { es: `… (${boxes} canastas)`, en: `… (${boxes} baskets)` }
                : { es: `Canasta ${idx + 1}`, en: `Basket ${idx + 1}` },
            value: `${perBox}`,
            color: 'amber' as const,
          })),
        },
        correctAnswer: ans,
        unit: { es: 'plátanos', en: 'bananas' },
        options: makeUniqueOptions(ans, [boxes + perBox, ans + perBox, ans - perBox], rng),
        operationLabel: `${boxes} × ${perBox} = ${ans}`,
        hint1: {
          es: `El número ${perBox} se repite ${boxes} veces. ¡Eso es una multiplicación!`,
          en: `The number ${perBox} repeats ${boxes} times. That's multiplication!`,
        },
        hint2: {
          es: `Calcula ${boxes} × ${perBox}.`,
          en: `Calculate ${boxes} × ${perBox}.`,
        },
        explanation: {
          es: `¡Exacto! ${boxes} × ${perBox} = ${ans} plátanos.`,
          en: `Exact! ${boxes} × ${perBox} = ${ans} bananas.`,
        },
      };
      return attachPaevInteraction(
        base,
        chosenMode === 'bar_builder' ? 'equation_builder' : chosenMode,
        {
          left: boxes,
          operator: '×',
          right: perBox,
          commutative: true,
          numberChoices: [boxes, perBox, boxes + perBox],
          operatorChoices: makeOperatorChoices(grade),
        },
        rng
      );
    }

    const start = randInt(55, 140, rng);
    const end = randInt(22, start - 18, rng);
    const diff = start - end;
    const base: PaevChallenge = {
      id: nextId('paev'),
      grade,
      zoneId: 'parque',
      engine: 'paev',
      difficulty,
      paevCategory: 'cambio',
      capacity: 'argumenta',
      umcFocus: 'paev',
      mineduCode: 'C4-3G-PAEV-CAMB4',
      prompt: {
        es: '¡Atención! Descubre cuánto cambió la cantidad.',
        en: 'Heads up! Find out how much the amount changed.',
      },
      story: {
        es: `La tienda del parque tenía ${start} llaveros de llamas. Al cerrar el día solo quedaban ${end}.`,
        en: `The park gift shop had ${start} llama keychains. By closing time, only ${end} were left.`,
      },
      question: {
        es: '¿Cuántos llaveros se vendieron durante el día?',
        en: 'How many keychains were sold during the day?',
      },
      barModel: {
        type: 'part_whole',
        topLabel: { es: 'Tenía al inicio', en: 'Had at start' },
        topValue: `${start}`,
        parts: [
          { label: { es: 'Vendidos', en: 'Sold' }, value: '?', isUnknown: true, color: 'rose' },
          { label: { es: 'Quedaron', en: 'Left' }, value: `${end}`, color: 'emerald' },
        ],
      },
      correctAnswer: diff,
      unit: { es: 'llaveros', en: 'keychains' },
      options: makeUniqueOptions(diff, [start + end, diff + 10, diff - 5], rng),
      operationLabel: `${start} − ${end} = ${diff}`,
      hint1: {
        es: 'Sabemos el inicio y el final, pero falta lo que se vendió en el medio.',
        en: 'We know the start and the end, and need to find the middle change.',
      },
      hint2: {
        es: `Resta al inicio (${start}) lo que quedó (${end}).`,
        en: `Subtract what was left (${end}) from the start (${start}).`,
      },
      explanation: {
        es: `¡Súper detective! ${start} − ${end} = ${diff} llaveros vendidos.`,
        en: `Super detective! ${start} − ${end} = ${diff} keychains sold.`,
      },
    };
    return attachPaevInteraction(
      base,
      chosenMode,
      {
        left: start,
        operator: '−',
        right: end,
        commutative: false,
        numberChoices: [start, end, end + 10],
        operatorChoices: makeOperatorChoices(grade),
      },
      rng
    );
  }

  if (grade === 4) {
    const variant = indexInMission % 2;
    if (variant === 0) {
      const smaller = randInt(28, 75, rng);
      const diff = randInt(14, 36, rng);
      const bigger = smaller + diff;
      const base: PaevChallenge = {
        id: nextId('paev'),
        grade,
        zoneId: 'parque',
        engine: 'paev',
        difficulty,
        paevCategory: 'comparacion',
        capacity: 'argumenta',
        umcFocus: 'paev',
        mineduCode: 'C4-4G-PAEV-COMP6',
        prompt: {
          es: '¡Cuidado con la palabra trampa! Lee con calma quién tiene más.',
          en: 'Watch out for the keyword trap! Read carefully who has more.',
        },
        story: {
          es: `${n1} reunió ${bigger} puntos en la trivia del parque. ${n1} tiene ${diff} puntos más que ${n2}.`,
          en: `${n1} scored ${bigger} points in the park quiz. ${n1} has ${diff} more points than ${n2}.`,
        },
        question: {
          es: `¿Cuántos puntos tiene ${n2}?`,
          en: `How many points does ${n2} have?`,
        },
        barModel: {
          type: 'comparison',
          topLabel: { es: `${n1} (tiene MÁS)`, en: `${n1} (has MORE)` },
          topValue: `${bigger}`,
          parts: [
            { label: { es: `${n2} (tiene menos)`, en: `${n2} (has less)` }, value: '?', isUnknown: true, color: 'sky' },
            { label: { es: 'Diferencia', en: 'Difference' }, value: `${diff}`, color: 'amber' },
          ],
        },
        correctAnswer: smaller,
        unit: { es: 'puntos', en: 'points' },
        options: makeUniqueOptions(smaller, [bigger + diff, smaller + 10, smaller - 4], rng),
        operationLabel: `${bigger} − ${diff} = ${smaller}`,
        hint1: {
          es: `Aunque dice "más que", quien tiene más es ${n1}. Entonces ${n2} tiene MENOS.`,
          en: `Even though it says "more than", ${n1} is the one with more — so ${n2} has LESS!`,
        },
        hint2: {
          es: `Mira las barras: a ${bigger} quítale ${diff}.`,
          en: `Look at the bars: subtract ${diff} from ${bigger}.`,
        },
        explanation: {
          es: `¡No caíste en la trampa! ${n2} tiene ${bigger} − ${diff} = ${smaller} puntos.`,
          en: `You dodged the trap! ${n2} has ${bigger} − ${diff} = ${smaller} points.`,
        },
      };
      return attachPaevInteraction(
        base,
        chosenMode,
        {
          left: bigger,
          operator: '−',
          right: diff,
          commutative: false,
          numberChoices: [bigger, diff, bigger + 10],
          operatorChoices: makeOperatorChoices(grade),
        },
        rng
      );
    }

    const mult = pick([3, 4, 5], rng);
    const multEs = mult === 3 ? 'el triple' : mult === 4 ? '4 veces' : '5 veces';
    const multEn = mult === 3 ? '3 times' : mult === 4 ? '4 times' : '5 times';
    const baseVal = randInt(12, 28, rng);
    const ans = baseVal * mult;
    const base: PaevChallenge = {
      id: nextId('paev'),
      grade,
      zoneId: 'parque',
      engine: 'paev',
      difficulty,
      paevCategory: 'multiplicativo',
      capacity: 'traduce',
      umcFocus: 'paev',
      mineduCode: 'C4-4G-PAEV-MULTCOMP',
      prompt: {
        es: 'Problema de comparación multiplicativa.',
        en: 'Multiplicative comparison problem.',
      },
      story: {
        es: `En la laguna del parque hay ${baseVal} patos. En el aviario hay ${multEs} de aves que patos en la laguna.`,
        en: `At the park pond there are ${baseVal} ducks. In the aviary there are ${multEn} as many birds as ducks.`,
      },
      question: {
        es: '¿Cuántas aves hay en el aviario?',
        en: 'How many birds are in the aviary?',
      },
      barModel: {
        type: 'equal_groups',
        topLabel: { es: 'Aves en el aviario', en: 'Birds in the aviary' },
        topValue: '?',
        parts: Array.from({ length: mult }, (_, idx) => ({
          label: { es: `Grupo ${idx + 1}`, en: `Group ${idx + 1}` },
          value: `${baseVal}`,
          color: 'emerald' as const,
        })),
      },
      correctAnswer: ans,
      unit: { es: 'aves', en: 'birds' },
      options: makeUniqueOptions(ans, [baseVal + mult, ans + baseVal, ans - baseVal], rng),
      operationLabel: `${baseVal} × ${mult} = ${ans}`,
      hint1: {
        es: `"${multEs}" significa repetir la cantidad de patos (${baseVal}) exactamente ${mult} veces.`,
        en: `"${multEn} as many" means repeating ${baseVal} exactly ${mult} times.`,
      },
      hint2: {
        es: `Usa la propiedad distributiva: ${mult} × ${Math.floor(baseVal / 10) * 10} + ${mult} × ${baseVal % 10}.`,
        en: `Try splitting it: ${mult} × ${Math.floor(baseVal / 10) * 10} + ${mult} × ${baseVal % 10}.`,
      },
      explanation: {
        es: `¡Brillante! ${baseVal} × ${mult} = ${ans} aves.`,
        en: `Brilliant! ${baseVal} × ${mult} = ${ans} birds.`,
      },
    };
    return attachPaevInteraction(
      base,
      chosenMode === 'bar_builder' ? 'equation_builder' : chosenMode,
      {
        left: baseVal,
        operator: '×',
        right: mult,
        commutative: true,
        numberChoices: [baseVal, mult, baseVal + mult],
        operatorChoices: makeOperatorChoices(grade),
      },
      rng
    );
  }

  // Grade 5: Alternate between 2-step PAEV (bar_builder / keypad) and exact division PAEV (equation_builder)
  if (indexInMission % 2 === 1) {
    const groups = randInt(6, 12, rng);
    const each = randInt(12, 24, rng);
    const total = groups * each;
    const base: PaevChallenge = {
      id: nextId('paev'),
      grade,
      zoneId: 'parque',
      engine: 'paev',
      difficulty,
      paevCategory: 'multiplicativo',
      capacity: 'traduce',
      umcFocus: 'paev',
      mineduCode: 'C5-5G-PAEV-DIV',
      prompt: {
        es: 'Problema de reparto exacto en la excursión escolar.',
        en: 'Exact sharing problem on the school field trip.',
      },
      story: {
        es: `Para el paseo al Parque de las Leyendas se prepararon ${total} botellas de agua para repartir en partes iguales entre ${groups} buses escolares.`,
        en: `For the Parque de las Leyendas trip, ${total} water bottles were packed to share equally among ${groups} school buses.`,
      },
      question: {
        es: '¿Cuántas botellas le tocan a cada bus?',
        en: 'How many bottles go on each bus?',
      },
      barModel: {
        type: 'equal_groups',
        topLabel: { es: 'Total de botellas', en: 'Total bottles' },
        topValue: `${total}`,
        parts: [
          { label: { es: 'Buses', en: 'Buses' }, value: `${groups}`, color: 'sky' },
          { label: { es: 'Por bus', en: 'Per bus' }, value: '?', isUnknown: true, color: 'emerald' },
        ],
      },
      correctAnswer: each,
      unit: { es: 'botellas', en: 'bottles' },
      options: makeUniqueOptions(each, [each + 2, Math.max(2, each - 2), total - groups], rng),
      operationLabel: `${total} ÷ ${groups} = ${each}`,
      hint1: {
        es: `Repartir ${total} en partes iguales entre ${groups} buses significa dividir.`,
        en: `Sharing ${total} equally among ${groups} buses means dividing.`,
      },
      hint2: {
        es: `Calcula ${total} ÷ ${groups} (piensa: ${groups} × ? = ${total}).`,
        en: `Calculate ${total} ÷ ${groups} (think: ${groups} × ? = ${total}).`,
      },
      explanation: {
        es: `¡Exacto! ${total} ÷ ${groups} = ${each} botellas por bus.`,
        en: `Exact! ${total} ÷ ${groups} = ${each} bottles per bus.`,
      },
    };
    return attachPaevInteraction(
      base,
      chosenMode === 'choice' ? 'equation_builder' : chosenMode,
      {
        left: total,
        operator: '÷',
        right: groups,
        commutative: false,
        numberChoices: [total, groups, groups + 10],
        operatorChoices: makeOperatorChoices(grade),
      },
      rng
    );
  }

  const packs = randInt(4, 8, rng);
  const perPack = randInt(12, 18, rng);
  const total = packs * perPack;
  const given = randInt(15, Math.floor(total / 2), rng);
  const ans = total - given;
  const base: PaevChallenge = {
    id: nextId('paev'),
    grade,
    zoneId: 'parque',
    engine: 'paev',
    difficulty,
    paevCategory: 'multiplicativo',
    capacity: 'estrategias',
    umcFocus: 'paev',
    mineduCode: 'C5-5G-PAEV-MULTI',
    prompt: {
      es: 'Reto de dos pasos: analiza primero el total y luego el resto.',
      en: 'Two-step quest: find the total first, then what remains.',
    },
    story: {
      es: `Para una excursión escolar en Lima, la profesora compró ${packs} paquetes con ${perPack} pulseras cada uno. Ya entregó ${given} pulseras a los estudiantes.`,
      en: `For a school field trip in Lima, the teacher bought ${packs} packs with ${perPack} wristbands each. She already handed out ${given} wristbands.`,
    },
    question: {
      es: '¿Cuántas pulseras quedan aún sin entregar?',
      en: 'How many wristbands are still left to hand out?',
    },
    barModel: {
      type: 'part_whole',
      topLabel: { es: `Total (${packs} × ${perPack})`, en: `Total (${packs} × ${perPack})` },
      topValue: `${total}`,
      parts: [
        { label: { es: 'Entregadas', en: 'Handed out' }, value: `${given}`, color: 'rose' },
        { label: { es: 'Faltan', en: 'Remaining' }, value: '?', isUnknown: true, color: 'emerald' },
      ],
    },
    correctAnswer: ans,
    unit: { es: 'pulseras', en: 'wristbands' },
    options: makeUniqueOptions(ans, [total, total + given, ans + 10], rng),
    operationLabel: `(${packs} × ${perPack}) − ${given} = ${ans}`,
    hint1: {
      es: `Paso 1: calcula cuántas pulseras compró en total (${packs} × ${perPack}).`,
      en: `Step 1: find the total wristbands bought (${packs} × ${perPack}).`,
    },
    hint2: {
      es: `Paso 2: al total (${total}) réstale las ${given} que ya entregó.`,
      en: `Step 2: subtract the ${given} handed out from the total (${total}).`,
    },
    explanation: {
      es: `¡Excelente estrategia en 2 pasos! ${packs} × ${perPack} = ${total}, y ${total} − ${given} = ${ans}.`,
      en: `Awesome 2-step strategy! ${packs} × ${perPack} = ${total}, and ${total} − ${given} = ${ans}.`,
    },
  };
  return attachPaevInteraction(
    base,
    chosenMode === 'equation_builder' ? 'bar_builder' : chosenMode,
    undefined,
    rng
  );
}

/* ============================================================================
 * 3. MOTOR BODEGA LIMEÑA (Soles DnD, Ordenar Precios DnD y Carrito DnD)
 * ========================================================================== */
const BODEGA_ITEMS: Array<{ emoji: string; name: BilingualText }> = [
  { emoji: '🥟', name: { es: 'Empanada de carne', en: 'Peruvian empanada' } },
  { emoji: '🥤', name: { es: 'Jarra de chicha morada', en: 'Chicha morada pitcher' } },
  { emoji: '🥑', name: { es: 'Pan con palta', en: 'Avocado roll (pan con palta)' } },
  { emoji: '🌽', name: { es: 'Choclo con queso', en: 'Peruvian corn with cheese' } },
  { emoji: '🍩', name: { es: 'Porción de picarones', en: 'Plate of picarones' } },
  { emoji: '📓', name: { es: 'Cuaderno cuadriculado', en: 'Grid math notebook' } },
  { emoji: '🖍️', name: { es: 'Caja de colores', en: 'Box of colored pencils' } },
  { emoji: '🍪', name: { es: 'Caja de alfajores', en: 'Box of alfajores' } },
];

const ARENALES_ITEMS: Array<{ emoji: string; name: BilingualText }> = [
  { emoji: '📚', name: { es: 'Tomo de manga', en: 'Manga volume' } },
  { emoji: '🃏', name: { es: 'Sobre de cartas coleccionables', en: 'Trading card booster pack' } },
  { emoji: '🧋', name: { es: 'Vaso de bubble tea', en: 'Bubble tea cup' } },
  { emoji: '🐱', name: { es: 'Peluche de gatito pixel', en: 'Pixel kitty plushie' } },
  { emoji: '🕹️', name: { es: 'Pack de fichas de arcade', en: 'Arcade token pack' } },
  { emoji: '✨', name: { es: 'Set de stickers holográficos', en: 'Holographic sticker pack' } },
  { emoji: '🔑', name: { es: 'Llavero de anime', en: 'Anime keychain' } },
  { emoji: '👾', name: { es: 'Figura chibi retro', en: 'Retro chibi figure' } },
];

const JOCKEY_ITEMS: Array<{ emoji: string; name: BilingualText }> = [
  { emoji: '🍿', name: { es: 'Combo de cine y canchita', en: 'Cinema popcorn combo' } },
  { emoji: '🍨', name: { es: 'Helado artesanal doble', en: 'Double artisan gelato' } },
  { emoji: '📖', name: { es: 'Libro de aventuras', en: 'Adventure book' } },
  { emoji: '⚽', name: { es: 'Pelota de fútbol', en: 'Soccer ball' } },
  { emoji: '⛸️', name: { es: 'Entrada de patinaje', en: 'Skating rink ticket' } },
  { emoji: '🧩', name: { es: 'Rompecabezas 3D', en: '3D puzzle set' } },
  { emoji: '🥤', name: { es: 'Batido de lúcuma', en: 'Lucuma smoothie' } },
  { emoji: '🎒', name: { es: 'Estuche escolar', en: 'School pencil case' } },
];

const LARCOMAR_ITEMS: Array<{ emoji: string; name: BilingualText }> = [
  { emoji: '🎳', name: { es: 'Partida de bowling', en: 'Bowling game' } },
  { emoji: '🎬', name: { es: 'Entrada de cine frente al mar', en: 'Ocean-view cinema ticket' } },
  { emoji: '🍦', name: { es: 'Helado en el malecón', en: 'Boardwalk gelato cone' } },
  { emoji: '🧇', name: { es: 'Waffle con fresas', en: 'Strawberry waffle' } },
  { emoji: '📘', name: { es: 'Libro de cuentos del mar', en: 'Ocean storybook' } },
  { emoji: '🧢', name: { es: 'Gorra de Miraflores', en: 'Miraflores sun cap' } },
  { emoji: '🍹', name: { es: 'Jugo de maracuyá helado', en: 'Iced passionfruit juice' } },
  { emoji: '🌊', name: { es: 'Souvenir de la Costa Verde', en: 'Costa Verde souvenir' } },
];

const PENTAGONITO_ITEMS: Array<{ emoji: string; name: BilingualText }> = [
  { emoji: '💧', name: { es: 'Botella de agua deportiva', en: 'Sports water bottle' } },
  { emoji: '🍊', name: { es: 'Jugo de naranja natural', en: 'Fresh orange juice' } },
  { emoji: '🚲', name: { es: 'Timbre para bicicleta', en: 'Bicycle bell' } },
  { emoji: '🪢', name: { es: 'Cuerda para saltar', en: 'Jump rope' } },
  { emoji: '🧢', name: { es: 'Visera para correr', en: 'Running visor' } },
  { emoji: '🍎', name: { es: 'Pack de fruta fresca', en: 'Fresh fruit pack' } },
  { emoji: '⏱️', name: { es: 'Cronómetro deportivo', en: 'Sports stopwatch' } },
  { emoji: '🧤', name: { es: 'Guantes de ciclismo', en: 'Cycling gloves' } },
];

const ELPOLO_ITEMS: Array<{ emoji: string; name: BilingualText }> = [
  { emoji: '🧸', name: { es: 'Juguete de colección', en: 'Collectible toy' } },
  { emoji: '🧁', name: { es: 'Cupcake de vainilla', en: 'Vanilla cupcake' } },
  { emoji: '🎨', name: { es: 'Set de acuarelas', en: 'Watercolor paint set' } },
  { emoji: '🧩', name: { es: 'Caja de bloques armables', en: 'Building blocks set' } },
  { emoji: '🍓', name: { es: 'Batido de fresa', en: 'Strawberry smoothie' } },
  { emoji: '📖', name: { es: 'Libro ilustrado infantil', en: 'Illustrated kids book' } },
  { emoji: '🍱', name: { es: 'Lonchera térmica', en: 'Insulated lunchbox' } },
  { emoji: '🖍️', name: { es: 'Estuche de plumones', en: 'Marker set' } },
];

const INVERSO_ITEMS: Array<{ emoji: string; name: BilingualText }> = [
  { emoji: '💳', name: { es: 'Recarga de tarjeta Inverso', en: 'Inverso arcade card top-up' } },
  { emoji: '🏎️', name: { es: 'Partida en simulador de autos', en: 'Racing simulator play' } },
  { emoji: '🏀', name: { es: 'Turno de básquet arcade', en: 'Arcade basketball play' } },
  { emoji: '🍿', name: { es: 'Combo snack neón', en: 'Neon snack combo' } },
  { emoji: '🧸', name: { es: 'Peluche de premio E-Tickets', en: 'E-Ticket prize plushie' } },
  { emoji: '✨', name: { es: 'Pulsera luminosa neón', en: 'Neon glow bracelet' } },
  { emoji: '🕹️', name: { es: 'Llavero gamer retro', en: 'Retro gamer keychain' } },
  { emoji: '🎧', name: { es: 'Audífonos de zona gamer', en: 'Gamer zone headphones' } },
];

const FUNJUNGLE_ITEMS: Array<{ emoji: string; name: BilingualText }> = [
  { emoji: '🧦', name: { es: 'Medias antideslizantes', en: 'Anti-slip jump socks' } },
  { emoji: '🎟️', name: { es: 'Pase Inflata Park 60 min', en: 'Inflata Park 60-min pass' } },
  { emoji: '🌿', name: { es: 'Brazalete Funtastic', en: 'Funtastic wristband' } },
  { emoji: '🥽', name: { es: 'Turno de zona VR', en: 'VR zone session' } },
  { emoji: '💧', name: { es: 'Botella de agua fría', en: 'Cold water bottle' } },
  { emoji: '🥪', name: { es: 'Combo merienda selvática', en: 'Jungle snack combo' } },
  { emoji: '🦁', name: { es: 'Vincha de explorador', en: 'Explorer headband' } },
  { emoji: '📸', name: { es: 'Foto recuerdo en los inflables', en: 'Inflatable park souvenir photo' } },
];

const EUREKA_ITEMS: Array<{ emoji: string; name: BilingualText }> = [
  { emoji: '🎟️', name: { es: 'Mega Pass Eureka Park', en: 'Eureka Park Mega Pass' } },
  { emoji: '🚗', name: { es: 'Turno de carritos chocones', en: 'Bumper cars ride' } },
  { emoji: '🚀', name: { es: 'Viaje en VR Space Ride', en: 'VR Space Ride ticket' } },
  { emoji: '🧗', name: { es: 'Circuito Xtreme Arena', en: 'Xtreme Arena circuit' } },
  { emoji: '🏒', name: { es: 'Partida de hockey aéreo', en: 'Air hockey game' } },
  { emoji: '🧦', name: { es: 'Medias de salto Big Jump', en: 'Big Jump grip socks' } },
  { emoji: '🍿', name: { es: 'Combo canchita y refresco', en: 'Popcorn & drink combo' } },
  { emoji: '🎡', name: { es: 'Pulsera Time Pass', en: 'Time Pass wristband' } },
];

interface ShopTheme {
  zoneId: ZoneId;
  items: Array<{ emoji: string; name: BilingualText }>;
  placeLabel: BilingualText;
}

const DEFAULT_BODEGA_THEME: ShopTheme = {
  zoneId: 'bodega',
  items: BODEGA_ITEMS,
  placeLabel: { es: 'la bodega', en: 'the bodega' },
};

export function generateBodegaChallenge(
  grade: Grade,
  difficulty: 1 | 2 | 3,
  indexInMission: number,
  rng: Rng = Math.random,
  theme: ShopTheme = DEFAULT_BODEGA_THEME,
  forcedMode?: BodegaChallenge['mode']
): BodegaChallenge {
  const shuffledItems = shuffle(theme.items, rng);
  const item = shuffledItems[0];
  const targetZoneId = theme.zoneId;
  const place = theme.placeLabel;

  const modeCycle: BodegaChallenge['mode'][] = ['pay_exact', 'give_change', 'cart_budget', 'price_sort'];
  const mode = forcedMode || modeCycle[indexInMission % modeCycle.length];

  // Submode A: price_sort (Drag & Drop products from lowest to highest price — great for decimal bias!)
  if (mode === 'price_sort') {
    let prices: number[];
    const allowCents = grade >= 4;
    if (grade <= 2) {
      const base = grade === 1 ? randInt(2, 9, rng) : randInt(5, 22, rng);
      prices =
        grade === 1
          ? [base * 100, (base + 2) * 100, (base + 5) * 100, (base + 8) * 100]
          : [base * 100, (base + randInt(3, 6, rng)) * 100, (base + randInt(9, 14, rng)) * 100, (base + randInt(17, 24, rng)) * 100];
    } else if (grade === 3) {
      const base = randInt(15, 45, rng);
      prices = [base * 100, (base + randInt(6, 12, rng)) * 100, (base + randInt(16, 25, rng)) * 100, (base + randInt(30, 44, rng)) * 100];
    } else if (grade === 4) {
      // Whole Soles & half-soles (S/ 0.50)
      const s = randInt(6, 18, rng);
      prices = [s * 100, s * 100 + 50, (s + 1) * 100, (s + 2) * 100 + 50];
    } else {
      // Grade 5: Decimal comparison attacking UMC decimal bias (e.g., S/ 6.10 vs S/ 6.50 vs S/ 6.90 vs S/ 7.20)
      const s = randInt(5, 16, rng);
      prices = [s * 100 + 10, s * 100 + 40, s * 100 + 80, (s + 1) * 100 + 20];
    }

    const picked4 = shuffledItems.slice(0, 4);
    const sortedCatalog: BodegaCatalogItem[] = picked4.map((it, idx) => ({
      id: `item-${idx}`,
      emoji: it.emoji,
      name: it.name,
      priceCents: prices[idx],
    }));
    const expectedOrderIds = sortedCatalog.map((c) => c.id);
    const displayCatalog = shuffle(sortedCatalog, rng);

    return {
      id: nextId('bod-sort'),
      grade,
      zoneId: targetZoneId,
      engine: 'bodega',
      interaction: 'drag_drop',
      difficulty,
      mode: 'price_sort',
      itemEmoji: picked4[0].emoji,
      itemName: picked4[0].name,
      priceCents: prices[0],
      targetCents: prices[prices.length - 1],
      allowCents,
      catalogItems: displayCatalog,
      expectedOrderIds,
      capacity: 'comunica',
      umcFocus: grade >= 4 ? 'fracciones_decimales' : 'valor_posicional',
      mineduCode: grade >= 5 ? `C5-${grade}G-DEC-SORT` : grade === 4 ? 'C4-4G-SOLES-SORT' : `C${grade <= 2 ? 3 : 4}-${grade}G-SOLES-SORT`,
      prompt: {
        es: `En ${place.es} se mezclaron las etiquetas. Arrastra los 4 productos de MENOR a MAYOR precio.`,
        en: `Price tags got mixed up at ${place.en}. Drag the 4 items from LOWEST to HIGHEST price.`,
      },
      hint1: {
        es: allowCents
          ? `Compara primero los Soles enteros (antes del punto) y luego los céntimos.`
          : `Compara primero las decenas y luego las unidades de cada precio.`,
        en: allowCents
          ? `Compare the whole Soles first (before the dot), then compare the cents.`
          : `Compare the tens first, then the ones of each price.`,
      },
      hint2: {
        es: `El precio más bajo es ${formatSoles(prices[0])} y el más alto es ${formatSoles(prices[3])}.`,
        en: `The lowest price is ${formatSoles(prices[0])} and the highest is ${formatSoles(prices[3])}.`,
      },
      explanation: {
        es: `¡Orden perfecto! ${prices.map((p) => formatSoles(p)).join(' < ')}.`,
        en: `Perfect order! ${prices.map((p) => formatSoles(p)).join(' < ')}.`,
      },
    };
  }

  // Submode B: cart_budget (Drag products into shopping cart to hit exact targetCents)
  if (mode === 'cart_budget') {
    const allowCents = grade >= 4;
    let p1: number;
    let p2: number;
    let d1: number;
    let d2: number;

    if (grade <= 2) {
      p1 = (grade === 1 ? randInt(2, 8, rng) : randInt(5, 18, rng)) * 100;
      p2 = (grade === 1 ? randInt(3, 9, rng) : randInt(6, 19, rng)) * 100;
      d1 = p1 + (grade === 1 ? 200 : 300);
      d2 = p2 + (grade === 1 ? 300 : 400);
    } else if (grade === 3) {
      p1 = randInt(12, 34, rng) * 100;
      p2 = randInt(15, 38, rng) * 100;
      d1 = p1 + 500;
      d2 = p2 + 700;
    } else if (grade === 4) {
      p1 = randInt(7, 18, rng) * 100 + 50;
      p2 = randInt(6, 16, rng) * 100 + 50;
      d1 = p1 + 200;
      d2 = p2 + 300;
    } else {
      const c1 = pick([20, 30, 40, 60], rng);
      const c2 = 100 - c1;
      p1 = randInt(8, 22, rng) * 100 + c1;
      p2 = randInt(7, 19, rng) * 100 + c2;
      d1 = p1 + 150;
      d2 = p2 + 230;
    }

    const targetCents = p1 + p2;
    const picked4 = shuffledItems.slice(0, 4);
    const catalogItems: BodegaCatalogItem[] = shuffle(
      [
        { id: 'c1', emoji: picked4[0].emoji, name: picked4[0].name, priceCents: p1 },
        { id: 'c2', emoji: picked4[1].emoji, name: picked4[1].name, priceCents: p2 },
        { id: 'c3', emoji: picked4[2].emoji, name: picked4[2].name, priceCents: d1 },
        { id: 'c4', emoji: picked4[3].emoji, name: picked4[3].name, priceCents: d2 },
      ],
      rng
    );

    return {
      id: nextId('bod-cart'),
      grade,
      zoneId: targetZoneId,
      engine: 'bodega',
      interaction: 'drag_drop',
      difficulty,
      mode: 'cart_budget',
      itemEmoji: picked4[0].emoji,
      itemName: picked4[0].name,
      priceCents: p1,
      targetCents,
      allowCents,
      catalogItems,
      requiredItemCount: 2,
      capacity: 'estrategias',
      umcFocus: grade >= 4 ? 'fracciones_decimales' : 'canje',
      mineduCode: `C${grade <= 2 ? 3 : grade >= 5 ? 5 : 4}-${grade}G-CART`,
      prompt: {
        es: `En ${place.es} tienes exactamente ${formatSoles(targetCents)}. Arrastra al carrito los productos que sumen ese monto exacto.`,
        en: `At ${place.en} you have exactly ${formatSoles(targetCents)}. Drag the products into the cart that add up to that exact total.`,
      },
      hint1: {
        es: `Prueba sumar dos precios del estante y verifica si igualan ${formatSoles(targetCents)}.`,
        en: `Try adding two shelf prices and check if they equal ${formatSoles(targetCents)}.`,
      },
      hint2: {
        es: `Combina ${picked4[0].name.es} (${formatSoles(p1)}) + ${picked4[1].name.es} (${formatSoles(p2)}).`,
        en: `Combine ${picked4[0].name.en} (${formatSoles(p1)}) + ${picked4[1].name.en} (${formatSoles(p2)}).`,
      },
      explanation: {
        es: `¡Compra exacta! ${formatSoles(p1)} + ${formatSoles(p2)} = ${formatSoles(targetCents)}.`,
        en: `Exact shopping! ${formatSoles(p1)} + ${formatSoles(p2)} = ${formatSoles(targetCents)}.`,
      },
    };
  }

  // Submodes C & D: pay_exact & give_change (Draggable bills & coins onto tray)
  if (grade <= 2) {
    const priceSoles =
      grade === 1
        ? mode === 'pay_exact'
          ? randInt(3, 18, rng)
          : randInt(3, 9, rng)
        : mode === 'pay_exact'
          ? randInt(7, 38, rng)
          : randInt(6, 17, rng);
    const priceCents = priceSoles * 100;
    const paidCents = mode === 'give_change' ? (grade === 1 ? 1000 : 2000) : undefined;
    const targetCents = mode === 'give_change' ? paidCents! - priceCents : priceCents;

    return {
      id: nextId('bod'),
      grade,
      zoneId: targetZoneId,
      engine: 'bodega',
      interaction: 'drag_drop',
      difficulty,
      mode,
      itemEmoji: item.emoji,
      itemName: item.name,
      priceCents,
      paidCents,
      targetCents,
      allowCents: false,
      capacity: 'estrategias',
      umcFocus: 'valor_posicional',
      mineduCode: `C3-${grade}G-SOLES`,
      prompt:
        mode === 'pay_exact'
          ? {
              es: `En ${place.es} compras "${item.name.es}" a ${formatSoles(priceCents)}. Arrastra el monto exacto a la bandeja.`,
              en: `At ${place.en} you buy "${item.name.en}" for ${formatSoles(priceCents)}. Drag the exact amount onto the tray.`,
            }
          : {
              es: `En ${place.es}, "${item.name.es}" cuesta ${formatSoles(priceCents)} y pagan con ${formatSoles(paidCents!)}. Arrastra el vuelto exacto.`,
              en: `At ${place.en}, "${item.name.en}" costs ${formatSoles(priceCents)} and they pay with ${formatSoles(paidCents!)}. Drag the exact change.`,
            },
      hint1:
        mode === 'pay_exact'
          ? {
              es: `Empieza por los billetes más grandes (S/ 10 o S/ 20) y completa con monedas de S/ 5, S/ 2 y S/ 1.`,
              en: `Start with bigger bills (S/ 10 or S/ 20), then finish with S/ 5, S/ 2, and S/ 1 coins.`,
            }
          : {
              es: `Cuenta hacia arriba desde ${formatSoles(priceCents)} hasta llegar a ${formatSoles(paidCents!)}.`,
              en: `Count up from ${formatSoles(priceCents)} until you reach ${formatSoles(paidCents!)}.`,
            },
      hint2: {
        es: `El monto exacto que debe haber en la bandeja es ${formatSoles(targetCents)}.`,
        en: `The exact amount to place on the tray is ${formatSoles(targetCents)}.`,
      },
      explanation: {
        es:
          mode === 'pay_exact'
            ? `¡Pago exacto! Armaste ${formatSoles(targetCents)} como un campeón.`
            : `¡Vuelto perfecto! ${formatSoles(paidCents!)} − ${formatSoles(priceCents)} = ${formatSoles(targetCents)}.`,
        en:
          mode === 'pay_exact'
            ? `Exact payment! You built ${formatSoles(targetCents)} like a pro.`
            : `Perfect change! ${formatSoles(paidCents!)} − ${formatSoles(priceCents)} = ${formatSoles(targetCents)}.`,
      },
    };
  }

  if (grade === 3) {
    const priceSoles = mode === 'pay_exact' ? randInt(23, 89, rng) : randInt(13, 44, rng);
    const priceCents = priceSoles * 100;
    const paidCents = mode === 'give_change' ? 5000 : undefined;
    const targetCents = mode === 'give_change' ? paidCents! - priceCents : priceCents;

    return {
      id: nextId('bod'),
      grade,
      zoneId: targetZoneId,
      engine: 'bodega',
      interaction: 'drag_drop',
      difficulty,
      mode,
      itemEmoji: item.emoji,
      itemName: item.name,
      priceCents,
      paidCents,
      targetCents,
      allowCents: false,
      capacity: 'estrategias',
      umcFocus: 'canje',
      mineduCode: 'C4-3G-SOLES',
      prompt:
        mode === 'pay_exact'
          ? {
              es: `En ${place.es} compras "${item.name.es}" por ${formatSoles(priceCents)}. Arrastra el pago exacto a la bandeja.`,
              en: `At ${place.en} you buy "${item.name.en}" for ${formatSoles(priceCents)}. Drag the exact payment onto the tray.`,
            }
          : {
              es: `En ${place.es}, "${item.name.es}" cuesta ${formatSoles(priceCents)} y pagan con ${formatSoles(paidCents!)}. Arrastra el vuelto.`,
              en: `At ${place.en}, "${item.name.en}" costs ${formatSoles(priceCents)} and they pay with ${formatSoles(paidCents!)}. Drag the change.`,
            },
      hint1:
        mode === 'pay_exact'
          ? {
              es: `Descompón ${formatSoles(priceCents)} en decenas (billetes de S/ 10, S/ 20, S/ 50) y unidades (monedas).`,
              en: `Split ${formatSoles(priceCents)} into tens (S/ 10, S/ 20, S/ 50 bills) and ones (coins).`,
            }
          : {
              es: `Primero completa hasta la decena siguiente de ${formatSoles(priceCents)}, y luego suma de 10 en 10 hasta S/ 50.`,
              en: `First reach the next ten above ${formatSoles(priceCents)}, then add tens up to S/ 50.`,
            },
      hint2: {
        es: `Debes colocar exactamente ${formatSoles(targetCents)} en la bandeja.`,
        en: `Place exactly ${formatSoles(targetCents)} on the tray.`,
      },
      explanation: {
        es: `¡Excelente manejo de Soles! El monto correcto es ${formatSoles(targetCents)}.`,
        en: `Awesome money skills! The exact amount is ${formatSoles(targetCents)}.`,
      },
    };
  }

  if (grade === 4) {
    const solesPart = mode === 'pay_exact' ? randInt(12, 46, rng) : randInt(8, 18, rng);
    const priceCents = solesPart * 100 + 50;
    const paidCents = mode === 'give_change' ? 2000 : undefined;
    const targetCents = mode === 'give_change' ? paidCents! - priceCents : priceCents;

    return {
      id: nextId('bod'),
      grade,
      zoneId: targetZoneId,
      engine: 'bodega',
      interaction: 'drag_drop',
      difficulty,
      mode,
      itemEmoji: item.emoji,
      itemName: item.name,
      priceCents,
      paidCents,
      targetCents,
      allowCents: true,
      capacity: 'comunica',
      umcFocus: 'fracciones_decimales',
      mineduCode: 'C4-4G-SOLES-HALF',
      prompt:
        mode === 'pay_exact'
          ? {
              es: `En ${place.es}, "${item.name.es}" cuesta ${formatSoles(priceCents)}. Arrastra billetes y monedas (¡incluye céntimos!) para pagar exacto.`,
              en: `At ${place.en}, "${item.name.en}" costs ${formatSoles(priceCents)}. Drag bills and coins (including cents!) to pay exactly.`,
            }
          : {
              es: `En ${place.es}, "${item.name.es}" cuesta ${formatSoles(priceCents)} y pagan con ${formatSoles(paidCents!)}. Arrastra el vuelto exacto.`,
              en: `At ${place.en}, "${item.name.en}" costs ${formatSoles(priceCents)} and they pay with ${formatSoles(paidCents!)}. Drag the exact change.`,
            },
      hint1: {
        es: `Recuerda: dos monedas de 50 céntimos (S/ 0.50) forman S/ 1.00 completo.`,
        en: `Remember: two 50-cent coins (S/ 0.50) make 1 full Sol (S/ 1.00).`,
      },
      hint2: {
        es: `El vuelto o pago exacto que necesitas armar es ${formatSoles(targetCents)}.`,
        en: `The exact amount to build on your tray is ${formatSoles(targetCents)}.`,
      },
      explanation: {
        es: `¡Súper! ${formatSoles(targetCents)} exactos. Dos monedas de S/ 0.50 equivalen a un Sol.`,
        en: `Super! Exactly ${formatSoles(targetCents)}. Two S/ 0.50 coins equal one Sol.`,
      },
    };
  }

  // Grade 5: Decimals in 10-cent multiples
  const centsChoices = [20, 30, 40, 60, 70, 80, 90];
  const cPart = pick(centsChoices, rng);
  const sPart = mode === 'pay_exact' ? randInt(14, 58, rng) : randInt(11, 36, rng);
  const priceCents = sPart * 100 + cPart;
  const paidCents = mode === 'give_change' ? 5000 : undefined;
  const targetCents = mode === 'give_change' ? paidCents! - priceCents : priceCents;

  return {
    id: nextId('bod'),
    grade,
    zoneId: targetZoneId,
    engine: 'bodega',
    interaction: 'drag_drop',
    difficulty,
    mode,
    itemEmoji: item.emoji,
    itemName: item.name,
    priceCents,
    paidCents,
    targetCents,
    allowCents: true,
    capacity: 'estrategias',
    umcFocus: 'fracciones_decimales',
    mineduCode: 'C5-5G-DECIMALES-SOLES',
    prompt:
      mode === 'pay_exact'
        ? {
            es: `La boleta de ${place.es} marca ${formatSoles(priceCents)} por "${item.name.es}". Arrastra el pago exacto con Soles y céntimos.`,
            en: `The receipt at ${place.en} shows ${formatSoles(priceCents)} for "${item.name.en}". Drag the exact payment with Soles & cents.`,
          }
        : {
            es: `En ${place.es}, "${item.name.es}" cuesta ${formatSoles(priceCents)} y pagan con ${formatSoles(paidCents!)}. Calcula y arrastra el vuelto decimal.`,
            en: `At ${place.en}, "${item.name.en}" costs ${formatSoles(priceCents)} and they pay with ${formatSoles(paidCents!)}. Calculate and drag the decimal change.`,
          },
    hint1:
      mode === 'pay_exact'
        ? {
            es: `Separa la parte entera (${formatSoles(sPart * 100)}) y los céntimos (${formatSoles(cPart)}).`,
            en: `Split the whole Soles (${formatSoles(sPart * 100)}) and the cents (${formatSoles(cPart)}).`,
          }
        : {
            es: `Completa primero los céntimos hasta llegar a S/ ${sPart + 1}.00 (faltan ${100 - cPart} céntimos), luego suma hasta S/ 50.`,
            en: `First complete the cents up to S/ ${sPart + 1}.00 (${100 - cPart} cents), then count up to S/ 50.`,
          },
    hint2: {
      es: `El monto exacto en la bandeja debe ser ${formatSoles(targetCents)}.`,
      en: `The exact total on the tray must be ${formatSoles(targetCents)}.`,
    },
    explanation: {
      es: `¡Dominas los decimales! ${formatSoles(targetCents)} exactos.`,
      en: `You mastered decimals! Exactly ${formatSoles(targetCents)}.`,
    },
  };
}

/* ============================================================================
 * 4. MOTOR COCINA LIMEÑA (Fracciones DnD, Balanza, Cuadrícula y Reparto DnD)
 * ========================================================================== */
export function generateFractionMentalChallenge(
  grade: Grade,
  difficulty: 1 | 2 | 3,
  indexInMission: number,
  rng: Rng = Math.random,
  forcedSubmode?: FractionMentalChallenge['submode']
): FractionMentalChallenge {
  if (grade <= 2) {
    const cycle: FractionMentalChallenge['submode'][] = [
      'array_builder',
      'equal_sharing',
      'mental_choice',
      'mental_array',
    ];
    const sub = forcedSubmode || cycle[indexInMission % cycle.length];

    if (sub === 'array_builder') {
      const cols = grade === 1 ? randInt(2, 5, rng) : randInt(3, 7, rng);
      const ans = cols * 2;
      return {
        id: nextId('fm-arr'),
        grade,
        zoneId: 'cocina',
        engine: 'fractions_mental',
        interaction: 'grid_build',
        difficulty,
        submode: 'array_builder',
        arrayRows: 2,
        arrayCols: cols,
        gridMaxRows: 4,
        gridMaxCols: 8,
        arrayEmoji: '🥟',
        numericAnswer: ans,
        capacity: 'comunica',
        umcFocus: 'fracciones_decimales',
        mineduCode: 'C3-2G-DOBLE-GRID',
        prompt: {
          es: `Prepara el DOBLE de ${cols} empanadas: arma en la bandeja 2 filas de ${cols} empanadas.`,
          en: `Bake DOUBLE ${cols} empanadas: build 2 rows of ${cols} empanadas on the baking tray.`,
        },
        hint1: {
          es: `El doble de ${cols} se ve como 2 filas con ${cols} empanadas en cada fila.`,
          en: `Double ${cols} looks like 2 rows with ${cols} empanadas in each row.`,
        },
        hint2: {
          es: `Arrastra o toca hasta marcar 2 × ${cols} (${ans} empanadas en total).`,
          en: `Drag or tap to build 2 × ${cols} (${ans} empanadas in total).`,
        },
        explanation: {
          es: `¡Riquísimo! 2 filas de ${cols} forman el doble: ${cols} + ${cols} = ${ans}.`,
          en: `Yummy! 2 rows of ${cols} make double: ${cols} + ${cols} = ${ans}.`,
        },
      };
    }

    if (sub === 'equal_sharing') {
      const half = randInt(3, 7, rng);
      const total = half * 2;
      return {
        id: nextId('fm-sh'),
        grade,
        zoneId: 'cocina',
        engine: 'fractions_mental',
        interaction: 'drag_drop',
        difficulty,
        submode: 'equal_sharing',
        sharingTotal: total,
        sharingGroups: 2,
        sharingEmoji: '🍩',
        sharingGroupLabel: { es: 'Plato', en: 'Plate' },
        numericAnswer: half,
        capacity: 'comunica',
        umcFocus: 'fracciones_decimales',
        mineduCode: 'C3-2G-MITAD-SHARE',
        prompt: {
          es: `Hay ${total} picarones recién hechos. Arrástralos en partes iguales entre los 2 platos para hallar la MITAD.`,
          en: `There are ${total} fresh picarones. Drag them equally onto the 2 plates to find HALF.`,
        },
        hint1: {
          es: `Reparte uno para el plato 1 y uno para el plato 2 hasta que no sobre ninguno.`,
          en: `Place one on plate 1 and one on plate 2 until none are left.`,
        },
        hint2: {
          es: `La mitad de ${total} es ${half}: cada plato debe tener ${half} picarones.`,
          en: `Half of ${total} is ${half}: each plate should have ${half} picarones.`,
        },
        explanation: {
          es: `¡Perfecto! Repartiste ${total} en 2 platos iguales: la mitad es ${half}.`,
          en: `Perfect! You shared ${total} equally onto 2 plates: half is ${half}.`,
        },
      };
    }

    if (sub === 'mental_array') {
      const isDouble = rng() > 0.5;
      const base = isDouble ? randInt(4, 12, rng) : randInt(3, 10, rng) * 2;
      const ans = isDouble ? base * 2 : base / 2;
      return {
        id: nextId('fm'),
        grade,
        zoneId: 'cocina',
        engine: 'fractions_mental',
        interaction: 'keypad',
        difficulty,
        submode: 'mental_array',
        arrayRows: 2,
        arrayCols: isDouble ? base : ans,
        arrayEmoji: isDouble ? '🥟' : '🍩',
        numericAnswer: ans,
        numericOptions: makeUniqueOptions(ans, [base + 2, isDouble ? base + 1 : base - 2, ans + 4], rng),
        capacity: 'comunica',
        umcFocus: 'fracciones_decimales',
        mineduCode: 'C3-2G-DOBLE-MITAD',
        prompt: isDouble
          ? {
              es: `En una bandeja hay ${base} empanadas. ¿Cuánto es el DOBLE de ${base}?`,
              en: `One tray has ${base} empanadas. What is DOUBLE ${base}?`,
            }
          : {
              es: `El chef preparó ${base} picarones y puso la MITAD en cada plato. ¿Cuánto es la mitad de ${base}?`,
              en: `The chef made ${base} picarones and put HALF on each plate. What is half of ${base}?`,
            },
        hint1: isDouble
          ? {
              es: `El doble significa sumar el número consigo mismo: ${base} + ${base}.`,
              en: `Double means adding the number to itself: ${base} + ${base}.`,
            }
          : {
              es: `La mitad es repartir ${base} en 2 filas iguales y contar solo una fila.`,
              en: `Half means splitting ${base} into 2 equal rows and counting just one row.`,
            },
        hint2: {
          es: `Cuenta las figuras en el dibujo de la cocina para comprobar: la respuesta es ${ans}.`,
          en: `Count the snacks in the kitchen visual to check: the answer is ${ans}.`,
        },
        explanation: isDouble
          ? {
              es: `¡Riquísimo! El doble de ${base} es ${base} + ${base} = ${ans}.`,
              en: `Yummy! Double ${base} is ${base} + ${base} = ${ans}.`,
            }
          : {
              es: `¡Perfecto! La mitad de ${base} es ${ans} porque ${ans} + ${ans} = ${base}.`,
              en: `Perfect! Half of ${base} is ${ans} because ${ans} + ${ans} = ${base}.`,
            },
      };
    }

    // Mental calculation making a friendly ten (Keypad)
    const a = pick([19, 28, 29, 38, 39, 48], rng);
    const b = randInt(5, 16, rng);
    const ans = a + b;
    const roundTen = Math.ceil(a / 10) * 10;
    const borrow = roundTen - a;
    return {
      id: nextId('fm'),
      grade,
      zoneId: 'cocina',
      engine: 'fractions_mental',
      interaction: 'keypad',
      difficulty,
      submode: 'mental_choice',
      equationDisplay: `${a} + ${b} = ?`,
      numericAnswer: ans,
      numericOptions: makeUniqueOptions(ans, [ans - 1, ans + 1, ans + 10], rng),
      capacity: 'estrategias',
      umcFocus: 'canje',
      mineduCode: 'C3-2G-MENTAL-DEC',
      prompt: {
        es: `Cálculo mental en la cocina: suma rápido ${a} + ${b} completando la decena.`,
        en: `Kitchen mental math: quickly add ${a} + ${b} by making a friendly ten.`,
      },
      hint1: {
        es: `${a} está cerquita de ${roundTen}. Pide ${borrow} prestado al ${b}.`,
        en: `${a} is super close to ${roundTen}. Move ${borrow} from ${b} over to ${a}.`,
      },
      hint2: {
        es: `Así se convierte en ${roundTen} + ${b - borrow} = ${ans}.`,
        en: `Now it becomes ${roundTen} + ${b - borrow} = ${ans}.`,
      },
      explanation: {
        es: `¡Qué rápido! ${a} + ${b} = ${roundTen} + ${b - borrow} = ${ans}.`,
        en: `So fast! ${a} + ${b} = ${roundTen} + ${b - borrow} = ${ans}.`,
      },
    };
  }

  if (grade === 3) {
    const cycle: FractionMentalChallenge['submode'][] = [
      'array_builder',
      'equal_sharing',
      'mental_choice',
      'mental_array',
    ];
    const sub = forcedSubmode || cycle[indexInMission % cycle.length];

    if (sub === 'array_builder') {
      const rows = randInt(3, 5, rng);
      const cols = randInt(3, 7, rng);
      const ans = rows * cols;
      return {
        id: nextId('fm-arr'),
        grade,
        zoneId: 'cocina',
        engine: 'fractions_mental',
        interaction: 'grid_build',
        difficulty,
        submode: 'array_builder',
        arrayRows: rows,
        arrayCols: cols,
        gridMaxRows: 6,
        gridMaxCols: 8,
        arrayEmoji: '🧁',
        numericAnswer: ans,
        capacity: 'comunica',
        umcFocus: 'fracciones_decimales',
        mineduCode: 'C4-3G-MULT-GRID',
        prompt: {
          es: `Arma en la bandeja del horno un arreglo de ${rows} filas con ${cols} alfajores en cada fila (${rows} × ${cols}).`,
          en: `Build an oven tray array with ${rows} rows of ${cols} alfajores each (${rows} × ${cols}).`,
        },
        hint1: {
          es: `Selecciona ${rows} filas hacia abajo y ${cols} columnas hacia la derecha.`,
          en: `Select ${rows} rows down and ${cols} columns across.`,
        },
        hint2: {
          es: `Un rectángulo de ${rows} × ${cols} tiene ${ans} alfajores en total.`,
          en: `A ${rows} × ${cols} rectangle has ${ans} alfajores in total.`,
        },
        explanation: {
          es: `¡Chef estrella! ${rows} × ${cols} = ${ans} alfajores ordenados en rectángulo.`,
          en: `Star chef! ${rows} × ${cols} = ${ans} alfajores arranged in a rectangle.`,
        },
      };
    }

    if (sub === 'equal_sharing') {
      const groups = pick([3, 4], rng);
      const each = randInt(3, 5, rng);
      const total = groups * each;
      return {
        id: nextId('fm-sh'),
        grade,
        zoneId: 'cocina',
        engine: 'fractions_mental',
        interaction: 'drag_drop',
        difficulty,
        submode: 'equal_sharing',
        sharingTotal: total,
        sharingGroups: groups,
        sharingEmoji: '🥟',
        sharingGroupLabel: { es: 'Mesa', en: 'Table' },
        numericAnswer: each,
        capacity: 'estrategias',
        umcFocus: 'fracciones_decimales',
        mineduCode: 'C4-3G-DIV-SHARE',
        prompt: {
          es: `Reparte ${total} empanadas en partes iguales entre ${groups} mesas (${total} ÷ ${groups}) arrastrándolas.`,
          en: `Share ${total} empanadas equally among ${groups} tables (${total} ÷ ${groups}) by dragging them.`,
        },
        hint1: {
          es: `Entrega una empanada a cada mesa por turnos hasta repartir todas.`,
          en: `Deal one empanada to each table in turns until none are left.`,
        },
        hint2: {
          es: `Como ${groups} × ${each} = ${total}, cada mesa recibe exactamente ${each}.`,
          en: `Since ${groups} × ${each} = ${total}, each table gets exactly ${each}.`,
        },
        explanation: {
          es: `¡Reparto exacto! ${total} ÷ ${groups} = ${each} empanadas por mesa.`,
          en: `Exact sharing! ${total} ÷ ${groups} = ${each} empanadas per table.`,
        },
      };
    }

    if (sub === 'mental_array') {
      const rows = randInt(3, 6, rng);
      const cols = randInt(3, 8, rng);
      const ans = rows * cols;
      return {
        id: nextId('fm'),
        grade,
        zoneId: 'cocina',
        engine: 'fractions_mental',
        interaction: 'keypad',
        difficulty,
        submode: 'mental_array',
        arrayRows: rows,
        arrayCols: cols,
        arrayEmoji: '🧁',
        numericAnswer: ans,
        numericOptions: makeUniqueOptions(ans, [rows + cols, ans + cols, ans - rows], rng),
        capacity: 'comunica',
        umcFocus: 'fracciones_decimales',
        mineduCode: 'C4-3G-MULT-ARRAY',
        prompt: {
          es: `El horno tiene ${rows} filas con ${cols} alfajores en cada fila. ¿Cuántos hay en total (${rows} × ${cols})?`,
          en: `The oven tray has ${rows} rows with ${cols} alfajores in each row. How many in total (${rows} × ${cols})?`,
        },
        hint1: {
          es: `Suma ${cols} repetido ${rows} veces, o cuenta de ${cols} en ${cols}.`,
          en: `Add ${cols} repeated ${rows} times, or skip-count by ${cols}.`,
        },
        hint2: {
          es: `Recuerda la propiedad conmutativa: ${rows} × ${cols} es igual a ${cols} × ${rows} = ${ans}.`,
          en: `Remember the commutative property: ${rows} × ${cols} equals ${cols} × ${rows} = ${ans}.`,
        },
        explanation: {
          es: `¡Excelente! ${rows} × ${cols} = ${ans} alfajores.`,
          en: `Excellent! ${rows} × ${cols} = ${ans} alfajores.`,
        },
      };
    }

    const divisor = randInt(3, 8, rng);
    const quotient = randInt(3, 9, rng);
    const dividend = divisor * quotient;
    return {
      id: nextId('fm'),
      grade,
      zoneId: 'cocina',
      engine: 'fractions_mental',
      interaction: 'keypad',
      difficulty,
      submode: 'mental_choice',
      equationDisplay: `${dividend} ÷ ${divisor} = ?`,
      numericAnswer: quotient,
      numericOptions: makeUniqueOptions(quotient, [quotient + 1, quotient - 1, divisor], rng),
      capacity: 'estrategias',
      umcFocus: 'fracciones_decimales',
      mineduCode: 'C4-3G-DIV-EXACTA',
      prompt: {
        es: `Repartimos ${dividend} causas limeñas en partes iguales entre ${divisor} mesas. ¿Cuántas recibe cada mesa?`,
        en: `We share ${dividend} mini causas equally among ${divisor} tables. How many does each table get?`,
      },
      hint1: {
        es: `Piensa al revés con la multiplicación: ¿qué número multiplicado por ${divisor} da ${dividend}?`,
        en: `Think backwards with multiplication: what number times ${divisor} equals ${dividend}?`,
      },
      hint2: {
        es: `Prueba: ${divisor} × ${quotient} = ${dividend}.`,
        en: `Check: ${divisor} × ${quotient} = ${dividend}.`,
      },
      explanation: {
        es: `¡Exacto! ${dividend} ÷ ${divisor} = ${quotient} porque ${divisor} × ${quotient} = ${dividend}.`,
        en: `Exact! ${dividend} ÷ ${divisor} = ${quotient} because ${divisor} × ${quotient} = ${dividend}.`,
      },
    };
  }

  if (grade === 4) {
    const sub =
      forcedSubmode || (indexInMission % 2 === 0 ? 'fraction_build' : 'fraction_compare');

    if (sub === 'fraction_build') {
      const pairs: Array<[number, number]> = [
        [1, 2],
        [3, 4],
        [2, 3],
        [2, 5],
        [4, 5],
        [3, 6],
        [5, 6],
        [5, 8],
        [3, 8],
        [7, 8],
      ];
      const [num, den] = pick(pairs, rng);
      return {
        id: nextId('fm'),
        grade,
        zoneId: 'cocina',
        engine: 'fractions_mental',
        interaction: 'drag_drop',
        difficulty,
        submode: 'fraction_build',
        targetFraction: { numerator: num, denominator: den },
        capacity: 'comunica',
        umcFocus: 'fracciones_decimales',
        mineduCode: 'C4-4G-FRAC-PARTE',
        prompt: {
          es: `Sirve ${num}/${den} de una causa limeña. Arrastra las porciones al plato hasta completar ${num}/${den}.`,
          en: `Serve ${num}/${den} of a Peruvian causa pie. Drag slices onto the plate to make ${num}/${den}.`,
        },
        hint1: {
          es: `El denominador (${den}) indica en cuántas partes iguales está dividida la unidad. El numerador (${num}) dice cuántas colocar.`,
          en: `The denominator (${den}) tells total equal parts. The numerator (${num}) tells how many slices to place.`,
        },
        hint2: {
          es: `Coloca exactamente ${num} de las ${den} porciones iguales.`,
          en: `Place exactly ${num} out of the ${den} equal slices.`,
        },
        explanation: {
          es: `¡Delicioso! Armaste ${num} de ${den} partes iguales, que es ${num}/${den}.`,
          en: `Delicious! You placed ${num} of ${den} equal parts, which is ${num}/${den}.`,
        },
      };
    }

    const comparisons: Array<{
      l: [number, number];
      r: [number, number];
      ans: 'left' | 'right' | 'equal';
    }> = [
      { l: [1, 2], r: [1, 4], ans: 'left' },
      { l: [1, 6], r: [1, 3], ans: 'right' },
      { l: [2, 4], r: [1, 2], ans: 'equal' },
      { l: [1, 8], r: [1, 4], ans: 'right' },
      { l: [3, 4], r: [2, 4], ans: 'left' },
      { l: [2, 6], r: [1, 3], ans: 'equal' },
      { l: [3, 6], r: [2, 4], ans: 'equal' },
      { l: [3, 8], r: [1, 2], ans: 'right' },
    ];
    const item = pick(comparisons, rng);
    const [ln, ld] = item.l;
    const [rn, rd] = item.r;
    return {
      id: nextId('fm'),
      grade,
      zoneId: 'cocina',
      engine: 'fractions_mental',
      interaction: 'balance',
      difficulty,
      submode: 'fraction_compare',
      compareLeft: { numerator: ln, denominator: ld },
      compareRight: { numerator: rn, denominator: rd },
      compareAnswer: item.ans,
      capacity: 'argumenta',
      umcFocus: 'fracciones_decimales',
      mineduCode: 'C4-4G-FRAC-COMP',
      prompt: {
        es: `Compara las barras del mismo tamaño y arrastra >, = o < entre ${ln}/${ld} y ${rn}/${rd}.`,
        en: `Compare both same-size bars and drag >, =, or < between ${ln}/${ld} and ${rn}/${rd}.`,
      },
      hint1: {
        es: `¡Ojo! Un denominador más grande significa cortar la unidad en pedazos MÁS pequeños.`,
        en: `Watch out! A bigger denominator means cutting the whole into SMALLER pieces.`,
      },
      hint2: {
        es: `Compara el largo total pintado en ambas barras, no solo el número de abajo.`,
        en: `Compare the total shaded length of both bars, not just the bottom number.`,
      },
      explanation:
        item.ans === 'equal'
          ? {
              es: `¡Son equivalentes! ${ln}/${ld} y ${rn}/${rd} cubren exactamente la misma parte de la unidad.`,
              en: `They are equivalent! ${ln}/${ld} and ${rn}/${rd} cover the exact same amount of the whole.`,
            }
          : {
              es: `¡Excelente razonamiento! ${item.ans === 'left' ? `${ln}/${ld}` : `${rn}/${rd}`} cubre una porción más grande de la unidad.`,
              en: `Great reasoning! ${item.ans === 'left' ? `${ln}/${ld}` : `${rn}/${rd}`} covers a larger portion of the whole.`,
            },
    };
  }

  // Grade 5: Homogeneous fraction addition (drag slices on pre-shaded plate), fraction scale, multiples/primes
  const cycle5: FractionMentalChallenge['submode'][] = [
    'fraction_build',
    'fraction_compare',
    'mental_choice',
  ];
  const sub = forcedSubmode || cycle5[indexInMission % cycle5.length];

  if (sub === 'fraction_build') {
    const den = pick([6, 8, 10], rng);
    const a = randInt(1, Math.floor(den / 2) - 1, rng);
    const b = randInt(1, den - a - 1, rng);
    const sum = a + b;
    return {
      id: nextId('fm'),
      grade,
      zoneId: 'cocina',
      engine: 'fractions_mental',
      interaction: 'drag_drop',
      difficulty,
      submode: 'fraction_build',
      targetFraction: { numerator: sum, denominator: den },
      initialShaded: a,
      capacity: 'estrategias',
      umcFocus: 'fracciones_decimales',
      mineduCode: 'C5-5G-FRAC-ADD',
      prompt: {
        es: `Ya tienes ${a}/${den} de torta (azul). Arrastra ${b}/${den} más para representar ${a}/${den} + ${b}/${den}.`,
        en: `You already have ${a}/${den} of a cake (blue). Drag ${b}/${den} more to show ${a}/${den} + ${b}/${den}.`,
      },
      hint1: {
        es: `Como tienen el mismo denominador (${den}), solo sumas los numeradores (${a} + ${b}).`,
        en: `Since they share the same denominator (${den}), just add the numerators (${a} + ${b}).`,
      },
      hint2: {
        es: `${a} + ${b} = ${sum}, así que el plato debe tener ${sum}/${den} en total.`,
        en: `${a} + ${b} = ${sum}, so the plate should have ${sum}/${den} in total.`,
      },
      explanation: {
        es: `¡Exacto! ${a}/${den} + ${b}/${den} = ${sum}/${den}.`,
        en: `Exact! ${a}/${den} + ${b}/${den} = ${sum}/${den}.`,
      },
    };
  }

  if (sub === 'fraction_compare') {
    const comps: Array<{ l: [number, number]; r: [number, number]; ans: 'left' | 'right' | 'equal' }> = [
      { l: [2, 3], r: [4, 6], ans: 'equal' },
      { l: [3, 4], r: [6, 8], ans: 'equal' },
      { l: [3, 5], r: [4, 8], ans: 'left' },
      { l: [2, 5], r: [3, 6], ans: 'right' },
      { l: [5, 6], r: [3, 4], ans: 'left' },
      { l: [2, 8], r: [1, 4], ans: 'equal' },
    ];
    const c = pick(comps, rng);
    return {
      id: nextId('fm'),
      grade,
      zoneId: 'cocina',
      engine: 'fractions_mental',
      interaction: 'balance',
      difficulty,
      submode: 'fraction_compare',
      compareLeft: { numerator: c.l[0], denominator: c.l[1] },
      compareRight: { numerator: c.r[0], denominator: c.r[1] },
      compareAnswer: c.ans,
      capacity: 'argumenta',
      umcFocus: 'fracciones_decimales',
      mineduCode: 'C5-5G-FRAC-EQUIV',
      prompt: {
        es: `Arrastra >, = o < a la balanza para comparar ${c.l[0]}/${c.l[1]} y ${c.r[0]}/${c.r[1]}.`,
        en: `Drag >, =, or < onto the scale to compare ${c.l[0]}/${c.l[1]} and ${c.r[0]}/${c.r[1]}.`,
      },
      hint1: {
        es: `Si multiplicas numerador y denominador por el mismo número, obtienes una fracción equivalente.`,
        en: `Multiplying both numerator and denominator by the same number makes an equivalent fraction.`,
      },
      hint2: {
        es: `Observa qué parte de la barra completa ocupa cada fracción.`,
        en: `Check how much of the whole bar each fraction covers.`,
      },
      explanation:
        c.ans === 'equal'
          ? {
              es: `¡Correcto! ${c.l[0]}/${c.l[1]} = ${c.r[0]}/${c.r[1]} son fracciones equivalentes.`,
              en: `Correct! ${c.l[0]}/${c.l[1]} = ${c.r[0]}/${c.r[1]} are equivalent fractions.`,
            }
          : {
              es: `¡Muy bien! ${c.ans === 'left' ? `${c.l[0]}/${c.l[1]}` : `${c.r[0]}/${c.r[1]}`} representa una mayor cantidad.`,
              en: `Well done! ${c.ans === 'left' ? `${c.l[0]}/${c.l[1]}` : `${c.r[0]}/${c.r[1]}`} represents a greater amount.`,
            },
    };
  }

  // Prime / Multiples quick challenge (choice)
  const primeQuestion = rng() > 0.5;
  if (primeQuestion) {
    const prime = pick([11, 13, 17, 19, 23, 29], rng);
    const composites = shuffle([12, 14, 15, 16, 18, 20, 21, 24, 25, 27], rng).slice(0, 3);
    const opts = shuffle([prime, ...composites], rng);
    return {
      id: nextId('fm'),
      grade,
      zoneId: 'cocina',
      engine: 'fractions_mental',
      interaction: 'choice',
      difficulty,
      submode: 'mental_choice',
      equationDisplay: '?',
      numericAnswer: prime,
      numericOptions: opts,
      capacity: 'comunica',
      umcFocus: 'fracciones_decimales',
      mineduCode: 'C5-5G-PRIMOS',
      prompt: {
        es: '¿Cuál de estos números es un NÚMERO PRIMO (solo tiene 2 divisores: el 1 y sí mismo)?',
        en: 'Which of these is a PRIME NUMBER (only has 2 factors: 1 and itself)?',
      },
      hint1: {
        es: 'Descarta los números pares mayores que 2 y los que están en la tabla del 3 o del 5.',
        en: 'Rule out even numbers bigger than 2 and numbers in the 3 or 5 times tables.',
      },
      hint2: {
        es: `Prueba dividir cada opción entre 2, 3 o 5. El único que no se deja dividir exacto es ${prime}.`,
        en: `Try dividing each option by 2, 3, or 5. The only one that can't be divided evenly is ${prime}.`,
      },
      explanation: {
        es: `¡Genio numérico! ${prime} es primo porque sus únicos divisores son 1 y ${prime}.`,
        en: `Number genius! ${prime} is prime because its only factors are 1 and ${prime}.`,
      },
    };
  }

  const factor = pick([6, 7, 8, 9], rng);
  const multAns = factor * randInt(4, 9, rng);
  const nonMultiples = [multAns + 1, multAns + 2, multAns - 1];
  return {
    id: nextId('fm'),
    grade,
    zoneId: 'cocina',
    engine: 'fractions_mental',
    interaction: 'choice',
    difficulty,
    submode: 'mental_choice',
    equationDisplay: `M(${factor})`,
    numericAnswer: multAns,
    numericOptions: makeUniqueOptions(multAns, nonMultiples, rng),
    capacity: 'argumenta',
    umcFocus: 'fracciones_decimales',
    mineduCode: 'C5-5G-MULTIPLOS',
    prompt: {
      es: `El chef empaqueta galletas exactamente de ${factor} en ${factor}. ¿Cuál de estas cantidades es un MÚLTIPLO de ${factor}?`,
      en: `The chef packs cookies strictly in groups of ${factor}. Which of these amounts is a MULTIPLE of ${factor}?`,
    },
    hint1: {
      es: `Un múltiplo de ${factor} se obtiene multiplicando ${factor} por un número natural (sin que sobre nada).`,
      en: `A multiple of ${factor} comes from multiplying ${factor} by a whole number with zero remainder.`,
    },
    hint2: {
      es: `Recuerda la tabla del ${factor}: ${factor} × ${multAns / factor} = ${multAns}.`,
      en: `Check the ${factor} times table: ${factor} × ${multAns / factor} = ${multAns}.`,
    },
    explanation: {
      es: `¡Correcto! ${multAns} es múltiplo de ${factor} (${factor} × ${multAns / factor} = ${multAns}).`,
      en: `Correct! ${multAns} is a multiple of ${factor} (${factor} × ${multAns / factor} = ${multAns}).`,
    },
  };
}

/* ============================================================================
 * 5. MOTOR MATIFIC LAB (Recta Numérica, Balanza Física y Clasificación DnD)
 * ========================================================================== */
export function generateMatificLabChallenge(
  zoneId: ZoneId,
  grade: Grade,
  difficulty: 1 | 2 | 3,
  submode: MatificLabChallenge['submode'],
  rng: Rng = Math.random
): MatificLabChallenge {
  const markerByZone: Record<ZoneId, string> = {
    metropolitano: '🚌',
    bodega: '🪙',
    parque: '🦁',
    cocina: '🥧',
    arenales: '🎮',
    jockey: '🛍️',
    larcomar: '🌊',
    pentagonito: '🏃',
    elpolo: '🏬',
    inverso: '🕹️',
    funjungle: '🌴',
    eureka: '🎢',
  };

  /* --------------------------------------------------------------------------
   * A) INTERACTIVE NUMBER LINE (MINEDU grade-specific: naturals -> fractions -> decimals)
   * ------------------------------------------------------------------------ */
  if (submode === 'number_line') {
    if (grade <= 2) {
      // Jumps on 0..50 (G1) or 0..100 (G2) line (+10, +1, -1) for natural addition/subtraction
      const isAdd = rng() > 0.35;
      const lineMax = grade === 1 ? 50 : 100;
      const start =
        grade === 1
          ? isAdd
            ? randInt(5, 25, rng)
            : randInt(18, 42, rng)
          : isAdd
            ? randInt(12, 55, rng)
            : randInt(42, 88, rng);
      const delta =
        grade === 1
          ? isAdd
            ? randInt(4, Math.min(18, lineMax - 3 - start), rng)
            : randInt(4, Math.min(14, start - 3), rng)
          : isAdd
            ? randInt(11, Math.min(34, 95 - start), rng)
            : randInt(11, Math.min(32, start - 5), rng);
      const target = isAdd ? start + delta : start - delta;
      return {
        id: nextId('ml-nl'),
        grade,
        zoneId,
        engine: 'matific_lab',
        interaction: 'number_line',
        difficulty,
        submode: 'number_line',
        lineMin: 0,
        lineMax,
        lineStep: 1,
        lineStart: start,
        lineTarget: target,
        lineFormat: 'integer',
        lineJumpButtons: [-10, -1, 1, 10],
        lineMarkerEmoji: markerByZone[zoneId],
        capacity: 'estrategias',
        umcFocus: 'canje',
        mineduCode: `C3-${grade}G-RECTA-SALTO`,
        prompt: isAdd
          ? {
              es: `El marcador parte en ${start}. Avanza ${delta} lugares en la recta numérica (${start} + ${delta}).`,
              en: `The marker starts at ${start}. Jump forward ${delta} spaces on the number line (${start} + ${delta}).`,
            }
          : {
              es: `El marcador parte en ${start}. Retrocede ${delta} lugares en la recta numérica (${start} − ${delta}).`,
              en: `The marker starts at ${start}. Jump back ${delta} spaces on the number line (${start} − ${delta}).`,
            },
        hint1: {
          es: `Da primero saltos de ${isAdd ? '+10' : '−10'} (${Math.floor(delta / 10)} veces) y luego saltos de ${isAdd ? '+1' : '−1'}.`,
          en: `First jump by ${isAdd ? '+10' : '−10'} (${Math.floor(delta / 10)} times), then by ${isAdd ? '+1' : '−1'}.`,
        },
        hint2: {
          es: `Debes detenerte exactamente en el número ${target}.`,
          en: `Land right on the number ${target}.`,
        },
        explanation: {
          es: `¡Excelente salto! ${start} ${isAdd ? '+' : '−'} ${delta} = ${target}.`,
          en: `Awesome jump! ${start} ${isAdd ? '+' : '−'} ${delta} = ${target}.`,
        },
      };
    }

    if (grade === 3) {
      // Hundreds & tens jumps on a 100-span window (e.g., 100..200 or 200..300)
      const baseHundred = pick([100, 200, 300], rng);
      const startOffset = randInt(10, 45, rng);
      const addVal = randInt(15, 45, rng);
      const start = baseHundred + startOffset;
      const target = start + addVal;
      return {
        id: nextId('ml-nl'),
        grade,
        zoneId,
        engine: 'matific_lab',
        interaction: 'number_line',
        difficulty,
        submode: 'number_line',
        lineMin: baseHundred,
        lineMax: baseHundred + 100,
        lineStep: 1,
        lineStart: start,
        lineTarget: target,
        lineFormat: 'integer',
        lineJumpButtons: [-10, -5, 5, 10, 1],
        lineMarkerEmoji: markerByZone[zoneId],
        capacity: 'estrategias',
        umcFocus: 'valor_posicional',
        mineduCode: 'C4-3G-RECTA-CENT',
        prompt: {
          es: `Parte desde ${start} y avanza ${addVal} en la recta numérica para hallar ${start} + ${addVal}.`,
          en: `Start at ${start} and jump forward ${addVal} on the number line to find ${start} + ${addVal}.`,
        },
        hint1: {
          es: `Usa saltos de +10 (${Math.floor(addVal / 10)} veces) y completa las unidades (${addVal % 10}).`,
          en: `Use +10 jumps (${Math.floor(addVal / 10)} times) and finish the ones (${addVal % 10}).`,
        },
        hint2: {
          es: `${start} + ${addVal} cae exactamente en ${target}.`,
          en: `${start} + ${addVal} lands right on ${target}.`,
        },
        explanation: {
          es: `¡Brillante! ${start} + ${addVal} = ${target} en la recta numérica.`,
          en: `Brilliant! ${start} + ${addVal} = ${target} on the number line.`,
        },
      };
    }

    if (grade === 4) {
      // Fractions on 0..1 number line (MINEDU 4th grade core!)
      const denom = pick([4, 5, 6, 8], rng);
      const num = randInt(1, denom - 1, rng);
      return {
        id: nextId('ml-nl'),
        grade,
        zoneId,
        engine: 'matific_lab',
        interaction: 'number_line',
        difficulty,
        submode: 'number_line',
        lineMin: 0,
        lineMax: denom,
        lineStep: 1,
        lineStart: 0,
        lineTarget: num,
        lineFormat: 'fraction',
        lineDenominator: denom,
        lineMarkerEmoji: markerByZone[zoneId],
        capacity: 'comunica',
        umcFocus: 'fracciones_decimales',
        mineduCode: 'C4-4G-RECTA-FRAC',
        prompt: {
          es: `La recta de 0 a 1 está dividida en ${denom} partes iguales. Arrastra el marcador hasta ubicar ${num}/${denom}.`,
          en: `The number line from 0 to 1 is split into ${denom} equal parts. Drag the marker to locate ${num}/${denom}.`,
        },
        hint1: {
          es: `Cada marca desde el 0 avanza exactamente 1/${denom}.`,
          en: `Each tick mark from 0 moves forward by 1/${denom}.`,
        },
        hint2: {
          es: `Cuenta ${num} espacios iguales desde el 0 para llegar a ${num}/${denom}.`,
          en: `Count ${num} equal steps from 0 to reach ${num}/${denom}.`,
        },
        explanation: {
          es: `¡Exacto! ${num}/${denom} se ubica a ${num} de ${denom} partes iguales entre 0 y 1.`,
          en: `Exact! ${num}/${denom} sits at ${num} out of ${denom} equal steps between 0 and 1.`,
        },
      };
    }

    // Grade 5: Decimals on 0.0..2.0 number line (in tenths)
    const targetTenths = pick([3, 5, 7, 8, 12, 14, 15, 16, 18], rng);
    const decStr = (targetTenths / 10).toFixed(1);
    return {
      id: nextId('ml-nl'),
      grade,
      zoneId,
      engine: 'matific_lab',
      interaction: 'number_line',
      difficulty,
      submode: 'number_line',
      lineMin: 0,
      lineMax: 20,
      lineStep: 1,
      lineStart: 0,
      lineTarget: targetTenths,
      lineFormat: 'decimal',
      lineJumpButtons: [-5, -1, 1, 5],
      lineMarkerEmoji: markerByZone[zoneId],
      capacity: 'comunica',
      umcFocus: 'fracciones_decimales',
      mineduCode: 'C5-5G-RECTA-DEC',
      prompt: {
        es: `Arrastra el marcador sobre la recta numérica (de décimo en décimo) hasta ubicar el decimal ${decStr}.`,
        en: `Drag the marker along the number line (by tenths) to locate the decimal ${decStr}.`,
      },
      hint1: {
        es: `Entre 0.0 y 1.0 hay 10 décimos (0.1 cada marca).`,
        en: `Between 0.0 and 1.0 there are 10 tenths (0.1 per tick).`,
      },
      hint2: {
        es: `${decStr} está en la marca número ${targetTenths} desde 0.0.`,
        en: `${decStr} is at tick #${targetTenths} from 0.0.`,
      },
      explanation: {
        es: `¡Muy bien! Ubicaste ${decStr} con precisión en la recta decimal.`,
        en: `Well done! You placed ${decStr} accurately on the decimal number line.`,
      },
    };
  }

  /* --------------------------------------------------------------------------
   * B) ANIMATED PHYSICS BALANCE SCALE (Equivalences: sums, Soles, fractions)
   * ------------------------------------------------------------------------ */
  if (submode === 'balance_scale') {
    const isMoneyZone =
      zoneId === 'bodega' ||
      zoneId === 'jockey' ||
      zoneId === 'arenales' ||
      zoneId === 'larcomar' ||
      zoneId === 'elpolo' ||
      zoneId === 'inverso';

    if (isMoneyZone && grade >= 4) {
      // Balance Soles & cents equivalence (4th: .50, 5th: .20/.30/.70/.80)
      const sPart = randInt(4, 14, rng);
      const cPart = grade === 4 ? 50 : pick([20, 30, 60, 70, 80], rng);
      const targetCents = sPart * 100 + cPart;
      const weights: BalanceWeightChip[] = [
        { id: 'w10', label: 'S/ 10', value: 1000 },
        { id: 'w5', label: 'S/ 5', value: 500 },
        { id: 'w2', label: 'S/ 2', value: 200 },
        { id: 'w1', label: 'S/ 1', value: 100 },
        { id: 'w50c', label: '50c', value: 50 },
        { id: 'w20c', label: '20c', value: 20 },
        { id: 'w10c', label: '10c', value: 10 },
      ];
      return {
        id: nextId('ml-bal'),
        grade,
        zoneId,
        engine: 'matific_lab',
        interaction: 'balance',
        difficulty,
        submode: 'balance_scale',
        balanceLeftLabel: formatSoles(targetCents),
        balanceTargetValue: targetCents,
        balanceFormat: 'soles',
        balanceWeights: weights,
        capacity: 'estrategias',
        umcFocus: 'fracciones_decimales',
        mineduCode: grade === 4 ? 'C4-4G-BAL-SOLES' : `C5-${grade}G-BAL-DEC`,
        prompt: {
          es: `Equilibra la balanza de pagos: arrastra monedas y billetes al platillo derecho hasta igualar ${formatSoles(targetCents)}.`,
          en: `Balance the payment scale: drag coins and bills onto the right pan to match ${formatSoles(targetCents)}.`,
        },
        hint1: {
          es: `Iguala primero los Soles enteros (${formatSoles(sPart * 100)}) y luego agrega ${cPart} céntimos.`,
          en: `Match the whole Soles (${formatSoles(sPart * 100)}) first, then add ${cPart} cents.`,
        },
        hint2: {
          es: `Cuando ambos platillos valgan ${formatSoles(targetCents)}, la balanza quedará horizontal.`,
          en: `When both pans equal ${formatSoles(targetCents)}, the beam becomes level.`,
        },
        explanation: {
          es: `¡Equilibrio perfecto! Armaste exactamente ${formatSoles(targetCents)}.`,
          en: `Perfect balance! You built exactly ${formatSoles(targetCents)}.`,
        },
      };
    }

    if (
      grade >= 4 &&
      (zoneId === 'cocina' ||
        zoneId === 'jockey' ||
        zoneId === 'elpolo' ||
        zoneId === 'funjungle' ||
        zoneId === 'eureka')
    ) {
      // Fraction equivalence balance! e.g., 1/2 = 2/4 or 3/4 = 6/8 or 2/3 = 4/6
      const presets: Array<{
        leftLabel: string;
        denom: number;
        targetUnits: number;
        chips: BalanceWeightChip[];
      }> = [
        {
          leftLabel: '1/2',
          denom: 8,
          targetUnits: 4,
          chips: [
            { id: 'f1', label: '1/4', value: 2 },
            { id: 'f2', label: '1/8', value: 1 },
            { id: 'f3', label: '3/8', value: 3 },
          ],
        },
        {
          leftLabel: '3/4',
          denom: 8,
          targetUnits: 6,
          chips: [
            { id: 'f1', label: '1/2', value: 4 },
            { id: 'f2', label: '1/4', value: 2 },
            { id: 'f3', label: '1/8', value: 1 },
          ],
        },
        {
          leftLabel: '2/3',
          denom: 6,
          targetUnits: 4,
          chips: [
            { id: 'f1', label: '1/3', value: 2 },
            { id: 'f2', label: '1/6', value: 1 },
            { id: 'f3', label: '1/2', value: 3 },
          ],
        },
        {
          leftLabel: '1',
          denom: 4,
          targetUnits: 4,
          chips: [
            { id: 'f1', label: '1/2', value: 2 },
            { id: 'f2', label: '1/4', value: 1 },
            { id: 'f3', label: '3/4', value: 3 },
          ],
        },
      ];
      const p = pick(presets, rng);
      return {
        id: nextId('ml-bal-f'),
        grade,
        zoneId,
        engine: 'matific_lab',
        interaction: 'balance',
        difficulty,
        submode: 'balance_scale',
        balanceLeftLabel: p.leftLabel,
        balanceTargetValue: p.targetUnits,
        balanceFormat: 'fraction',
        balanceDenominator: p.denom,
        balanceWeights: p.chips,
        capacity: 'argumenta',
        umcFocus: 'fracciones_decimales',
        mineduCode: grade === 4 ? 'C4-4G-BAL-FRAC' : `C5-${grade}G-BAL-FRAC`,
        prompt: {
          es: `¡Equilibra la balanza de fracciones! Arrastra fichas fraccionarias al platillo derecho para igualar ${p.leftLabel}.`,
          en: `Balance the fraction scale! Drag fraction chips onto the right pan to equal ${p.leftLabel}.`,
        },
        hint1: {
          es: `Recuerda las equivalencias: 1/2 = 2/4 = 4/8 y 1/3 = 2/6.`,
          en: `Remember equivalences: 1/2 = 2/4 = 4/8 and 1/3 = 2/6.`,
        },
        hint2: {
          es: `El platillo izquierdo equivale a ${p.targetUnits}/${p.denom}. Combina fichas hasta igualarlo.`,
          en: `The left pan equals ${p.targetUnits}/${p.denom}. Combine chips to match it.`,
        },
        explanation: {
          es: `¡Equivalencia lograda! Ambos platillos valen ${p.leftLabel} (${p.targetUnits}/${p.denom}).`,
          en: `Equivalence achieved! Both pans equal ${p.leftLabel} (${p.targetUnits}/${p.denom}).`,
        },
      };
    }

    // Numeric expression balance (Grade 2: 2-digit sum; Grade 3: mult/sum; Grade 4-5: larger decomposition)
    let leftLabel: string;
    let targetValue: number;
    let weights: BalanceWeightChip[];

    if (grade <= 2) {
      const a = grade === 1 ? randInt(4, 12, rng) : randInt(12, 28, rng);
      const b = grade === 1 ? randInt(3, 9, rng) : randInt(7, 19, rng);
      targetValue = a + b;
      leftLabel = `${a} + ${b}`;
      weights = [
        { id: 'w20', label: '20', value: 20 },
        { id: 'w10', label: '10', value: 10 },
        { id: 'w5', label: '5', value: 5 },
        { id: 'w2', label: '2', value: 2 },
        { id: 'w1', label: '1', value: 1 },
      ];
    } else if (grade === 3) {
      const useMult = rng() > 0.45;
      if (useMult) {
        const r = randInt(4, 9, rng);
        const c = randInt(3, 8, rng);
        targetValue = r * c;
        leftLabel = `${r} × ${c}`;
      } else {
        const a = randInt(24, 52, rng);
        const b = randInt(16, 39, rng);
        targetValue = a + b;
        leftLabel = `${a} + ${b}`;
      }
      weights = [
        { id: 'w50', label: '50', value: 50 },
        { id: 'w20', label: '20', value: 20 },
        { id: 'w10', label: '10', value: 10 },
        { id: 'w5', label: '5', value: 5 },
        { id: 'w2', label: '2', value: 2 },
        { id: 'w1', label: '1', value: 1 },
      ];
    } else {
      const m1 = randInt(6, 12, rng);
      const m2 = randInt(5, 9, rng);
      const extra = randInt(5, 19, rng);
      targetValue = m1 * m2 + extra;
      leftLabel = `${m1} × ${m2} + ${extra}`;
      weights = [
        { id: 'w50', label: '50', value: 50 },
        { id: 'w25', label: '25', value: 25 },
        { id: 'w10', label: '10', value: 10 },
        { id: 'w5', label: '5', value: 5 },
        { id: 'w2', label: '2', value: 2 },
        { id: 'w1', label: '1', value: 1 },
      ];
    }

    return {
      id: nextId('ml-bal'),
      grade,
      zoneId,
      engine: 'matific_lab',
      interaction: 'balance',
      difficulty,
      submode: 'balance_scale',
      balanceLeftLabel: leftLabel,
      balanceTargetValue: targetValue,
      balanceFormat: 'integer',
      balanceWeights: weights,
      capacity: 'estrategias',
      umcFocus: 'canje',
      mineduCode: `C${grade <= 2 ? 3 : grade >= 5 ? 5 : 4}-${grade}G-BAL-EQ`,
      prompt: {
        es: `Equilibra la balanza: calcula ${leftLabel} y arrastra pesas al platillo derecho hasta nivelarla.`,
        en: `Balance the scale: calculate ${leftLabel} and drag weights onto the right pan until it is level.`,
      },
      hint1: {
        es: `Resuelve primero la expresión del platillo izquierdo (${leftLabel}).`,
        en: `Solve the left pan expression (${leftLabel}) first.`,
      },
      hint2: {
        es: `${leftLabel} = ${targetValue}. Arrastra pesas que sumen ${targetValue}.`,
        en: `${leftLabel} = ${targetValue}. Drag weights that add up to ${targetValue}.`,
      },
      explanation: {
        es: `¡Balanza equilibrada! ${leftLabel} = ${targetValue}.`,
        en: `Scale balanced! ${leftLabel} = ${targetValue}.`,
      },
    };
  }

  /* --------------------------------------------------------------------------
   * C) BUCKET SORT (Drag & Drop classification aligned to MINEDU grade!)
   * ------------------------------------------------------------------------ */
  if (grade <= 2) {
    const evenOdd = rng() > 0.45;
    if (evenOdd) {
      const evens = shuffle([12, 18, 24, 36, 42, 58, 64, 70, 86], rng).slice(0, 3);
      const odds = shuffle([13, 19, 25, 37, 41, 53, 69, 75, 87], rng).slice(0, 3);
      const items: BucketSortItem[] = shuffle(
        [
          ...evens.map((n, i) => ({ id: `e${i}`, label: String(n), bucket: 'left' as const })),
          ...odds.map((n, i) => ({ id: `o${i}`, label: String(n), bucket: 'right' as const })),
        ],
        rng
      );
      return {
        id: nextId('ml-bs'),
        grade,
        zoneId,
        engine: 'matific_lab',
        interaction: 'sort_buckets',
        difficulty,
        submode: 'bucket_sort',
        leftBucketTitle: { es: 'Números Pares', en: 'Even Numbers' },
        rightBucketTitle: { es: 'Números Impares', en: 'Odd Numbers' },
        leftBucketEmoji: '🔵',
        rightBucketEmoji: '🔴',
        sortItems: items,
        capacity: 'comunica',
        umcFocus: 'valor_posicional',
        mineduCode: 'C3-2G-SORT-PAR',
        prompt: {
          es: 'Clasifica las 6 fichas arrastrándolas a la canasta de PARES o IMPARES.',
          en: 'Sort the 6 chips by dragging them into the EVEN or ODD bucket.',
        },
        hint1: {
          es: 'Fíjate en la última cifra (las unidades): si termina en 0, 2, 4, 6 u 8 es PAR.',
          en: 'Check the ones digit: if it ends in 0, 2, 4, 6, or 8, it is EVEN.',
        },
        hint2: {
          es: `Los pares aquí son ${evens.join(', ')}.`,
          en: `The even numbers here are ${evens.join(', ')}.`,
        },
        explanation: {
          es: '¡Clasificación perfecta! Reconoces pares e impares al instante.',
          en: 'Perfect sorting! You spot even and odd numbers right away.',
        },
      };
    }

    const low = shuffle([14, 23, 35, 42, 48, 29], rng).slice(0, 3);
    const high = shuffle([52, 61, 74, 83, 95, 68], rng).slice(0, 3);
    const items: BucketSortItem[] = shuffle(
      [
        ...low.map((n, i) => ({ id: `l${i}`, label: String(n), bucket: 'left' as const })),
        ...high.map((n, i) => ({ id: `h${i}`, label: String(n), bucket: 'right' as const })),
      ],
      rng
    );
    return {
      id: nextId('ml-bs'),
      grade,
      zoneId,
      engine: 'matific_lab',
      interaction: 'sort_buckets',
      difficulty,
      submode: 'bucket_sort',
      leftBucketTitle: { es: 'Menor que 50', en: 'Less than 50' },
      rightBucketTitle: { es: '50 o mayor', en: '50 or greater' },
      leftBucketEmoji: '⬇️',
      rightBucketEmoji: '⬆️',
      sortItems: items,
      capacity: 'comunica',
      umcFocus: 'valor_posicional',
      mineduCode: 'C3-2G-SORT-50',
      prompt: {
        es: 'Arrastra cada número a la canasta correcta: ¿es menor que 50 o es 50 o mayor?',
        en: 'Drag each number into the right bucket: less than 50, or 50 and greater?',
      },
      hint1: {
        es: 'Mira la cifra de las Decenas: si tiene 1, 2, 3 o 4 decenas, es menor que 50.',
        en: 'Look at the Tens digit: 1, 2, 3, or 4 tens means less than 50.',
      },
      hint2: {
        es: `Menores que 50: ${low.join(', ')}.`,
        en: `Less than 50: ${low.join(', ')}.`,
      },
      explanation: {
        es: '¡Muy bien! Comparaste usando las decenas con gran precisión.',
        en: 'Well done! You compared using tens accurately.',
      },
    };
  }

  if (grade === 3) {
    const useMultiples5 = rng() > 0.45;
    if (useMultiples5) {
      const m5 = shuffle([15, 25, 30, 45, 60, 75, 80, 95], rng).slice(0, 3);
      const nonM5 = shuffle([12, 23, 34, 48, 52, 67, 71, 89], rng).slice(0, 3);
      const items: BucketSortItem[] = shuffle(
        [
          ...m5.map((n, i) => ({ id: `m${i}`, label: String(n), bucket: 'left' as const })),
          ...nonM5.map((n, i) => ({ id: `n${i}`, label: String(n), bucket: 'right' as const })),
        ],
        rng
      );
      return {
        id: nextId('ml-bs'),
        grade,
        zoneId,
        engine: 'matific_lab',
        interaction: 'sort_buckets',
        difficulty,
        submode: 'bucket_sort',
        leftBucketTitle: { es: 'Múltiplos de 5', en: 'Multiples of 5' },
        rightBucketTitle: { es: 'No múltiplos de 5', en: 'Not multiples of 5' },
        leftBucketEmoji: '⭐',
        rightBucketEmoji: '📦',
        sortItems: items,
        capacity: 'argumenta',
        umcFocus: 'fracciones_decimales',
        mineduCode: 'C4-3G-SORT-M5',
        prompt: {
          es: 'Arrastra las fichas: separa los MÚLTIPLOS DE 5 de los que no lo son.',
          en: 'Drag the chips: separate the MULTIPLES OF 5 from the rest.',
        },
        hint1: {
          es: 'Todo múltiplo de 5 termina siempre en 0 o en 5.',
          en: 'Every multiple of 5 always ends in 0 or 5.',
        },
        hint2: {
          es: `Los múltiplos de 5 aquí son ${m5.join(', ')}.`,
          en: `The multiples of 5 here are ${m5.join(', ')}.`,
        },
        explanation: {
          es: '¡Genial! Todos los números terminados en 0 o 5 son múltiplos de 5.',
          en: 'Great! Numbers ending in 0 or 5 are multiples of 5.',
        },
      };
    }

    const under500 = shuffle([180, 205, 340, 409, 495, 312], rng).slice(0, 3);
    const over500 = shuffle([505, 620, 708, 845, 910, 560], rng).slice(0, 3);
    const items: BucketSortItem[] = shuffle(
      [
        ...under500.map((n, i) => ({ id: `u${i}`, label: String(n), bucket: 'left' as const })),
        ...over500.map((n, i) => ({ id: `o${i}`, label: String(n), bucket: 'right' as const })),
      ],
      rng
    );
    return {
      id: nextId('ml-bs'),
      grade,
      zoneId,
      engine: 'matific_lab',
      interaction: 'sort_buckets',
      difficulty,
      submode: 'bucket_sort',
      leftBucketTitle: { es: 'Menor que 500', en: 'Less than 500' },
      rightBucketTitle: { es: 'Mayor que 500', en: 'Greater than 500' },
      leftBucketEmoji: '⬇️',
      rightBucketEmoji: '⬆️',
      sortItems: items,
      capacity: 'comunica',
      umcFocus: 'valor_posicional',
      mineduCode: 'C4-3G-SORT-500',
      prompt: {
        es: 'Clasifica estos números de 3 cifras arrastrándolos según sean menores o mayores que 500.',
        en: 'Sort these 3-digit numbers by dragging them into Less than 500 or Greater than 500.',
      },
      hint1: {
        es: 'Compara primero la cifra de las Centenas (la primera de la izquierda).',
        en: 'Compare the Hundreds digit (leftmost digit) first.',
      },
      hint2: {
        es: `Menores que 500: ${under500.join(', ')}.`,
        en: `Less than 500: ${under500.join(', ')}.`,
      },
      explanation: {
        es: '¡Excelente! Comparar centenas hace súper rápida la clasificación.',
        en: 'Excellent! Comparing hundreds makes sorting super fast.',
      },
    };
  }

  if (grade === 4) {
    // Fractions < 1/2 vs >= 1/2 (Direct UMC fraction misconception breaker!)
    const smallerHalf = shuffle(['1/4', '1/3', '2/6', '3/8', '1/5', '2/5'], rng).slice(0, 3);
    const biggerHalf = shuffle(['1/2', '3/4', '2/3', '5/8', '4/6', '4/5'], rng).slice(0, 3);
    const items: BucketSortItem[] = shuffle(
      [
        ...smallerHalf.map((f, i) => ({ id: `s${i}`, label: f, bucket: 'left' as const })),
        ...biggerHalf.map((f, i) => ({ id: `b${i}`, label: f, bucket: 'right' as const })),
      ],
      rng
    );
    return {
      id: nextId('ml-bs'),
      grade,
      zoneId,
      engine: 'matific_lab',
      interaction: 'sort_buckets',
      difficulty,
      submode: 'bucket_sort',
      leftBucketTitle: { es: 'Menor que 1/2', en: 'Less than 1/2' },
      rightBucketTitle: { es: '1/2 o mayor', en: '1/2 or greater' },
      leftBucketEmoji: '📉',
      rightBucketEmoji: '📈',
      sortItems: items,
      capacity: 'argumenta',
      umcFocus: 'fracciones_decimales',
      mineduCode: 'C4-4G-SORT-HALF',
      prompt: {
        es: '¡Reto de fracciones! Arrastra cada fracción a su canasta: ¿es MENOR que 1/2 o es 1/2 o MAYOR?',
        en: 'Fraction challenge! Drag each fraction to its bucket: LESS than 1/2, or 1/2 and GREATER?',
      },
      hint1: {
        es: 'Compara el numerador con la mitad del denominador (por ejemplo, en octavos la mitad es 4/8).',
        en: 'Compare the numerator to half the denominator (e.g., for eighths, half is 4/8).',
      },
      hint2: {
        es: `Menores que 1/2: ${smallerHalf.join(', ')}.`,
        en: `Less than 1/2: ${smallerHalf.join(', ')}.`,
      },
      explanation: {
        es: '¡Brillante! Usar 1/2 como punto de referencia te ayuda a comparar cualquier fracción.',
        en: 'Brilliant! Using 1/2 as a benchmark helps you compare any fraction.',
      },
    };
  }

  // Grade 5: Prime vs Composite OR Multiples of 6/7/8
  const sortPrimes = rng() > 0.45;
  if (sortPrimes) {
    const primes = shuffle([7, 11, 13, 17, 19, 23, 29], rng).slice(0, 3);
    const comps = shuffle([9, 12, 15, 18, 21, 24, 25, 27], rng).slice(0, 3);
    const items: BucketSortItem[] = shuffle(
      [
        ...primes.map((n, i) => ({ id: `p${i}`, label: String(n), bucket: 'left' as const })),
        ...comps.map((n, i) => ({ id: `c${i}`, label: String(n), bucket: 'right' as const })),
      ],
      rng
    );
    return {
      id: nextId('ml-bs'),
      grade,
      zoneId,
      engine: 'matific_lab',
      interaction: 'sort_buckets',
      difficulty,
      submode: 'bucket_sort',
      leftBucketTitle: { es: 'Números Primos', en: 'Prime Numbers' },
      rightBucketTitle: { es: 'Números Compuestos', en: 'Composite Numbers' },
      leftBucketEmoji: '💎',
      rightBucketEmoji: '🧱',
      sortItems: items,
      capacity: 'argumenta',
      umcFocus: 'fracciones_decimales',
      mineduCode: 'C5-5G-SORT-PRIMOS',
      prompt: {
        es: 'Clasifica las 6 fichas arrastrándolas a PRIMOS (solo 2 divisores) o COMPUESTOS (más de 2 divisores).',
        en: 'Sort the 6 chips into PRIME (only 2 factors) or COMPOSITE (more than 2 factors).',
      },
      hint1: {
        es: 'Si un número se puede dividir exacto entre 2, 3 o 5 (además de 1 y sí mismo), es compuesto.',
        en: 'If a number divides evenly by 2, 3, or 5 (besides 1 and itself), it is composite.',
      },
      hint2: {
        es: `Los primos aquí son ${primes.join(', ')}.`,
        en: `The prime numbers here are ${primes.join(', ')}.`,
      },
      explanation: {
        es: `¡Excelente! ${primes.join(', ')} son primos; los demás tienen más de dos divisores.`,
        en: `Excellent! ${primes.join(', ')} are prime; the others have more than two factors.`,
      },
    };
  }

  const factor = pick([6, 7, 8], rng);
  const mults = shuffle([2, 3, 4, 5, 6, 7, 8, 9], rng)
    .slice(0, 3)
    .map((k) => k * factor);
  const nonMults = mults.map((m, idx) => m + (idx % 2 === 0 ? 1 : 2));
  const items: BucketSortItem[] = shuffle(
    [
      ...mults.map((n, i) => ({ id: `m${i}`, label: String(n), bucket: 'left' as const })),
      ...nonMults.map((n, i) => ({ id: `nm${i}`, label: String(n), bucket: 'right' as const })),
    ],
    rng
  );
  return {
    id: nextId('ml-bs'),
    grade,
    zoneId,
    engine: 'matific_lab',
    interaction: 'sort_buckets',
    difficulty,
    submode: 'bucket_sort',
    leftBucketTitle: { es: `Múltiplos de ${factor}`, en: `Multiples of ${factor}` },
    rightBucketTitle: { es: `No múltiplos de ${factor}`, en: `Not multiples of ${factor}` },
    leftBucketEmoji: '🎯',
    rightBucketEmoji: '📦',
    sortItems: items,
    capacity: 'argumenta',
    umcFocus: 'fracciones_decimales',
    mineduCode: 'C5-5G-SORT-MULT',
    prompt: {
      es: `Arrastra cada número a la canasta correcta: ¿es MÚLTIPLO de ${factor} o no?`,
      en: `Drag each number into the right bucket: is it a MULTIPLE of ${factor} or not?`,
    },
    hint1: {
      es: `Revisa la tabla del ${factor}: un múltiplo no deja residuo al dividir entre ${factor}.`,
      en: `Check the ${factor} times table: a multiple leaves zero remainder when divided by ${factor}.`,
    },
    hint2: {
      es: `Los múltiplos de ${factor} aquí son ${mults.join(', ')}.`,
      en: `The multiples of ${factor} here are ${mults.join(', ')}.`,
    },
    explanation: {
      es: `¡Perfecto! ${mults.join(', ')} están en la tabla del ${factor}.`,
      en: `Perfect! ${mults.join(', ')} are in the ${factor} times table.`,
    },
  };
}

/* ============================================================================
 * 6. ZONAS COMBINADAS (Arenales & Jockey) + PLANIFICADOR DE 10+ RETOS ALEATORIOS
 * ========================================================================== */
const ARENALES_THEME: ShopTheme = {
  zoneId: 'arenales',
  items: ARENALES_ITEMS,
  placeLabel: { es: 'el Centro Comercial Arenales', en: 'Centro Comercial Arenales' },
};

const JOCKEY_THEME: ShopTheme = {
  zoneId: 'jockey',
  items: JOCKEY_ITEMS,
  placeLabel: { es: 'el Jockey Plaza', en: 'Jockey Plaza' },
};

const LARCOMAR_THEME: ShopTheme = {
  zoneId: 'larcomar',
  items: LARCOMAR_ITEMS,
  placeLabel: { es: 'Larcomar', en: 'Larcomar' },
};

const PENTAGONITO_THEME: ShopTheme = {
  zoneId: 'pentagonito',
  items: PENTAGONITO_ITEMS,
  placeLabel: { es: 'El Pentagonito', en: 'El Pentagonito' },
};

const ELPOLO_THEME: ShopTheme = {
  zoneId: 'elpolo',
  items: ELPOLO_ITEMS,
  placeLabel: { es: 'el Centro Comercial El Polo', en: 'Centro Comercial El Polo' },
};

const INVERSO_THEME: ShopTheme = {
  zoneId: 'inverso',
  items: INVERSO_ITEMS,
  placeLabel: { es: 'Inverso Sala Arcade', en: 'Inverso Arcade' },
};

const FUNJUNGLE_THEME: ShopTheme = {
  zoneId: 'funjungle',
  items: FUNJUNGLE_ITEMS,
  placeLabel: { es: 'Fun Jungle', en: 'Fun Jungle' },
};

const EUREKA_THEME: ShopTheme = {
  zoneId: 'eureka',
  items: EUREKA_ITEMS,
  placeLabel: { es: 'Eureka Park', en: 'Eureka Park' },
};

interface ThemedPaevCopy {
  zoneId: ZoneId;
  idPrefix: string;
  codeTag: string;
  g2: {
    prompt: BilingualText;
    unit: BilingualText;
    topLabel: BilingualText;
    part1Label: BilingualText;
    part2Label: BilingualText;
    story: (n1: string, start: number, added: number) => BilingualText;
    question: (n1: string) => BilingualText;
  };
  g3: {
    prompt: BilingualText;
    unit: BilingualText;
    story: (n1: string, n2: string, baseVal: number, diff: number) => BilingualText;
    question: (n2: string) => BilingualText;
  };
  g4: {
    prompt: BilingualText;
    unit: BilingualText;
    groupWord: BilingualText;
    groupSingular: BilingualText;
    story: (n1: string, groups: number, perGroup: number) => BilingualText;
    question: (n1: string) => BilingualText;
  };
  g5: {
    prompt: BilingualText;
    unit: BilingualText;
    usedLabel: BilingualText;
    story: (boxes: number, perBox: number, used: number) => BilingualText;
    question: BilingualText;
  };
}

const NEW_ZONE_PAEV_COPY: Record<
  'larcomar' | 'pentagonito' | 'elpolo' | 'inverso' | 'funjungle' | 'eureka',
  ThemedPaevCopy
> = {
  larcomar: {
    zoneId: 'larcomar',
    idPrefix: 'lar-paev',
    codeTag: 'LARCOMAR',
    g2: {
      prompt: {
        es: 'Resuelve este reto de bowling frente al mar en Larcomar.',
        en: 'Solve this oceanfront bowling quest at Larcomar.',
      },
      unit: { es: 'puntos', en: 'points' },
      topLabel: { es: 'Puntaje total', en: 'Total score' },
      part1Label: { es: '1.ª ronda', en: 'Round 1' },
      part2Label: { es: '2.ª ronda', en: 'Round 2' },
      story: (n1, start, added) => ({
        es: `En el bowling de Larcomar, ${n1} anotó ${start} puntos en la primera ronda y ${added} puntos más en la segunda ronda.`,
        en: `At Larcomar bowling, ${n1} scored ${start} points in round one and ${added} more points in round two.`,
      }),
      question: (n1) => ({
        es: `¿Cuántos puntos logró ${n1} en total?`,
        en: `How many points did ${n1} score in total?`,
      }),
    },
    g3: {
      prompt: {
        es: 'Compara los puntajes del campeonato familiar en Larcomar.',
        en: 'Compare the family tournament scores at Larcomar.',
      },
      unit: { es: 'puntos', en: 'points' },
      story: (n1, n2, baseVal, diff) => ({
        es: `En Larcomar, ${n1} hizo ${baseVal} puntos en el bowling. ${n2} hizo ${diff} puntos más que ${n1}.`,
        en: `At Larcomar, ${n1} scored ${baseVal} bowling points. ${n2} scored ${diff} more points than ${n1}.`,
      }),
      question: (n2) => ({
        es: `¿Cuántos puntos hizo ${n2}?`,
        en: `How many points did ${n2} score?`,
      }),
    },
    g4: {
      prompt: {
        es: 'Calcula los asientos del cine con vista al mar en Larcomar.',
        en: 'Calculate the ocean-view cinema seats at Larcomar.',
      },
      unit: { es: 'asientos', en: 'seats' },
      groupWord: { es: 'filas', en: 'rows' },
      groupSingular: { es: 'Fila', en: 'Row' },
      story: (n1, groups, perGroup) => ({
        es: `${n1} contó ${groups} filas reservadas en el cine de Larcomar. Cada fila tiene exactamente ${perGroup} asientos.`,
        en: `${n1} counted ${groups} reserved rows at Larcomar cinema. Each row has exactly ${perGroup} seats.`,
      }),
      question: (n1) => ({
        es: `¿Cuántos asientos reservó el grupo de ${n1} en total?`,
        en: `How many seats did ${n1}'s group reserve in total?`,
      }),
    },
    g5: {
      prompt: {
        es: 'Reto multietapa en la heladería frente al mar de Larcomar.',
        en: 'Multi-step quest at Larcomar oceanfront gelato shop.',
      },
      unit: { es: 'helados', en: 'gelatos' },
      usedLabel: { es: 'Vendidos', en: 'Sold' },
      story: (boxes, perBox, used) => ({
        es: `Una heladería de Larcomar preparó ${boxes} bandejas con ${perBox} vasitos de helado cada una. Al atardecer vendió ${used} vasitos.`,
        en: `A gelato shop at Larcomar prepared ${boxes} trays with ${perBox} gelato cups each. By sunset they sold ${used} cups.`,
      }),
      question: {
        es: '¿Cuántos vasitos de helado quedaron disponibles?',
        en: 'How many gelato cups were left?',
      },
    },
  },
  pentagonito: {
    zoneId: 'pentagonito',
    idPrefix: 'pen-paev',
    codeTag: 'PENTAGONITO',
    g2: {
      prompt: {
        es: 'Resuelve este reto deportivo en El Pentagonito de San Borja.',
        en: 'Solve this sports quest at El Pentagonito in San Borja.',
      },
      unit: { es: 'ciclistas', en: 'cyclists' },
      topLabel: { es: 'Total de ciclistas', en: 'Total cyclists' },
      part1Label: { es: 'Mañana', en: 'Morning' },
      part2Label: { es: 'Llegaron', en: 'Joined' },
      story: (n1, start, added) => ({
        es: `En la ciclovía de El Pentagonito, ${n1} vio ${start} ciclistas temprano y luego llegaron ${added} ciclistas más.`,
        en: `On the El Pentagonito bike path, ${n1} saw ${start} cyclists early and then ${added} more cyclists arrived.`,
      }),
      question: (n1) => ({
        es: `¿Cuántos ciclistas contó ${n1} en total?`,
        en: `How many cyclists did ${n1} count in total?`,
      }),
    },
    g3: {
      prompt: {
        es: 'Compara los saltos de soga en el parque El Pentagonito.',
        en: 'Compare jump-rope counts at El Pentagonito park.',
      },
      unit: { es: 'saltos', en: 'jumps' },
      story: (n1, n2, baseVal, diff) => ({
        es: `Entrenando en El Pentagonito, ${n1} dio ${baseVal} saltos de soga. ${n2} dio ${diff} saltos más que ${n1}.`,
        en: `Training at El Pentagonito, ${n1} did ${baseVal} rope jumps. ${n2} did ${diff} more jumps than ${n1}.`,
      }),
      question: (n2) => ({
        es: `¿Cuántos saltos de soga dio ${n2}?`,
        en: `How many rope jumps did ${n2} do?`,
      }),
    },
    g4: {
      prompt: {
        es: 'Calcula los minutos de caminata en el circuito de El Pentagonito.',
        en: 'Calculate walking minutes around El Pentagonito track.',
      },
      unit: { es: 'minutos', en: 'minutes' },
      groupWord: { es: 'vueltas', en: 'laps' },
      groupSingular: { es: 'Vuelta', en: 'Lap' },
      story: (n1, groups, perGroup) => ({
        es: `${n1} dio ${groups} vueltas trotando por El Pentagonito. En cada vuelta tardó exactamente ${perGroup} minutos.`,
        en: `${n1} jogged ${groups} laps around El Pentagonito. Each lap took exactly ${perGroup} minutes.`,
      }),
      question: (n1) => ({
        es: `¿Cuántos minutos trotaron en total con ${n1}?`,
        en: `How many minutes did ${n1} jog in total?`,
      }),
    },
    g5: {
      prompt: {
        es: 'Reto multietapa en la maratón escolar de El Pentagonito.',
        en: 'Multi-step quest at El Pentagonito school fun-run.',
      },
      unit: { es: 'botellas', en: 'bottles' },
      usedLabel: { es: 'Entregadas', en: 'Handed out' },
      story: (boxes, perBox, used) => ({
        es: `Para la carrera familiar en El Pentagonito trajeron ${boxes} paquetes con ${perBox} botellas de agua cada uno. Ya entregaron ${used} botellas.`,
        en: `For the family run at El Pentagonito they brought ${boxes} packs with ${perBox} water bottles each. They already handed out ${used} bottles.`,
      }),
      question: {
        es: '¿Cuántas botellas de agua quedan en el puesto de hidratación?',
        en: 'How many water bottles remain at the hydration station?',
      },
    },
  },
  elpolo: {
    zoneId: 'elpolo',
    idPrefix: 'pol-paev',
    codeTag: 'ELPOLO',
    g2: {
      prompt: {
        es: 'Resuelve este reto en la librería del Centro Comercial El Polo.',
        en: 'Solve this bookstore quest at Centro Comercial El Polo.',
      },
      unit: { es: 'stickers', en: 'stickers' },
      topLabel: { es: 'Total de stickers', en: 'Total stickers' },
      part1Label: { es: 'Tenía', en: 'Had' },
      part2Label: { es: 'Compró', en: 'Bought' },
      story: (n1, start, added) => ({
        es: `${n1} tenía ${start} stickers y compró ${added} stickers más en la librería de El Polo.`,
        en: `${n1} had ${start} stickers and bought ${added} more stickers at the El Polo bookstore.`,
      }),
      question: (n1) => ({
        es: `¿Cuántos stickers tiene ${n1} ahora?`,
        en: `How many stickers does ${n1} have now?`,
      }),
    },
    g3: {
      prompt: {
        es: 'Compara los bloques de construcción en la juguetería de El Polo.',
        en: 'Compare building blocks at the El Polo toy store.',
      },
      unit: { es: 'bloques', en: 'blocks' },
      story: (n1, n2, baseVal, diff) => ({
        es: `En la juguetería de El Polo, la caja de ${n1} trae ${baseVal} bloques. La caja de ${n2} trae ${diff} bloques más que la de ${n1}.`,
        en: `At the El Polo toy store, ${n1}'s set has ${baseVal} blocks. ${n2}'s set has ${diff} more blocks than ${n1}'s.`,
      }),
      question: (n2) => ({
        es: `¿Cuántos bloques trae la caja de ${n2}?`,
        en: `How many blocks are in ${n2}'s set?`,
      }),
    },
    g4: {
      prompt: {
        es: 'Calcula los cupcakes preparados en el café de El Polo.',
        en: 'Calculate cupcakes baked at the El Polo café.',
      },
      unit: { es: 'cupcakes', en: 'cupcakes' },
      groupWord: { es: 'cajas', en: 'boxes' },
      groupSingular: { es: 'Caja', en: 'Box' },
      story: (n1, groups, perGroup) => ({
        es: `${n1} encargó ${groups} cajas de cupcakes en el Centro Comercial El Polo. Cada caja trae ${perGroup} cupcakes.`,
        en: `${n1} ordered ${groups} boxes of cupcakes at Centro Comercial El Polo. Each box holds ${perGroup} cupcakes.`,
      }),
      question: (n1) => ({
        es: `¿Cuántos cupcakes llevó ${n1} en total?`,
        en: `How many cupcakes did ${n1} get in total?`,
      }),
    },
    g5: {
      prompt: {
        es: 'Reto multietapa en la tienda creativa de El Polo.',
        en: 'Multi-step quest at the creative shop in El Polo.',
      },
      unit: { es: 'cuentos', en: 'books' },
      usedLabel: { es: 'Vendidos', en: 'Sold' },
      story: (boxes, perBox, used) => ({
        es: `Una librería del C.C. El Polo acomodó ${boxes} estantes con ${perBox} cuentos ilustrados en cada uno. En el fin de semana vendieron ${used} cuentos.`,
        en: `A bookstore at C.C. El Polo stocked ${boxes} shelves with ${perBox} picture books each. Over the weekend they sold ${used} books.`,
      }),
      question: {
        es: '¿Cuántos cuentos quedaron en los estantes?',
        en: 'How many picture books remained on the shelves?',
      },
    },
  },
  inverso: {
    zoneId: 'inverso',
    idPrefix: 'inv-paev',
    codeTag: 'INVERSO',
    g2: {
      prompt: {
        es: 'Calcula los E-Tickets ganados en Inverso Sala Arcade.',
        en: 'Calculate E-Tickets won at Inverso Arcade.',
      },
      unit: { es: 'E-Tickets', en: 'E-Tickets' },
      topLabel: { es: 'Total de E-Tickets', en: 'Total E-Tickets' },
      part1Label: { es: 'Básquet', en: 'Basketball' },
      part2Label: { es: 'Simulador', en: 'Simulator' },
      story: (n1, start, added) => ({
        es: `En Inverso Sala Arcade, ${n1} ganó ${start} E-Tickets en la máquina de básquet y ${added} E-Tickets más en el simulador.`,
        en: `At Inverso Arcade, ${n1} won ${start} E-Tickets on the basketball machine and ${added} more on the simulator.`,
      }),
      question: (n1) => ({
        es: `¿Cuántos E-Tickets acumuló ${n1} en su tarjeta?`,
        en: `How many E-Tickets did ${n1} collect on the arcade card?`,
      }),
    },
    g3: {
      prompt: {
        es: 'Compara los E-Tickets ganados en el torneo de Inverso.',
        en: 'Compare E-Tickets won at the Inverso tournament.',
      },
      unit: { es: 'E-Tickets', en: 'E-Tickets' },
      story: (n1, n2, baseVal, diff) => ({
        es: `En Inverso Sala Arcade, ${n1} acumuló ${baseVal} E-Tickets. ${n2} ganó ${diff} E-Tickets más que ${n1}.`,
        en: `At Inverso Arcade, ${n1} earned ${baseVal} E-Tickets. ${n2} won ${diff} more E-Tickets than ${n1}.`,
      }),
      question: (n2) => ({
        es: `¿Cuántos E-Tickets ganó ${n2}?`,
        en: `How many E-Tickets did ${n2} win?`,
      }),
    },
    g4: {
      prompt: {
        es: 'Calcula los E-Tickets ganados en varias partidas de Inverso.',
        en: 'Calculate E-Tickets earned across rounds at Inverso.',
      },
      unit: { es: 'E-Tickets', en: 'E-Tickets' },
      groupWord: { es: 'partidas', en: 'rounds' },
      groupSingular: { es: 'Partida', en: 'Round' },
      story: (n1, groups, perGroup) => ({
        es: `${n1} jugó ${groups} partidas seguidas en los juegos de destreza de Inverso. En cada partida ganó exactamente ${perGroup} E-Tickets.`,
        en: `${n1} played ${groups} rounds in a row on Inverso skill games. Each round awarded exactly ${perGroup} E-Tickets.`,
      }),
      question: (n1) => ({
        es: `¿Cuántos E-Tickets sumó ${n1} en total?`,
        en: `How many E-Tickets did ${n1} score in total?`,
      }),
    },
    g5: {
      prompt: {
        es: 'Reto multietapa de canje de premios en Inverso Sala Arcade.',
        en: 'Multi-step prize redemption quest at Inverso Arcade.',
      },
      unit: { es: 'E-Tickets', en: 'E-Tickets' },
      usedLabel: { es: 'Canjeados', en: 'Redeemed' },
      story: (boxes, perBox, used) => ({
        es: `Un equipo ganó ${boxes} bonos de ${perBox} E-Tickets cada uno en Inverso. Luego canjearon ${used} E-Tickets por un peluche neón.`,
        en: `A team won ${boxes} bonuses of ${perBox} E-Tickets each at Inverso. Then they redeemed ${used} E-Tickets for a neon plushie.`,
      }),
      question: {
        es: '¿Cuántos E-Tickets quedaron en la tarjeta?',
        en: 'How many E-Tickets remained on the card?',
      },
    },
  },
  funjungle: {
    zoneId: 'funjungle',
    idPrefix: 'fj-paev',
    codeTag: 'FUNJUNGLE',
    g2: {
      prompt: {
        es: 'Resuelve este reto de saltos en el Inflata Park de Fun Jungle.',
        en: 'Solve this jumping quest at Fun Jungle Inflata Park.',
      },
      unit: { es: 'saltos', en: 'jumps' },
      topLabel: { es: 'Total de saltos', en: 'Total jumps' },
      part1Label: { es: 'Zona 1', en: 'Zone 1' },
      part2Label: { es: 'Zona 2', en: 'Zone 2' },
      story: (n1, start, added) => ({
        es: `En los inflables gigantes de Fun Jungle, ${n1} dio ${start} saltos en el circuito verde y ${added} saltos más en el tobogán gigante.`,
        en: `At Fun Jungle's giant inflatables, ${n1} did ${start} jumps on the green course and ${added} more on the giant slide.`,
      }),
      question: (n1) => ({
        es: `¿Cuántos saltos hizo ${n1} en total?`,
        en: `How many jumps did ${n1} do in total?`,
      }),
    },
    g3: {
      prompt: {
        es: 'Compara los obstáculos superados en Fun Jungle.',
        en: 'Compare obstacles cleared at Fun Jungle.',
      },
      unit: { es: 'obstáculos', en: 'obstacles' },
      story: (n1, n2, baseVal, diff) => ({
        es: `En el circuito de Fun Jungle, ${n1} superó ${baseVal} obstáculos inflables. ${n2} superó ${diff} obstáculos más que ${n1}.`,
        en: `On the Fun Jungle course, ${n1} cleared ${baseVal} inflatable obstacles. ${n2} cleared ${diff} more than ${n1}.`,
      }),
      question: (n2) => ({
        es: `¿Cuántos obstáculos superó ${n2}?`,
        en: `How many obstacles did ${n2} clear?`,
      }),
    },
    g4: {
      prompt: {
        es: 'Calcula los pares de medias antideslizantes en Fun Jungle.',
        en: 'Calculate anti-slip jump socks at Fun Jungle.',
      },
      unit: { es: 'pares', en: 'pairs' },
      groupWord: { es: 'cajas', en: 'boxes' },
      groupSingular: { es: 'Caja', en: 'Box' },
      story: (n1, groups, perGroup) => ({
        es: `Antes de entrar al Inflata Park de Fun Jungle, ${n1} vio ${groups} cajas con ${perGroup} pares de medias antideslizantes en cada caja.`,
        en: `Before entering Fun Jungle Inflata Park, ${n1} saw ${groups} boxes with ${perGroup} pairs of grip socks in each box.`,
      }),
      question: () => ({
        es: '¿Cuántos pares de medias antideslizantes hay en total?',
        en: 'How many pairs of anti-slip socks are there in total?',
      }),
    },
    g5: {
      prompt: {
        es: 'Reto multietapa en la fiesta de cumpleaños de Fun Jungle.',
        en: 'Multi-step birthday party quest at Fun Jungle.',
      },
      unit: { es: 'brazaletes', en: 'wristbands' },
      usedLabel: { es: 'Usados', en: 'Used' },
      story: (boxes, perBox, used) => ({
        es: `En la recepción de Fun Jungle prepararon ${boxes} paquetes con ${perBox} brazaletes Funtastic cada uno. En el turno de la tarde entregaron ${used} brazaletes.`,
        en: `At Fun Jungle check-in they prepared ${boxes} packs with ${perBox} Funtastic wristbands each. During the afternoon session they handed out ${used} wristbands.`,
      }),
      question: {
        es: '¿Cuántos brazaletes quedaron para el siguiente turno?',
        en: 'How many wristbands remained for the next session?',
      },
    },
  },
  eureka: {
    zoneId: 'eureka',
    idPrefix: 'eur-paev',
    codeTag: 'EUREKA',
    g2: {
      prompt: {
        es: 'Resuelve este reto en la Xtreme Arena de Eureka Park.',
        en: 'Solve this Xtreme Arena quest at Eureka Park.',
      },
      unit: { es: 'estrellas', en: 'stars' },
      topLabel: { es: 'Total de estrellas', en: 'Total stars' },
      part1Label: { es: 'Big Jump', en: 'Big Jump' },
      part2Label: { es: 'VR Ride', en: 'VR Ride' },
      story: (n1, start, added) => ({
        es: `En Eureka Park, ${n1} ganó ${start} estrellas en Big Jump y ${added} estrellas más en el simulador VR Space Ride.`,
        en: `At Eureka Park, ${n1} earned ${start} stars at Big Jump and ${added} more stars on VR Space Ride.`,
      }),
      question: (n1) => ({
        es: `¿Cuántas estrellas reunió ${n1} en total?`,
        en: `How many stars did ${n1} collect in total?`,
      }),
    },
    g3: {
      prompt: {
        es: 'Compara los puntos del hockey aéreo en Eureka Park.',
        en: 'Compare air hockey scores at Eureka Park.',
      },
      unit: { es: 'puntos', en: 'points' },
      story: (n1, n2, baseVal, diff) => ({
        es: `En la zona de juegos de Eureka Park, ${n1} sumó ${baseVal} puntos. ${n2} sumó ${diff} puntos más que ${n1}.`,
        en: `In the Eureka Park game zone, ${n1} scored ${baseVal} points. ${n2} scored ${diff} more points than ${n1}.`,
      }),
      question: (n2) => ({
        es: `¿Cuántos puntos sumó ${n2}?`,
        en: `How many points did ${n2} score?`,
      }),
    },
    g4: {
      prompt: {
        es: 'Calcula los participantes en los carritos chocones de Eureka Park.',
        en: 'Calculate bumper car riders at Eureka Park.',
      },
      unit: { es: 'jugadores', en: 'riders' },
      groupWord: { es: 'tandas', en: 'rounds' },
      groupSingular: { es: 'Tanda', en: 'Round' },
      story: (n1, groups, perGroup) => ({
        es: `${n1} observó ${groups} tandas seguidas de carritos chocones en Eureka Park. En cada tanda subieron ${perGroup} jugadores.`,
        en: `${n1} watched ${groups} consecutive bumper-car rounds at Eureka Park. Each round had ${perGroup} riders.`,
      }),
      question: () => ({
        es: '¿Cuántos jugadores subieron a los carritos en total?',
        en: 'How many riders went on the bumper cars in total?',
      }),
    },
    g5: {
      prompt: {
        es: 'Reto multietapa en la palestra y VR de Eureka Park.',
        en: 'Multi-step climbing & VR quest at Eureka Park.',
      },
      unit: { es: 'pases', en: 'passes' },
      usedLabel: { es: 'Canjeados', en: 'Used' },
      story: (boxes, perBox, used) => ({
        es: `En Eureka Park habilitaron ${boxes} bloques con ${perBox} cupos de VR Space Ride cada uno. Ya se reservaron ${used} cupos.`,
        en: `At Eureka Park they opened ${boxes} time slots with ${perBox} VR Space Ride spots each. ${used} spots have already been booked.`,
      }),
      question: {
        es: '¿Cuántos cupos de VR Space Ride siguen libres?',
        en: 'How many VR Space Ride spots are still open?',
      },
    },
  },
};

function generateThemedLimaPaevChallenge(
  zoneKey: keyof typeof NEW_ZONE_PAEV_COPY,
  grade: Grade,
  difficulty: 1 | 2 | 3,
  indexInMission: number,
  rng: Rng = Math.random,
  forcedInteraction?: PaevChallenge['interactionMode']
): PaevChallenge {
  const cfg = NEW_ZONE_PAEV_COPY[zoneKey];
  const kidNames = shuffle(['Mateo', 'Sofía', 'Camila', 'Diego', 'Valentina', 'Lucas', 'Renata', 'Thiago'], rng);
  const n1 = kidNames[0];
  const n2 = kidNames[1];
  const modeCycle: Array<PaevChallenge['interactionMode']> = [
    'bar_builder',
    'equation_builder',
    'keypad',
    'bar_builder',
  ];
  const chosenMode = forcedInteraction || modeCycle[indexInMission % modeCycle.length];

  if (grade <= 2) {
    const start = grade === 1 ? randInt(6, 18, rng) : randInt(15, 45, rng);
    const added = grade === 1 ? randInt(3, 10, rng) : randInt(9, 26, rng);
    const ans = start + added;
    const base: PaevChallenge = {
      id: nextId(cfg.idPrefix),
      grade,
      zoneId: cfg.zoneId,
      engine: 'paev',
      difficulty,
      paevCategory: 'cambio',
      capacity: 'traduce',
      umcFocus: 'paev',
      mineduCode: `C3-${grade}G-PAEV-${cfg.codeTag}`,
      prompt: cfg.g2.prompt,
      story: cfg.g2.story(n1, start, added),
      question: cfg.g2.question(n1),
      correctAnswer: ans,
      unit: cfg.g2.unit,
      operationLabel: `${start} + ${added} = ${ans}`,
      options: makeUniqueOptions(ans, [Math.abs(start - added), ans + 10, Math.max(2, ans - 2)], rng),
      barModel: {
        type: 'part_whole',
        topLabel: cfg.g2.topLabel,
        topValue: '?',
        parts: [
          { label: cfg.g2.part1Label, value: String(start), color: 'sky' },
          { label: cfg.g2.part2Label, value: `+${added}`, color: 'emerald' },
        ],
      },
      hint1: {
        es: `Junta ambas cantidades sumando ${start} + ${added}.`,
        en: `Combine both amounts by adding ${start} + ${added}.`,
      },
      hint2: {
        es: `Suma las dos partes: ${start} y ${added}.`,
        en: `Add both parts: ${start} and ${added}.`,
      },
      explanation: {
        es: `¡Genial! ${start} + ${added} = ${ans} ${cfg.g2.unit.es}.`,
        en: `Awesome! ${start} + ${added} = ${ans} ${cfg.g2.unit.en}.`,
      },
    };
    return attachPaevInteraction(
      base,
      chosenMode,
      {
        left: start,
        operator: '+',
        right: added,
        commutative: true,
        numberChoices: [start, added, makeUniqueDistractor([start, added], [Math.abs(start - added), start + 10])],
        operatorChoices: makeOperatorChoices(grade),
      },
      rng
    );
  }

  if (grade === 3) {
    const baseVal = randInt(24, 58, rng);
    const diff = randInt(12, 29, rng);
    const ans = baseVal + diff;
    const base: PaevChallenge = {
      id: nextId(cfg.idPrefix),
      grade,
      zoneId: cfg.zoneId,
      engine: 'paev',
      difficulty,
      paevCategory: 'comparacion',
      capacity: 'traduce',
      umcFocus: 'paev',
      mineduCode: `C4-3G-PAEV-${cfg.codeTag}`,
      prompt: cfg.g3.prompt,
      story: cfg.g3.story(n1, n2, baseVal, diff),
      question: cfg.g3.question(n2),
      correctAnswer: ans,
      unit: cfg.g3.unit,
      operationLabel: `${baseVal} + ${diff} = ${ans}`,
      options: makeUniqueOptions(ans, [Math.max(2, baseVal - diff), ans + 10, Math.max(2, ans - 4)], rng),
      barModel: {
        type: 'comparison',
        topLabel: { es: `Total de ${n2}`, en: `${n2}'s total` },
        topValue: '?',
        parts: [
          { label: { es: n1, en: n1 }, value: String(baseVal), color: 'sky' },
          { label: { es: 'Más', en: 'More' }, value: `+${diff}`, color: 'amber' },
        ],
      },
      hint1: {
        es: `${n2} tiene MÁS que ${n1}, así que suma ${baseVal} + ${diff}.`,
        en: `${n2} has MORE than ${n1}, so add ${baseVal} + ${diff}.`,
      },
      hint2: {
        es: `Calcula ${baseVal} + ${diff} = ${ans}.`,
        en: `Calculate ${baseVal} + ${diff} = ${ans}.`,
      },
      explanation: {
        es: `¡Perfecto! ${baseVal} + ${diff} = ${ans} ${cfg.g3.unit.es}.`,
        en: `Perfect! ${baseVal} + ${diff} = ${ans} ${cfg.g3.unit.en}.`,
      },
    };
    return attachPaevInteraction(
      base,
      chosenMode,
      {
        left: baseVal,
        operator: '+',
        right: diff,
        commutative: true,
        numberChoices: [baseVal, diff, makeUniqueDistractor([baseVal, diff], [Math.abs(baseVal - diff), baseVal + 10])],
        operatorChoices: makeOperatorChoices(grade),
      },
      rng
    );
  }

  if (grade === 4) {
    const groups = randInt(4, 8, rng);
    const perGroup = randInt(6, 12, rng);
    const ans = groups * perGroup;
    const base: PaevChallenge = {
      id: nextId(cfg.idPrefix),
      grade,
      zoneId: cfg.zoneId,
      engine: 'paev',
      difficulty,
      paevCategory: 'multiplicativo',
      capacity: 'estrategias',
      umcFocus: 'paev',
      mineduCode: `C4-4G-PAEV-${cfg.codeTag}`,
      prompt: cfg.g4.prompt,
      story: cfg.g4.story(n1, groups, perGroup),
      question: cfg.g4.question(n1),
      correctAnswer: ans,
      unit: cfg.g4.unit,
      operationLabel: `${groups} × ${perGroup} = ${ans}`,
      options: makeUniqueOptions(ans, [groups + perGroup, ans + perGroup, Math.max(4, ans - perGroup)], rng),
      barModel: {
        type: 'equal_groups',
        topLabel: {
          es: `${groups} ${cfg.g4.groupWord.es} iguales`,
          en: `${groups} equal ${cfg.g4.groupWord.en}`,
        },
        topValue: '?',
        parts: Array.from({ length: Math.min(groups, 5) }, (_, idx) => ({
          label:
            idx === 4 && groups > 5
              ? { es: `×${groups - 4} más`, en: `×${groups - 4} more` }
              : { es: `${cfg.g4.groupSingular.es} ${idx + 1}`, en: `${cfg.g4.groupSingular.en} ${idx + 1}` },
          value: String(perGroup),
          color: idx % 2 === 0 ? ('sky' as const) : ('emerald' as const),
        })),
      },
      hint1: {
        es: `Hay ${groups} grupos iguales de ${perGroup}: multiplica ${groups} × ${perGroup}.`,
        en: `There are ${groups} equal groups of ${perGroup}: multiply ${groups} × ${perGroup}.`,
      },
      hint2: {
        es: `Multiplica ${groups} × ${perGroup} para hallar el total.`,
        en: `Multiply ${groups} × ${perGroup} to find the total.`,
      },
      explanation: {
        es: `¡Excelente! ${groups} × ${perGroup} = ${ans} ${cfg.g4.unit.es}.`,
        en: `Excellent! ${groups} × ${perGroup} = ${ans} ${cfg.g4.unit.en}.`,
      },
    };
    return attachPaevInteraction(
      base,
      chosenMode === 'bar_builder' ? 'equation_builder' : chosenMode,
      {
        left: groups,
        operator: '×',
        right: perGroup,
        commutative: true,
        numberChoices: [groups, perGroup, groups + perGroup],
        operatorChoices: makeOperatorChoices(grade),
      },
      rng
    );
  }

  // Grade 5: 2-step multiplicative + subtraction quest
  const boxes = randInt(5, 9, rng);
  const perBox = randInt(8, 14, rng);
  const used = randInt(12, 24, rng);
  const total = boxes * perBox;
  const ans = total - used;
  const base: PaevChallenge = {
    id: nextId(cfg.idPrefix),
    grade,
    zoneId: cfg.zoneId,
    engine: 'paev',
    difficulty,
    paevCategory: 'multiplicativo',
    capacity: 'estrategias',
    umcFocus: 'paev',
    mineduCode: `C5-5G-PAEV-${cfg.codeTag}`,
    prompt: cfg.g5.prompt,
    story: cfg.g5.story(boxes, perBox, used),
    question: cfg.g5.question,
    correctAnswer: ans,
    unit: cfg.g5.unit,
    operationLabel: `(${boxes} × ${perBox}) − ${used} = ${ans}`,
    options: makeUniqueOptions(ans, [total, total + used, Math.max(2, ans - perBox)], rng),
    barModel: {
      type: 'part_whole',
      topLabel: { es: `Total (${boxes} × ${perBox})`, en: `Total (${boxes} × ${perBox})` },
      topValue: String(total),
      parts: [
        { label: cfg.g5.usedLabel, value: String(used), color: 'rose' },
        { label: { es: 'Quedan', en: 'Left' }, value: '?', isUnknown: true, color: 'emerald' },
      ],
    },
    hint1: {
      es: `Paso 1: calcula el total inicial con ${boxes} × ${perBox} = ${total}.`,
      en: `Step 1: find the starting total with ${boxes} × ${perBox} = ${total}.`,
    },
    hint2: {
      es: `Paso 2: resta ${used} al total (${total}).`,
      en: `Step 2: subtract ${used} from the total (${total}).`,
    },
    explanation: {
      es: `¡Gran estrategia! ${boxes} × ${perBox} = ${total}, y ${total} − ${used} = ${ans} ${cfg.g5.unit.es}.`,
      en: `Great strategy! ${boxes} × ${perBox} = ${total}, and ${total} − ${used} = ${ans} ${cfg.g5.unit.en}.`,
    },
  };
  return attachPaevInteraction(
    base,
    chosenMode === 'equation_builder' ? 'bar_builder' : chosenMode,
    undefined,
    rng
  );
}

function adaptChallengeToZone(
  challenge: MathChallenge,
  zoneId: ZoneId,
  prefixEs: string,
  prefixEn: string
): MathChallenge {
  return {
    ...challenge,
    id: nextId(zoneId.slice(0, 3)),
    zoneId,
    prompt: {
      es: `${prefixEs}: ${challenge.prompt.es}`,
      en: `${prefixEn}: ${challenge.prompt.en}`,
    },
  };
}

export function generateLarcomarChallenge(
  grade: Grade,
  difficulty: 1 | 2 | 3,
  indexInMission: number,
  rng: Rng = Math.random
): MathChallenge {
  const slot = indexInMission % 10;
  if (slot === 0) return generateBodegaChallenge(grade, difficulty, indexInMission, rng, LARCOMAR_THEME, 'pay_exact');
  if (slot === 1) return generateBodegaChallenge(grade, difficulty, indexInMission, rng, LARCOMAR_THEME, 'give_change');
  if (slot === 2) return generateBodegaChallenge(grade, difficulty, indexInMission, rng, LARCOMAR_THEME, 'cart_budget');
  if (slot === 3) return generateBodegaChallenge(grade, difficulty, indexInMission, rng, LARCOMAR_THEME, 'price_sort');
  if (slot === 4) return generateThemedLimaPaevChallenge('larcomar', grade, difficulty, indexInMission, rng, 'bar_builder');
  if (slot === 5) return generateThemedLimaPaevChallenge('larcomar', grade, difficulty, indexInMission, rng, 'equation_builder');
  if (slot === 6) return generateThemedLimaPaevChallenge('larcomar', grade, difficulty, indexInMission, rng, 'keypad');
  if (slot === 7) return generateMatificLabChallenge('larcomar', grade, difficulty, 'balance_scale', rng);
  if (slot === 8) return generateMatificLabChallenge('larcomar', grade, difficulty, 'number_line', rng);
  return generateMatificLabChallenge('larcomar', grade, difficulty, 'bucket_sort', rng);
}

export function generatePentagonitoChallenge(
  grade: Grade,
  difficulty: 1 | 2 | 3,
  indexInMission: number,
  rng: Rng = Math.random
): MathChallenge {
  const slot = indexInMission % 10;
  if (slot === 0) {
    return adaptChallengeToZone(
      generateBase10Challenge(grade, difficulty, indexInMission, rng, 'build'),
      'pentagonito',
      'En El Pentagonito',
      'At El Pentagonito'
    );
  }
  if (slot === 1) {
    return adaptChallengeToZone(
      generateBase10Challenge(grade, difficulty, indexInMission, rng, 'decompose_cards'),
      'pentagonito',
      'Circuito El Pentagonito',
      'El Pentagonito Track'
    );
  }
  if (slot === 2) {
    return adaptChallengeToZone(
      generateBase10Challenge(grade, difficulty, indexInMission, rng, 'regroup_add'),
      'pentagonito',
      'Reto deportivo en El Pentagonito',
      'Sports quest at El Pentagonito'
    );
  }
  if (slot === 3) return generateThemedLimaPaevChallenge('pentagonito', grade, difficulty, indexInMission, rng, 'bar_builder');
  if (slot === 4) return generateThemedLimaPaevChallenge('pentagonito', grade, difficulty, indexInMission, rng, 'equation_builder');
  if (slot === 5) return generateBodegaChallenge(grade, difficulty, indexInMission, rng, PENTAGONITO_THEME, 'pay_exact');
  if (slot === 6) return generateMatificLabChallenge('pentagonito', grade, difficulty, 'number_line', rng);
  if (slot === 7) return generateMatificLabChallenge('pentagonito', grade, difficulty, 'balance_scale', rng);
  if (slot === 8) return generateMatificLabChallenge('pentagonito', grade, difficulty, 'bucket_sort', rng);
  return generateMatificLabChallenge('pentagonito', grade, difficulty, 'number_line', rng);
}

export function generateElPoloChallenge(
  grade: Grade,
  difficulty: 1 | 2 | 3,
  indexInMission: number,
  rng: Rng = Math.random
): MathChallenge {
  const slot = indexInMission % 10;
  if (slot === 0) return generateBodegaChallenge(grade, difficulty, indexInMission, rng, ELPOLO_THEME, 'pay_exact');
  if (slot === 1) return generateBodegaChallenge(grade, difficulty, indexInMission, rng, ELPOLO_THEME, 'give_change');
  if (slot === 2) return generateBodegaChallenge(grade, difficulty, indexInMission, rng, ELPOLO_THEME, 'cart_budget');
  if (slot === 3) return generateBodegaChallenge(grade, difficulty, indexInMission, rng, ELPOLO_THEME, 'price_sort');
  if (slot === 4) {
    return adaptChallengeToZone(
      generateFractionMentalChallenge(
        grade,
        difficulty,
        indexInMission,
        rng,
        grade <= 3 ? 'array_builder' : 'fraction_build'
      ),
      'elpolo',
      'En el C.C. El Polo',
      'At C.C. El Polo'
    );
  }
  if (slot === 5) {
    return adaptChallengeToZone(
      generateFractionMentalChallenge(
        grade,
        difficulty,
        indexInMission,
        rng,
        grade <= 3 ? 'equal_sharing' : 'fraction_compare'
      ),
      'elpolo',
      'En el C.C. El Polo',
      'At C.C. El Polo'
    );
  }
  if (slot === 6) return generateThemedLimaPaevChallenge('elpolo', grade, difficulty, indexInMission, rng, 'bar_builder');
  if (slot === 7) return generateMatificLabChallenge('elpolo', grade, difficulty, 'balance_scale', rng);
  if (slot === 8) return generateMatificLabChallenge('elpolo', grade, difficulty, 'number_line', rng);
  return generateMatificLabChallenge('elpolo', grade, difficulty, 'bucket_sort', rng);
}

export function generateInversoChallenge(
  grade: Grade,
  difficulty: 1 | 2 | 3,
  indexInMission: number,
  rng: Rng = Math.random
): MathChallenge {
  const slot = indexInMission % 10;
  if (slot === 0) return generateThemedLimaPaevChallenge('inverso', grade, difficulty, indexInMission, rng, 'bar_builder');
  if (slot === 1) return generateThemedLimaPaevChallenge('inverso', grade, difficulty, indexInMission, rng, 'equation_builder');
  if (slot === 2) return generateThemedLimaPaevChallenge('inverso', grade, difficulty, indexInMission, rng, 'keypad');
  if (slot === 3) return generateBodegaChallenge(grade, difficulty, indexInMission, rng, INVERSO_THEME, 'pay_exact');
  if (slot === 4) return generateBodegaChallenge(grade, difficulty, indexInMission, rng, INVERSO_THEME, 'give_change');
  if (slot === 5) return generateBodegaChallenge(grade, difficulty, indexInMission, rng, INVERSO_THEME, 'cart_budget');
  if (slot === 6) {
    return adaptChallengeToZone(
      generateFractionMentalChallenge(
        grade,
        difficulty,
        indexInMission,
        rng,
        grade <= 3 ? 'array_builder' : 'fraction_build'
      ),
      'inverso',
      'En Inverso Sala Arcade',
      'At Inverso Arcade'
    );
  }
  if (slot === 7) return generateMatificLabChallenge('inverso', grade, difficulty, 'balance_scale', rng);
  if (slot === 8) return generateMatificLabChallenge('inverso', grade, difficulty, 'number_line', rng);
  return generateMatificLabChallenge('inverso', grade, difficulty, 'bucket_sort', rng);
}

export function generateFunJungleChallenge(
  grade: Grade,
  difficulty: 1 | 2 | 3,
  indexInMission: number,
  rng: Rng = Math.random
): MathChallenge {
  const slot = indexInMission % 10;
  if (slot === 0) {
    return adaptChallengeToZone(
      generateFractionMentalChallenge(
        grade,
        difficulty,
        indexInMission,
        rng,
        grade <= 3 ? 'array_builder' : 'fraction_build'
      ),
      'funjungle',
      'En Fun Jungle',
      'At Fun Jungle'
    );
  }
  if (slot === 1) {
    return adaptChallengeToZone(
      generateFractionMentalChallenge(
        grade,
        difficulty,
        indexInMission,
        rng,
        grade <= 3 ? 'equal_sharing' : 'fraction_compare'
      ),
      'funjungle',
      'En Fun Jungle',
      'At Fun Jungle'
    );
  }
  if (slot === 2) {
    return adaptChallengeToZone(
      generateFractionMentalChallenge(
        grade,
        difficulty,
        indexInMission,
        rng,
        grade <= 3 ? 'array_builder' : 'fraction_build'
      ),
      'funjungle',
      'Inflata Park Fun Jungle',
      'Fun Jungle Inflata Park'
    );
  }
  if (slot === 3) return generateThemedLimaPaevChallenge('funjungle', grade, difficulty, indexInMission, rng, 'bar_builder');
  if (slot === 4) return generateThemedLimaPaevChallenge('funjungle', grade, difficulty, indexInMission, rng, 'equation_builder');
  if (slot === 5) return generateBodegaChallenge(grade, difficulty, indexInMission, rng, FUNJUNGLE_THEME, 'pay_exact');
  if (slot === 6) return generateBodegaChallenge(grade, difficulty, indexInMission, rng, FUNJUNGLE_THEME, 'give_change');
  if (slot === 7) return generateMatificLabChallenge('funjungle', grade, difficulty, 'number_line', rng);
  if (slot === 8) return generateMatificLabChallenge('funjungle', grade, difficulty, 'balance_scale', rng);
  return generateMatificLabChallenge('funjungle', grade, difficulty, 'bucket_sort', rng);
}

export function generateEurekaChallenge(
  grade: Grade,
  difficulty: 1 | 2 | 3,
  indexInMission: number,
  rng: Rng = Math.random
): MathChallenge {
  const slot = indexInMission % 10;
  if (slot === 0) return generateMatificLabChallenge('eureka', grade, difficulty, 'number_line', rng);
  if (slot === 1) return generateMatificLabChallenge('eureka', grade, difficulty, 'balance_scale', rng);
  if (slot === 2) return generateMatificLabChallenge('eureka', grade, difficulty, 'bucket_sort', rng);
  if (slot === 3) return generateThemedLimaPaevChallenge('eureka', grade, difficulty, indexInMission, rng, 'bar_builder');
  if (slot === 4) return generateThemedLimaPaevChallenge('eureka', grade, difficulty, indexInMission, rng, 'equation_builder');
  if (slot === 5) return generateBodegaChallenge(grade, difficulty, indexInMission, rng, EUREKA_THEME, 'pay_exact');
  if (slot === 6) return generateBodegaChallenge(grade, difficulty, indexInMission, rng, EUREKA_THEME, 'cart_budget');
  if (slot === 7) {
    return adaptChallengeToZone(
      generateBase10Challenge(grade, difficulty, indexInMission, rng, 'decompose_cards'),
      'eureka',
      'Tablero Eureka Park',
      'Eureka Park Scoreboard'
    );
  }
  if (slot === 8) {
    return adaptChallengeToZone(
      generateBase10Challenge(grade, difficulty, indexInMission, rng, 'regroup_sub'),
      'eureka',
      'Reto Xtreme Arena (Eureka Park)',
      'Xtreme Arena Quest (Eureka Park)'
    );
  }
  return generateMatificLabChallenge('eureka', grade, difficulty, 'balance_scale', rng);
}

function generateArenalesPaevChallenge(
  grade: Grade,
  difficulty: 1 | 2 | 3,
  indexInMission: number,
  rng: Rng = Math.random,
  forcedInteraction?: PaevChallenge['interactionMode']
): PaevChallenge {
  const kidNames = shuffle(['Mateo', 'Sofía', 'Camila', 'Diego', 'Valentina', 'Lucas', 'Renata', 'Thiago'], rng);
  const n1 = kidNames[0];
  const n2 = kidNames[1];
  const modeCycle: Array<PaevChallenge['interactionMode']> = [
    'bar_builder',
    'equation_builder',
    'keypad',
    'bar_builder',
  ];
  const chosenMode = forcedInteraction || modeCycle[indexInMission % modeCycle.length];

  if (grade <= 2) {
    const start = grade === 1 ? randInt(6, 18, rng) : randInt(16, 44, rng);
    const added = grade === 1 ? randInt(3, 10, rng) : randInt(9, 25, rng);
    const ans = start + added;
    const base: PaevChallenge = {
      id: nextId('arn-paev'),
      grade,
      zoneId: 'arenales',
      engine: 'paev',
      difficulty,
      paevCategory: 'cambio',
      capacity: 'traduce',
      umcFocus: 'paev',
      mineduCode: `C3-${grade}G-PAEV-ARENALES`,
      prompt: {
        es: 'Resuelve este reto de coleccionables en el Centro Comercial Arenales.',
        en: 'Solve this collectibles quest at Centro Comercial Arenales.',
      },
      story: {
        es: `${n1} tenía ${start} cartas coleccionables y compró ${added} cartas nuevas en una tienda de Arenales.`,
        en: `${n1} had ${start} trading cards and bought ${added} new cards at a shop in Arenales.`,
      },
      question: {
        es: `¿Cuántas cartas coleccionables tiene ${n1} ahora?`,
        en: `How many trading cards does ${n1} have now?`,
      },
      correctAnswer: ans,
      unit: { es: 'cartas', en: 'cards' },
      operationLabel: `${start} + ${added} = ${ans}`,
      options: makeUniqueOptions(ans, [Math.abs(start - added), ans + 10, ans - 2], rng),
      barModel: {
        type: 'part_whole',
        topLabel: { es: 'Total de cartas', en: 'Total cards' },
        topValue: '?',
        parts: [
          { label: { es: 'Inicio', en: 'Start' }, value: String(start), color: 'sky' },
          { label: { es: 'Compradas', en: 'Bought' }, value: `+${added}`, color: 'emerald' },
        ],
      },
      hint1: {
        es: `Al comprar cartas nuevas, la colección aumenta: suma ${start} + ${added}.`,
        en: `Buying new cards increases the collection: add ${start} + ${added}.`,
      },
      hint2: {
        es: `Junta las dos partes (${start} y ${added}).`,
        en: `Join both parts (${start} and ${added}).`,
      },
      explanation: {
        es: `¡Genial! ${start} + ${added} = ${ans} cartas coleccionables en total.`,
        en: `Awesome! ${start} + ${added} = ${ans} trading cards in total.`,
      },
    };
    return attachPaevInteraction(
      base,
      chosenMode,
      {
        left: start,
        operator: '+',
        right: added,
        commutative: true,
        numberChoices: [start, added, Math.abs(start - added) || 5],
        operatorChoices: makeOperatorChoices(grade),
      },
      rng
    );
  }

  if (grade === 3) {
    const baseVal = randInt(24, 58, rng);
    const diff = randInt(12, 28, rng);
    const ans = baseVal + diff;
    const base: PaevChallenge = {
      id: nextId('arn-paev'),
      grade,
      zoneId: 'arenales',
      engine: 'paev',
      difficulty,
      paevCategory: 'comparacion',
      capacity: 'traduce',
      umcFocus: 'paev',
      mineduCode: 'C4-3G-PAEV-ARENALES',
      prompt: {
        es: 'Compara los puntajes del torneo arcade en Arenales.',
        en: 'Compare the arcade tournament scores at Arenales.',
      },
      story: {
        es: `En el salón de arcade de Arenales, ${n1} ganó ${baseVal} tickets. ${n2} ganó ${diff} tickets más que ${n1}.`,
        en: `At the Arenales arcade, ${n1} won ${baseVal} tickets. ${n2} won ${diff} more tickets than ${n1}.`,
      },
      question: {
        es: `¿Cuántos tickets ganó ${n2}?`,
        en: `How many tickets did ${n2} win?`,
      },
      correctAnswer: ans,
      unit: { es: 'tickets', en: 'tickets' },
      operationLabel: `${baseVal} + ${diff} = ${ans}`,
      options: makeUniqueOptions(ans, [Math.max(2, baseVal - diff), ans + 10, ans - 4], rng),
      barModel: {
        type: 'comparison',
        topLabel: { es: `Tickets de ${n2}`, en: `${n2}'s tickets` },
        topValue: '?',
        parts: [
          { label: { es: `${n1}`, en: `${n1}` }, value: String(baseVal), color: 'sky' },
          { label: { es: 'Más', en: 'More' }, value: `+${diff}`, color: 'amber' },
        ],
      },
      hint1: {
        es: `${n2} tiene MÁS tickets que ${n1}, así que suma ${baseVal} + ${diff}.`,
        en: `${n2} has MORE tickets than ${n1}, so add ${baseVal} + ${diff}.`,
      },
      hint2: {
        es: `Suma ${baseVal} + ${diff} = ${ans}.`,
        en: `Add ${baseVal} + ${diff} = ${ans}.`,
      },
      explanation: {
        es: `¡Perfecto! ${baseVal} + ${diff} = ${ans} tickets para ${n2}.`,
        en: `Perfect! ${baseVal} + ${diff} = ${ans} tickets for ${n2}.`,
      },
    };
    return attachPaevInteraction(
      base,
      chosenMode,
      {
        left: baseVal,
        operator: '+',
        right: diff,
        commutative: true,
        numberChoices: [baseVal, diff, makeUniqueDistractor([baseVal, diff], [Math.abs(baseVal - diff), baseVal + 10])],
        operatorChoices: makeOperatorChoices(grade),
      },
      rng
    );
  }

  if (grade === 4) {
    const packs = randInt(4, 8, rng);
    const perPack = randInt(6, 12, rng);
    const ans = packs * perPack;
    const base: PaevChallenge = {
      id: nextId('arn-paev'),
      grade,
      zoneId: 'arenales',
      engine: 'paev',
      difficulty,
      paevCategory: 'multiplicativo',
      capacity: 'estrategias',
      umcFocus: 'paev',
      mineduCode: 'C4-4G-PAEV-ARENALES',
      prompt: {
        es: 'Calcula el total de stickers coleccionables en Arenales.',
        en: 'Calculate the total collectible stickers at Arenales.',
      },
      story: {
        es: `${n1} compró ${packs} sobres de stickers holográficos en Arenales. Cada sobre trae exactamente ${perPack} stickers.`,
        en: `${n1} bought ${packs} holographic sticker packs at Arenales. Each pack has exactly ${perPack} stickers.`,
      },
      question: {
        es: `¿Cuántos stickers reunió ${n1} en total?`,
        en: `How many stickers did ${n1} collect in total?`,
      },
      correctAnswer: ans,
      unit: { es: 'stickers', en: 'stickers' },
      operationLabel: `${packs} × ${perPack} = ${ans}`,
      options: makeUniqueOptions(ans, [packs + perPack, ans + perPack, Math.max(4, ans - perPack)], rng),
      barModel: {
        type: 'equal_groups',
        topLabel: { es: `${packs} sobres iguales`, en: `${packs} equal packs` },
        topValue: '?',
        parts: Array.from({ length: Math.min(packs, 5) }, (_, idx) => ({
          label:
            idx === 4 && packs > 5
              ? { es: `×${packs - 4} más`, en: `×${packs - 4} more` }
              : { es: `Sobre ${idx + 1}`, en: `Pack ${idx + 1}` },
          value: String(perPack),
          color: idx % 2 === 0 ? ('sky' as const) : ('emerald' as const),
        })),
      },
      hint1: {
        es: `Hay ${packs} grupos iguales de ${perPack} stickers: multiplica ${packs} × ${perPack}.`,
        en: `There are ${packs} equal groups of ${perPack} stickers: multiply ${packs} × ${perPack}.`,
      },
      hint2: {
        es: `Multiplica ${packs} × ${perPack} para encontrar el total.`,
        en: `Multiply ${packs} × ${perPack} to find the total.`,
      },
      explanation: {
        es: `¡Excelente! ${packs} × ${perPack} = ${ans} stickers holográficos.`,
        en: `Excellent! ${packs} × ${perPack} = ${ans} holographic stickers.`,
      },
    };
    return attachPaevInteraction(
      base,
      chosenMode === 'bar_builder' ? 'equation_builder' : chosenMode,
      {
        left: packs,
        operator: '×',
        right: perPack,
        commutative: true,
        numberChoices: [packs, perPack, packs + perPack],
        operatorChoices: makeOperatorChoices(grade),
      },
      rng
    );
  }

  // Grade 5: 2-step manga quest
  const boxes = randInt(5, 9, rng);
  const perBox = randInt(8, 14, rng);
  const traded = randInt(12, 24, rng);
  const total = boxes * perBox;
  const ans = total - traded;
  const base: PaevChallenge = {
    id: nextId('arn-paev'),
    grade,
    zoneId: 'arenales',
    engine: 'paev',
    difficulty,
    paevCategory: 'multiplicativo',
    capacity: 'estrategias',
    umcFocus: 'paev',
    mineduCode: 'C5-5G-PAEV-ARENALES',
    prompt: {
      es: 'Reto multietapa en el Centro Comercial Arenales.',
      en: 'Multi-step quest at Centro Comercial Arenales.',
    },
    story: {
      es: `Una tienda de Arenales recibió ${boxes} cajas con ${perBox} tomos de manga en cada una. Durante la tarde vendieron ${traded} tomos.`,
      en: `A shop at Arenales received ${boxes} boxes with ${perBox} manga volumes each. In the afternoon they sold ${traded} volumes.`,
    },
    question: {
      es: '¿Cuántos tomos de manga quedaron en la tienda?',
      en: 'How many manga volumes were left in the shop?',
    },
    correctAnswer: ans,
    unit: { es: 'tomos', en: 'volumes' },
    operationLabel: `(${boxes} × ${perBox}) − ${traded} = ${ans}`,
    options: makeUniqueOptions(ans, [total, total + traded, Math.max(2, ans - perBox)], rng),
    barModel: {
      type: 'part_whole',
      topLabel: { es: `Total (${boxes} × ${perBox})`, en: `Total (${boxes} × ${perBox})` },
      topValue: String(total),
      parts: [
        { label: { es: 'Vendidos', en: 'Sold' }, value: String(traded), color: 'rose' },
        { label: { es: 'Quedan', en: 'Left' }, value: '?', isUnknown: true, color: 'emerald' },
      ],
    },
    hint1: {
      es: `Paso 1: calcula el total inicial con ${boxes} × ${perBox} = ${total}.`,
      en: `Step 1: find the starting total with ${boxes} × ${perBox} = ${total}.`,
    },
    hint2: {
      es: `Paso 2: resta los ${traded} tomos vendidos al total (${total}).`,
      en: `Step 2: subtract the ${traded} sold volumes from the total (${total}).`,
    },
    explanation: {
      es: `¡Gran estrategia! ${boxes} × ${perBox} = ${total}, y ${total} − ${traded} = ${ans} tomos.`,
      en: `Great strategy! ${boxes} × ${perBox} = ${total}, and ${total} − ${traded} = ${ans} volumes.`,
    },
  };
  return attachPaevInteraction(
    base,
    chosenMode === 'equation_builder' ? 'bar_builder' : chosenMode,
    undefined,
    rng
  );
}

export function generateArenalesChallenge(
  grade: Grade,
  difficulty: 1 | 2 | 3,
  indexInMission: number,
  rng: Rng = Math.random
): MathChallenge {
  const slot = indexInMission % 10;
  if (slot === 0) return generateBodegaChallenge(grade, difficulty, indexInMission, rng, ARENALES_THEME, 'pay_exact');
  if (slot === 1) return generateBodegaChallenge(grade, difficulty, indexInMission, rng, ARENALES_THEME, 'give_change');
  if (slot === 2) return generateBodegaChallenge(grade, difficulty, indexInMission, rng, ARENALES_THEME, 'cart_budget');
  if (slot === 3) return generateBodegaChallenge(grade, difficulty, indexInMission, rng, ARENALES_THEME, 'price_sort');
  if (slot === 4) return generateArenalesPaevChallenge(grade, difficulty, indexInMission, rng, 'bar_builder');
  if (slot === 5) return generateArenalesPaevChallenge(grade, difficulty, indexInMission, rng, 'equation_builder');
  if (slot === 6) return generateArenalesPaevChallenge(grade, difficulty, indexInMission, rng, 'keypad');
  if (slot === 7) return generateMatificLabChallenge('arenales', grade, difficulty, 'balance_scale', rng);
  if (slot === 8) return generateMatificLabChallenge('arenales', grade, difficulty, 'bucket_sort', rng);
  return generateMatificLabChallenge('arenales', grade, difficulty, 'number_line', rng);
}

export function generateJockeyChallenge(
  grade: Grade,
  difficulty: 1 | 2 | 3,
  indexInMission: number,
  rng: Rng = Math.random
): MathChallenge {
  const slot = indexInMission % 10;
  if (slot === 0) return generateBodegaChallenge(grade, difficulty, indexInMission, rng, JOCKEY_THEME, 'pay_exact');
  if (slot === 1) return generateBodegaChallenge(grade, difficulty, indexInMission, rng, JOCKEY_THEME, 'give_change');
  if (slot === 2) return generateBodegaChallenge(grade, difficulty, indexInMission, rng, JOCKEY_THEME, 'cart_budget');
  if (slot === 3) return generateBodegaChallenge(grade, difficulty, indexInMission, rng, JOCKEY_THEME, 'price_sort');
  if (slot === 4 || slot === 5) {
    const base = generateFractionMentalChallenge(grade, difficulty, indexInMission, rng);
    return {
      ...base,
      id: nextId('jky'),
      zoneId: 'jockey',
      prompt: {
        es: `En el Jockey Plaza: ${base.prompt.es}`,
        en: `At Jockey Plaza: ${base.prompt.en}`,
      },
    };
  }
  if (slot === 6) return generateMatificLabChallenge('jockey', grade, difficulty, 'balance_scale', rng);
  if (slot === 7) return generateMatificLabChallenge('jockey', grade, difficulty, 'number_line', rng);
  if (slot === 8) return generateMatificLabChallenge('jockey', grade, difficulty, 'bucket_sort', rng);
  return generateBodegaChallenge(grade, difficulty, indexInMission, rng, JOCKEY_THEME, 'give_change');
}

export function generateZoneSlotChallenge(
  zoneId: ZoneId,
  grade: Grade,
  difficulty: 1 | 2 | 3,
  slotIndex: number,
  rng: Rng = Math.random
): MathChallenge {
  const slot = slotIndex % 10;

  if (zoneId === 'metropolitano') {
    const plan: Array<() => MathChallenge> = [
      () => generateBase10Challenge(grade, difficulty, slotIndex, rng, 'build'),
      () => generateBase10Challenge(grade, difficulty, slotIndex, rng, 'decompose_cards'),
      () => generateBase10Challenge(grade, difficulty, slotIndex, rng, 'regroup_add'),
      () => generateBase10Challenge(grade, difficulty, slotIndex, rng, 'regroup_sub'),
      () => generateMatificLabChallenge('metropolitano', grade, difficulty, 'number_line', rng),
      () => generateMatificLabChallenge('metropolitano', grade, difficulty, 'balance_scale', rng),
      () => generateMatificLabChallenge('metropolitano', grade, difficulty, 'bucket_sort', rng),
      () => generateBase10Challenge(grade, difficulty, slotIndex, rng, 'decompose_cards'),
      () => generateMatificLabChallenge('metropolitano', grade, difficulty, 'number_line', rng),
      () => generateBase10Challenge(grade, difficulty, slotIndex, rng, 'regroup_add'),
    ];
    return plan[slot]();
  }

  if (zoneId === 'bodega') {
    const plan: Array<() => MathChallenge> = [
      () => generateBodegaChallenge(grade, difficulty, slotIndex, rng, DEFAULT_BODEGA_THEME, 'pay_exact'),
      () => generateBodegaChallenge(grade, difficulty, slotIndex, rng, DEFAULT_BODEGA_THEME, 'give_change'),
      () => generateBodegaChallenge(grade, difficulty, slotIndex, rng, DEFAULT_BODEGA_THEME, 'cart_budget'),
      () => generateBodegaChallenge(grade, difficulty, slotIndex, rng, DEFAULT_BODEGA_THEME, 'price_sort'),
      () => generateMatificLabChallenge('bodega', grade, difficulty, 'balance_scale', rng),
      () => generateBodegaChallenge(grade, difficulty, slotIndex, rng, DEFAULT_BODEGA_THEME, 'pay_exact'),
      () => generateBodegaChallenge(grade, difficulty, slotIndex, rng, DEFAULT_BODEGA_THEME, 'give_change'),
      () => generateMatificLabChallenge('bodega', grade, difficulty, 'bucket_sort', rng),
      () => generateBodegaChallenge(grade, difficulty, slotIndex, rng, DEFAULT_BODEGA_THEME, 'cart_budget'),
      () => generateMatificLabChallenge('bodega', grade, difficulty, 'number_line', rng),
    ];
    return plan[slot]();
  }

  if (zoneId === 'parque') {
    const plan: Array<() => MathChallenge> = [
      () => generatePaevChallenge(grade, difficulty, slotIndex, rng, 'bar_builder'),
      () => generatePaevChallenge(grade, difficulty, slotIndex + 1, rng, 'equation_builder'),
      () => generatePaevChallenge(grade, difficulty, slotIndex + 2, rng, 'keypad'),
      () => generateMatificLabChallenge('parque', grade, difficulty, 'balance_scale', rng),
      () => generateMatificLabChallenge('parque', grade, difficulty, 'bucket_sort', rng),
      () => generatePaevChallenge(grade, difficulty, slotIndex + 3, rng, 'bar_builder'),
      () => generatePaevChallenge(grade, difficulty, slotIndex + 4, rng, 'equation_builder'),
      () => generateMatificLabChallenge('parque', grade, difficulty, 'number_line', rng),
      () => generatePaevChallenge(grade, difficulty, slotIndex + 5, rng, 'keypad'),
      () =>
        grade <= 3
          ? {
              ...generateFractionMentalChallenge(grade, difficulty, slotIndex, rng, 'equal_sharing'),
              zoneId: 'parque',
            }
          : generatePaevChallenge(grade, difficulty, slotIndex + 6, rng, 'choice'),
    ];
    return plan[slot]();
  }

  if (zoneId === 'cocina') {
    if (grade <= 3) {
      const plan: Array<() => MathChallenge> = [
        () => generateFractionMentalChallenge(grade, difficulty, slotIndex, rng, 'array_builder'),
        () => generateFractionMentalChallenge(grade, difficulty, slotIndex, rng, 'equal_sharing'),
        () => generateMatificLabChallenge('cocina', grade, difficulty, 'balance_scale', rng),
        () => generateMatificLabChallenge('cocina', grade, difficulty, 'number_line', rng),
        () => generateMatificLabChallenge('cocina', grade, difficulty, 'bucket_sort', rng),
        () => generateFractionMentalChallenge(grade, difficulty, slotIndex, rng, 'array_builder'),
        () => generateFractionMentalChallenge(grade, difficulty, slotIndex, rng, 'equal_sharing'),
        () => generateFractionMentalChallenge(grade, difficulty, slotIndex, rng, 'mental_choice'),
        () => generateFractionMentalChallenge(grade, difficulty, slotIndex, rng, 'mental_array'),
        () => generateMatificLabChallenge('cocina', grade, difficulty, 'balance_scale', rng),
      ];
      return plan[slot]();
    }

    const plan45: Array<() => MathChallenge> = [
      () => generateFractionMentalChallenge(grade, difficulty, slotIndex, rng, 'fraction_build'),
      () => generateFractionMentalChallenge(grade, difficulty, slotIndex, rng, 'fraction_compare'),
      () => generateMatificLabChallenge('cocina', grade, difficulty, 'number_line', rng),
      () => generateMatificLabChallenge('cocina', grade, difficulty, 'balance_scale', rng),
      () => generateMatificLabChallenge('cocina', grade, difficulty, 'bucket_sort', rng),
      () => generateFractionMentalChallenge(grade, difficulty, slotIndex, rng, 'fraction_build'),
      () => generateFractionMentalChallenge(grade, difficulty, slotIndex, rng, 'fraction_compare'),
      () => generateMatificLabChallenge('cocina', grade, difficulty, 'number_line', rng),
      () => generateMatificLabChallenge('cocina', grade, difficulty, 'bucket_sort', rng),
      () =>
        grade >= 5
          ? generateFractionMentalChallenge(grade, difficulty, slotIndex, rng, 'mental_choice')
          : generateMatificLabChallenge('cocina', grade, difficulty, 'balance_scale', rng),
    ];
    return plan45[slot]();
  }

  if (zoneId === 'arenales' || zoneId === 'elpolo') {
    const plan: Array<() => MathChallenge> = [
      () => generateDatosChallenge(zoneId, grade, difficulty, 0, rng),
      () => ({
        ...generateMatificLabChallenge(zoneId, grade, difficulty, 'bucket_sort', rng),
        competency: 'datos',
        mineduCode: `C${grade <= 2 ? 3 : grade <= 4 ? 4 : 5}-${grade}G-DAT-SORT`,
      }),
      () => ({
        ...generateMatificLabChallenge(zoneId, grade, difficulty, 'balance_scale', rng),
        competency: 'datos',
        mineduCode: `C${grade <= 2 ? 3 : grade <= 4 ? 4 : 5}-${grade}G-DAT-BAL`,
      }),
      () => generateDatosChallenge(zoneId, grade, difficulty, 1, rng),
      () => ({
        ...generateMatificLabChallenge(zoneId, grade, difficulty, 'number_line', rng),
        competency: 'datos',
        mineduCode: `C${grade <= 2 ? 3 : grade <= 4 ? 4 : 5}-${grade}G-DAT-LINE`,
      }),
      () => ({
        ...generateMatificLabChallenge(zoneId, grade, difficulty, 'bucket_sort', rng),
        competency: 'datos',
        mineduCode: `C${grade <= 2 ? 3 : grade <= 4 ? 4 : 5}-${grade}G-DAT-SORT2`,
      }),
      () => generateDatosChallenge(zoneId, grade, difficulty, 2, rng),
      () => ({
        ...generateMatificLabChallenge(zoneId, grade, difficulty, 'balance_scale', rng),
        competency: 'datos',
        mineduCode: `C${grade <= 2 ? 3 : grade <= 4 ? 4 : 5}-${grade}G-DAT-BAL2`,
      }),
      () => ({
        ...generateMatificLabChallenge(zoneId, grade, difficulty, 'number_line', rng),
        competency: 'datos',
        mineduCode: `C${grade <= 2 ? 3 : grade <= 4 ? 4 : 5}-${grade}G-DAT-LINE2`,
      }),
      () => generateDatosChallenge(zoneId, grade, difficulty, 3, rng),
    ];
    return plan[slot]();
  }

  if (zoneId === 'jockey') {
    return generateJockeyChallenge(grade, difficulty, slotIndex, rng);
  }

  if (zoneId === 'larcomar') {
    return generateLarcomarChallenge(grade, difficulty, slotIndex, rng);
  }

  if (zoneId === 'pentagonito' || zoneId === 'funjungle') {
    const plan: Array<() => MathChallenge> = [
      () => generateFormaChallenge(zoneId, grade, difficulty, 0, rng),
      () => ({
        ...generateMatificLabChallenge(zoneId, grade, difficulty, 'number_line', rng),
        competency: 'forma',
        mineduCode: `C${grade <= 2 ? 3 : grade <= 4 ? 4 : 5}-${grade}G-FOR-LINE`,
      }),
      () => ({
        ...generateMatificLabChallenge(zoneId, grade, difficulty, 'bucket_sort', rng),
        competency: 'forma',
        mineduCode: `C${grade <= 2 ? 3 : grade <= 4 ? 4 : 5}-${grade}G-FOR-SORT`,
      }),
      () => generateFormaChallenge(zoneId, grade, difficulty, 1, rng),
      () => ({
        ...generateMatificLabChallenge(zoneId, grade, difficulty, 'balance_scale', rng),
        competency: 'forma',
        mineduCode: `C${grade <= 2 ? 3 : grade <= 4 ? 4 : 5}-${grade}G-FOR-BAL`,
      }),
      () => generateFormaChallenge(zoneId, grade, difficulty, 2, rng),
      () => ({
        ...generateMatificLabChallenge(zoneId, grade, difficulty, 'number_line', rng),
        competency: 'forma',
        mineduCode: `C${grade <= 2 ? 3 : grade <= 4 ? 4 : 5}-${grade}G-FOR-LINE2`,
      }),
      () => ({
        ...generateMatificLabChallenge(zoneId, grade, difficulty, 'bucket_sort', rng),
        competency: 'forma',
        mineduCode: `C${grade <= 2 ? 3 : grade <= 4 ? 4 : 5}-${grade}G-FOR-SORT2`,
      }),
      () => generateFormaChallenge(zoneId, grade, difficulty, 3, rng),
      () => ({
        ...generateMatificLabChallenge(zoneId, grade, difficulty, 'balance_scale', rng),
        competency: 'forma',
        mineduCode: `C${grade <= 2 ? 3 : grade <= 4 ? 4 : 5}-${grade}G-FOR-BAL2`,
      }),
    ];
    return plan[slot]();
  }

  // inverso & eureka -> Competencia Regularidad, Equivalencia y Cambio
  const regPlan: Array<() => MathChallenge> = [
    () => generateRegularidadChallenge(zoneId, grade, difficulty, 0, rng),
    () => generateRegularidadChallenge(zoneId, grade, difficulty, 2, rng), // balance_scale
    () => ({
      ...generateMatificLabChallenge(zoneId, grade, difficulty, 'number_line', rng),
      competency: 'regularidad',
      mineduCode: `C${grade <= 2 ? 3 : grade <= 4 ? 4 : 5}-${grade}G-REG-LINE`,
    }),
    () => generateRegularidadChallenge(zoneId, grade, difficulty, 1, rng),
    () => ({
      ...generateMatificLabChallenge(zoneId, grade, difficulty, 'bucket_sort', rng),
      competency: 'regularidad',
      mineduCode: `C${grade <= 2 ? 3 : grade <= 4 ? 4 : 5}-${grade}G-REG-SORT`,
    }),
    () => generateRegularidadChallenge(zoneId, grade, difficulty, 5, rng), // balance_scale
    () => generateRegularidadChallenge(zoneId, grade, difficulty, 3, rng),
    () => ({
      ...generateMatificLabChallenge(zoneId, grade, difficulty, 'number_line', rng),
      competency: 'regularidad',
      mineduCode: `C${grade <= 2 ? 3 : grade <= 4 ? 4 : 5}-${grade}G-REG-LINE2`,
    }),
    () => ({
      ...generateMatificLabChallenge(zoneId, grade, difficulty, 'bucket_sort', rng),
      competency: 'regularidad',
      mineduCode: `C${grade <= 2 ? 3 : grade <= 4 ? 4 : 5}-${grade}G-REG-SORT2`,
    }),
    () => generateRegularidadChallenge(zoneId, grade, difficulty, 4, rng),
  ];
  return regPlan[slot]();
}

function challengeSignature(ch: MathChallenge): string {
  return `${ch.engine}:${ch.mineduCode}:${ch.prompt.es}`;
}

/**
 * Genera una misión completa de al menos 10 retos variados y en ORDEN ALEATORIO
 * para una zona y grado MINEDU dados, mezclando interacciones táctiles estilo Matific.
 */
export function generateMission(
  zoneId: ZoneId,
  grade: Grade,
  difficulty: 1 | 2 | 3 = 1,
  count = DEFAULT_MISSION_LENGTH,
  rng: Rng = Math.random,
  now: Date = new Date()
): MathChallenge[] {
  const safeCount = Math.max(DEFAULT_MISSION_LENGTH, count);
  const seen = new Set<string>();
  const list: MathChallenge[] = [];

  for (let i = 0; i < safeCount; i++) {
    let candidate = generateZoneSlotChallenge(zoneId, grade, difficulty, i, rng);
    for (let attempt = 0; attempt < 6; attempt++) {
      const sig = challengeSignature(candidate);
      if (!seen.has(sig)) {
        seen.add(sig);
        break;
      }
      candidate = generateZoneSlotChallenge(zoneId, grade, difficulty, i, rng);
    }
    list.push(candidate);
  }

  // Fisher-Yates shuffle for genuine randomized order every playthrough
  const shuffled = shuffle(list, rng);

  // Durante la temporada "Elf on the Shelf" (1 al 24 de diciembre), el Duende Travieso
  // deja notas mágicas en 3 retos aleatorios de la misión.
  if (isElfSeasonActive(now)) {
    const elfIndices = shuffle(
      shuffled.map((_, idx) => idx),
      rng
    ).slice(0, Math.min(3, shuffled.length));
    const notes = shuffle(ELF_CHALLENGE_NOTES, rng);
    elfIndices.forEach((targetIdx, noteIdx) => {
      shuffled[targetIdx] = {
        ...shuffled[targetIdx],
        elfNote: notes[noteIdx % notes.length],
      };
    });
  }

  return shuffled;
}

export interface PlacementQuestion {
  gradeTarget: Grade;
  prompt: BilingualText;
  options: string[];
  correctIndex: number;
}

export const PLACEMENT_QUESTIONS: PlacementQuestion[] = [
  {
    gradeTarget: 1,
    prompt: {
      es: 'Tienes 7 figuritas y te regalan 5 más. ¿Cuántas figuritas tienes ahora?',
      en: 'You have 7 stickers and get 5 more. How many stickers do you have now?',
    },
    options: ['10', '11', '12', '13'],
    correctIndex: 2,
  },
  {
    gradeTarget: 2,
    prompt: {
      es: 'En la bodega compras un pan de S/ 14 y un jugo de S/ 8. ¿Cuánto pagas en total?',
      en: 'At the bodega you buy bread for S/ 14 and juice for S/ 8. How much do you pay in total?',
    },
    options: ['S/ 20', 'S/ 22', 'S/ 24', 'S/ 18'],
    correctIndex: 1,
  },
  {
    gradeTarget: 3,
    prompt: {
      es: 'Hay 6 cajas con 7 alfajores cada una. ¿Cuántos alfajores hay en total?',
      en: 'There are 6 boxes with 7 alfajores each. How many alfajores are there in total?',
    },
    options: ['13', '36', '42', '49'],
    correctIndex: 2,
  },
  {
    gradeTarget: 4,
    prompt: {
      es: '¿Cómo se escribe en cifras "dos mil cincuenta y cuatro"?',
      en: 'How do you write "two thousand fifty-four" in digits?',
    },
    options: ['254', '2054', '20054', '2504'],
    correctIndex: 1,
  },
  {
    gradeTarget: 5,
    prompt: {
      es: 'Si pagas S/ 12.60 con un billete de S/ 20.00, ¿cuánto vuelto recibes?',
      en: 'If you pay S/ 12.60 with a S/ 20.00 bill, how much change do you get?',
    },
    options: ['S/ 8.40', 'S/ 7.40', 'S/ 7.60', 'S/ 8.60'],
    correctIndex: 1,
  },
  {
    gradeTarget: 6,
    prompt: {
      es: 'Compras 3 entradas de S/ 14.50 cada una y pagas con S/ 50.00. ¿Cuánto vuelto recibes?',
      en: 'You buy 3 tickets at S/ 14.50 each and pay with S/ 50.00. How much change do you get?',
    },
    options: ['S/ 6.50', 'S/ 7.50', 'S/ 5.50', 'S/ 8.50'],
    correctIndex: 0,
  },
];

export function recommendGradeFromPlacement(score: number): Grade {
  if (score <= 1) return 1;
  if (score === 2) return 2;
  if (score === 3) return 3;
  if (score === 4) return 4;
  if (score === 5) return 5;
  return 6;
}
