import type {
  AttemptRecord,
  BilingualText,
  Grade,
  MineduCapacity,
  MineduCompetency,
  StudentProfile,
  ZoneId,
} from '../types/curriculum';
import {
  ALL_COMPETENCIES,
  COMPETENCY_PRIMARY_ZONE,
  computeCompetencyReport,
  computeMasteryStats,
  getAttemptCompetency,
  type CompetencyReport,
  type MasteryStats,
} from './competency';

/**
 * Indicador formativo interno del piloto inspirado en las 4 categorías de contenido
 * (Quantity, Change and Relationships, Space and Shape, Uncertainty and Data) y los
 * 3 procesos matemáticos (Formulate, Employ, Interpret/Evaluate) del Marco de Matemática
 * PISA de la OCDE.
 *
 * Nota: PISA evalúa oficialmente a estudiantes de 15 años. Los puntajes (0–100), pesos
 * (35/30/20/15) y bandas proyectadas son heurísticas internas de seguimiento temprano
 * de este piloto, no resultados ni escalas oficiales de la OCDE.
 */
export type PisaStage = 'foundations' | 'pre_pisa';

export type PisaReadinessTier =
  | 'insufficient_data'
  | 'at_risk' // 0–44%: Proyección < Nivel 2
  | 'approaching' // 45–64%: Zona límite Nivel 1a–2
  | 'ready' // 65–82%: Bien preparado (Trayectoria Nivel 2–3)
  | 'advanced'; // 83–100%: Muy bien preparado (Trayectoria Nivel 4–6)

export interface PisaProcessScore {
  process: 'formulate' | 'employ' | 'interpret_reason';
  label: BilingualText;
  mappedCapacities: MineduCapacity[];
  score: number; // 0..100
  questionCount: number;
}

export interface PisaDomainSummary {
  competency: MineduCompetency;
  stats: MasteryStats;
  covered: boolean;
  recommendedZone: ZoneId;
}

export interface PisaReadinessReport {
  grade: Grade;
  stage: PisaStage; // 1–3: foundations (Cimientos), 4–6: pre_pisa (Preparación Pre-PISA)
  readinessScore: number; // 0..100
  tier: PisaReadinessTier;
  tierLabel: BilingualText;
  projectedPisaBand: BilingualText;
  summaryMessage: BilingualText;
  domainCoveragePct: number; // 0, 25, 50, 75, 100
  coveredDomainsCount: number;
  evidenceCount: number;
  minEvidenceRequired: number;
  components: {
    autonomy: number; // 35%
    reasoning: number; // 30%
    complexity: number; // 20%
    coverage: number; // 15%
  };
  domains: Record<MineduCompetency, PisaDomainSummary>;
  processes: PisaProcessScore[];
  nextRecommendedZone: ZoneId;
}

export const MIN_PISA_EVIDENCE = 12;

export function getPisaStageForGrade(grade: Grade): PisaStage {
  return grade <= 3 ? 'foundations' : 'pre_pisa';
}

function classifyPisaTier(score: number, evidenceCount: number): PisaReadinessTier {
  if (evidenceCount < MIN_PISA_EVIDENCE) return 'insufficient_data';
  if (score >= 83) return 'advanced';
  if (score >= 65) return 'ready';
  if (score >= 45) return 'approaching';
  return 'at_risk';
}

const TIER_COPY: Record<
  PisaReadinessTier,
  {
    label: BilingualText;
    bandPrePisa: BilingualText;
    bandFoundations: BilingualText;
    summaryPrePisa: BilingualText;
    summaryFoundations: BilingualText;
  }
> = {
  insufficient_data: {
    label: { es: 'Diagnóstico en curso', en: 'Diagnosis in progress' },
    bandPrePisa: { es: 'Requiere ≥ 12 retos', en: 'Needs ≥ 12 challenges' },
    bandFoundations: { es: 'Requiere ≥ 12 retos', en: 'Needs ≥ 12 challenges' },
    summaryPrePisa: {
      es: 'Completa al menos 12 retos explorando las 4 competencias para estimar la preparación Pre-PISA.',
      en: 'Complete at least 12 challenges across the 4 competencies to estimate Pre-PISA readiness.',
    },
    summaryFoundations: {
      es: 'Completa al menos 12 retos para evaluar la solidez de los cimientos matemáticos de su grado.',
      en: 'Complete at least 12 challenges to evaluate foundational math trajectory for their grade.',
    },
  },
  at_risk: {
    label: { es: 'Preparación Inicial (En riesgo)', en: 'Early Readiness (At risk)' },
    bandPrePisa: { es: 'Proyección: Debajo del Nivel 2 (1c–1b)', en: 'Projection: Below Level 2 (1c–1b)' },
    bandFoundations: { es: 'Cimientos en riesgo (Refuerzo prioritario)', en: 'Foundations at risk (Priority support)' },
    summaryPrePisa: {
      es: 'Presenta brechas en autonomía y modelación. Priorizar práctica guiada en Nivel 1 antes de avanzar.',
      en: 'Shows gaps in autonomy and modeling. Prioritize guided Level 1 practice before advancing.',
    },
    summaryFoundations: {
      es: 'Necesita fortalecer bases clave de su grado con apoyo visual para construir una trayectoria saludable hacia futuros estándares PISA.',
      en: 'Needs to strengthen core grade foundations with visual support to build a healthy path toward future PISA standards.',
    },
  },
  approaching: {
    label: { es: 'En Desarrollo (Cerca del umbral)', en: 'Developing (Approaching baseline)' },
    bandPrePisa: { es: 'Proyección: Zona límite Nivel 1a – Nivel 2', en: 'Projection: Borderline Level 1a – Level 2' },
    bandFoundations: { es: 'Cimientos en proceso', en: 'Foundations developing' },
    summaryPrePisa: {
      es: 'Resuelve retos familiares con apoyo, pero necesita mayor autonomía sin pistas para asegurar el Nivel 2 (umbral mínimo OCDE).',
      en: 'Solves familiar tasks with support, but needs stronger hint-free autonomy to secure Level 2 (OECD baseline).',
    },
    summaryFoundations: {
      es: 'Avanza bien en su grado; reducir la dependencia de pistas consolidará sus bases hacia 4.°–6.° de Primaria.',
      en: 'Making steady progress; reducing hint reliance will consolidate foundations for Grades 4–6.',
    },
  },
  ready: {
    label: { es: 'Bien Preparado (Estándar esperado)', en: 'Well Prepared (Expected standard)' },
    bandPrePisa: { es: 'Proyección: Nivel 2 – Nivel 3 PISA', en: 'Projection: PISA Level 2 – Level 3' },
    bandFoundations: { es: 'Cimientos sólidos (Trayectoria saludable)', en: 'Solid foundations (Healthy trajectory)' },
    summaryPrePisa: {
      es: 'Muestra trayectoria sólida para superar el umbral mínimo OCDE (Nivel 2). Seguir consolidando retos Nivel 2–3 en las 4 áreas.',
      en: 'On a solid trajectory to clear the OECD baseline (Level 2). Keep consolidating Level 2–3 quests across all 4 domains.',
    },
    summaryFoundations: {
      es: 'Domina los cimientos esperados para su edad con buena autonomía, construyendo una base sólida para los estándares Pre-PISA.',
      en: 'Masters age-appropriate foundations autonomously, building a strong base for future Pre-PISA standards.',
    },
  },
  advanced: {
    label: { es: 'Muy Bien Preparado (Destacado)', en: 'Highly Prepared (Outstanding)' },
    bandPrePisa: { es: 'Proyección: Nivel 4 – Nivel 6 PISA', en: 'Projection: PISA Level 4 – Level 6' },
    bandFoundations: { es: 'Cimientos sobresalientes', en: 'Outstanding foundations' },
    summaryPrePisa: {
      es: 'Alto dominio autónomo, razonamiento matemático y cobertura curricular. Listo para problemas no rutinarios de alta complejidad.',
      en: 'High autonomous mastery, mathematical reasoning, and curriculum coverage. Ready for non-routine complex problems.',
    },
    summaryFoundations: {
      es: 'Excelente dominio autónomo superior al esperado para su edad. Mantener el reto explorando las 4 competencias y modo bilingüe.',
      en: 'Outstanding autonomous mastery above age expectations. Keep challenging across all 4 competencies and bilingual mode.',
    },
  },
};

export const PISA_TIER_STYLES: Record<
  PisaReadinessTier,
  { bg: string; text: string; border: string; bar: string }
> = {
  insufficient_data: {
    bg: 'bg-slate-100',
    text: 'text-slate-700',
    border: 'border-slate-300',
    bar: 'bg-slate-400',
  },
  at_risk: {
    bg: 'bg-rose-100',
    text: 'text-rose-900',
    border: 'border-rose-300',
    bar: 'bg-rose-500',
  },
  approaching: {
    bg: 'bg-amber-100',
    text: 'text-amber-900',
    border: 'border-amber-300',
    bar: 'bg-amber-500',
  },
  ready: {
    bg: 'bg-sky-100',
    text: 'text-sky-900',
    border: 'border-sky-300',
    bar: 'bg-sky-500',
  },
  advanced: {
    bg: 'bg-emerald-100',
    text: 'text-emerald-900',
    border: 'border-emerald-300',
    bar: 'bg-emerald-500',
  },
};

function computeComplexityScore(attempts: AttemptRecord[]): number {
  if (attempts.length === 0) return 0;
  const avgDiff = attempts.reduce((s, a) => s + a.difficulty, 0) / attempts.length;
  // Normalize avgDiff (1..3) -> 33..100
  const diffPresence = Math.round(((avgDiff - 1) / 2) * 60 + 40);
  const higher = attempts.filter((a) => a.difficulty >= 2);
  if (higher.length === 0) {
    return Math.min(55, diffPresence);
  }
  const higherMastery = computeMasteryStats(higher, 1).masteryScore;
  return Math.round(diffPresence * 0.4 + higherMastery * 0.6);
}

/**
 * Calcula el reporte de preparación PISA a partir de los perfiles y el reporte de competencias.
 * Cuidado por edad:
 * - 1.°–3.° Primaria -> etapa 'foundations' (trayectoria de cimientos, sin nota PISA directa).
 * - 4.°–6.° Primaria -> etapa 'pre_pisa' (índice 0–100% y proyección de banda PISA).
 */
export function computePisaReadinessReport(
  profiles: StudentProfile[],
  existingReport?: CompetencyReport
): PisaReadinessReport {
  const report = existingReport ?? computeCompetencyReport(profiles);
  const allAttempts = profiles.flatMap((p) => p.attempts);
  const representativeGrade: Grade =
    profiles.length === 1
      ? profiles[0].grade
      : profiles.length > 0
        ? (Math.round(
            profiles.reduce((s, p) => s + p.grade, 0) / profiles.length
          ) as Grade)
        : 4;
  const stage = getPisaStageForGrade(representativeGrade);

  // 1) Domains (4 CNEB competencies = 4 PISA Math content areas)
  const domains = {} as Record<MineduCompetency, PisaDomainSummary>;
  let coveredDomainsCount = 0;
  for (const comp of ALL_COMPETENCIES) {
    const stats = report.byCompetency[comp];
    const covered = stats.totalQuestions >= 2;
    if (covered) coveredDomainsCount++;
    domains[comp] = {
      competency: comp,
      stats,
      covered,
      recommendedZone: COMPETENCY_PRIMARY_ZONE[comp],
    };
  }
  const domainCoveragePct = Math.round((coveredDomainsCount / ALL_COMPETENCIES.length) * 100);

  // 2) PISA Processes mapped from MINEDU capacities
  const formulateAttempts = allAttempts.filter((a) => a.capacity === 'traduce');
  const employAttempts = allAttempts.filter((a) => a.capacity === 'estrategias');
  const interpretAttempts = allAttempts.filter(
    (a) => a.capacity === 'comunica' || a.capacity === 'argumenta'
  );

  const formulateStats = computeMasteryStats(formulateAttempts, 1);
  const employStats = computeMasteryStats(employAttempts, 1);
  const interpretStats = computeMasteryStats(interpretAttempts, 1);

  const processes: PisaProcessScore[] = [
    {
      process: 'formulate',
      label: { es: 'Formular (Traduce)', en: 'Formulate (Translate)' },
      mappedCapacities: ['traduce'],
      score: formulateStats.masteryScore,
      questionCount: formulateStats.totalQuestions,
    },
    {
      process: 'employ',
      label: { es: 'Emplear (Estrategias)', en: 'Employ (Strategies)' },
      mappedCapacities: ['estrategias'],
      score: employStats.masteryScore,
      questionCount: employStats.totalQuestions,
    },
    {
      process: 'interpret_reason',
      label: { es: 'Interpretar y Razonar (Comunica/Argumenta)', en: 'Interpret & Reason (Communicate/Argue)' },
      mappedCapacities: ['comunica', 'argumenta'],
      score: interpretStats.masteryScore,
      questionCount: interpretStats.totalQuestions,
    },
  ];

  // 3) Weighted Readiness Formula
  const autonomy = report.overall.masteryScore;

  // Reasoning blends Formulate + Interpret/Reason + PAEV context problems
  const reasoningPieces: number[] = [];
  if (formulateStats.totalQuestions > 0) reasoningPieces.push(formulateStats.masteryScore);
  if (interpretStats.totalQuestions > 0) reasoningPieces.push(interpretStats.masteryScore);
  if (report.byUmc.paev.stats.totalQuestions > 0) {
    reasoningPieces.push(report.byUmc.paev.stats.masteryScore);
  }
  const reasoning =
    reasoningPieces.length > 0
      ? Math.round(reasoningPieces.reduce((s, v) => s + v, 0) / reasoningPieces.length)
      : autonomy;

  const complexity = computeComplexityScore(allAttempts);
  const coverage = domainCoveragePct;

  const readinessScore =
    allAttempts.length === 0
      ? 0
      : Math.round(autonomy * 0.35 + reasoning * 0.3 + complexity * 0.2 + coverage * 0.15);

  const tier = classifyPisaTier(readinessScore, allAttempts.length);
  const copy = TIER_COPY[tier];

  // Recommend the weakest or uncovered competency zone
  const sortedDomains = ALL_COMPETENCIES.map((c) => domains[c]).sort((a, b) => {
    if (a.covered !== b.covered) return a.covered ? 1 : -1;
    return a.stats.masteryScore - b.stats.masteryScore;
  });
  const nextRecommendedZone = sortedDomains[0]?.recommendedZone ?? 'bodega';

  // Ensure legacy helper is referenced cleanly for type sanity
  void getAttemptCompetency;

  return {
    grade: representativeGrade,
    stage,
    readinessScore,
    tier,
    tierLabel: copy.label,
    projectedPisaBand: stage === 'foundations' ? copy.bandFoundations : copy.bandPrePisa,
    summaryMessage: stage === 'foundations' ? copy.summaryFoundations : copy.summaryPrePisa,
    domainCoveragePct,
    coveredDomainsCount,
    evidenceCount: allAttempts.length,
    minEvidenceRequired: MIN_PISA_EVIDENCE,
    components: {
      autonomy,
      reasoning,
      complexity,
      coverage,
    },
    domains,
    processes,
    nextRecommendedZone,
  };
}
