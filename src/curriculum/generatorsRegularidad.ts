import type {
  BalanceWeightChip,
  Grade,
  MatificLabChallenge,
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

function makeNumericOptions(correct: number, deltas: number[], rng: Rng): string[] {
  const set = new Set<number>([correct]);
  for (const d of deltas) {
    const v = correct + d;
    if (v > 0 && Number.isInteger(v)) set.add(v);
    if (set.size === 4) break;
  }
  let step = 1;
  while (set.size < 4) {
    const v = correct + step;
    if (v > 0) set.add(v);
    step++;
  }
  return shuffle(Array.from(set), rng).map(String);
}

function buildBalanceWeights(target: number, grade: Grade, rng: Rng): BalanceWeightChip[] {
  const a = Math.max(1, Math.floor(target / 2));
  const b = target - a;
  const maxExtra = grade <= 2 ? 4 : grade <= 4 ? 8 : 15;
  const d1 = Math.max(1, a + randInt(1, maxExtra, rng));
  const d2 = Math.max(1, Math.abs(b - randInt(1, Math.max(2, Math.floor(maxExtra / 2)), rng)) || 2);
  const c = Math.max(1, Math.floor(target / 3));
  const chips: BalanceWeightChip[] = [
    { id: 'w-a', label: String(a), value: a },
    { id: 'w-b', label: String(b), value: b },
    { id: 'w-d1', label: String(d1), value: d1 },
    { id: 'w-d2', label: String(d2), value: d2 },
    { id: 'w-c', label: String(c), value: c },
  ];
  return shuffle(chips, rng);
}

/**
 * Generador para Competencia 2 CNEB:
 * "Resuelve problemas de regularidad, equivalencia y cambio" (PISA: Cambio y Relaciones)
 * Cuidando estrictamente la edad/grado (1.° a 6.° de Primaria).
 */
export function generateRegularidadChallenge(
  zoneId: ZoneId,
  grade: Grade,
  difficulty: 1 | 2 | 3,
  slotIndex: number,
  rng: Rng = Math.random
): MatificLabChallenge {
  const id = `reg-${zoneId}-g${grade}-d${difficulty}-s${slotIndex}-${Math.floor(rng() * 1e6)}`;

  // Arquetipo transversal (4.°–6.°): Máquina de función / regla Entrada → Salida
  if (grade >= 4 && slotIndex % 8 === 6) {
    const mult = grade === 4 ? randInt(2, 3, rng) : randInt(2, 4, rng);
    const add = grade === 4 ? 0 : randInt(1, 5, rng);
    const inputs = [2, 3, 5, 7];
    const askInput = inputs[3];
    const outputs = inputs.map((x) => x * mult + add);
    const answer = outputs[3];
    const ruleLabel = add === 0 ? `×${mult}` : `×${mult} + ${add}`;
    return {
      id,
      grade,
      zoneId,
      engine: 'matific_lab',
      submode: 'pattern_sequence',
      interaction: 'drag_drop',
      difficulty,
      competency: 'regularidad',
      capacity: 'argumenta',
      umcFocus: 'paev',
      mineduCode: `C${grade === 4 ? 4 : 5}-${grade}G-REG-FUNC`,
      prompt: {
        es: `Descubre la regla de la máquina (${inputs[0]}→${outputs[0]}, ${inputs[1]}→${outputs[1]}, ${inputs[2]}→${outputs[2]}). Si entra ${askInput}, ¿qué número sale?`,
        en: `Find the machine rule (${inputs[0]}→${outputs[0]}, ${inputs[1]}→${outputs[1]}, ${inputs[2]}→${outputs[2]}). If ${askInput} goes in, what comes out?`,
      },
      hint1: {
        es: 'Prueba cómo pasa cada número de entrada a su número de salida usando multiplicación (y suma si hace falta).',
        en: 'Test how each input turns into its output using multiplication (and addition if needed).',
      },
      hint2: {
        es: `La regla es ${ruleLabel}. Aplica ${askInput} × ${mult}${add > 0 ? ` + ${add}` : ''}.`,
        en: `The rule is ${ruleLabel}. Apply ${askInput} × ${mult}${add > 0 ? ` + ${add}` : ''}.`,
      },
      explanation: {
        es: `¡Genial! Con la regla (${ruleLabel}), al entrar ${askInput} sale ${answer}.`,
        en: `Great! With rule (${ruleLabel}), input ${askInput} outputs ${answer}.`,
      },
      patternItems: [
        `${inputs[0]}→${outputs[0]}`,
        `${inputs[1]}→${outputs[1]}`,
        `${inputs[2]}→${outputs[2]}`,
        `${askInput}→?`,
      ],
      patternAnswer: String(answer),
      patternOptions: makeNumericOptions(answer, [mult, -mult, 2, -2, add || 3], rng),
      patternVisualKind: 'equation',
    };
  }

  // Arquetipo transversal (3.°–6.°): Proporcionalidad directa en tickets / entradas
  if (grade >= 3 && slotIndex % 8 === 7) {
    const unitPrice = randInt(3, 6 + difficulty * 2, rng);
    const baseQty = pick([2, 3], rng);
    const targetQty = baseQty + randInt(2, 4, rng);
    const baseCost = unitPrice * baseQty;
    const answer = unitPrice * targetQty;
    return {
      id,
      grade,
      zoneId,
      engine: 'matific_lab',
      submode: 'pattern_sequence',
      interaction: 'drag_drop',
      difficulty,
      competency: 'regularidad',
      capacity: 'traduce',
      umcFocus: 'paev',
      mineduCode: `C${grade <= 4 ? 4 : 5}-${grade}G-REG-PROP`,
      prompt: {
        es: `Proporcionalidad: si ${baseQty} tickets cuestan S/ ${baseCost}, ¿cuánto costarán ${targetQty} tickets al mismo precio?`,
        en: `Proportionality: if ${baseQty} tickets cost S/ ${baseCost}, how much will ${targetQty} tickets cost at the same rate?`,
      },
      hint1: {
        es: `Primero descubre cuánto cuesta 1 solo ticket dividiendo ${baseCost} ÷ ${baseQty}.`,
        en: `First find the cost of 1 ticket by dividing ${baseCost} ÷ ${baseQty}.`,
      },
      hint2: {
        es: `Cada ticket cuesta S/ ${unitPrice}. Ahora multiplica ${unitPrice} × ${targetQty}.`,
        en: `Each ticket costs S/ ${unitPrice}. Now multiply ${unitPrice} × ${targetQty}.`,
      },
      explanation: {
        es: `¡Perfecto! 1 ticket = S/ ${unitPrice}, así que ${targetQty} tickets = S/ ${answer}.`,
        en: `Perfect! 1 ticket = S/ ${unitPrice}, so ${targetQty} tickets = S/ ${answer}.`,
      },
      patternItems: [`${baseQty}→S/${baseCost}`, `1→S/${unitPrice}`, `${targetQty}→?`],
      patternAnswer: String(answer),
      patternOptions: makeNumericOptions(answer, [unitPrice, -unitPrice, 2, -2, baseCost], rng),
      patternVisualKind: 'equation',
    };
  }

  // Arquetipo transversal (2.°–4.°): Patrón creciente de diferencias (+1, +2, +3, +4...)
  if (grade >= 2 && grade <= 4 && slotIndex % 8 === 5) {
    const start = randInt(1, 5, rng);
    const stepBase = grade === 2 ? 1 : 2;
    const seq = [
      start,
      start + stepBase,
      start + stepBase + (stepBase + 1),
      start + stepBase + (stepBase + 1) + (stepBase + 2),
    ];
    const nextDelta = stepBase + 3;
    const answer = seq[3] + nextDelta;
    return {
      id,
      grade,
      zoneId,
      engine: 'matific_lab',
      submode: 'pattern_sequence',
      interaction: 'drag_drop',
      difficulty,
      competency: 'regularidad',
      capacity: 'comunica',
      umcFocus: 'canje',
      mineduCode: `C${grade <= 2 ? 3 : 4}-${grade}G-REG-GROW`,
      prompt: {
        es: 'Observa cuánto aumenta cada salto en esta secuencia creciente. ¿Qué número sigue?',
        en: 'Notice how each jump grows in this sequence. Which number comes next?',
      },
      hint1: {
        es: `Los saltos van creciendo de 1 en 1: +${stepBase}, +${stepBase + 1}, +${stepBase + 2}...`,
        en: `The jumps grow by 1 each time: +${stepBase}, +${stepBase + 1}, +${stepBase + 2}...`,
      },
      hint2: {
        es: `El siguiente salto es +${nextDelta}. Suma ${seq[3]} + ${nextDelta}.`,
        en: `The next jump is +${nextDelta}. Add ${seq[3]} + ${nextDelta}.`,
      },
      explanation: {
        es: `¡Excelente! ${seq[3]} + ${nextDelta} = ${answer}.`,
        en: `Excellent! ${seq[3]} + ${nextDelta} = ${answer}.`,
      },
      patternItems: [...seq.map(String), '?'],
      patternAnswer: String(answer),
      patternOptions: makeNumericOptions(answer, [1, -1, 2, -2, nextDelta], rng),
      patternVisualKind: 'number',
    };
  }

  const useBalance = slotIndex % 3 === 2;

  if (useBalance) {
    // Balanza de equivalencia adaptada por grado
    const maxVal =
      grade === 1 ? 10 + difficulty * 3 :
      grade === 2 ? 16 + difficulty * 6 :
      grade === 3 ? 25 + difficulty * 10 :
      grade === 4 ? 40 + difficulty * 15 :
      grade === 5 ? 60 + difficulty * 20 :
      80 + difficulty * 25;

    const target = randInt(Math.max(4, Math.floor(maxVal * 0.4)), maxVal, rng);
    const leftAdd = randInt(2, Math.max(3, Math.floor(target * 0.55)), rng);
    const leftLabel =
      grade <= 2
        ? `${target}`
        : grade <= 4
          ? `${leftAdd} + ${target - leftAdd}`
          : `${leftAdd} + ${target - leftAdd}`;

    return {
      id,
      grade,
      zoneId,
      engine: 'matific_lab',
      submode: 'balance_scale',
      interaction: 'balance',
      difficulty,
      competency: 'regularidad',
      capacity: 'traduce',
      umcFocus: 'canje',
      mineduCode: `C${grade <= 2 ? 3 : grade <= 4 ? 4 : 5}-${grade}G-REG-BAL`,
      prompt: {
        es: `Equilibra la balanza de equivalencia colocando pesas que sumen igual que ${leftLabel}.`,
        en: `Balance the equivalence scale by placing weights equal to ${leftLabel}.`,
      },
      hint1: {
        es: 'Ambos platillos deben tener exactamente el mismo valor para quedar en equilibrio.',
        en: 'Both pans must hold the exact same value to stay balanced.',
      },
      hint2: {
        es: `El lado izquierdo vale ${target}. Busca pesas cuya suma sea ${target}.`,
        en: `The left side equals ${target}. Find weights that add up to ${target}.`,
      },
      explanation: {
        es: `¡Equilibrio perfecto! Ambos lados equivalen a ${target}.`,
        en: `Perfect balance! Both sides equal ${target}.`,
      },
      balanceLeftLabel: leftLabel,
      balanceTargetValue: target,
      balanceUnit: { es: 'pts', en: 'pts' },
      balanceFormat: 'integer',
      balanceWeights: buildBalanceWeights(target, grade, rng),
    };
  }

  // 1.° Primaria: Patrones de repetición con íconos (AB, AAB, ABC)
  if (grade === 1) {
    const emojiSets = [
      ['🎮', '⭐', '🎈', '🚀'],
      ['🐱', '🐶', '🐸', '🦊'],
      ['🍎', '🍌', '🍇', '🍓'],
    ];
    const pool = pick(emojiSets, rng);
    const [a, b, c, d] = pool;
    const isHard = difficulty >= 2;
    const items = isHard ? [a, a, b, a, a, '?'] : [a, b, a, b, a, '?'];
    const answer = b;
    const options = shuffle([a, b, c, d], rng);

    return {
      id,
      grade,
      zoneId,
      engine: 'matific_lab',
      submode: 'pattern_sequence',
      interaction: 'drag_drop',
      difficulty,
      competency: 'regularidad',
      capacity: 'comunica',
      umcFocus: 'valor_posicional',
      mineduCode: 'C3-1G-REG-PAT',
      prompt: {
        es: 'Observa el patrón de figuras. ¿Cuál sigue en el lugar del signo "?"?',
        en: 'Look at the shape pattern. Which one comes next at "?"?',
      },
      hint1: {
        es: 'Lee la secuencia en voz alta para descubrir qué grupo se repite.',
        en: 'Read the sequence aloud to spot which group repeats.',
      },
      hint2: {
        es: isHard
          ? `Se repite el grupo ${a}, ${a}, ${b}.`
          : `Se alternan ${a} y ${b} uno después del otro.`,
        en: isHard
          ? `The repeating group is ${a}, ${a}, ${b}.`
          : `${a} and ${b} alternate one after another.`,
      },
      explanation: {
        es: `¡Muy bien! Siguiendo la regla del patrón, toca ${answer}.`,
        en: `Great job! Following the pattern rule, ${answer} comes next.`,
      },
      patternItems: items,
      patternAnswer: answer,
      patternOptions: options,
      patternVisualKind: 'emoji',
    };
  }

  // 2.° Primaria: Patrones aditivos (+2, +3, +5, +10)
  if (grade === 2) {
    const steps = difficulty === 1 ? [2, 5] : difficulty === 2 ? [3, 4, 10] : [5, 6, 10];
    const step = pick(steps, rng);
    const start = randInt(2, 15, rng);
    const seq = [0, 1, 2, 3].map((i) => start + i * step);
    const answer = start + 4 * step;

    return {
      id,
      grade,
      zoneId,
      engine: 'matific_lab',
      submode: 'pattern_sequence',
      interaction: 'drag_drop',
      difficulty,
      competency: 'regularidad',
      capacity: 'estrategias',
      umcFocus: 'valor_posicional',
      mineduCode: 'C3-2G-REG-PAT',
      prompt: {
        es: 'Descubre la regla del patrón numérico. ¿Qué número completa la serie?',
        en: 'Find the number pattern rule. Which number completes the sequence?',
      },
      hint1: {
        es: 'Calcula cuánto aumenta de un número al siguiente.',
        en: 'Find how much each number increases to the next.',
      },
      hint2: {
        es: `Cada paso suma +${step}. Suma ${step} a ${seq[3]}.`,
        en: `Each step adds +${step}. Add ${step} to ${seq[3]}.`,
      },
      explanation: {
        es: `¡Exacto! La regla es +${step}, así que ${seq[3]} + ${step} = ${answer}.`,
        en: `Exact! The rule is +${step}, so ${seq[3]} + ${step} = ${answer}.`,
      },
      patternItems: [...seq.map(String), '?'],
      patternAnswer: String(answer),
      patternOptions: makeNumericOptions(answer, [step, -step, 1, -1, 2], rng),
      patternVisualKind: 'number',
    };
  }

  // 3.° Primaria: Patrones crecientes/decrecientes o término faltante (? + a = b)
  if (grade === 3) {
    const isEquation = slotIndex % 2 === 1;
    if (isEquation) {
      const unknown = randInt(4, 14 + difficulty * 6, rng);
      const added = randInt(5, 18 + difficulty * 5, rng);
      const total = unknown + added;
      return {
        id,
        grade,
        zoneId,
        engine: 'matific_lab',
        submode: 'pattern_sequence',
        interaction: 'choice',
        difficulty,
        competency: 'regularidad',
        capacity: 'traduce',
        umcFocus: 'paev',
        mineduCode: 'C4-3G-REG-EQ',
        prompt: {
          es: `Encuentra el valor oculto para que la igualdad se cumpla: ? + ${added} = ${total}`,
          en: `Find the missing value so the equality holds: ? + ${added} = ${total}`,
        },
        hint1: {
          es: 'Piensa cuánto le falta al número conocido para llegar al total.',
          en: 'Think how much the known number needs to reach the total.',
        },
        hint2: {
          es: `Resta ${total} − ${added} para hallar el valor de "?".`,
          en: `Subtract ${total} − ${added} to find "?".`,
        },
        explanation: {
          es: `¡Correcto! ${unknown} + ${added} = ${total}.`,
          en: `Correct! ${unknown} + ${added} = ${total}.`,
        },
        patternItems: ['?', '+', String(added), '=', String(total)],
        patternAnswer: String(unknown),
        patternOptions: makeNumericOptions(unknown, [2, -2, 5, -3, 1], rng),
        patternVisualKind: 'equation',
      };
    }

    const descending = difficulty >= 2 && rng() < 0.45;
    const step = randInt(3, 6 + difficulty * 3, rng);
    const start = descending ? randInt(45, 85, rng) : randInt(6, 25, rng);
    const delta = descending ? -step : step;
    const seq = [0, 1, 2, 3].map((i) => start + i * delta);
    const answer = start + 4 * delta;

    return {
      id,
      grade,
      zoneId,
      engine: 'matific_lab',
      submode: 'pattern_sequence',
      interaction: 'drag_drop',
      difficulty,
      competency: 'regularidad',
      capacity: 'comunica',
      umcFocus: 'canje',
      mineduCode: 'C4-3G-REG-PAT',
      prompt: {
        es: 'Identifica la regla de cambio en los E-Tickets. ¿Qué número continúa?',
        en: 'Identify the E-Ticket change rule. Which number comes next?',
      },
      hint1: {
        es: descending
          ? 'Los números disminuyen de forma constante.'
          : 'Los números aumentan de forma constante.',
        en: descending
          ? 'The numbers decrease by a constant amount.'
          : 'The numbers increase by a constant amount.',
      },
      hint2: {
        es: `La regla es ${descending ? `−${step}` : `+${step}`} en cada paso.`,
        en: `The rule is ${descending ? `−${step}` : `+${step}`} at each step.`,
      },
      explanation: {
        es: `¡Genial! Aplicando ${descending ? `−${step}` : `+${step}`}, obtenemos ${answer}.`,
        en: `Awesome! Applying ${descending ? `−${step}` : `+${step}`} gives ${answer}.`,
      },
      patternItems: [...seq.map(String), '?'],
      patternAnswer: String(answer),
      patternOptions: makeNumericOptions(answer, [step, -step, 2, -2], rng),
      patternVisualKind: 'number',
    };
  }

  // 4.° Primaria: Patrones multiplicativos o proporcionalidad directa
  if (grade === 4) {
    const isProp = slotIndex % 2 === 1;
    if (isProp) {
      const unitVal = randInt(3, 6 + difficulty * 2, rng);
      const targetPacks = randInt(3, 5 + difficulty, rng);
      const answer = unitVal * targetPacks;
      return {
        id,
        grade,
        zoneId,
        engine: 'matific_lab',
        submode: 'pattern_sequence',
        interaction: 'choice',
        difficulty,
        competency: 'regularidad',
        capacity: 'traduce',
        umcFocus: 'paev',
        mineduCode: 'C4-4G-REG-PROP',
        prompt: {
          es: `Si 1 ficha da ${unitVal} tickets, ¿cuántos tickets darán ${targetPacks} fichas?`,
          en: `If 1 token gives ${unitVal} tickets, how many tickets will ${targetPacks} tokens give?`,
        },
        hint1: {
          es: 'Cada ficha aporta exactamente la misma cantidad de tickets (proporcionalidad directa).',
          en: 'Each token gives the exact same number of tickets (direct proportionality).',
        },
        hint2: {
          es: `Multiplica ${targetPacks} × ${unitVal}.`,
          en: `Multiply ${targetPacks} × ${unitVal}.`,
        },
        explanation: {
          es: `¡Perfecto! ${targetPacks} × ${unitVal} = ${answer} tickets.`,
          en: `Perfect! ${targetPacks} × ${unitVal} = ${answer} tickets.`,
        },
        patternItems: [
          `1→${unitVal}`,
          `2→${unitVal * 2}`,
          `3→${unitVal * 3}`,
          `${targetPacks}→?`,
        ],
        patternAnswer: String(answer),
        patternOptions: makeNumericOptions(answer, [unitVal, -unitVal, 2, -2], rng),
        patternVisualKind: 'number',
      };
    }

    const mult = difficulty === 1 ? 2 : pick([2, 3], rng);
    const start = randInt(2, 4, rng);
    const seq = [0, 1, 2].map((i) => start * Math.pow(mult, i));
    const answer = start * Math.pow(mult, 3);

    return {
      id,
      grade,
      zoneId,
      engine: 'matific_lab',
      submode: 'pattern_sequence',
      interaction: 'drag_drop',
      difficulty,
      competency: 'regularidad',
      capacity: 'argumenta',
      umcFocus: 'fracciones_decimales',
      mineduCode: 'C4-4G-REG-MULT',
      prompt: {
        es: 'Observa cómo crece este patrón multiplicativo. ¿Cuál es el siguiente número?',
        en: 'Watch how this multiplicative pattern grows. What is the next number?',
      },
      hint1: {
        es: 'Compara cada número con el anterior: ¿por cuánto se multiplicó?',
        en: 'Compare each number with the previous one: what was it multiplied by?',
      },
      hint2: {
        es: `Cada término se multiplica por ${mult}. Calcula ${seq[2]} × ${mult}.`,
        en: `Each term is multiplied by ${mult}. Compute ${seq[2]} × ${mult}.`,
      },
      explanation: {
        es: `¡Excelente! Como la regla es ×${mult}, ${seq[2]} × ${mult} = ${answer}.`,
        en: `Excellent! Since the rule is ×${mult}, ${seq[2]} × ${mult} = ${answer}.`,
      },
      patternItems: [...seq.map(String), '?'],
      patternAnswer: String(answer),
      patternOptions: makeNumericOptions(answer, [seq[2], -seq[2], mult * 2, 4], rng),
      patternVisualKind: 'number',
    };
  }

  // 5.° Primaria: Ecuaciones simples de 1 paso (a × x = b o x + a = b)
  if (grade === 5) {
    const isMultEq = slotIndex % 2 === 0;
    const x = randInt(4, 9 + difficulty * 3, rng);
    if (isMultEq) {
      const a = randInt(3, 6 + difficulty, rng);
      const b = a * x;
      return {
        id,
        grade,
        zoneId,
        engine: 'matific_lab',
        submode: 'pattern_sequence',
        interaction: 'drag_drop',
        difficulty,
        competency: 'regularidad',
        capacity: 'traduce',
        umcFocus: 'paev',
        mineduCode: 'C5-5G-REG-EQ1',
        prompt: {
          es: `Resuelve la ecuación para hallar el valor de x: ${a} × x = ${b}`,
          en: `Solve the equation to find x: ${a} × x = ${b}`,
        },
        hint1: {
          es: 'Para despejar x, usa la operación inversa de la multiplicación.',
          en: 'To isolate x, use the inverse operation of multiplication.',
        },
        hint2: {
          es: `Divide ${b} ÷ ${a} para obtener x.`,
          en: `Divide ${b} ÷ ${a} to find x.`,
        },
        explanation: {
          es: `¡Muy bien! ${a} × ${x} = ${b}, así que x = ${x}.`,
          en: `Well done! ${a} × ${x} = ${b}, so x = ${x}.`,
        },
        patternItems: [String(a), '×', 'x', '=', String(b)],
        patternAnswer: String(x),
        patternOptions: makeNumericOptions(x, [1, -1, 2, -2, a], rng),
        patternVisualKind: 'equation',
      };
    }

    const add = randInt(12, 25 + difficulty * 10, rng);
    const total = x + add;
    return {
      id,
      grade,
      zoneId,
      engine: 'matific_lab',
      submode: 'pattern_sequence',
      interaction: 'drag_drop',
      difficulty,
      competency: 'regularidad',
      capacity: 'estrategias',
      umcFocus: 'paev',
      mineduCode: 'C5-5G-REG-EQ1',
      prompt: {
        es: `En un reto de puntos, x + ${add} = ${total}. ¿Cuánto vale x?`,
        en: `In a score quest, x + ${add} = ${total}. What is x?`,
      },
      hint1: {
        es: 'Resta el valor sumado a ambos lados de la igualdad.',
        en: 'Subtract the added value from both sides of the equation.',
      },
      hint2: {
        es: `Calcula ${total} − ${add}.`,
        en: `Compute ${total} − ${add}.`,
      },
      explanation: {
        es: `¡Exacto! x = ${total} − ${add} = ${x}.`,
        en: `Exact! x = ${total} − ${add} = ${x}.`,
      },
      patternItems: ['x', '+', String(add), '=', String(total)],
      patternAnswer: String(x),
      patternOptions: makeNumericOptions(x, [2, -2, 5, -3], rng),
      patternVisualKind: 'equation',
    };
  }

  // 6.° Primaria: Ecuaciones de 2 pasos (a·x + b = c) o Porcentaje básico (10%, 25%, 50%)
  const isPercent = slotIndex % 2 === 1;
  if (isPercent) {
    const pct = pick([10, 20, 25, 50], rng);
    const base = pick([40, 60, 80, 100, 120, 200], rng);
    const answer = Math.round((pct / 100) * base);
    return {
      id,
      grade,
      zoneId,
      engine: 'matific_lab',
      submode: 'pattern_sequence',
      interaction: 'drag_drop',
      difficulty,
      competency: 'regularidad',
      capacity: 'estrategias',
      umcFocus: 'fracciones_decimales',
      mineduCode: 'C5-6G-REG-PCT',
      prompt: {
        es: `Un premio cuesta ${base} tickets y tiene ${pct} % de descuento. ¿Cuántos tickets ahorras?`,
        en: `A prize costs ${base} tickets and has a ${pct}% discount. How many tickets do you save?`,
      },
      hint1: {
        es: 'Relaciona el porcentaje con una fracción conocida (50% = mitad, 25% = cuarta parte, 10% = décima parte).',
        en: 'Link the percentage to a familiar fraction (50% = half, 25% = quarter, 10% = tenth).',
      },
      hint2: {
        es: `Calcula (${pct} × ${base}) ÷ 100.`,
        en: `Compute (${pct} × ${base}) ÷ 100.`,
      },
      explanation: {
        es: `¡Brillante! El ${pct} % de ${base} es ${answer} tickets.`,
        en: `Brilliant! ${pct}% of ${base} is ${answer} tickets.`,
      },
      patternItems: [`${pct}%`, 'de', String(base), '=', '?'],
      patternAnswer: String(answer),
      patternOptions: makeNumericOptions(answer, [5, -5, 10, -2, 4], rng),
      patternVisualKind: 'equation',
    };
  }

  const a = randInt(2, 4 + (difficulty === 3 ? 1 : 0), rng);
  const x = randInt(3, 8 + difficulty * 2, rng);
  const b = randInt(4, 15, rng);
  const c = a * x + b;

  return {
    id,
    grade,
    zoneId,
    engine: 'matific_lab',
    submode: 'pattern_sequence',
    interaction: 'drag_drop',
    difficulty,
    competency: 'regularidad',
    capacity: 'argumenta',
    umcFocus: 'paev',
    mineduCode: 'C5-6G-REG-EQ2',
    prompt: {
      es: `Halla el valor de x en la ecuación: ${a}x + ${b} = ${c}`,
      en: `Find the value of x in the equation: ${a}x + ${b} = ${c}`,
    },
    hint1: {
      es: `Primero resta ${b} al total ${c} para saber cuánto vale ${a}x.`,
      en: `First subtract ${b} from ${c} to find what ${a}x equals.`,
    },
    hint2: {
      es: `${a}x = ${c - b}. Ahora divide ${c - b} ÷ ${a}.`,
      en: `${a}x = ${c - b}. Now divide ${c - b} ÷ ${a}.`,
    },
    explanation: {
      es: `¡Excelente! ${a}(${x}) + ${b} = ${c}, entonces x = ${x}.`,
      en: `Excellent! ${a}(${x}) + ${b} = ${c}, so x = ${x}.`,
    },
    patternItems: [`${a}x`, '+', String(b), '=', String(c)],
    patternAnswer: String(x),
    patternOptions: makeNumericOptions(x, [1, -1, 2, -2, 3], rng),
    patternVisualKind: 'equation',
  };
}
