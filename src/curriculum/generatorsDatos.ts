import type {
  BilingualText,
  DataChartBar,
  DataLabChallenge,
  Grade,
  ZoneId,
} from '../types/curriculum';
import type { Rng } from './generators';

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

function makeNumericOptions(correct: number, deltas: number[], rng: Rng): number[] {
  const set = new Set<number>([correct]);
  for (const d of deltas) {
    const v = correct + d;
    if (v >= 0 && Number.isInteger(v)) set.add(v);
    if (set.size === 4) break;
  }
  let step = 1;
  while (set.size < 4) {
    const v = correct + step;
    set.add(v);
    step++;
  }
  return shuffle(Array.from(set), rng);
}

const CHART_THEMES: Array<{
  title: BilingualText;
  items: Array<{ label: BilingualText; emoji: string; color: string }>;
}> = [
  {
    title: { es: 'Coleccionables favoritos en Arenales', en: 'Favorite collectibles at Arenales' },
    items: [
      { label: { es: 'Mangas', en: 'Manga' }, emoji: '📘', color: '#6366f1' },
      { label: { es: 'Cartas', en: 'Cards' }, emoji: '🃏', color: '#f59e0b' },
      { label: { es: 'Peluches', en: 'Plushies' }, emoji: '🧸', color: '#ec4899' },
      { label: { es: 'Llaveros', en: 'Keychains' }, emoji: '🔑', color: '#10b981' },
    ],
  },
  {
    title: { es: 'Helados vendidos en El Polo', en: 'Ice creams sold at El Polo' },
    items: [
      { label: { es: 'Lúcuma', en: 'Lucuma' }, emoji: '🍦', color: '#f59e0b' },
      { label: { es: 'Fresa', en: 'Strawberry' }, emoji: '🍓', color: '#f43f5e' },
      { label: { es: 'Chocolate', en: 'Chocolate' }, emoji: '🍫', color: '#8b5cf6' },
      { label: { es: 'Vainilla', en: 'Vanilla' }, emoji: '🍨', color: '#0ea5e9' },
    ],
  },
  {
    title: { es: 'Deportes favoritos del aula', en: 'Favorite classroom sports' },
    items: [
      { label: { es: 'Fútbol', en: 'Soccer' }, emoji: '⚽', color: '#10b981' },
      { label: { es: 'Vóley', en: 'Volleyball' }, emoji: '🏐', color: '#0ea5e9' },
      { label: { es: 'Básquet', en: 'Basketball' }, emoji: '🏀', color: '#f97316' },
      { label: { es: 'Natación', en: 'Swimming' }, emoji: '🏊', color: '#6366f1' },
    ],
  },
  {
    title: { es: 'Frutas de la lonchera saludable', en: 'Healthy lunchbox fruits' },
    items: [
      { label: { es: 'Manzana', en: 'Apple' }, emoji: '🍎', color: '#ef4444' },
      { label: { es: 'Plátano', en: 'Banana' }, emoji: '🍌', color: '#eab308' },
      { label: { es: 'Uvas', en: 'Grapes' }, emoji: '🍇', color: '#8b5cf6' },
      { label: { es: 'Mandarina', en: 'Tangerine' }, emoji: '🍊', color: '#f97316' },
    ],
  },
  {
    title: { es: 'Animales visitados en el Parque', en: 'Animals visited at the Zoo' },
    items: [
      { label: { es: 'Pingüinos', en: 'Penguins' }, emoji: '🐧', color: '#0284c7' },
      { label: { es: 'Llamas', en: 'Llamas' }, emoji: '🦙', color: '#d97706' },
      { label: { es: 'Osos', en: 'Bears' }, emoji: '🐻', color: '#78350f' },
      { label: { es: 'Monos', en: 'Monkeys' }, emoji: '🐒', color: '#16a34a' },
    ],
  },
  {
    title: { es: 'Libros leídos este bimestre', en: 'Books read this term' },
    items: [
      { label: { es: 'Aventura', en: 'Adventure' }, emoji: '🗺️', color: '#0ea5e9' },
      { label: { es: 'Ciencia', en: 'Science' }, emoji: '🔬', color: '#10b981' },
      { label: { es: 'Cómics', en: 'Comics' }, emoji: '💬', color: '#f59e0b' },
      { label: { es: 'Fantasía', en: 'Fantasy' }, emoji: '🐉', color: '#ec4899' },
    ],
  },
];

/**
 * Generador para Competencia 4 CNEB:
 * "Resuelve problemas de gestión de datos e incertidumbre" (PISA: Incertidumbre y Datos)
 * 1.° a 6.° de Primaria.
 */
export function generateDatosChallenge(
  zoneId: ZoneId,
  grade: Grade,
  difficulty: 1 | 2 | 3,
  slotIndex: number,
  rng: Rng = Math.random
): DataLabChallenge {
  const id = `dat-${zoneId}-g${grade}-d${difficulty}-s${slotIndex}-${Math.floor(rng() * 1e6)}`;
  const theme = pick(CHART_THEMES, rng);

  // Arquetipo transversal (3.°–6.°): Rango (diferencia entre el mayor y el menor) en barras
  if (grade >= 3 && slotIndex % 8 === 5) {
    const scale = grade <= 4 ? pick([2, 5], rng) : pick([4, 5, 10], rng);
    const mults = shuffle([2, 4, 6, 8], rng);
    const bars: DataChartBar[] = theme.items.map((it, i) => ({
      label: it.label,
      value: mults[i] * scale,
      emoji: it.emoji,
      color: it.color,
    }));
    const maxV = Math.max(...bars.map((b) => b.value));
    const minV = Math.min(...bars.map((b) => b.value));
    const range = maxV - minV;
    return {
      id,
      grade,
      zoneId,
      engine: 'data_lab',
      submode: 'bar_chart',
      interaction: 'keypad',
      difficulty,
      competency: 'datos',
      capacity: 'estrategias',
      umcFocus: 'paev',
      mineduCode: `C${grade <= 4 ? 4 : 5}-${grade}G-DAT-RANGE`,
      chartTitle: theme.title,
      yAxisLabel: { es: 'Cantidad', en: 'Count' },
      bars,
      prompt: {
        es: '¿Cuál es el rango (diferencia entre la barra más alta y la más baja)?',
        en: 'What is the range (difference between the tallest and shortest bar)?',
      },
      hint1: {
        es: 'Identifica el valor mayor y el valor menor en el gráfico.',
        en: 'Find the greatest value and the smallest value in the chart.',
      },
      hint2: {
        es: `Resta ${maxV} − ${minV}.`,
        en: `Subtract ${maxV} − ${minV}.`,
      },
      explanation: {
        es: `¡Muy bien! El rango es ${maxV} − ${minV} = ${range}.`,
        en: `Well done! The range is ${maxV} − ${minV} = ${range}.`,
      },
      numericAnswer: range,
      numericOptions: makeNumericOptions(range, [scale, -scale, 2 * scale, -2], rng),
    };
  }

  // Arquetipo transversal (4.°–6.°): Mayor aumento entre dos días consecutivos en gráfico de líneas
  if (grade >= 4 && slotIndex % 8 === 6) {
    const base = randInt(10, 20, rng);
    const jumps = shuffle([2, 5, 9], rng);
    const vals = [base, base + jumps[0], base + jumps[0] + jumps[1], base + jumps[0] + jumps[1] + jumps[2]];
    const days: BilingualText[] = [
      { es: 'Lun', en: 'Mon' },
      { es: 'Mar', en: 'Tue' },
      { es: 'Mié', en: 'Wed' },
      { es: 'Jue', en: 'Thu' },
    ];
    const bars: DataChartBar[] = days.map((d, i) => ({
      label: d,
      value: vals[i],
      color: '#6366f1',
    }));
    const bestJumpIdx = jumps.indexOf(Math.max(...jumps));
    const pairOptions: BilingualText[] = [
      { es: 'Lun → Mar', en: 'Mon → Tue' },
      { es: 'Mar → Mié', en: 'Tue → Wed' },
      { es: 'Mié → Jue', en: 'Wed → Thu' },
    ];
    return {
      id,
      grade,
      zoneId,
      engine: 'data_lab',
      submode: 'line_chart',
      interaction: 'choice',
      difficulty,
      competency: 'datos',
      capacity: 'argumenta',
      umcFocus: 'paev',
      mineduCode: `C${grade === 4 ? 4 : 5}-${grade}G-DAT-TREND`,
      chartTitle: { es: 'Visitantes por día', en: 'Visitors per day' },
      yAxisLabel: { es: 'Personas', en: 'People' },
      bars,
      prompt: {
        es: 'Observa cómo sube la línea cada día. ¿En qué tramo hubo el MAYOR aumento?',
        en: 'Look at how the line rises each day. Which interval had the GREATEST increase?',
      },
      hint1: {
        es: 'Compara cuánto subió entre cada par de días consecutivos (donde la línea es más empinada).',
        en: 'Compare how much it rose between each pair of consecutive days (where the line is steepest).',
      },
      hint2: {
        es: `Los aumentos fueron +${jumps[0]}, +${jumps[1]} y +${jumps[2]}.`,
        en: `The increases were +${jumps[0]}, +${jumps[1]}, and +${jumps[2]}.`,
      },
      explanation: {
        es: `¡Excelente lectura! En ${pairOptions[bestJumpIdx].es} subió +${jumps[bestJumpIdx]}.`,
        en: `Great reading! In ${pairOptions[bestJumpIdx].en} it rose by +${jumps[bestJumpIdx]}.`,
      },
      options: pairOptions,
      correctOptionIndex: bestJumpIdx,
    };
  }

  // Arquetipo transversal (5.°–6.°): Mediana (dato central al ordenar 5 valores)
  if (grade >= 5 && slotIndex % 8 === 7) {
    const sorted = [
      randInt(6, 10, rng),
      randInt(12, 16, rng),
      randInt(18, 22, rng),
      randInt(24, 28, rng),
      randInt(30, 36, rng),
    ];
    const median = sorted[2];
    const shuffledVals = shuffle(sorted, rng);
    const labels: BilingualText[] = [
      { es: 'Eq. A', en: 'Team A' },
      { es: 'Eq. B', en: 'Team B' },
      { es: 'Eq. C', en: 'Team C' },
      { es: 'Eq. D', en: 'Team D' },
      { es: 'Eq. E', en: 'Team E' },
    ];
    const colors = ['#0ea5e9', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6'];
    const bars: DataChartBar[] = labels.map((l, i) => ({
      label: l,
      value: shuffledVals[i],
      color: colors[i],
    }));
    return {
      id,
      grade,
      zoneId,
      engine: 'data_lab',
      submode: 'bar_chart',
      interaction: 'keypad',
      difficulty,
      competency: 'datos',
      capacity: 'estrategias',
      umcFocus: 'valor_posicional',
      mineduCode: `C5-${grade}G-DAT-MEDIAN`,
      chartTitle: { es: 'Puntajes de 5 equipos', en: 'Scores of 5 teams' },
      yAxisLabel: { es: 'Puntos', en: 'Points' },
      bars,
      prompt: {
        es: 'Ordena los 5 puntajes de menor a mayor. ¿Cuál es la MEDIANA (el valor central)?',
        en: 'Order the 5 scores from least to greatest. What is the MEDIAN (the middle value)?',
      },
      hint1: {
        es: 'Con 5 datos ordenados, la mediana es siempre el 3.er valor (el que queda justo al medio).',
        en: 'With 5 ordered values, the median is always the 3rd value (right in the middle).',
      },
      hint2: {
        es: `Ordenados: ${sorted.join(', ')}. El valor del medio es ${median}.`,
        en: `Ordered: ${sorted.join(', ')}. The middle value is ${median}.`,
      },
      explanation: {
        es: `¡Exacto! Al ordenar ${sorted.join(' < ')}, la mediana es ${median}.`,
        en: `Exact! When ordered ${sorted.join(' < ')}, the median is ${median}.`,
      },
      numericAnswer: median,
      numericOptions: shuffle([sorted[1], sorted[2], sorted[3], sorted[4]], rng),
    };
  }

  // 1.° Primaria: Pictograma 1 a 1 o probabilidad cotidiana (seguro/imposible)
  if (grade === 1) {
    const isProb = slotIndex % 6 === 2;
    if (isProb) {
      const allSame = rng() < 0.5;
      const opts: BilingualText[] = [
        { es: 'Seguro', en: 'Certain' },
        { es: 'Imposible', en: 'Impossible' },
      ];
      return {
        id,
        grade,
        zoneId,
        engine: 'data_lab',
        submode: 'probability_spinner',
        interaction: 'choice',
        difficulty,
        competency: 'datos',
        capacity: 'argumenta',
        umcFocus: 'paev',
        mineduCode: 'C3-1G-DAT-AZAR',
        chartTitle: { es: 'Ruleta de premios', en: 'Prize spinner' },
        prompt: {
          es: 'Al girar esta ruleta, sacar color AZUL es...',
          en: 'When spinning this wheel, landing on BLUE is...',
        },
        hint1: {
          es: 'Observa qué colores aparecen en la ruleta.',
          en: 'Look at which colors appear on the spinner.',
        },
        hint2: {
          es: allSame
            ? 'Toda la ruleta es azul, así que siempre saldrá azul.'
            : 'No hay ninguna parte azul en la ruleta.',
          en: allSame
            ? 'The entire wheel is blue, so it will always land on blue.'
            : 'There is no blue section on the wheel.',
        },
        explanation: {
          es: allSame
            ? '¡Exacto! Como todo es azul, es un suceso SEGURO.'
            : '¡Exacto! Como no hay azul, es un suceso IMPOSIBLE.',
          en: allSame
            ? 'Exact! Since it is all blue, it is CERTAIN.'
            : 'Exact! Since there is no blue, it is IMPOSSIBLE.',
        },
        spinnerSectors: allSame
          ? [{ label: { es: 'Azul', en: 'Blue' }, color: '#0ea5e9', weight: 4 }]
          : [{ label: { es: 'Rojo', en: 'Red' }, color: '#f43f5e', weight: 4 }],
        options: opts,
        correctOptionIndex: allSame ? 0 : 1,
      };
    }

    const vals = shuffle([2, 3, 4, 5], rng).slice(0, 3);
    const bars: DataChartBar[] = theme.items.slice(0, 3).map((it, i) => ({
      label: it.label,
      value: vals[i],
      emoji: it.emoji,
      color: it.color,
    }));
    const askCount = slotIndex !== 0;
    if (askCount) {
      const targetBar = pick(bars, rng);
      return {
        id,
        grade,
        zoneId,
        engine: 'data_lab',
        submode: 'pictogram',
        interaction: 'keypad',
        difficulty,
        competency: 'datos',
        capacity: 'comunica',
        umcFocus: 'valor_posicional',
        mineduCode: 'C3-1G-DAT-CNT',
        chartTitle: theme.title,
        pictogramUnit: 1,
        bars,
        prompt: {
          es: `Observa el pictograma (cada dibujo vale 1). ¿Cuántos votos tiene "${targetBar.label.es}"?`,
          en: `Look at the pictogram (each icon = 1). How many votes does "${targetBar.label.en}" have?`,
        },
        hint1: {
          es: 'Cuenta uno por uno los dibujos en la fila señalada.',
          en: 'Count the icons one by one in the target row.',
        },
        hint2: {
          es: `En la fila de "${targetBar.label.es}" hay ${targetBar.value} dibujos.`,
          en: `In the "${targetBar.label.en}" row there are ${targetBar.value} icons.`,
        },
        explanation: {
          es: `¡Muy bien! "${targetBar.label.es}" tiene ${targetBar.value} votos.`,
          en: `Well done! "${targetBar.label.en}" has ${targetBar.value} votes.`,
        },
        numericAnswer: targetBar.value,
        numericOptions: makeNumericOptions(targetBar.value, [1, -1, 2, 3], rng),
      };
    }

    const maxBar = bars.reduce((a, b) => (b.value > a.value ? b : a));
    const opts = bars.map((b) => b.label);
    const correctIdx = bars.findIndex((b) => b.value === maxBar.value);

    return {
      id,
      grade,
      zoneId,
      engine: 'data_lab',
      submode: 'pictogram',
      interaction: 'choice',
      difficulty,
      competency: 'datos',
      capacity: 'comunica',
      umcFocus: 'valor_posicional',
      mineduCode: 'C3-1G-DAT-PICT',
      chartTitle: theme.title,
      pictogramUnit: 1,
      bars,
      prompt: {
        es: 'Observa el pictograma (cada dibujo vale 1). ¿Cuál tiene MÁS votos?',
        en: 'Look at the pictogram (each icon = 1). Which one has the MOST votes?',
      },
      hint1: {
        es: 'Cuenta cuántos dibujos hay en cada fila.',
        en: 'Count how many icons are in each row.',
      },
      hint2: {
        es: `La fila más larga tiene ${maxBar.value} dibujos.`,
        en: `The longest row has ${maxBar.value} icons.`,
      },
      explanation: {
        es: `¡Muy bien! ${maxBar.label.es} ganó con ${maxBar.value} votos.`,
        en: `Well done! ${maxBar.label.en} won with ${maxBar.value} votes.`,
      },
      options: opts,
      correctOptionIndex: correctIdx,
    };
  }

  // 2.° Primaria: Pictograma escala 2 o Ruleta (seguro / posible / imposible)
  if (grade === 2) {
    const isProb = slotIndex % 6 === 2;
    if (isProb) {
      const caseType = pick(['certain', 'possible', 'impossible'] as const, rng);
      const sectors =
        caseType === 'certain'
          ? [{ label: { es: 'Verde', en: 'Green' }, color: '#10b981', weight: 4 }]
          : caseType === 'possible'
            ? [
                { label: { es: 'Verde', en: 'Green' }, color: '#10b981', weight: 2 },
                { label: { es: 'Amarillo', en: 'Yellow' }, color: '#f59e0b', weight: 2 },
              ]
            : [{ label: { es: 'Amarillo', en: 'Yellow' }, color: '#f59e0b', weight: 4 }];
      const opts: BilingualText[] = [
        { es: 'Seguro', en: 'Certain' },
        { es: 'Posible', en: 'Possible' },
        { es: 'Imposible', en: 'Impossible' },
      ];
      const correctIdx = caseType === 'certain' ? 0 : caseType === 'possible' ? 1 : 2;
      return {
        id,
        grade,
        zoneId,
        engine: 'data_lab',
        submode: 'probability_spinner',
        interaction: 'choice',
        difficulty,
        competency: 'datos',
        capacity: 'argumenta',
        umcFocus: 'paev',
        mineduCode: 'C3-2G-DAT-AZAR',
        chartTitle: { es: 'Ruleta de colores', en: 'Color spinner' },
        prompt: {
          es: 'Al girar la ruleta, obtener color VERDE es un suceso...',
          en: 'When spinning the wheel, landing on GREEN is...',
        },
        hint1: {
          es: 'Revisa si toda la ruleta es verde, solo una parte, o ninguna parte.',
          en: 'Check if the whole wheel is green, only part of it, or none of it.',
        },
        hint2: {
          es: 'Si hay verde y otro color, es POSIBLE; si todo es verde, SEGURO; si no hay verde, IMPOSIBLE.',
          en: 'If there is green and another color, POSSIBLE; all green, CERTAIN; no green, IMPOSSIBLE.',
        },
        explanation: {
          es: `¡Correcto! Obtener verde es ${opts[correctIdx].es.toUpperCase()}.`,
          en: `Correct! Landing on green is ${opts[correctIdx].en.toUpperCase()}.`,
        },
        spinnerSectors: sectors,
        options: opts,
        correctOptionIndex: correctIdx,
      };
    }

    const mults = shuffle([2, 3, 4, 5], rng).slice(0, 3);
    const bars: DataChartBar[] = theme.items.slice(0, 3).map((it, i) => ({
      label: it.label,
      value: mults[i] * 2,
      emoji: it.emoji,
      color: it.color,
    }));
    const target = pick(bars, rng);
    return {
      id,
      grade,
      zoneId,
      engine: 'data_lab',
      submode: 'pictogram',
      interaction: 'keypad',
      difficulty,
      competency: 'datos',
      capacity: 'comunica',
      umcFocus: 'valor_posicional',
      mineduCode: 'C3-2G-DAT-PICT2',
      chartTitle: theme.title,
      pictogramUnit: 2,
      bars,
      prompt: {
        es: `Cada dibujo vale 2 unidades. ¿Cuántos eligieron "${target.label.es}"?`,
        en: `Each icon represents 2 units. How many chose "${target.label.en}"?`,
      },
      hint1: {
        es: 'Cuenta de 2 en 2 por cada dibujo en esa fila.',
        en: 'Count by 2s for each icon in that row.',
      },
      hint2: {
        es: `Hay ${target.value / 2} dibujos × 2 = ${target.value}.`,
        en: `There are ${target.value / 2} icons × 2 = ${target.value}.`,
      },
      explanation: {
        es: `¡Excelente! ${target.value / 2} dibujos × 2 = ${target.value}.`,
        en: `Excellent! ${target.value / 2} icons × 2 = ${target.value}.`,
      },
      numericAnswer: target.value,
      numericOptions: makeNumericOptions(target.value, [2, -2, -(target.value / 2), 4], rng),
    };
  }

  // 3.° y 4.° Primaria: Gráficos de barras (diferencias, totales) + más/menos probable
  if (grade === 3 || grade === 4) {
    const isProb = slotIndex % 6 === 2;
    if (isProb) {
      const blueW = randInt(4, 6, rng);
      const redW = randInt(1, 2, rng);
      const greenW = 1;
      const askMore = difficulty === 1 || rng() < 0.6;
      const opts: BilingualText[] = [
        { es: 'Azul', en: 'Blue' },
        { es: 'Rojo', en: 'Red' },
        { es: 'Verde', en: 'Green' },
      ];
      const correctIdx = askMore ? 0 : 2;
      return {
        id,
        grade,
        zoneId,
        engine: 'data_lab',
        submode: 'probability_spinner',
        interaction: 'choice',
        difficulty,
        competency: 'datos',
        capacity: 'argumenta',
        umcFocus: 'fracciones_decimales',
        mineduCode: `C4-${grade}G-DAT-PROB`,
        chartTitle: { es: 'Ruleta del sorteo', en: 'Raffle spinner' },
        prompt: {
          es: askMore
            ? 'Al girar la ruleta, ¿qué color es MÁS probable que salga?'
            : 'Al girar la ruleta, ¿qué color es MENOS probable que salga?',
          en: askMore
            ? 'When spinning the wheel, which color is MOST likely?'
            : 'When spinning the wheel, which color is LEAST likely?',
        },
        hint1: {
          es: 'Compara el tamaño del sector que ocupa cada color.',
          en: 'Compare the size of the slice each color covers.',
        },
        hint2: {
          es: askMore
            ? 'El color con la porción más grande tiene mayor probabilidad.'
            : 'El color con la porción más pequeña tiene menor probabilidad.',
          en: askMore
            ? 'The color with the largest slice has the highest probability.'
            : 'The color with the smallest slice has the lowest probability.',
        },
        explanation: {
          es: `¡Exacto! ${opts[correctIdx].es} es el color ${askMore ? 'más' : 'menos'} probable.`,
          en: `Exact! ${opts[correctIdx].en} is the ${askMore ? 'most' : 'least'} likely color.`,
        },
        spinnerSectors: [
          { label: { es: 'Azul', en: 'Blue' }, color: '#0ea5e9', weight: blueW },
          { label: { es: 'Rojo', en: 'Red' }, color: '#f43f5e', weight: redW },
          { label: { es: 'Verde', en: 'Green' }, color: '#10b981', weight: greenW },
        ],
        options: opts,
        correctOptionIndex: correctIdx,
      };
    }

    const scale = grade === 3 ? 2 : 5;
    const rawVals = shuffle([2, 3, 5, 7], rng);
    const bars: DataChartBar[] = theme.items.map((it, i) => ({
      label: it.label,
      value: rawVals[i] * scale,
      emoji: it.emoji,
      color: it.color,
    }));
    const sorted = [...bars].sort((a, b) => b.value - a.value);
    const top = sorted[0];
    const low = sorted[sorted.length - 1];
    const diff = top.value - low.value;

    return {
      id,
      grade,
      zoneId,
      engine: 'data_lab',
      submode: 'bar_chart',
      interaction: 'keypad',
      difficulty,
      competency: 'datos',
      capacity: 'estrategias',
      umcFocus: 'paev',
      mineduCode: `C4-${grade}G-DAT-BAR`,
      chartTitle: theme.title,
      yAxisLabel: { es: 'Cantidad', en: 'Count' },
      bars,
      prompt: {
        es: `¿Cuántos más eligieron "${top.label.es}" que "${low.label.es}"?`,
        en: `How many more chose "${top.label.en}" than "${low.label.en}"?`,
      },
      hint1: {
        es: 'Lee el valor exacto de la barra más alta y de la más baja.',
        en: 'Read the exact value of the tallest bar and the shortest bar.',
      },
      hint2: {
        es: `Resta ${top.value} − ${low.value}.`,
        en: `Subtract ${top.value} − ${low.value}.`,
      },
      explanation: {
        es: `¡Muy bien! ${top.value} − ${low.value} = ${diff}.`,
        en: `Well done! ${top.value} − ${low.value} = ${diff}.`,
      },
      numericAnswer: diff,
      numericOptions: makeNumericOptions(diff, [scale, -scale, top.value + low.value - diff, 2], rng),
    };
  }

  // 5.° y 6.° Primaria: Gráficos de líneas (promedio/media), probabilidad como fracción
  const modePick = slotIndex % 3;
  if (modePick === 0) {
    // Promedio (media aritmética exacta) sobre gráfico de líneas
    const mean = randInt(8, 16 + difficulty * 4, rng);
    const d1 = randInt(2, 4, rng);
    const d2 = randInt(1, 3, rng);
    const vals = [mean - d1, mean + d2, mean + d1, mean - d2];
    const days: BilingualText[] = [
      { es: 'Jue', en: 'Thu' },
      { es: 'Vie', en: 'Fri' },
      { es: 'Sáb', en: 'Sat' },
      { es: 'Dom', en: 'Sun' },
    ];
    const bars: DataChartBar[] = days.map((d, i) => ({
      label: d,
      value: vals[i],
      color: '#0ea5e9',
    }));

    return {
      id,
      grade,
      zoneId,
      engine: 'data_lab',
      submode: 'line_chart',
      interaction: 'keypad',
      difficulty,
      competency: 'datos',
      capacity: 'estrategias',
      umcFocus: 'paev',
      mineduCode: `C5-${grade}G-DAT-MEAN`,
      chartTitle: { es: 'Ventas diarias en tienda', en: 'Daily store sales' },
      yAxisLabel: { es: 'Unidades', en: 'Units' },
      bars,
      prompt: {
        es: 'Observa el gráfico de líneas de los 4 días. ¿Cuál es el promedio (media) diario?',
        en: 'Look at the 4-day line chart. What is the daily average (mean)?',
      },
      hint1: {
        es: 'Para hallar el promedio, suma los 4 datos y divide entre 4.',
        en: 'To find the mean, add all 4 values and divide by 4.',
      },
      hint2: {
        es: `Suma: ${vals.join(' + ')} = ${mean * 4}. Luego divide ${mean * 4} ÷ 4.`,
        en: `Sum: ${vals.join(' + ')} = ${mean * 4}. Then divide ${mean * 4} ÷ 4.`,
      },
      explanation: {
        es: `¡Excelente! La suma es ${mean * 4} y al dividir entre 4 el promedio es ${mean}.`,
        en: `Excellent! The sum is ${mean * 4}, and dividing by 4 gives a mean of ${mean}.`,
      },
      numericAnswer: mean,
      numericOptions: makeNumericOptions(mean, [1, -1, 2, -2, 3], rng),
    };
  }

  if (slotIndex === 1) {
    // Probabilidad como fracción simple en ruleta
    const totalSlices = pick([4, 6, 8], rng);
    const targetSlices = randInt(1, totalSlices - 1, rng);
    const otherSlices = totalSlices - targetSlices;
    const correctLabel = `${targetSlices}/${totalSlices}`;
    const distractors = new Set<string>([correctLabel]);
    const candidates = [
      `${otherSlices}/${totalSlices}`,
      `${Math.max(1, targetSlices - 1)}/${totalSlices}`,
      `${Math.min(totalSlices, targetSlices + 1)}/${totalSlices}`,
      `${targetSlices}/${otherSlices || 1}`,
      `1/${totalSlices}`,
    ];
    for (const c of candidates) {
      if (distractors.size < 4) distractors.add(c);
    }
    const optStrings = shuffle(Array.from(distractors), rng);
    const opts: BilingualText[] = optStrings.map((s) => ({ es: s, en: s }));
    const correctIdx = optStrings.indexOf(correctLabel);

    return {
      id,
      grade,
      zoneId,
      engine: 'data_lab',
      submode: 'probability_spinner',
      interaction: 'choice',
      difficulty,
      competency: 'datos',
      capacity: 'traduce',
      umcFocus: 'fracciones_decimales',
      mineduCode: `C5-${grade}G-DAT-FRAC`,
      chartTitle: { es: 'Ruleta de probabilidad', en: 'Probability spinner' },
      prompt: {
        es: `La ruleta tiene ${totalSlices} partes iguales (${targetSlices} moradas). ¿Qué fracción representa la probabilidad de sacar MORADO?`,
        en: `The spinner has ${totalSlices} equal slices (${targetSlices} purple). What fraction represents the probability of landing on PURPLE?`,
      },
      hint1: {
        es: 'Probabilidad = casos favorables ÷ total de partes iguales.',
        en: 'Probability = favorable slices ÷ total equal slices.',
      },
      hint2: {
        es: `Hay ${targetSlices} partes moradas de un total de ${totalSlices}.`,
        en: `There are ${targetSlices} purple slices out of ${totalSlices} total.`,
      },
      explanation: {
        es: `¡Perfecto! La probabilidad es ${correctLabel}.`,
        en: `Perfect! The probability is ${correctLabel}.`,
      },
      spinnerSectors: [
        { label: { es: 'Morado', en: 'Purple' }, color: '#8b5cf6', weight: targetSlices },
        { label: { es: 'Celeste', en: 'Sky' }, color: '#38bdf8', weight: otherSlices },
      ],
      options: opts,
      correctOptionIndex: correctIdx,
    };
  }

  // Interpretación de gráfico de barras (total o comparación multietapa)
  const rawVals = shuffle([12, 18, 24, 30], rng);
  const bars: DataChartBar[] = theme.items.map((it, i) => ({
    label: it.label,
    value: rawVals[i],
    emoji: it.emoji,
    color: it.color,
  }));
  const total = bars.reduce((s, b) => s + b.value, 0);
  return {
    id,
    grade,
    zoneId,
    engine: 'data_lab',
    submode: 'bar_chart',
    interaction: 'keypad',
    difficulty,
    competency: 'datos',
    capacity: 'comunica',
    umcFocus: 'paev',
    mineduCode: `C5-${grade}G-DAT-TOT`,
    chartTitle: theme.title,
    yAxisLabel: { es: 'Votos', en: 'Votes' },
    bars,
    prompt: {
      es: '¿Cuántas personas respondieron la encuesta en total (sumando todas las barras)?',
      en: 'How many people answered the survey in total (adding all bars)?',
    },
    hint1: {
      es: 'Lee el valor sobre cada una de las 4 barras y súmalos.',
      en: 'Read the value above each of the 4 bars and add them up.',
    },
    hint2: {
      es: `Suma ${bars.map((b) => b.value).join(' + ')}.`,
      en: `Add ${bars.map((b) => b.value).join(' + ')}.`,
    },
    explanation: {
      es: `¡Brillante! El total de encuestados es ${total}.`,
      en: `Brilliant! The total number of respondents is ${total}.`,
    },
    numericAnswer: total,
    numericOptions: makeNumericOptions(total, [6, -6, 12, -4], rng),
  };
}
