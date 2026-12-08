import type {
  Base10Challenge,
  BilingualText,
  BodegaChallenge,
  FractionMentalChallenge,
  Grade,
  MathChallenge,
  PaevChallenge,
  ZoneId,
} from '../types/curriculum';
import { formatSoles } from '../i18n/translations';

export type Rng = () => number;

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

/* ============================================================================
 * 1. MOTOR BASE DIEZ Y CANJE (Valor posicional, ceros intermedios y canje)
 * ========================================================================== */
export function generateBase10Challenge(
  grade: Grade,
  difficulty: 1 | 2 | 3,
  indexInMission: number,
  rng: Rng = Math.random
): Base10Challenge {
  const modes: Array<'build' | 'regroup_add' | 'regroup_sub'> =
    indexInMission % 3 === 0
      ? ['build']
      : indexInMission % 3 === 1
        ? ['regroup_add']
        : ['regroup_sub'];
  const mode = modes[0];

  if (mode === 'build') {
    if (grade === 2) {
      const target = difficulty === 1 ? randInt(14, 49, rng) : randInt(51, 98, rng);
      const d = Math.floor(target / 10);
      const u = target % 10;
      const words = numberToWords(target);
      return {
        id: nextId('b10'),
        grade,
        zoneId: 'metropolitano',
        engine: 'base10',
        difficulty,
        mode: 'build',
        maxPlace: 'D',
        targetNumber: target,
        capacity: 'comunica',
        umcFocus: 'valor_posicional',
        mineduCode: 'C3-2G-VP',
        prompt: {
          es: `El bus del Metropolitano lleva "${words.es}" pasajeros. Arma el número ${target} usando bloques Base Diez.`,
          en: `The Metropolitano bus carries "${words.en}" passengers. Build the number ${target} using Base-Ten blocks.`,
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
      // Ataca ceros intermedios en centenas (ej. 305, 408)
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
        difficulty,
        mode: 'build',
        maxPlace: 'C',
        targetNumber: target,
        highlightsZeroPlaceholder: useZeroMid,
        capacity: 'comunica',
        umcFocus: 'valor_posicional',
        mineduCode: 'C4-3G-VP',
        prompt: {
          es: `En la estación entraron "${words.es}" viajeros. Arma este número con bloques Base Diez.`,
          en: `"${words.en}" travelers entered the station. Build this number with Base-Ten blocks.`,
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

    // Grado 4 y 5: Unidades de millar + ceros intermedios (ej. "dos mil cinco" -> 2005)
    const um = randInt(1, grade === 4 ? 4 : 6, rng);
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
      difficulty,
      mode: 'build',
      maxPlace: 'UM',
      targetNumber: target,
      highlightsZeroPlaceholder: true,
      capacity: 'comunica',
      umcFocus: 'valor_posicional',
      mineduCode: grade === 4 ? 'C4-4G-VP' : 'C5-5G-VP',
      prompt: {
        es: `El tablero anuncia "${words.es}" boletos vendidos hoy. Ármalo sin olvidar las posiciones vacías.`,
        en: `The board announces "${words.en}" tickets sold today. Build it carefully with placeholders.`,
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
    if (grade === 2) {
      const aTens = randInt(1, 4, rng);
      const bTens = randInt(1, 3, rng);
      const aOnes = randInt(5, 9, rng);
      const bOnes = randInt(11 - aOnes, 9, rng); // guarantees regrouping!
      const a = aTens * 10 + aOnes;
      const b = bTens * 10 + bOnes;
      const target = a + b;
      return {
        id: nextId('b10'),
        grade,
        zoneId: 'metropolitano',
        engine: 'base10',
        difficulty,
        mode: 'regroup_add',
        maxPlace: 'D',
        operandA: a,
        operandB: b,
        targetNumber: target,
        capacity: 'estrategias',
        umcFocus: 'canje',
        mineduCode: 'C3-2G-CANJE-ADD',
        prompt: {
          es: `Subieron ${a} personas en la estación Central y luego ${b} en Javier Prado. Usa bloques para calcular ${a} + ${b}.`,
          en: `${a} riders boarded at Central station and ${b} more at Javier Prado. Use blocks to find ${a} + ${b}.`,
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
          es: `En la mañana viajaron ${a} escolares y en la tarde ${b}. Arma el resultado de ${a} + ${b} con Base Diez.`,
          en: `${a} students rode in the morning and ${b} in the afternoon. Build ${a} + ${b} with Base-Ten blocks.`,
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

    // Grades 4 & 5: addition into thousands with regrouping
    const a = randInt(640, 1850, rng);
    const b = randInt(475, 1385, rng);
    const target = a + b;
    return {
      id: nextId('b10'),
      grade,
      zoneId: 'metropolitano',
      engine: 'base10',
      difficulty,
      mode: 'regroup_add',
      maxPlace: 'UM',
      operandA: a,
      operandB: b,
      targetNumber: target,
      capacity: 'estrategias',
      umcFocus: 'canje',
      mineduCode: grade === 4 ? 'C4-4G-CANJE-ADD' : 'C5-5G-CANJE-ADD',
      prompt: {
        es: `Dos rutas de Lima transportaron ${a} y ${b} pasajeros. Arma el total (${a} + ${b}) en Base Diez.`,
        en: `Two Lima bus lines carried ${a} and ${b} riders. Build the total (${a} + ${b}) in Base-Ten.`,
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

  // mode === 'regroup_sub' (Resta con canje — incluyendo restas con ceros en 4.° y 5.°)
  if (grade === 2) {
    const aT = randInt(4, 8, rng);
    const bT = randInt(1, aT - 2, rng);
    const aU = randInt(0, 4, rng);
    const bU = randInt(aU + 2, 9, rng); // guarantees borrowing!
    const a = aT * 10 + aU;
    const b = bT * 10 + bU;
    const target = a - b;
    return {
      id: nextId('b10'),
      grade,
      zoneId: 'metropolitano',
      engine: 'base10',
      difficulty,
      mode: 'regroup_sub',
      maxPlace: 'D',
      operandA: a,
      operandB: b,
      targetNumber: target,
      capacity: 'estrategias',
      umcFocus: 'canje',
      mineduCode: 'C3-2G-CANJE-SUB',
      prompt: {
        es: `Había ${a} pasajeros en el bus y bajaron ${b}. Arma cuántos quedan (${a} − ${b}).`,
        en: `There were ${a} passengers on the bus and ${b} got off. Build how many remain (${a} − ${b}).`,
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
        es: `La estación tenía ${a} tarjetas y se vendieron ${b}. Arma cuántas quedan (${a} − ${b}).`,
        en: `The station had ${a} transit cards and sold ${b}. Build how many are left (${a} − ${b}).`,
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

  // Grades 4 & 5: Resta con ceros (clásico reto UMC: 2000 - 645, 3000 - 1275)
  const a = pick(grade === 4 ? [1000, 2000, 3000] : [2000, 3000, 4000], rng);
  const b = randInt(325, a - 415, rng);
  const target = a - b;
  return {
    id: nextId('b10'),
    grade,
    zoneId: 'metropolitano',
    engine: 'base10',
    difficulty,
    mode: 'regroup_sub',
    maxPlace: 'UM',
    operandA: a,
    operandB: b,
    targetNumber: target,
    highlightsZeroPlaceholder: true,
    capacity: 'argumenta',
    umcFocus: 'canje',
    mineduCode: grade === 4 ? 'C4-4G-CANJE-ZERO' : 'C5-5G-CANJE-ZERO',
    prompt: {
      es: `Reto maestro del canje con ceros: calcula ${a} − ${b} y arma el resultado en Base Diez.`,
      en: `Master zero-regrouping challenge: calculate ${a} − ${b} and build the answer in Base-Ten.`,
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
 * 2. MOTOR PAEV CONTEXTUALIZADO EN LIMA (Con esquema de barras visual)
 * ========================================================================== */
export function generatePaevChallenge(
  grade: Grade,
  difficulty: 1 | 2 | 3,
  indexInMission: number,
  rng: Rng = Math.random
): PaevChallenge {
  const names = ['Mateo', 'Sofía', 'Camila', 'Diego', 'Valentina', 'Lucas'];
  const n1 = names[indexInMission % names.length];
  const n2 = names[(indexInMission + 2) % names.length];

  if (grade === 2) {
    const variant = indexInMission % 3;
    if (variant === 0) {
      // Combinación 1 (Parte + Parte = Todo)
      const a = randInt(14, 38, rng);
      const b = randInt(12, 35, rng);
      const ans = a + b;
      return {
        id: nextId('paev'),
        grade,
        zoneId: 'parque',
        engine: 'paev',
        difficulty,
        paevCategory: 'combinacion',
        capacity: 'traduce',
        umcFocus: 'paev',
        mineduCode: 'C3-2G-PAEV-COMB',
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
          es: `Mira el esquema de barras: junta ${a} + ${b}.`,
          en: `Check the bar model: add ${a} + ${b}.`,
        },
        explanation: {
          es: `¡Muy bien! Juntamos ambas partes: ${a} + ${b} = ${ans} animales.`,
          en: `Well done! Combining both parts: ${a} + ${b} = ${ans} animals.`,
        },
      };
    }
    if (variant === 1) {
      // Cambio 2 (Quitar)
      const start = randInt(35, 78, rng);
      const lost = randInt(12, start - 11, rng);
      const ans = start - lost;
      return {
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
          es: `Usa el esquema: al total ${start} quítale ${lost}.`,
          en: `Use the bar model: subtract ${lost} from ${start}.`,
        },
        explanation: {
          es: `¡Correcto! ${start} − ${lost} = ${ans} figuritas.`,
          en: `Correct! ${start} − ${lost} = ${ans} stickers.`,
        },
      };
    }
    // Comparación 1 (más que)
    const base = randInt(18, 42, rng);
    const diff = randInt(7, 19, rng);
    const ans = base + diff;
    return {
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
        es: `${n1} tomó ${base} fotos de pingüinos. ${n2} tomó ${diff} fotos más que ${n1}.`,
        en: `${n1} took ${base} penguin photos. ${n2} took ${diff} more photos than ${n1}.`,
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
          { label: { es: `Igual que ${n1}`, en: `Same as ${n1}` }, value: `${base}`, color: 'sky' },
          { label: { es: 'Más que', en: 'More than' }, value: `+${diff}`, color: 'emerald' },
        ],
      },
      correctAnswer: ans,
      unit: { es: 'fotos', en: 'photos' },
      options: makeUniqueOptions(ans, [base - diff, ans + 10, ans - 1], rng),
      operationLabel: `${base} + ${diff} = ${ans}`,
      hint1: {
        es: `${n2} tomó más fotos que ${n1}, así que su barra es más larga.`,
        en: `${n2} took more photos than ${n1}, so their bar is longer.`,
      },
      hint2: {
        es: `Suma la barra de ${n1} (${base}) más la diferencia (${diff}).`,
        en: `Add ${n1}'s bar (${base}) plus the extra (${diff}).`,
      },
      explanation: {
        es: `¡Excelente! ${base} + ${diff} = ${ans} fotos.`,
        en: `Excellent! ${base} + ${diff} = ${ans} photos.`,
      },
    };
  }

  if (grade === 3) {
    const variant = indexInMission % 3;
    if (variant === 0) {
      // Igualación 1 (cuánto falta para igualar)
      const small = randInt(28, 65, rng);
      const diff = randInt(14, 32, rng);
      const big = small + diff;
      return {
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
    }
    if (variant === 1) {
      // Multiplicativo (proporcionalidad simple)
      const boxes = randInt(4, 9, rng);
      const perBox = randInt(4, 9, rng);
      const ans = boxes * perBox;
      return {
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
    }
    // Cambio 4 (incógnita en el cambio — clave UMC!)
    const start = randInt(55, 140, rng);
    const end = randInt(22, start - 18, rng);
    const diff = start - end;
    return {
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
  }

  if (grade === 4) {
    const variant = indexInMission % 2;
    if (variant === 0) {
      // Comparación 6 (trampa de palabra clave "más que" -> se resuelve RESTANDO!)
      const smaller = randInt(28, 75, rng);
      const diff = randInt(14, 36, rng);
      const bigger = smaller + diff;
      return {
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
    }
    // Comparación multiplicativa ("el triple" / "4 veces")
    const mult = pick([3, 4, 5], rng);
    const multEs = mult === 3 ? 'el triple' : mult === 4 ? '4 veces' : '5 veces';
    const multEn = mult === 3 ? '3 times' : mult === 4 ? '4 times' : '5 times';
    const base = randInt(12, 28, rng);
    const ans = base * mult;
    return {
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
        es: `En la laguna del parque hay ${base} patos. En el aviario hay ${multEs} de aves que patos en la laguna.`,
        en: `At the park pond there are ${base} ducks. In the aviary there are ${multEn} as many birds as ducks.`,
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
          value: `${base}`,
          color: 'emerald' as const,
        })),
      },
      correctAnswer: ans,
      unit: { es: 'aves', en: 'birds' },
      options: makeUniqueOptions(ans, [base + mult, ans + base, ans - base], rng),
      operationLabel: `${base} × ${mult} = ${ans}`,
      hint1: {
        es: `"${multEs}" significa repetir la cantidad de patos (${base}) exactamente ${mult} veces.`,
        en: `"${multEn} as many" means repeating ${base} exactly ${mult} times.`,
      },
      hint2: {
        es: `Usa la propiedad distributiva: ${mult} × ${Math.floor(base / 10) * 10} + ${mult} × ${base % 10}.`,
        en: `Try splitting it: ${mult} × ${Math.floor(base / 10) * 10} + ${mult} × ${base % 10}.`,
      },
      explanation: {
        es: `¡Brillante! ${base} × ${mult} = ${ans} aves.`,
        en: `Brilliant! ${base} × ${mult} = ${ans} birds.`,
      },
    };
  }

  // Grado 5: Problema multietapa (multiplicación/división + suma/resta)
  const packs = randInt(4, 8, rng);
  const perPack = randInt(12, 18, rng);
  const total = packs * perPack;
  const given = randInt(15, Math.floor(total / 2), rng);
  const ans = total - given;
  return {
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
}

/* ============================================================================
 * 3. MOTOR BODEGA LIMEÑA (Soles S/ y céntimos en enteros — 0 bugs float)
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
  theme: ShopTheme = DEFAULT_BODEGA_THEME
): BodegaChallenge {
  const item = theme.items[indexInMission % theme.items.length];
  const targetZoneId = theme.zoneId;
  const place = theme.placeLabel;
  const mode: 'pay_exact' | 'give_change' =
    grade === 2 && indexInMission % 2 === 0 ? 'pay_exact' : indexInMission % 2 === 0 ? 'pay_exact' : 'give_change';

  if (grade === 2) {
    const priceSoles = mode === 'pay_exact' ? randInt(7, 38, rng) : randInt(6, 17, rng);
    const priceCents = priceSoles * 100;
    const paidCents = mode === 'give_change' ? 2000 : undefined;
    const targetCents = mode === 'give_change' ? (paidCents! - priceCents) : priceCents;

    return {
      id: nextId('bod'),
      grade,
      zoneId: targetZoneId,
      engine: 'bodega',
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
      mineduCode: 'C3-2G-SOLES',
      prompt:
        mode === 'pay_exact'
          ? {
              es: `En ${place.es} compras "${item.name.es}" a ${formatSoles(priceCents)}. Coloca el monto exacto en la bandeja.`,
              en: `At ${place.en} you buy "${item.name.en}" for ${formatSoles(priceCents)}. Put the exact amount on the tray.`,
            }
          : {
              es: `En ${place.es}, "${item.name.es}" cuesta ${formatSoles(priceCents)} y pagan con ${formatSoles(paidCents!)}. Entrega el vuelto exacto.`,
              en: `At ${place.en}, "${item.name.en}" costs ${formatSoles(priceCents)} and they pay with ${formatSoles(paidCents!)}. Give the exact change.`,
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
              es: `En ${place.es} compras "${item.name.es}" por ${formatSoles(priceCents)}. Arma el pago exacto.`,
              en: `At ${place.en} you buy "${item.name.en}" for ${formatSoles(priceCents)}. Build the exact payment.`,
            }
          : {
              es: `En ${place.es}, "${item.name.es}" cuesta ${formatSoles(priceCents)} y pagan con un billete de ${formatSoles(paidCents!)}. Da el vuelto.`,
              en: `At ${place.en}, "${item.name.en}" costs ${formatSoles(priceCents)} and they pay with a ${formatSoles(paidCents!)} bill. Give the change.`,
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
    // Soles + 50 céntimos (puente perfecto hacia decimales y medios!)
    const solesPart = mode === 'pay_exact' ? randInt(12, 46, rng) : randInt(8, 18, rng);
    const priceCents = solesPart * 100 + 50;
    const paidCents = mode === 'give_change' ? 2000 : undefined;
    const targetCents = mode === 'give_change' ? paidCents! - priceCents : priceCents;

    return {
      id: nextId('bod'),
      grade,
      zoneId: targetZoneId,
      engine: 'bodega',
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
              es: `En ${place.es}, "${item.name.es}" cuesta ${formatSoles(priceCents)}. Usa billetes y monedas (¡incluye céntimos!) para pagar exacto.`,
              en: `At ${place.en}, "${item.name.en}" costs ${formatSoles(priceCents)}. Use bills and coins (including cents!) to pay exactly.`,
            }
          : {
              es: `En ${place.es}, "${item.name.es}" cuesta ${formatSoles(priceCents)} y pagan con ${formatSoles(paidCents!)}. Entrega el vuelto exacto.`,
              en: `At ${place.en}, "${item.name.en}" costs ${formatSoles(priceCents)} and they pay with ${formatSoles(paidCents!)}. Give the exact change.`,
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

  // Grado 5: Decimales hasta décimos/centésimos en múltiplos de 10 céntimos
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
            es: `La boleta de ${place.es} marca ${formatSoles(priceCents)} por "${item.name.es}". Arma el pago exacto con Soles y céntimos.`,
            en: `The receipt at ${place.en} shows ${formatSoles(priceCents)} for "${item.name.en}". Build the exact payment with Soles & cents.`,
          }
        : {
            es: `En ${place.es}, "${item.name.es}" cuesta ${formatSoles(priceCents)} y pagan con ${formatSoles(paidCents!)}. Calcula y arma el vuelto decimal.`,
            en: `At ${place.en}, "${item.name.en}" costs ${formatSoles(priceCents)} and they pay with ${formatSoles(paidCents!)}. Calculate and build the decimal change.`,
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
 * 4. MOTOR COCINA LIMEÑA (Fracciones visuales 4.°-5.° y Cálculo mental 2.°-3.°)
 * ========================================================================== */
export function generateFractionMentalChallenge(
  grade: Grade,
  difficulty: 1 | 2 | 3,
  indexInMission: number,
  rng: Rng = Math.random
): FractionMentalChallenge {
  if (grade === 2) {
    if (indexInMission % 2 === 0) {
      // Doble o Mitad visual con comida peruana
      const isDouble = indexInMission % 4 === 0;
      const base = isDouble ? randInt(4, 14, rng) : randInt(3, 12, rng) * 2;
      const ans = isDouble ? base * 2 : base / 2;
      return {
        id: nextId('fm'),
        grade,
        zoneId: 'cocina',
        engine: 'fractions_mental',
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
              es: `El chef preparó ${base} picarones y repartió la MITAD en cada plato. ¿Cuánto es la mitad de ${base}?`,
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

    // Cálculo mental: descomposición hacia la decena más cercana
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
    if (indexInMission % 2 === 0) {
      // Arreglo rectangular de multiplicación
      const rows = randInt(3, 6, rng);
      const cols = randInt(3, 8, rng);
      const ans = rows * cols;
      return {
        id: nextId('fm'),
        grade,
        zoneId: 'cocina',
        engine: 'fractions_mental',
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

    // Reparto equitativo (División exacta hasta 100) o multiplicar por 10
    const divisor = randInt(3, 8, rng);
    const quotient = randInt(3, 9, rng);
    const dividend = divisor * quotient;
    return {
      id: nextId('fm'),
      grade,
      zoneId: 'cocina',
      engine: 'fractions_mental',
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
    if (indexInMission % 2 === 0) {
      // Construir fracción visual parte-todo
      const pairs: Array<[number, number]> = [
        [1, 2],
        [3, 4],
        [2, 3],
        [2, 5],
        [3, 6],
        [5, 8],
        [3, 8],
      ];
      const [num, den] = pick(pairs, rng);
      return {
        id: nextId('fm'),
        grade,
        zoneId: 'cocina',
        engine: 'fractions_mental',
        difficulty,
        submode: 'fraction_build',
        targetFraction: { numerator: num, denominator: den },
        capacity: 'comunica',
        umcFocus: 'fracciones_decimales',
        mineduCode: 'C4-4G-FRAC-PARTE',
        prompt: {
          es: `Corta y sirve ${num}/${den} de una causa limeña. Toca las porciones iguales para pintar ${num}/${den}.`,
          en: `Serve ${num}/${den} of a Peruvian causa pie. Tap the equal slices to shade ${num}/${den}.`,
        },
        hint1: {
          es: `El denominador (${den}) indica en cuántas partes iguales está dividida la unidad. El numerador (${num}) dice cuántas pintar.`,
          en: `The denominator (${den}) tells the total equal parts. The numerator (${num}) tells how many slices to shade.`,
        },
        hint2: {
          es: `Toca exactamente ${num} de las ${den} porciones iguales.`,
          en: `Tap exactly ${num} out of the ${den} equal slices.`,
        },
        explanation: {
          es: `¡Delicioso! Pintaste ${num} de ${den} partes iguales, que es ${num}/${den}.`,
          en: `Delicious! You shaded ${num} of ${den} equal parts, which is ${num}/${den}.`,
        },
      };
    }

    // Comparación visual de fracciones (ataca directamente el sesgo UMC: 1/4 vs 1/2!)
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
    ];
    const item = comparisons[indexInMission % comparisons.length];
    const [ln, ld] = item.l;
    const [rn, rd] = item.r;
    return {
      id: nextId('fm'),
      grade,
      zoneId: 'cocina',
      engine: 'fractions_mental',
      difficulty,
      submode: 'fraction_compare',
      compareLeft: { numerator: ln, denominator: ld },
      compareRight: { numerator: rn, denominator: rd },
      compareAnswer: item.ans,
      capacity: 'argumenta',
      umcFocus: 'fracciones_decimales',
      mineduCode: 'C4-4G-FRAC-COMP',
      prompt: {
        es: `Observa ambas barras del mismo tamaño: ¿cuál porción es mayor, ${ln}/${ld} o ${rn}/${rd}?`,
        en: `Compare both same-size bars: which portion is larger, ${ln}/${ld} or ${rn}/${rd}?`,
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

  // Grado 5: Fracciones equivalentes / suma homogénea + múltiplos/divisores/primos
  const variant = indexInMission % 3;
  if (variant === 0) {
    // Suma de fracciones homogéneas construyendo en la barra visual
    const den = pick([6, 8, 10], rng);
    const a = randInt(1, Math.floor(den / 2) - 1, rng);
    const b = randInt(1, den - a - 1, rng);
    const sum = a + b;
    return {
      id: nextId('fm'),
      grade,
      zoneId: 'cocina',
      engine: 'fractions_mental',
      difficulty,
      submode: 'fraction_build',
      targetFraction: { numerator: sum, denominator: den },
      capacity: 'estrategias',
      umcFocus: 'fracciones_decimales',
      mineduCode: 'C5-5G-FRAC-ADD',
      prompt: {
        es: `La receta usa ${a}/${den} de taza de leche y luego ${b}/${den} más. Pinta el resultado de ${a}/${den} + ${b}/${den}.`,
        en: `The recipe uses ${a}/${den} cup of milk and then ${b}/${den} more. Shade the result of ${a}/${den} + ${b}/${den}.`,
      },
      hint1: {
        es: `Como tienen el mismo denominador (${den}), solo sumas los numeradores (${a} + ${b}).`,
        en: `Since they share the same denominator (${den}), just add the numerators (${a} + ${b}).`,
      },
      hint2: {
        es: `${a} + ${b} = ${sum}, así que debes pintar ${sum}/${den}.`,
        en: `${a} + ${b} = ${sum}, so shade ${sum}/${den}.`,
      },
      explanation: {
        es: `¡Exacto! ${a}/${den} + ${b}/${den} = ${sum}/${den}.`,
        en: `Exact! ${a}/${den} + ${b}/${den} = ${sum}/${den}.`,
      },
    };
  }

  if (variant === 1) {
    // Comparación / equivalencia de fracciones en 5.°
    const comps: Array<{ l: [number, number]; r: [number, number]; ans: 'left' | 'right' | 'equal' }> = [
      { l: [2, 3], r: [4, 6], ans: 'equal' },
      { l: [3, 4], r: [6, 8], ans: 'equal' },
      { l: [3, 5], r: [4, 8], ans: 'left' },
      { l: [2, 5], r: [3, 6], ans: 'right' },
    ];
    const c = pick(comps, rng);
    return {
      id: nextId('fm'),
      grade,
      zoneId: 'cocina',
      engine: 'fractions_mental',
      difficulty,
      submode: 'fraction_compare',
      compareLeft: { numerator: c.l[0], denominator: c.l[1] },
      compareRight: { numerator: c.r[0], denominator: c.r[1] },
      compareAnswer: c.ans,
      capacity: 'argumenta',
      umcFocus: 'fracciones_decimales',
      mineduCode: 'C5-5G-FRAC-EQUIV',
      prompt: {
        es: `Compara ${c.l[0]}/${c.l[1]} y ${c.r[0]}/${c.r[1]}. ¿Cuál es mayor o son equivalentes?`,
        en: `Compare ${c.l[0]}/${c.l[1]} and ${c.r[0]}/${c.r[1]}. Which is greater, or are they equivalent?`,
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

  // Múltiplos, divisores y números primos (5.° Ciclo V)
  const primeQuestion = rng() > 0.5;
  if (primeQuestion) {
    const prime = pick([11, 13, 17, 19, 23], rng);
    const composites = shuffle([12, 14, 15, 16, 18, 20, 21, 24], rng).slice(0, 3);
    const opts = shuffle([prime, ...composites], rng);
    return {
      id: nextId('fm'),
      grade,
      zoneId: 'cocina',
      engine: 'fractions_mental',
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

function generateArenalesPaevChallenge(
  grade: Grade,
  difficulty: 1 | 2 | 3,
  indexInMission: number,
  rng: Rng = Math.random
): PaevChallenge {
  const kidNames = ['Mateo', 'Sofía', 'Camila', 'Diego', 'Valentina', 'Lucas'];
  const n1 = pick(kidNames, rng);
  const n2 = pick(kidNames.filter((n) => n !== n1), rng);

  if (grade === 2) {
    const start = randInt(16, 44, rng);
    const added = randInt(9, 25, rng);
    const ans = start + added;
    return {
      id: nextId('arn-paev'),
      grade,
      zoneId: 'arenales',
      engine: 'paev',
      difficulty,
      paevCategory: 'cambio',
      capacity: 'traduce',
      umcFocus: 'paev',
      mineduCode: 'C1-2G-PAEV-ARENALES',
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
        es: `Mira el esquema de barras: junta las dos partes (${start} y ${added}).`,
        en: `Look at the bar model: join both parts (${start} and ${added}).`,
      },
      explanation: {
        es: `¡Genial! ${start} + ${added} = ${ans} cartas coleccionables en total.`,
        en: `Awesome! ${start} + ${added} = ${ans} trading cards in total.`,
      },
    };
  }

  if (grade === 3) {
    const base = randInt(24, 58, rng);
    const diff = randInt(12, 28, rng);
    const ans = base + diff;
    return {
      id: nextId('arn-paev'),
      grade,
      zoneId: 'arenales',
      engine: 'paev',
      difficulty,
      paevCategory: 'comparacion',
      capacity: 'traduce',
      umcFocus: 'paev',
      mineduCode: 'C1-3G-PAEV-ARENALES',
      prompt: {
        es: 'Compara los puntajes del torneo arcade en Arenales.',
        en: 'Compare the arcade tournament scores at Arenales.',
      },
      story: {
        es: `En el salón de arcade de Arenales, ${n1} ganó ${base} tickets. ${n2} ganó ${diff} tickets más que ${n1}.`,
        en: `At the Arenales arcade, ${n1} won ${base} tickets. ${n2} won ${diff} more tickets than ${n1}.`,
      },
      question: {
        es: `¿Cuántos tickets ganó ${n2}?`,
        en: `How many tickets did ${n2} win?`,
      },
      correctAnswer: ans,
      unit: { es: 'tickets', en: 'tickets' },
      operationLabel: `${base} + ${diff} = ${ans}`,
      options: makeUniqueOptions(ans, [Math.max(2, base - diff), ans + 10, ans - 4], rng),
      barModel: {
        type: 'comparison',
        topLabel: { es: `Tickets de ${n2}`, en: `${n2}'s tickets` },
        topValue: '?',
        parts: [
          { label: { es: `${n1}`, en: `${n1}` }, value: String(base), color: 'sky' },
          { label: { es: 'Más', en: 'More' }, value: `+${diff}`, color: 'amber' },
        ],
      },
      hint1: {
        es: `${n2} tiene MÁS tickets que ${n1}, así que suma ${base} + ${diff}.`,
        en: `${n2} has MORE tickets than ${n1}, so add ${base} + ${diff}.`,
      },
      hint2: {
        es: `Usa el esquema de barras: ${base} + ${diff} = ${ans}.`,
        en: `Check the bar model: ${base} + ${diff} = ${ans}.`,
      },
      explanation: {
        es: `¡Perfecto! ${base} + ${diff} = ${ans} tickets para ${n2}.`,
        en: `Perfect! ${base} + ${diff} = ${ans} tickets for ${n2}.`,
      },
    };
  }

  if (grade === 4) {
    const packs = randInt(4, 8, rng);
    const perPack = randInt(6, 12, rng);
    const ans = packs * perPack;
    return {
      id: nextId('arn-paev'),
      grade,
      zoneId: 'arenales',
      engine: 'paev',
      difficulty,
      paevCategory: 'multiplicativo',
      capacity: 'estrategias',
      umcFocus: 'paev',
      mineduCode: 'C3-4G-PAEV-ARENALES',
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
  }

  // Grade 5: 2-step manga / arcade points challenge
  const boxes = randInt(5, 9, rng);
  const perBox = randInt(8, 14, rng);
  const traded = randInt(12, 24, rng);
  const total = boxes * perBox;
  const ans = total - traded;
  return {
    id: nextId('arn-paev'),
    grade,
    zoneId: 'arenales',
    engine: 'paev',
    difficulty,
    paevCategory: 'multiplicativo',
    capacity: 'estrategias',
    umcFocus: 'paev',
    mineduCode: 'C3-5G-PAEV-ARENALES',
    prompt: {
      es: `Reto multietapa en el Centro Comercial Arenales (#${indexInMission + 1}).`,
      en: `Multi-step quest at Centro Comercial Arenales (#${indexInMission + 1}).`,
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
}

export function generateArenalesChallenge(
  grade: Grade,
  difficulty: 1 | 2 | 3,
  indexInMission: number,
  rng: Rng = Math.random
): MathChallenge {
  if (indexInMission % 2 === 0) {
    return generateBodegaChallenge(grade, difficulty, indexInMission, rng, ARENALES_THEME);
  }
  return generateArenalesPaevChallenge(grade, difficulty, indexInMission, rng);
}

export function generateJockeyChallenge(
  grade: Grade,
  difficulty: 1 | 2 | 3,
  indexInMission: number,
  rng: Rng = Math.random
): MathChallenge {
  if (indexInMission % 2 === 0) {
    return generateBodegaChallenge(grade, difficulty, indexInMission, rng, JOCKEY_THEME);
  }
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

/**
 * Genera una misión completa de 5 retos variados para una zona y grado dado.
 */
export function generateMission(
  zoneId: ZoneId,
  grade: Grade,
  difficulty: 1 | 2 | 3 = 1,
  count = 5,
  rng: Rng = Math.random
): MathChallenge[] {
  const list: MathChallenge[] = [];
  for (let i = 0; i < count; i++) {
    if (zoneId === 'metropolitano') {
      list.push(generateBase10Challenge(grade, difficulty, i, rng));
    } else if (zoneId === 'parque') {
      list.push(generatePaevChallenge(grade, difficulty, i, rng));
    } else if (zoneId === 'bodega') {
      list.push(generateBodegaChallenge(grade, difficulty, i, rng));
    } else if (zoneId === 'arenales') {
      list.push(generateArenalesChallenge(grade, difficulty, i, rng));
    } else if (zoneId === 'jockey') {
      list.push(generateJockeyChallenge(grade, difficulty, i, rng));
    } else {
      list.push(generateFractionMentalChallenge(grade, difficulty, i, rng));
    }
  }
  return list;
}

export interface PlacementQuestion {
  gradeTarget: Grade;
  prompt: BilingualText;
  options: string[];
  correctIndex: number;
}

export const PLACEMENT_QUESTIONS: PlacementQuestion[] = [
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
];

export function recommendGradeFromPlacement(score: number): Grade {
  if (score <= 1) return 2;
  if (score === 2) return 3;
  if (score === 3) return 4;
  return 5;
}
