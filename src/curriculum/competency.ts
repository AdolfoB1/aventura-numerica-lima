import type {
  AttemptRecord,
  BilingualText,
  Grade,
  MineduCapacity,
  MineduCompetency,
  StudentProfile,
  UmcFocusArea,
  ZoneId,
} from '../types/curriculum';

/**
 * Escala literal oficial del Currículo Nacional de la Educación Básica (CNEB - MINEDU Perú,
 * R.V.M. N.° 094-2020-MINEDU: AD, A, B, C).
 *
 * Nota metodológica del piloto:
 * Los puntajes ponderados (0–100), los umbrales de corte (88 / 72 / 48), los pesos por
 * dificultad y el mapeo divulgativo para familias (Inicial / Básico / Intermedio / Avanzado)
 * son heurísticas internas de este piloto y NO corresponden a una conversión oficial del MINEDU.
 */
export type CompetencyLevelCode = 'C' | 'B' | 'A' | 'AD' | 'NONE';

export type ParentTierCode = 'inicial' | 'basico' | 'intermedio' | 'avanzado' | 'pendiente';

export interface RubricBand {
  code: CompetencyLevelCode;
  parentTier: ParentTierCode;
  mineduLabel: BilingualText;
  parentLabel: BilingualText;
  shortLabel: BilingualText;
  scoreRange: string;
  description: BilingualText;
  bgClass: string;
  textClass: string;
  borderClass: string;
  barColor: string;
  hex: string;
}

export const RUBRIC_BANDS: Record<CompetencyLevelCode, RubricBand> = {
  AD: {
    code: 'AD',
    parentTier: 'avanzado',
    mineduLabel: { es: 'AD · Logro Destacado', en: 'AD · Outstanding Achievement' },
    parentLabel: { es: 'Avanzado', en: 'Advanced' },
    shortLabel: { es: 'AD (Avanzado)', en: 'AD (Advanced)' },
    scoreRange: '88–100 pts (+ retos Nv. 3)',
    description: {
      es: 'Demuestra dominio autónomo superior al esperado para su grado, resolviendo retos de alta complejidad sin pistas.',
      en: 'Demonstrates autonomous mastery above grade expectations, solving high-complexity challenges without hints.',
    },
    bgClass: 'bg-emerald-100',
    textClass: 'text-emerald-900',
    borderClass: 'border-emerald-300',
    barColor: 'bg-emerald-500',
    hex: '#10b981',
  },
  A: {
    code: 'A',
    parentTier: 'intermedio',
    mineduLabel: { es: 'A · Logro Esperado', en: 'A · Expected Achievement' },
    parentLabel: { es: 'Intermedio / Esperado', en: 'Intermediate / Proficient' },
    shortLabel: { es: 'A (Esperado)', en: 'A (Proficient)' },
    scoreRange: '72–87 pts',
    description: {
      es: 'Alcanza el estándar esperado para su edad y grado con buena autonomía y baja frecuencia de error.',
      en: 'Meets the expected standard for age and grade with solid autonomy and low error frequency.',
    },
    bgClass: 'bg-sky-100',
    textClass: 'text-sky-900',
    borderClass: 'border-sky-300',
    barColor: 'bg-sky-500',
    hex: '#0ea5e9',
  },
  B: {
    code: 'B',
    parentTier: 'basico',
    mineduLabel: { es: 'B · En Proceso', en: 'B · Developing' },
    parentLabel: { es: 'Básico', en: 'Basic' },
    shortLabel: { es: 'B (Básico)', en: 'B (Basic)' },
    scoreRange: '48–71 pts',
    description: {
      es: 'Está cerca del nivel esperado para su grado, pero aún requiere pistas visuales o varios intentos en ciertos temas.',
      en: 'Approaching grade expectations, but still needs visual hints or multiple retries on certain topics.',
    },
    bgClass: 'bg-amber-100',
    textClass: 'text-amber-900',
    borderClass: 'border-amber-300',
    barColor: 'bg-amber-500',
    hex: '#f59e0b',
  },
  C: {
    code: 'C',
    parentTier: 'inicial',
    mineduLabel: { es: 'C · En Inicio', en: 'C · Beginning' },
    parentLabel: { es: 'Inicial (Requiere apoyo)', en: 'Beginning (Needs support)' },
    shortLabel: { es: 'C (En Inicio)', en: 'C (Beginning)' },
    scoreRange: '0–47 pts',
    description: {
      es: 'Muestra dificultades frecuentes respecto al estándar del grado y necesita práctica guiada en nivel básico.',
      en: 'Shows frequent difficulties relative to grade expectations and needs guided practice at basic level.',
    },
    bgClass: 'bg-rose-100',
    textClass: 'text-rose-900',
    borderClass: 'border-rose-300',
    barColor: 'bg-rose-500',
    hex: '#f43f5e',
  },
  NONE: {
    code: 'NONE',
    parentTier: 'pendiente',
    mineduLabel: { es: 'Diagnóstico en curso', en: 'Diagnosis in progress' },
    parentLabel: { es: 'Sin evidencia suficiente', en: 'Not enough evidence yet' },
    shortLabel: { es: 'Sin datos', en: 'No data' },
    scoreRange: '< 3 retos',
    description: {
      es: 'Se necesitan al menos 3 retos resueltos en esta área para estimar un nivel confiable de competencia.',
      en: 'At least 3 completed challenges in this area are needed to estimate a reliable competency level.',
    },
    bgClass: 'bg-slate-100',
    textClass: 'text-slate-700',
    borderClass: 'border-slate-300',
    barColor: 'bg-slate-400',
    hex: '#94a3b8',
  },
};

export interface GradeStandardInfo {
  grade: Grade;
  ageRange: BilingualText;
  cnebCycle: BilingualText;
  standardSummary: BilingualText;
}

export const GRADE_STANDARDS: Record<Grade, GradeStandardInfo> = {
  1: {
    grade: 1,
    ageRange: { es: '6 años', en: 'Age 6' },
    cnebCycle: { es: 'Ciclo III · CNEB', en: 'Cycle III · CNEB' },
    standardSummary: {
      es: 'Números hasta 50, conteo, decenas y unidades básicas, sumas/restas simples, PAEV de juntar/quitar y monedas en Soles (S/ 1, S/ 2, S/ 5).',
      en: 'Numbers to 50, counting, basic tens & ones, simple addition/subtraction, join/separate word problems, and basic Soles coins (S/ 1, S/ 2, S/ 5).',
    },
  },
  2: {
    grade: 2,
    ageRange: { es: '7 años', en: 'Age 7' },
    cnebCycle: { es: 'Ciclo III · CNEB', en: 'Cycle III · CNEB' },
    standardSummary: {
      es: 'Números hasta 99, valor posicional (D, U), canje en suma/resta, PAEV Cambio/Combinación y pagos en Soles sin céntimos.',
      en: 'Numbers to 99, tens/ones place value, regrouping add/sub, Change/Part-Whole word problems, and whole Soles.',
    },
  },
  3: {
    grade: 3,
    ageRange: { es: '8 años', en: 'Age 8' },
    cnebCycle: { es: 'Ciclo IV · CNEB', en: 'Cycle IV · CNEB' },
    standardSummary: {
      es: 'Números hasta 999, canje con centenas, PAEV Comparación/Igualación, noción multiplicativa y vuelto hasta S/ 100.',
      en: 'Numbers to 999, hundreds regrouping, Comparison/Equalization word problems, early multiplication, and change up to S/ 100.',
    },
  },
  4: {
    grade: 4,
    ageRange: { es: '9 años', en: 'Age 9' },
    cnebCycle: { es: 'Ciclo IV · CNEB', en: 'Cycle IV · CNEB' },
    standardSummary: {
      es: 'Unidades de millar y ceros intermedios, PAEV multiplicativos, fracciones parte-todo y medios soles (S/ 0.50).',
      en: 'Thousands & zero placeholders, multiplicative word problems, part-whole fractions, and half-soles (S/ 0.50).',
    },
  },
  5: {
    grade: 5,
    ageRange: { es: '10 años', en: 'Age 10' },
    cnebCycle: { es: 'Ciclo V · CNEB', en: 'Cycle V · CNEB' },
    standardSummary: {
      es: 'Operaciones multietapa, decimales hasta el centésimo (S/ y céntimos), fracciones equivalentes, múltiplos y primos.',
      en: 'Multi-step operations, decimals to hundredths (S/ & cents), equivalent fractions, multiples & primes.',
    },
  },
  6: {
    grade: 6,
    ageRange: { es: '11–12 años', en: 'Ages 11–12' },
    cnebCycle: { es: 'Ciclo V · CNEB', en: 'Cycle V · CNEB' },
    standardSummary: {
      es: 'Operaciones combinadas y decimales, ecuaciones simples y proporcionalidad, áreas/ángulos/plano cartesiano, gráficos estadísticos y probabilidad.',
      en: 'Combined decimal operations, simple equations & proportionality, areas/angles/coordinates, statistical charts & probability.',
    },
  },
};

export interface MasteryStats {
  totalQuestions: number;
  correctFirstTry: number;
  assistedCorrect: number;
  incorrectResponses: number;
  totalSubmissions: number;
  firstTryRate: number; // 0..100
  responseAccuracyRate: number; // 0..100 (correct submissions / total submissions)
  masteryScore: number; // 0..100 weighted by difficulty & autonomy
  level: CompetencyLevelCode;
  avgDifficulty: number; // 1..3
  avgHints: number;
}

export interface DifficultyFrequencyBucket {
  difficulty: 1 | 2 | 3;
  label: BilingualText;
  totalQuestions: number;
  correctFirstTry: number;
  assistedCorrect: number;
  incorrectResponses: number;
  firstTryRate: number;
}

export interface ProgressTrendPoint {
  index: number;
  label: string;
  accuracyRate: number; // 0..100
  avgDifficulty: number; // 1..3
  incorrectCount: number;
  questionCount: number;
}

export interface UmcDiagnosticItem {
  area: UmcFocusArea;
  stats: MasteryStats;
  recommendedZone: ZoneId;
  recommendation: BilingualText;
}

export interface PersonalizedPathStep {
  id: string;
  priority: 'reinforce' | 'diagnose' | 'consolidate' | 'advance';
  zoneId: ZoneId;
  umcFocus: UmcFocusArea;
  currentLevel: CompetencyLevelCode;
  recommendedDifficulty: 1 | 2 | 3;
  reason: BilingualText;
  targetGoal: BilingualText;
}

export interface CompetencyReport {
  overall: MasteryStats;
  byCompetency: Record<MineduCompetency, MasteryStats>;
  byCapacity: Record<MineduCapacity, MasteryStats>;
  byUmc: Record<UmcFocusArea, UmcDiagnosticItem>;
  byDifficulty: DifficultyFrequencyBucket[];
  trend: ProgressTrendPoint[];
  personalizedPath: PersonalizedPathStep[];
}

export const ALL_COMPETENCIES: MineduCompetency[] = [
  'cantidad',
  'regularidad',
  'forma',
  'datos',
];

export const COMPETENCY_PRIMARY_ZONE: Record<MineduCompetency, ZoneId> = {
  cantidad: 'bodega',
  regularidad: 'inverso',
  forma: 'pentagonito',
  datos: 'arenales',
};

export function getAttemptCompetency(attempt: Pick<AttemptRecord, 'competency'>): MineduCompetency {
  return attempt.competency ?? 'cantidad';
}

export const UMC_PRIMARY_ZONE: Record<UmcFocusArea, ZoneId> = {
  valor_posicional: 'metropolitano',
  canje: 'metropolitano',
  paev: 'parque',
  fracciones_decimales: 'cocina',
};

const UMC_RECOMMENDATION_COPY: Record<
  UmcFocusArea,
  Record<'low' | 'mid' | 'high' | 'none', BilingualText>
> = {
  valor_posicional: {
    low: {
      es: 'Practicar descomposición con bloques Base Diez y lectura de números con ceros intermedios (ej. 2054).',
      en: 'Practice Base-Ten decomposition and reading numbers with zero placeholders (e.g. 2054).',
    },
    mid: {
      es: 'Reforzar equivalencias entre unidades, decenas, centenas y millares en la recta numérica.',
      en: 'Reinforce place-value equivalences across ones, tens, hundreds & thousands on the number line.',
    },
    high: {
      es: 'Dominio sólido del sistema decimal. Listo para retos avanzados de composición y estimación.',
      en: 'Strong mastery of the decimal system. Ready for advanced composition and estimation quests.',
    },
    none: {
      es: 'Realiza una misión en Estación Base Diez o El Pentagonito para diagnosticar valor posicional.',
      en: 'Play a quest at Base-Ten Station or El Pentagonito to diagnose place value.',
    },
  },
  canje: {
    low: {
      es: 'Usar material visual para agrupar 10 unidades en 1 decena ("llevar") y desagrupar al restar ("prestar").',
      en: 'Use visual blocks to regroup 10 ones into 1 ten and borrow smoothly in subtraction.',
    },
    mid: {
      es: 'Consolidar sumas y restas con canje en dos columnas practicando sin pistas en Estación Base Diez.',
      en: 'Consolidate multi-column regrouping by practicing without hints at Base-Ten Station.',
    },
    high: {
      es: 'Excelente fluidez en canjes. Puede asumir problemas combinados y vueltos complejos en La Bodega.',
      en: 'Excellent regrouping fluency. Ready for multi-step problems and complex change at The Bodega.',
    },
    none: {
      es: 'Explora Estación Base Diez o La Bodega para evaluar canjes en adición y sustracción.',
      en: 'Explore Base-Ten Station or The Bodega to evaluate regrouping in addition and subtraction.',
    },
  },
  paev: {
    low: {
      es: 'Modelar el enunciado con el esquema de barras antes de operar; evitar elegir la operación por palabras clave.',
      en: 'Model the story with the bar diagram before computing; avoid guessing operations from keywords.',
    },
    mid: {
      es: 'Practicar problemas de Comparación e Igualación identificando el "todo" y las "partes".',
      en: 'Practice Comparison and Equalization problems by identifying the whole and its parts.',
    },
    high: {
      es: 'Gran comprensión lectora matemática. Listo para problemas PAEV multietapa en Parque o Arenales.',
      en: 'Great math reading comprehension. Ready for multi-step PAEV problems at Parque or Arenales.',
    },
    none: {
      es: 'Completa una misión en Parque de las Leyendas o Arenales para evaluar problemas verbales PAEV.',
      en: 'Complete a quest at Parque de las Leyendas or Arenales to evaluate PAEV word problems.',
    },
  },
  fracciones_decimales: {
    low: {
      es: 'Representar visualmente fracciones parte-todo y practicar monedas/céntimos en Soles para superar el sesgo de naturales.',
      en: 'Use visual part-whole fraction models and Soles/cents coins to overcome whole-number bias.',
    },
    mid: {
      es: 'Comparar fracciones en la recta numérica y reforzar cálculo mental de dobles, mitades y múltiplos.',
      en: 'Compare fractions on the number line and reinforce mental doubles, halves, and multiples.',
    },
    high: {
      es: 'Excelente dominio de fracciones, decimales y cálculo ágil. Listo para retos avanzados en La Cocina o Eureka.',
      en: 'Strong mastery of fractions, decimals & mental math. Ready for advanced quests at Kitchen Lab or Eureka.',
    },
    none: {
      es: 'Visita La Cocina Limeña o La Bodega para evaluar fracciones, decimales y cálculo mental.',
      en: 'Visit Lima Kitchen Lab or The Bodega to evaluate fractions, decimals, and mental math.',
    },
  },
};

const DIFFICULTY_LABELS: Record<1 | 2 | 3, BilingualText> = {
  1: { es: 'Nivel 1 · Básico', en: 'Level 1 · Basic' },
  2: { es: 'Nivel 2 · Intermedio', en: 'Level 2 · Intermediate' },
  3: { es: 'Nivel 3 · Avanzado', en: 'Level 3 · Advanced' },
};

function attemptQualityScore(a: AttemptRecord): number {
  if (a.correctOnFirstTry && a.hintsUsed === 0) return 1.0;
  if (a.attempts <= 2 && a.hintsUsed <= 1) return 0.65;
  if (a.attempts <= 3 && a.hintsUsed <= 2) return 0.4;
  return 0.2;
}

function difficultyWeight(d: 1 | 2 | 3): number {
  if (d === 3) return 1.45;
  if (d === 2) return 1.2;
  return 1.0;
}

export function classifyCompetencyLevel(
  masteryScore: number,
  attempts: AttemptRecord[],
  minEvidence = 3
): CompetencyLevelCode {
  if (attempts.length < minEvidence) return 'NONE';

  const solvedLevel3Clean = attempts.some(
    (a) => a.difficulty === 3 && a.correctOnFirstTry && a.hintsUsed === 0
  );
  const solvedLevel2Clean = attempts.some(
    (a) => a.difficulty >= 2 && a.correctOnFirstTry && a.hintsUsed === 0
  );

  if ((masteryScore >= 88 && solvedLevel3Clean) || (masteryScore >= 92 && solvedLevel2Clean)) {
    return 'AD';
  }
  if (masteryScore >= 72) return 'A';
  if (masteryScore >= 48) return 'B';
  return 'C';
}

export function computeMasteryStats(
  attempts: AttemptRecord[],
  minEvidence = 3
): MasteryStats {
  const totalQuestions = attempts.length;
  if (totalQuestions === 0) {
    return {
      totalQuestions: 0,
      correctFirstTry: 0,
      assistedCorrect: 0,
      incorrectResponses: 0,
      totalSubmissions: 0,
      firstTryRate: 0,
      responseAccuracyRate: 0,
      masteryScore: 0,
      level: 'NONE',
      avgDifficulty: 1,
      avgHints: 0,
    };
  }

  let correctFirstTry = 0;
  let incorrectResponses = 0;
  let weightedSum = 0;
  let totalWeight = 0;
  let diffSum = 0;
  let hintsSum = 0;

  for (const a of attempts) {
    if (a.correctOnFirstTry) correctFirstTry++;
    const wrong = Math.max(0, (a.attempts || 1) - 1);
    incorrectResponses += wrong;

    const w = difficultyWeight(a.difficulty);
    weightedSum += attemptQualityScore(a) * w;
    totalWeight += w;

    diffSum += a.difficulty;
    hintsSum += a.hintsUsed;
  }

  const assistedCorrect = totalQuestions - correctFirstTry;
  const totalSubmissions = totalQuestions + incorrectResponses;
  const firstTryRate = Math.round((correctFirstTry / totalQuestions) * 100);
  const responseAccuracyRate =
    totalSubmissions > 0 ? Math.round((totalQuestions / totalSubmissions) * 100) : 0;
  const masteryScore = totalWeight > 0 ? Math.round((weightedSum / totalWeight) * 100) : 0;
  const level = classifyCompetencyLevel(masteryScore, attempts, minEvidence);

  return {
    totalQuestions,
    correctFirstTry,
    assistedCorrect,
    incorrectResponses,
    totalSubmissions,
    firstTryRate,
    responseAccuracyRate,
    masteryScore,
    level,
    avgDifficulty: Number((diffSum / totalQuestions).toFixed(2)),
    avgHints: Number((hintsSum / totalQuestions).toFixed(2)),
  };
}

export function computeDifficultyBreakdown(attempts: AttemptRecord[]): DifficultyFrequencyBucket[] {
  const levels: Array<1 | 2 | 3> = [1, 2, 3];
  return levels.map((difficulty) => {
    const subset = attempts.filter((a) => a.difficulty === difficulty);
    const stats = computeMasteryStats(subset, 1);
    return {
      difficulty,
      label: DIFFICULTY_LABELS[difficulty],
      totalQuestions: stats.totalQuestions,
      correctFirstTry: stats.correctFirstTry,
      assistedCorrect: stats.assistedCorrect,
      incorrectResponses: stats.incorrectResponses,
      firstTryRate: stats.firstTryRate,
    };
  });
}

export function buildProgressTrend(attempts: AttemptRecord[], maxPoints = 8): ProgressTrendPoint[] {
  if (attempts.length === 0) return [];
  const sorted = [...attempts].sort((a, b) => a.timestamp.localeCompare(b.timestamp));
  const chunkSize = Math.max(2, Math.ceil(sorted.length / maxPoints));
  const points: ProgressTrendPoint[] = [];

  for (let i = 0; i < sorted.length; i += chunkSize) {
    const slice = sorted.slice(i, i + chunkSize);
    const stats = computeMasteryStats(slice, 1);
    const blockIdx = points.length + 1;
    points.push({
      index: blockIdx,
      label: `#${blockIdx}`,
      accuracyRate: stats.firstTryRate,
      avgDifficulty: stats.avgDifficulty,
      incorrectCount: stats.incorrectResponses,
      questionCount: slice.length,
    });
  }

  return points.slice(-maxPoints);
}

export function computePersonalizedPath(
  attempts: AttemptRecord[],
  adaptiveLevels?: Partial<Record<ZoneId, 1 | 2 | 3>>
): PersonalizedPathStep[] {
  const areas: UmcFocusArea[] = ['valor_posicional', 'canje', 'paev', 'fracciones_decimales'];
  const zoneForArea = (area: UmcFocusArea): ZoneId => {
    if (area === 'canje') return 'bodega';
    return UMC_PRIMARY_ZONE[area];
  };

  const rawSteps: Array<PersonalizedPathStep & { sortWeight: number }> = areas.map((area) => {
    const subset = attempts.filter((a) => a.umcFocus === area);
    const stats = computeMasteryStats(subset, 3);
    const zoneId = zoneForArea(area);
    const currentZoneDiff = adaptiveLevels?.[zoneId] ?? 1;

    if (stats.level === 'C') {
      return {
        id: `path-${area}`,
        priority: 'reinforce',
        zoneId,
        umcFocus: area,
        currentLevel: stats.level,
        recommendedDifficulty: 1,
        reason: {
          es: `Prioridad alta (Nivel C · ${stats.firstTryRate}% en 1.er intento). Refuerzo guiado en complejidad básica.`,
          en: `High priority (Level C · ${stats.firstTryRate}% first try). Guided reinforcement at basic complexity.`,
        },
        targetGoal: {
          es: 'Encadenar 2 aciertos seguidos sin pistas para subir a Nivel 2 (Intermedio).',
          en: 'Get 2 first-try answers in a row to level up to Level 2 (Intermediate).',
        },
        sortWeight: 10 + stats.masteryScore * 0.1,
      };
    }

    if (stats.level === 'B') {
      const nextDiff: 1 | 2 | 3 = stats.masteryScore >= 60 ? 2 : 1;
      return {
        id: `path-${area}`,
        priority: 'consolidate',
        zoneId,
        umcFocus: area,
        currentLevel: stats.level,
        recommendedDifficulty: nextDiff,
        reason: {
          es: `En proceso (Nivel B · ${stats.firstTryRate}% en 1.er intento). Practicar con complejidad adaptable para consolidar.`,
          en: `Developing (Level B · ${stats.firstTryRate}% first try). Practice with adaptive complexity to consolidate.`,
        },
        targetGoal: {
          es: 'Alcanzar ≥ 72% de dominio autónomo para pasar a Nivel A (Logro Esperado).',
          en: 'Reach ≥ 72% autonomous mastery to reach Level A (Expected Achievement).',
        },
        sortWeight: 20 + stats.masteryScore * 0.1,
      };
    }

    if (stats.level === 'NONE') {
      return {
        id: `path-${area}`,
        priority: 'diagnose',
        zoneId,
        umcFocus: area,
        currentLevel: 'NONE',
        recommendedDifficulty: currentZoneDiff,
        reason: {
          es: `Aún faltan datos (${stats.totalQuestions}/3 retos). Misión diagnóstica adaptativa para ubicar su nivel.`,
          en: `Needs more evidence (${stats.totalQuestions}/3 items). Adaptive diagnostic quest to place level.`,
        },
        targetGoal: {
          es: 'Completar al menos 3 retos para activar el diagnóstico oficial MINEDU.',
          en: 'Complete at least 3 challenges to activate the official MINEDU diagnosis.',
        },
        sortWeight: 30,
      };
    }

    if (stats.level === 'A') {
      return {
        id: `path-${area}`,
        priority: 'advance',
        zoneId,
        umcFocus: area,
        currentLevel: stats.level,
        recommendedDifficulty: Math.max(2, currentZoneDiff) as 1 | 2 | 3,
        reason: {
          es: `Logro esperado (Nivel A · ${stats.masteryScore}/100). Listo para retos de complejidad intermedia-alta.`,
          en: `Expected achievement (Level A · ${stats.masteryScore}/100). Ready for intermediate-high complexity quests.`,
        },
        targetGoal: {
          es: 'Resolver retos de Nivel 3 sin pistas para alcanzar AD (Logro Destacado).',
          en: 'Solve Level 3 challenges without hints to reach AD (Outstanding Achievement).',
        },
        sortWeight: 40 + stats.masteryScore * 0.1,
      };
    }

    return {
      id: `path-${area}`,
      priority: 'advance',
      zoneId,
      umcFocus: area,
      currentLevel: 'AD',
      recommendedDifficulty: 3,
      reason: {
        es: `Logro destacado (Nivel AD · ${stats.masteryScore}/100). Mantener desafío en Nivel 3 (Avanzado).`,
        en: `Outstanding achievement (Level AD · ${stats.masteryScore}/100). Keep challenging at Level 3 (Advanced).`,
      },
      targetGoal: {
        es: 'Mantener fluidez avanzada o explorar retos en inglés para medalla bilingüe.',
        en: 'Maintain advanced fluency or explore challenges in the second language.',
      },
      sortWeight: 50 + stats.masteryScore * 0.1,
    };
  });

  rawSteps.sort((a, b) => a.sortWeight - b.sortWeight);
  return rawSteps.map(({ sortWeight: _ignore, ...step }) => step);
}

export function computeCompetencyReport(profiles: StudentProfile[]): CompetencyReport {
  const allAttempts = profiles.flatMap((p) => p.attempts);
  const overall = computeMasteryStats(allAttempts, 3);

  const byCompetency = {} as Record<MineduCompetency, MasteryStats>;
  for (const comp of ALL_COMPETENCIES) {
    byCompetency[comp] = computeMasteryStats(
      allAttempts.filter((a) => getAttemptCompetency(a) === comp),
      2
    );
  }

  const capacities: MineduCapacity[] = ['traduce', 'comunica', 'estrategias', 'argumenta'];
  const byCapacity = {} as Record<MineduCapacity, MasteryStats>;
  for (const cap of capacities) {
    byCapacity[cap] = computeMasteryStats(
      allAttempts.filter((a) => a.capacity === cap),
      2
    );
  }

  const umcAreas: UmcFocusArea[] = ['valor_posicional', 'canje', 'paev', 'fracciones_decimales'];
  const byUmc = {} as Record<UmcFocusArea, UmcDiagnosticItem>;
  for (const area of umcAreas) {
    const stats = computeMasteryStats(
      allAttempts.filter((a) => a.umcFocus === area),
      2
    );
    const tierKey =
      stats.level === 'NONE'
        ? 'none'
        : stats.level === 'C'
          ? 'low'
          : stats.level === 'B'
            ? 'mid'
            : 'high';
    byUmc[area] = {
      area,
      stats,
      recommendedZone: area === 'canje' ? 'bodega' : UMC_PRIMARY_ZONE[area],
      recommendation: UMC_RECOMMENDATION_COPY[area][tierKey],
    };
  }

  const singleAdaptive = profiles.length === 1 ? profiles[0].adaptiveLevel : undefined;

  return {
    overall,
    byCompetency,
    byCapacity,
    byUmc,
    byDifficulty: computeDifficultyBreakdown(allAttempts),
    trend: buildProgressTrend(allAttempts, 8),
    personalizedPath: computePersonalizedPath(allAttempts, singleAdaptive),
  };
}
