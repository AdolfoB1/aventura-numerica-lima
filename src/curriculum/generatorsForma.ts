import type {
  BilingualText,
  GeometryLabChallenge,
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
    if (v > 0 && Number.isInteger(v)) set.add(v);
    if (set.size === 4) break;
  }
  let step = 1;
  while (set.size < 4) {
    const v = correct + step;
    if (v > 0) set.add(v);
    step++;
  }
  return shuffle(Array.from(set), rng);
}

/**
 * Generador para Competencia 3 CNEB:
 * "Resuelve problemas de forma, movimiento y localización" (PISA: Espacio y Forma)
 * 1.° a 6.° de Primaria (sin trigonometría ni contenidos de secundaria).
 */
export function generateFormaChallenge(
  zoneId: ZoneId,
  grade: Grade,
  difficulty: 1 | 2 | 3,
  slotIndex: number,
  rng: Rng = Math.random
): GeometryLabChallenge {
  const id = `for-${zoneId}-g${grade}-d${difficulty}-s${slotIndex}-${Math.floor(rng() * 1e6)}`;

  // 1.° Primaria: Reconocimiento de figuras 2D básicas y conteo de lados
  if (grade === 1) {
    const shapes: Array<{
      kind: 'triangle' | 'square' | 'rectangle' | 'circle';
      name: BilingualText;
      sides: number;
    }> = [
      { kind: 'triangle', name: { es: 'Triángulo', en: 'Triangle' }, sides: 3 },
      { kind: 'square', name: { es: 'Cuadrado', en: 'Square' }, sides: 4 },
      { kind: 'rectangle', name: { es: 'Rectángulo', en: 'Rectangle' }, sides: 4 },
      { kind: 'circle', name: { es: 'Círculo', en: 'Circle' }, sides: 0 },
    ];
    const askSides = slotIndex % 2 === 1;
    const target = askSides
      ? pick(shapes.filter((s) => s.sides > 0), rng)
      : pick(shapes, rng);

    if (askSides) {
      return {
        id,
        grade,
        zoneId,
        engine: 'geometry_lab',
        submode: 'shape_identify',
        interaction: 'keypad',
        difficulty,
        competency: 'forma',
        capacity: 'comunica',
        umcFocus: 'valor_posicional',
        mineduCode: 'C3-1G-FOR-2D',
        prompt: {
          es: `¿Cuántos lados rectos tiene este ${target.name.es.toLowerCase()}?`,
          en: `How many straight sides does this ${target.name.en.toLowerCase()} have?`,
        },
        hint1: {
          es: 'Cuenta con tu dedo cada borde recto alrededor de la figura.',
          en: 'Count each straight edge around the shape with your finger.',
        },
        hint2: {
          es: `El ${target.name.es.toLowerCase()} tiene ${target.sides} lados.`,
          en: `A ${target.name.en.toLowerCase()} has ${target.sides} sides.`,
        },
        explanation: {
          es: `¡Muy bien! El ${target.name.es.toLowerCase()} tiene ${target.sides} lados.`,
          en: `Great job! A ${target.name.en.toLowerCase()} has ${target.sides} sides.`,
        },
        shapeSvgKind: target.kind,
        numericAnswer: target.sides,
        numericOptions: shuffle([2, 3, 4, 5], rng),
      };
    }

    const opts = shuffle(shapes.map((s) => s.name), rng);
    const correctIdx = opts.findIndex((o) => o.es === target.name.es);
    return {
      id,
      grade,
      zoneId,
      engine: 'geometry_lab',
      submode: 'shape_identify',
      interaction: 'choice',
      difficulty,
      competency: 'forma',
      capacity: 'comunica',
      umcFocus: 'valor_posicional',
      mineduCode: 'C3-1G-FOR-2D',
      prompt: {
        es: '¿Cómo se llama la figura geométrica que ves en pantalla?',
        en: 'What is the name of the geometric shape shown on screen?',
      },
      hint1: {
        es: 'Observa si tiene puntas (vértices) o si es completamente redonda.',
        en: 'Check if it has corners (vertices) or if it is completely round.',
      },
      hint2: {
        es:
          target.sides === 0
            ? 'No tiene lados rectos: es redonda.'
            : `Tiene ${target.sides} lados rectos.`,
        en:
          target.sides === 0
            ? 'It has no straight sides: it is round.'
            : `It has ${target.sides} straight sides.`,
      },
      explanation: {
        es: `¡Exacto! Esa figura es un ${target.name.es.toLowerCase()}.`,
        en: `Exact! That shape is a ${target.name.en.toLowerCase()}.`,
      },
      shapeSvgKind: target.kind,
      options: opts,
      correctOptionIndex: correctIdx,
    };
  }

  // 2.° Primaria: Polígonos (lados/vértices) y cuerpos 3D cotidianos
  if (grade === 2) {
    const is3D = slotIndex % 2 === 1;
    if (is3D) {
      const solids: Array<{
        kind: 'cube' | 'cylinder' | 'sphere' | 'cone';
        name: BilingualText;
        clue: BilingualText;
      }> = [
        {
          kind: 'cube',
          name: { es: 'Cubo', en: 'Cube' },
          clue: { es: 'Tiene 6 caras cuadradas iguales, como un dado.', en: 'Has 6 equal square faces, like a die.' },
        },
        {
          kind: 'cylinder',
          name: { es: 'Cilindro', en: 'Cylinder' },
          clue: { es: 'Tiene 2 bases circulares y rueda, como una lata.', en: 'Has 2 circular bases and rolls, like a can.' },
        },
        {
          kind: 'sphere',
          name: { es: 'Esfera', en: 'Sphere' },
          clue: { es: 'Es completamente redonda como una pelota.', en: 'Is completely round like a ball.' },
        },
        {
          kind: 'cone',
          name: { es: 'Cono', en: 'Cone' },
          clue: { es: 'Tiene una base circular y termina en punta, como un gorro de fiesta.', en: 'Has a circular base and a point at the top, like a party hat.' },
        },
      ];
      const target = pick(solids, rng);
      const opts = shuffle(solids.map((s) => s.name), rng);
      const correctIdx = opts.findIndex((o) => o.es === target.name.es);

      return {
        id,
        grade,
        zoneId,
        engine: 'geometry_lab',
        submode: 'shape_identify',
        interaction: 'keypad',
        difficulty,
        competency: 'forma',
        capacity: 'comunica',
        umcFocus: 'valor_posicional',
        mineduCode: 'C3-2G-FOR-3D',
        prompt: {
          es: '¿Qué cuerpo geométrico (3D) representa esta figura del parque?',
          en: 'Which 3D solid does this park figure represent?',
        },
        hint1: target.clue,
        hint2: {
          es: `Recuerda su nombre: empieza con "${target.name.es[0]}".`,
          en: `Hint: it starts with "${target.name.en[0]}".`,
        },
        explanation: {
          es: `¡Genial! Es un(a) ${target.name.es.toLowerCase()}. ${target.clue.es}`,
          en: `Awesome! It is a ${target.name.en.toLowerCase()}. ${target.clue.en}`,
        },
        shapeSvgKind: target.kind,
        options: opts,
        correctOptionIndex: correctIdx,
      };
    }

    const polys: Array<{
      kind: 'triangle' | 'square' | 'pentagon' | 'hexagon';
      name: BilingualText;
      vertices: number;
    }> = [
      { kind: 'triangle', name: { es: 'Triángulo', en: 'Triangle' }, vertices: 3 },
      { kind: 'square', name: { es: 'Cuadrado', en: 'Square' }, vertices: 4 },
      { kind: 'pentagon', name: { es: 'Pentágono', en: 'Pentagon' }, vertices: 5 },
      { kind: 'hexagon', name: { es: 'Hexágono', en: 'Hexagon' }, vertices: 6 },
    ];
    const target = pick(polys, rng);
    return {
      id,
      grade,
      zoneId,
      engine: 'geometry_lab',
      submode: 'shape_identify',
      interaction: 'choice',
      difficulty,
      competency: 'forma',
      capacity: 'comunica',
      umcFocus: 'valor_posicional',
      mineduCode: 'C3-2G-FOR-VERT',
      prompt: {
        es: `¿Cuántos vértices (esquinas) tiene este ${target.name.es.toLowerCase()}?`,
        en: `How many vertices (corners) does this ${target.name.en.toLowerCase()} have?`,
      },
      hint1: {
        es: 'Los vértices son los puntos donde se unen dos lados.',
        en: 'Vertices are the corner points where two sides meet.',
      },
      hint2: {
        es: `Un ${target.name.es.toLowerCase()} tiene tantos vértices como lados.`,
        en: `A ${target.name.en.toLowerCase()} has as many vertices as sides.`,
      },
      explanation: {
        es: `¡Correcto! Tiene ${target.vertices} vértices y ${target.vertices} lados.`,
        en: `Correct! It has ${target.vertices} vertices and ${target.vertices} sides.`,
      },
      shapeSvgKind: target.kind,
      numericAnswer: target.vertices,
      numericOptions: shuffle([3, 4, 5, 6], rng),
    };
  }

  // 3.° Primaria: Perímetro en cuadrícula (cm / m)
  if (grade === 3) {
    const w = randInt(2, 4 + difficulty, rng);
    const h = randInt(2, 3 + difficulty, rng);
    const perimeter = 2 * (w + h);

    return {
      id,
      grade,
      zoneId,
      engine: 'geometry_lab',
      submode: 'grid_measure',
      interaction: 'keypad',
      difficulty,
      competency: 'forma',
      capacity: 'estrategias',
      umcFocus: 'canje',
      mineduCode: 'C4-3G-FOR-PER',
      prompt: {
        es: `Cada cuadrito mide 1 m de lado. ¿Cuál es el perímetro del área pintada (${w} m × ${h} m)?`,
        en: `Each grid square is 1 m on each side. What is the perimeter of the shaded zone (${w} m × ${h} m)?`,
      },
      hint1: {
        es: 'El perímetro es la suma de TODOS los bordes alrededor de la figura.',
        en: 'Perimeter is the sum of ALL edges around the outside of the shape.',
      },
      hint2: {
        es: `Suma ${w} + ${h} + ${w} + ${h}.`,
        en: `Add ${w} + ${h} + ${w} + ${h}.`,
      },
      explanation: {
        es: `¡Muy bien! El perímetro es ${w} + ${h} + ${w} + ${h} = ${perimeter} m.`,
        en: `Well done! The perimeter is ${w} + ${h} + ${w} + ${h} = ${perimeter} m.`,
      },
      gridWidth: Math.max(8, w + 2),
      gridHeight: Math.max(6, h + 2),
      rectWidth: w,
      rectHeight: h,
      gridMeasureMode: 'perimeter',
      numericAnswer: perimeter,
      numericOptions: makeNumericOptions(perimeter, [w * h - perimeter || 2, 2, -2, 4], rng),
      answerUnit: { es: 'm', en: 'm' },
    };
  }

  // 4.° Primaria: Clasificación de ángulos (agudo/recto/obtuso) + Área y Perímetro en cuadrícula
  if (grade === 4) {
    const isAngle = slotIndex % 2 === 0;
    if (isAngle) {
      const anglePool: Array<{
        deg: number;
        correct: number; // 0: agudo, 1: recto, 2: obtuso
      }> = [
        { deg: 35, correct: 0 },
        { deg: 50, correct: 0 },
        { deg: 65, correct: 0 },
        { deg: 90, correct: 1 },
        { deg: 120, correct: 2 },
        { deg: 140, correct: 2 },
      ];
      const chosen = pick(anglePool, rng);
      const opts: BilingualText[] = [
        { es: 'Ángulo agudo (< 90°)', en: 'Acute angle (< 90°)' },
        { es: 'Ángulo recto (= 90°)', en: 'Right angle (= 90°)' },
        { es: 'Ángulo obtuso (> 90°)', en: 'Obtuse angle (> 90°)' },
      ];
      return {
        id,
        grade,
        zoneId,
        engine: 'geometry_lab',
        submode: 'angle_classify',
        interaction: 'choice',
        difficulty,
        competency: 'forma',
        capacity: 'comunica',
        umcFocus: 'valor_posicional',
        mineduCode: 'C4-4G-FOR-ANG',
        prompt: {
          es: `Observa esta rampa con un ángulo de ${chosen.deg}°. ¿Cómo se clasifica?`,
          en: `Look at this ramp with a ${chosen.deg}° angle. How is it classified?`,
        },
        hint1: {
          es: 'Compara su abertura con una esquina cuadrada (ángulo recto de 90°).',
          en: 'Compare its opening with a square corner (90° right angle).',
        },
        hint2: {
          es: 'Menor que 90° es agudo; igual a 90° es recto; mayor que 90° es obtuso.',
          en: 'Less than 90° is acute; equal to 90° is right; greater than 90° is obtuse.',
        },
        explanation: {
          es: `¡Correcto! Como mide ${chosen.deg}°, es un ${opts[chosen.correct].es.toLowerCase()}.`,
          en: `Correct! Since it measures ${chosen.deg}°, it is an ${opts[chosen.correct].en.toLowerCase()}.`,
        },
        angleDegrees: chosen.deg,
        options: opts,
        correctOptionIndex: chosen.correct,
      };
    }

    const w = randInt(3, 5 + difficulty, rng);
    const h = randInt(2, 4 + (difficulty >= 2 ? 1 : 0), rng);
    const area = w * h;
    return {
      id,
      grade,
      zoneId,
      engine: 'geometry_lab',
      submode: 'grid_measure',
      interaction: 'keypad',
      difficulty,
      competency: 'forma',
      capacity: 'estrategias',
      umcFocus: 'paev',
      mineduCode: 'C4-4G-FOR-AREA',
      prompt: {
        es: `Cada cuadrado vale 1 m². ¿Cuál es el área de esta cancha de ${w} m × ${h} m?`,
        en: `Each square is 1 m². What is the area of this ${w} m × ${h} m court?`,
      },
      hint1: {
        es: 'El área mide cuántos cuadrados de 1 m² cubren toda la superficie interior.',
        en: 'Area measures how many 1 m² squares cover the entire inside surface.',
      },
      hint2: {
        es: `Multiplica base × altura: ${w} × ${h}.`,
        en: `Multiply base × height: ${w} × ${h}.`,
      },
      explanation: {
        es: `¡Excelente! Área = ${w} × ${h} = ${area} m².`,
        en: `Excellent! Area = ${w} × ${h} = ${area} m².`,
      },
      gridWidth: Math.max(9, w + 2),
      gridHeight: Math.max(6, h + 2),
      rectWidth: w,
      rectHeight: h,
      gridMeasureMode: 'area',
      numericAnswer: area,
      numericOptions: makeNumericOptions(area, [2 * (w + h) - area || 3, w, -h, 2], rng),
      answerUnit: { es: 'm²', en: 'm²' },
    };
  }

  // 5.° Primaria: Plano cartesiano (1.er cuadrante) y Área de triángulos rectángulos
  if (grade === 5) {
    const isCoord = slotIndex % 2 === 0;
    if (isCoord) {
      const coordMax = 6;
      const x = randInt(1, coordMax - 1, rng);
      const y = randInt(1, coordMax - 1, rng);
      const marker = pick(['🏃', '🌴', '⭐', '🚩'], rng);
      return {
        id,
        grade,
        zoneId,
        engine: 'geometry_lab',
        submode: 'coordinate_point',
        interaction: 'grid_build',
        difficulty,
        competency: 'forma',
        capacity: 'traduce',
        umcFocus: 'valor_posicional',
        mineduCode: 'C5-5G-FOR-COORD',
        prompt: {
          es: `Toca en el mapa cartesiano el punto (${x}, ${y}) para ubicar la bandera ${marker}.`,
          en: `Tap point (${x}, ${y}) on the coordinate map to place the ${marker} marker.`,
        },
        hint1: {
          es: 'El primer número (x) indica pasos a la derecha; el segundo (y), pasos hacia arriba.',
          en: 'The first number (x) moves right; the second number (y) moves up.',
        },
        hint2: {
          es: `Avanza ${x} en el eje horizontal (X) y sube ${y} en el eje vertical (Y).`,
          en: `Move ${x} along the horizontal axis (X) and up ${y} along the vertical axis (Y).`,
        },
        explanation: {
          es: `¡Ubicación exacta! El par ordenado (${x}, ${y}) queda en x = ${x}, y = ${y}.`,
          en: `Exact spot! Ordered pair (${x}, ${y}) is at x = ${x}, y = ${y}.`,
        },
        coordMax,
        coordTarget: { x, y, emoji: marker },
        coordInteractive: true,
      };
    }

    const base = pick([4, 6, 8], rng);
    const height = randInt(2, 4 + (difficulty >= 2 ? 1 : 0), rng);
    const area = (base * height) / 2;
    return {
      id,
      grade,
      zoneId,
      engine: 'geometry_lab',
      submode: 'grid_measure',
      interaction: 'keypad',
      difficulty,
      competency: 'forma',
      capacity: 'estrategias',
      umcFocus: 'fracciones_decimales',
      mineduCode: 'C5-5G-FOR-TRI',
      prompt: {
        es: `Calcula el área de este triángulo rectángulo de base ${base} m y altura ${height} m.`,
        en: `Calculate the area of this right triangle with base ${base} m and height ${height} m.`,
      },
      hint1: {
        es: 'Un triángulo rectángulo es exactamente la mitad de un rectángulo.',
        en: 'A right triangle is exactly half of a rectangle.',
      },
      hint2: {
        es: `Usa la fórmula (base × altura) ÷ 2 = (${base} × ${height}) ÷ 2.`,
        en: `Use the formula (base × height) ÷ 2 = (${base} × ${height}) ÷ 2.`,
      },
      explanation: {
        es: `¡Genial! (${base} × ${height}) ÷ 2 = ${area} m².`,
        en: `Great! (${base} × ${height}) ÷ 2 = ${area} m².`,
      },
      gridWidth: Math.max(9, base + 2),
      gridHeight: Math.max(6, height + 2),
      rectWidth: base,
      rectHeight: height,
      gridMeasureMode: 'triangle_area',
      numericAnswer: area,
      numericOptions: makeNumericOptions(area, [base * height - area, 2, -2, 4], rng),
      answerUnit: { es: 'm²', en: 'm²' },
    };
  }

  // 6.° Primaria: Suma de ángulos en triángulos (180°), coordenadas y áreas
  const modePick = slotIndex % 3;
  if (modePick === 0) {
    const a = pick([35, 45, 50, 60, 70], rng);
    const b = pick([40, 50, 55, 60, 65], rng);
    const missing = 180 - a - b;
    return {
      id,
      grade,
      zoneId,
      engine: 'geometry_lab',
      submode: 'angle_classify',
      interaction: 'keypad',
      difficulty,
      competency: 'forma',
      capacity: 'argumenta',
      umcFocus: 'paev',
      mineduCode: 'C5-6G-FOR-ANG180',
      prompt: {
        es: `Los ángulos interiores de un triángulo suman 180°. Si dos miden ${a}° y ${b}°, ¿cuánto mide el tercer ángulo?`,
        en: `Interior angles of a triangle add up to 180°. If two measure ${a}° and ${b}°, what is the third angle?`,
      },
      hint1: {
        es: 'Primero suma los dos ángulos que ya conoces.',
        en: 'First add the two angles you already know.',
      },
      hint2: {
        es: `${a}° + ${b}° = ${a + b}°. Ahora resta 180° − ${a + b}°.`,
        en: `${a}° + ${b}° = ${a + b}°. Now subtract 180° − ${a + b}°.`,
      },
      explanation: {
        es: `¡Brillante! ${a}° + ${b}° + ${missing}° = 180°.`,
        en: `Brilliant! ${a}° + ${b}° + ${missing}° = 180°.`,
      },
      triangleAngles: [a, b],
      numericAnswer: missing,
      numericOptions: makeNumericOptions(missing, [10, -10, 15, -5, 20], rng),
      answerUnit: { es: '°', en: '°' },
    };
  }

  if (modePick === 1) {
    const coordMax = 7;
    const x = randInt(1, coordMax - 1, rng);
    const y = randInt(1, coordMax - 1, rng);
    return {
      id,
      grade,
      zoneId,
      engine: 'geometry_lab',
      submode: 'coordinate_point',
      interaction: 'grid_build',
      difficulty,
      competency: 'forma',
      capacity: 'traduce',
      umcFocus: 'valor_posicional',
      mineduCode: 'C5-6G-FOR-COORD',
      prompt: {
        es: `Ubica el punto de control en las coordenadas (${x}, ${y}) del plano.`,
        en: `Place the checkpoint at coordinates (${x}, ${y}) on the plane.`,
      },
      hint1: {
        es: 'Recuerda el orden (x, y): horizontal primero, vertical después.',
        en: 'Remember the order (x, y): horizontal first, vertical second.',
      },
      hint2: {
        es: `Marca la intersección de x = ${x} con y = ${y}.`,
        en: `Tap the intersection of x = ${x} and y = ${y}.`,
      },
      explanation: {
        es: `¡Exacto! Ubicaste correctamente el par ordenado (${x}, ${y}).`,
        en: `Exact! You placed ordered pair (${x}, ${y}) correctly.`,
      },
      coordMax,
      coordTarget: { x, y, emoji: '🎯' },
      coordInteractive: true,
    };
  }

  const base = pick([6, 8, 10], rng);
  const height = randInt(3, 5 + (difficulty === 3 ? 1 : 0), rng);
  const area = (base * height) / 2;
  return {
    id,
    grade,
    zoneId,
    engine: 'geometry_lab',
    submode: 'grid_measure',
    interaction: 'choice',
    difficulty,
    competency: 'forma',
    capacity: 'estrategias',
    umcFocus: 'fracciones_decimales',
    mineduCode: 'C5-6G-FOR-AREA',
    prompt: {
      es: `Una zona triangular tiene base ${base} m y altura ${height} m. ¿Cuál es su área?`,
      en: `A triangular zone has base ${base} m and height ${height} m. What is its area?`,
    },
    hint1: {
      es: 'Recuerda que el área del triángulo es la mitad del producto de su base por su altura.',
      en: 'Remember a triangle’s area is half the product of its base and height.',
    },
    hint2: {
      es: `Calcula (${base} × ${height}) ÷ 2.`,
      en: `Compute (${base} × ${height}) ÷ 2.`,
    },
    explanation: {
      es: `¡Excelente! (${base} × ${height}) ÷ 2 = ${area} m².`,
      en: `Excellent! (${base} × ${height}) ÷ 2 = ${area} m².`,
    },
    gridWidth: Math.max(10, base + 2),
    gridHeight: Math.max(7, height + 2),
    rectWidth: base,
    rectHeight: height,
    gridMeasureMode: 'triangle_area',
    numericAnswer: area,
    numericOptions: makeNumericOptions(area, [base * height - area, 4, -3, 6], rng),
    answerUnit: { es: 'm²', en: 'm²' },
  };
}
