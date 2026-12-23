import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BarChart3,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  Download,
  FileJson,
  Layers,
  Lock,
  Minus,
  Play,
  Plus,
  Printer,
  RotateCcw,
  Target,
  Trash2,
  TrendingUp,
  Users,
} from 'lucide-react';
import type {
  Grade,
  Language,
  MineduCapacity,
  MineduCompetency,
  StudentProfile,
  UmcFocusArea,
  ZoneId,
} from '../types/curriculum';
import {
  CAPACITY_LABELS,
  COMPETENCY_CAPACITY_LABELS,
  COMPETENCY_LABELS,
  COMPETENCY_PISA_LABELS,
  COMPETENCY_SHORT,
  GRADE_LABELS,
  GRADE_SHORT,
  pickText,
  UI_TEXT,
  UMC_LABELS,
} from '../i18n/translations';
import { ZONES } from '../curriculum/taxonomy';
import { computePilotMetrics, exportProfilesToCsv } from '../storage/store';
import {
  ALL_COMPETENCIES,
  computeCompetencyReport,
  computeMasteryStats,
  getAttemptCompetency,
  GRADE_STANDARDS,
  RUBRIC_BANDS,
  type CompetencyLevelCode,
  type DifficultyFrequencyBucket,
  type MasteryStats,
  type ProgressTrendPoint,
} from '../curriculum/competency';
import {
  computePisaReadinessReport,
  PISA_TIER_STYLES,
} from '../curriculum/pisaReadiness';
import {
  ADHERENCE_STATUS_STYLES,
  computeGroupAdherenceSummary,
  RECOMMENDED_ZONE_BY_COMPETENCY,
} from '../curriculum/adherence';
import { computeLongTermConsistency } from '../curriculum/schoolYear';
import { COMPLEXITY_META } from '../curriculum/adaptive';
import { AvatarBadge } from './AvatarBadge';

interface AdultPanelProps {
  profiles: StudentProfile[];
  language: Language;
  onDeleteProfile: (id: string) => void;
  onUpdateWeeklyGoal?: (profileId: string, goal: number) => void;
  onLaunchRecommendedZone?: (
    profileId: string,
    zoneId: ZoneId,
    startDifficulty: 1 | 2 | 3
  ) => void;
  onBack: () => void;
}

export function AdultPanel({
  profiles,
  language,
  onDeleteProfile,
  onUpdateWeeklyGoal,
  onLaunchRecommendedZone,
  onBack,
}: AdultPanelProps) {
  // Simple parental multiplication gate (e.g. 7 × 8 = 56)
  const [gate] = useState(() => {
    const a = 6 + Math.floor(Math.random() * 4); // 6..9
    const b = 7 + Math.floor(Math.random() * 3); // 7..9
    return { a, b, answer: a * b };
  });
  const [unlocked, setUnlocked] = useState(false);
  const [gateInput, setGateInput] = useState('');
  const [gateError, setGateError] = useState(false);

  const [selectedId, setSelectedId] = useState<string>('all');
  const [selectedCapacityComp, setSelectedCapacityComp] = useState<'all' | MineduCompetency>('all');
  const [showRubricGuide, setShowRubricGuide] = useState(false);

  const scopedProfiles = useMemo(
    () => (selectedId === 'all' ? profiles : profiles.filter((p) => p.id === selectedId)),
    [profiles, selectedId]
  );

  const singleProfile = scopedProfiles.length === 1 ? scopedProfiles[0] : null;
  const metrics = useMemo(() => computePilotMetrics(scopedProfiles), [scopedProfiles]);
  const report = useMemo(() => computeCompetencyReport(scopedProfiles), [scopedProfiles]);
  const pisaReport = useMemo(
    () => computePisaReadinessReport(scopedProfiles, report),
    [scopedProfiles, report]
  );
  const allAdherence = useMemo(() => computeGroupAdherenceSummary(profiles), [profiles]);
  const scopedAdherence = useMemo(
    () => computeGroupAdherenceSummary(scopedProfiles),
    [scopedProfiles]
  );
  const singleAdherence = singleProfile ? scopedAdherence.byProfileId[singleProfile.id] : null;
  const singleLongTerm = useMemo(
    () => (singleProfile ? computeLongTermConsistency(singleProfile) : null),
    [singleProfile]
  );

  const scopedCapacityStats = useMemo(() => {
    if (selectedCapacityComp === 'all') return report.byCapacity;
    const compAttempts = scopedProfiles
      .flatMap((p) => p.attempts)
      .filter((a) => getAttemptCompetency(a) === selectedCapacityComp);
    const caps: MineduCapacity[] = ['traduce', 'comunica', 'estrategias', 'argumenta'];
    const result = {} as Record<MineduCapacity, MasteryStats>;
    for (const cap of caps) {
      result[cap] = computeMasteryStats(
        compAttempts.filter((a) => a.capacity === cap),
        2
      );
    }
    return result;
  }, [selectedCapacityComp, report.byCapacity, scopedProfiles]);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (Number(gateInput.trim()) === gate.answer) {
      setUnlocked(true);
      setGateError(false);
    } else {
      setGateError(true);
    }
  };

  const downloadFile = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExportCsv = () => {
    const csv = exportProfilesToCsv(scopedProfiles);
    downloadFile(
      csv,
      `piloto_aritmetica_lima_${new Date().toISOString().slice(0, 10)}.csv`,
      'text/csv;charset=utf-8;'
    );
  };

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      curriculumStandard:
        'MINEDU CNEB Primaria (1.°-6.°, R.M. N.° 281-2016-MINEDU / R.M. N.° 649-2016-MINEDU) - 4 Competencias de Matemática',
      rubricScale:
        'Escala literal oficial MINEDU (C/B/A/AD, R.V.M. N.° 094-2020-MINEDU) + heurísticas internas del piloto (puntaje 0-100, etiquetas familiares e indicador formativo Pre-PISA)',
      methodologyNote:
        'Los puntajes 0-100, códigos internos mineduCode, umbrales UMC y el índice Pre-PISA son heurísticas propias de este piloto y no constituyen conversiones ni puntajes oficiales del MINEDU ni de la OCDE.',
      summary: metrics,
      adherenceSummary: scopedAdherence,
      competencyReport: report,
      pisaReadiness: pisaReport,
      profiles: scopedProfiles,
    };
    downloadFile(
      JSON.stringify(payload, null, 2),
      `informe_competencias_lima_${new Date().toISOString().slice(0, 10)}.json`,
      'application/json'
    );
  };

  if (!unlocked) {
    return (
      <div className="max-w-md mx-auto px-4 py-12">
        <form
          onSubmit={handleUnlock}
          className="bg-white rounded-3xl p-6 sm:p-8 border-2 border-slate-200 shadow-xl space-y-5 text-center"
        >
          <div className="w-14 h-14 rounded-2xl bg-slate-800 text-emerald-400 flex items-center justify-center mx-auto">
            <Lock className="w-7 h-7" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900">
              {pickText(UI_TEXT.parentLockTitle, language)}
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              {pickText(UI_TEXT.parentLockSubtitle, language)}
            </p>
          </div>

          <div className="font-display text-3xl font-bold text-sky-900 bg-sky-50 py-3 rounded-2xl border border-sky-200">
            {gate.a} × {gate.b} = ?
          </div>

          <input
            type="number"
            inputMode="numeric"
            value={gateInput}
            onChange={(e) => setGateInput(e.target.value)}
            className="w-full text-center text-2xl font-bold py-3 rounded-2xl border-2 border-slate-300 focus:border-sky-500 focus:outline-none"
            placeholder="?"
            autoFocus
          />

          {gateError && (
            <p className="text-sm font-bold text-rose-600">
              {pickText(UI_TEXT.wrongLock, language)}
            </p>
          )}

          <div className="flex gap-2">
            <button
              type="button"
              onClick={onBack}
              className="flex-1 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 font-bold text-slate-700 cursor-pointer"
            >
              {pickText(UI_TEXT.cancel, language)}
            </button>
            <button
              type="submit"
              className="flex-1 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 font-bold text-white cursor-pointer"
            >
              {pickText(UI_TEXT.unlock, language)}
            </button>
          </div>
        </form>
      </div>
    );
  }

  const capacities: MineduCapacity[] = ['traduce', 'comunica', 'estrategias', 'argumenta'];
  const umcAreas: UmcFocusArea[] = ['valor_posicional', 'canje', 'paev', 'fracciones_decimales'];
  const overallBand = RUBRIC_BANDS[report.overall.level];
  const gradeStandard = singleProfile ? GRADE_STANDARDS[singleProfile.grade] : null;

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 pb-14 space-y-6">
      {/* Header & Exports */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-400">
            MINEDU CNEB · UMC / ENLA · {language === 'es' ? 'Informe de Competencias' : 'Competency Report'}
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold mt-0.5">
            {pickText(UI_TEXT.dashboardTitle, language)}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1">
            {language === 'es'
              ? 'Nivel de logro oficial (C / B / A / AD), frecuencia de aciertos y errores, y ruta adaptativa personalizada.'
              : 'Official MINEDU achievement level (C / B / A / AD), right/wrong frequency, and personalized adaptive path.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2 print:hidden">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-700 hover:bg-slate-600 text-white font-bold text-sm cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            {language === 'es' ? 'Imprimir / PDF' : 'Print / PDF'}
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={metrics.totalAttempts === 0}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 disabled:opacity-40 text-white font-bold text-sm cursor-pointer"
          >
            <Download className="w-4 h-4" />
            {pickText(UI_TEXT.exportCsv, language)}
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-bold text-sm cursor-pointer"
          >
            <FileJson className="w-4 h-4" />
            {pickText(UI_TEXT.exportJson, language)}
          </button>
        </div>
      </div>

      {/* Scope Filter (All classroom profiles vs Individual) */}
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedId('all')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full font-bold text-sm cursor-pointer ${
              selectedId === 'all'
                ? 'bg-slate-900 text-white'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Users className="w-4 h-4" />
            {pickText(UI_TEXT.allStudentsTab, language)} ({profiles.length})
          </button>

          {profiles.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setSelectedId(p.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full font-bold text-sm cursor-pointer ${
                selectedId === p.id
                  ? 'bg-sky-600 text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-sky-50'
              }`}
            >
              <span>{p.nickname}</span>
              <span className="text-xs opacity-75">{p.grade}.°</span>
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setShowRubricGuide((v) => !v)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-900 font-bold text-xs sm:text-sm cursor-pointer"
        >
          <BookOpen className="w-4 h-4" />
          {language === 'es'
            ? showRubricGuide
              ? 'Ocultar guía de rúbrica'
              : 'Ver rúbrica oficial MINEDU vs. niveles'
            : showRubricGuide
              ? 'Hide rubric guide'
              : 'View MINEDU rubric vs. levels'}
        </button>
      </div>

      {/* Collapsible Rubric Evaluation Guide (MINEDU C/B/A/AD + Parent-Friendly Tiers) */}
      {showRubricGuide && (
        <section className="bg-indigo-50/70 rounded-3xl p-5 sm:p-6 border-2 border-indigo-200 space-y-4">
          <div>
            <h2 className="font-display text-lg font-bold text-indigo-950 flex items-center gap-2">
              <Award className="w-5 h-5 text-indigo-600" />
              {language === 'es'
                ? 'Rúbrica Híbrida Recomendada: Escala Oficial MINEDU (CNEB) + Niveles para Familias'
                : 'Recommended Hybrid Rubric: Official MINEDU Scale (CNEB) + Family-Friendly Levels'}
            </h2>
            <p className="text-xs sm:text-sm text-indigo-900/80 mt-1">
              {language === 'es'
                ? 'Combina la escala literal oficial del CNEB (C, B, A, AD — R.V.M. N.° 094-2020-MINEDU) con etiquetas divulgativas del piloto (Inicial, Básico, Intermedio, Avanzado). Nota: los puntajes ponderados (0–100), los cortes numéricos y los códigos de ítem son heurísticas internas del piloto, no una conversión oficial del MINEDU.'
                : 'Combines the official CNEB literal scale (C, B, A, AD — R.V.M. N.° 094-2020-MINEDU) with pilot family labels (Beginning, Basic, Intermediate, Advanced). Note: weighted scores (0–100), numeric cutoffs, and item codes are internal pilot heuristics, not an official MINEDU conversion.'}
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {(['C', 'B', 'A', 'AD'] as CompetencyLevelCode[]).map((code) => {
              const band = RUBRIC_BANDS[code];
              return (
                <div
                  key={code}
                  className={`rounded-2xl p-3.5 bg-white border-2 ${band.borderClass} space-y-1.5`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold ${band.bgClass} ${band.textClass}`}
                    >
                      {pickText(band.mineduLabel, language)}
                    </span>
                  </div>
                  <div className="text-xs font-extrabold text-slate-800">
                    {language === 'es' ? 'Equivalencia:' : 'Equivalent:'}{' '}
                    {pickText(band.parentLabel, language)}
                  </div>
                  <div className="text-[11px] font-bold text-slate-500">{band.scoreRange}</div>
                  <p className="text-xs text-slate-600 leading-snug">
                    {pickText(band.description, language)}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Hero Competency Summary Card (Gauge + Grade Standard + Right/Wrong Frequency) */}
      <section className="bg-white rounded-3xl p-5 sm:p-7 border-2 border-slate-200 shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Gauge */}
          <div className="lg:col-span-4 flex flex-col items-center text-center">
            <CompetencyGauge
              score={report.overall.masteryScore}
              level={report.overall.level}
              language={language}
            />
            <span
              className={`mt-2 inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full border text-xs sm:text-sm font-extrabold ${overallBand.bgClass} ${overallBand.textClass} ${overallBand.borderClass}`}
            >
              {pickText(overallBand.mineduLabel, language)}
            </span>
            <p className="text-xs font-bold text-slate-500 mt-1">
              {language === 'es' ? 'Nivel familiar:' : 'Family tier:'}{' '}
              <span className="text-slate-800">{pickText(overallBand.parentLabel, language)}</span>
            </p>
          </div>

          {/* Grade/Age Context + Response Frequency Breakdown */}
          <div className="lg:col-span-8 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <div className="text-xs font-extrabold uppercase tracking-wider text-sky-700">
                  {singleProfile
                    ? `${pickText(GRADE_LABELS[singleProfile.grade], language)} · ${pickText(
                        gradeStandard!.cnebCycle,
                        language
                      )}`
                    : language === 'es'
                      ? `Resumen consolidado · ${scopedProfiles.length} estudiantes (1.°–6.° Primaria)`
                      : `Consolidated overview · ${scopedProfiles.length} students (Grades 1–6)`}
                </div>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                  {singleProfile
                    ? `${singleProfile.nickname} — ${
                        language === 'es'
                          ? 'Matemática Primaria (4 Competencias CNEB)'
                          : 'Primary Math (4 MINEDU CNEB Competencies)'
                      }`
                    : language === 'es'
                      ? 'Nivel de Competencia Matemática del Grupo'
                      : 'Group Math Competency Level'}
                </h2>
              </div>
              <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 font-bold text-xs">
                {language === 'es' ? 'Complejidad prom.:' : 'Avg. complexity:'}{' '}
                {report.overall.avgDifficulty} / 3
              </span>
            </div>

            {gradeStandard && (
              <p className="text-xs sm:text-sm text-slate-600 bg-sky-50/70 border border-sky-100 rounded-2xl px-4 py-2.5">
                <strong className="text-sky-900">
                  {language === 'es' ? 'Estándar del grado:' : 'Grade standard:'}
                </strong>{' '}
                {pickText(gradeStandard.standardSummary, language)}
              </p>
            )}

            <p className="text-xs sm:text-sm text-slate-600">
              {pickText(overallBand.description, language)}
            </p>

            {/* Exact Frequency of Correct vs Incorrect Responses */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
              <MiniFreqCard
                label={language === 'es' ? '1.er intento (autónomo)' : '1st try (autonomous)'}
                value={`${report.overall.correctFirstTry}`}
                sub={`${report.overall.firstTryRate}% ${language === 'es' ? 'de retos' : 'of items'}`}
                tone="emerald"
              />
              <MiniFreqCard
                label={language === 'es' ? 'Con pistas / reintentos' : 'With hints / retries'}
                value={`${report.overall.assistedCorrect}`}
                sub={
                  language === 'es'
                    ? `Prom. ${report.overall.avgHints} pistas`
                    : `Avg. ${report.overall.avgHints} hints`
                }
                tone="amber"
              />
              <MiniFreqCard
                label={language === 'es' ? 'Respuestas incorrectas' : 'Incorrect responses'}
                value={`${report.overall.incorrectResponses}`}
                sub={
                  language === 'es'
                    ? `de ${report.overall.totalSubmissions} envíos`
                    : `of ${report.overall.totalSubmissions} tries`
                }
                tone="rose"
              />
              <MiniFreqCard
                label={language === 'es' ? 'Precisión global' : 'Overall accuracy'}
                value={`${report.overall.responseAccuracyRate}%`}
                sub={`${metrics.avgDurationSec}s ${language === 'es' ? 'prom.' : 'avg.'}`}
                tone="sky"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Weekly Goal, Adherence Traffic Light & Competency Balance Section */}
      {scopedProfiles.length > 0 && (
        <section className="bg-white rounded-3xl p-5 sm:p-6 border-2 border-slate-200 shadow-sm space-y-5">
          {/* Header + Traffic-Light Summary */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-700 inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                {language === 'es'
                  ? 'Seguimiento Semanal (Lunes–Domingo)'
                  : 'Weekly Adherence (Monday–Sunday)'}
              </span>
              <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 mt-0.5">
                {language === 'es'
                  ? 'Meta de Misiones, Constancia y Balance de Competencias'
                  : 'Mission Goal, Consistency & Competency Balance'}
              </h2>
            </div>

            {singleAdherence ? (
              <div
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl border-2 text-xs sm:text-sm font-extrabold self-start md:self-auto ${ADHERENCE_STATUS_STYLES[singleAdherence.status].bg} ${ADHERENCE_STATUS_STYLES[singleAdherence.status].text} ${ADHERENCE_STATUS_STYLES[singleAdherence.status].border}`}
              >
                <span
                  className={`w-2.5 h-2.5 rounded-full shrink-0 ${ADHERENCE_STATUS_STYLES[singleAdherence.status].dot}`}
                />
                <span>{pickText(singleAdherence.statusLabel, language)}</span>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-900 border border-emerald-200">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  {scopedAdherence.onTrackCount}{' '}
                  {language === 'es' ? 'Al día' : 'On track'}
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200">
                  <span className="w-2 h-2 rounded-full bg-amber-500" />
                  {scopedAdherence.atRiskCount}{' '}
                  {language === 'es' ? 'En riesgo' : 'At risk'}
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rose-50 text-rose-900 border border-rose-200">
                  <span className="w-2 h-2 rounded-full bg-rose-500" />
                  {scopedAdherence.inactiveCount}{' '}
                  {language === 'es' ? 'Inactivos' : 'Inactive'}
                </span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left: Weekly Goal Progress, Configurable Goal, Active Days & Effective Minutes */}
            <div className="lg:col-span-7 space-y-4">
              {singleProfile && singleAdherence ? (
                <>
                  {/* Progress Bar + Editable Goal Stepper */}
                  <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="text-xs font-bold text-slate-500">
                          {language === 'es'
                            ? 'Progreso semanal de misiones'
                            : 'Weekly mission progress'}
                        </div>
                        <div className="font-display text-2xl font-extrabold text-slate-900">
                          {singleAdherence.missionsThisWeek} / {singleAdherence.weeklyGoal}{' '}
                          <span className="text-sm font-bold text-slate-500">
                            {language === 'es' ? 'misiones' : 'missions'} ({singleAdherence.goalProgressPct}%)
                          </span>
                        </div>
                      </div>

                      {onUpdateWeeklyGoal && (
                        <div className="flex items-center gap-1.5 print:hidden">
                          <span className="text-[11px] font-bold text-slate-500 mr-1">
                            {language === 'es' ? 'Meta:' : 'Goal:'}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateWeeklyGoal(
                                singleProfile.id,
                                Math.max(1, singleAdherence.weeklyGoal - 1)
                              )
                            }
                            disabled={singleAdherence.weeklyGoal <= 1}
                            aria-label={language === 'es' ? 'Disminuir meta semanal' : 'Decrease weekly goal'}
                            className="w-8 h-8 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 disabled:opacity-40 flex items-center justify-center text-slate-700 cursor-pointer"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="w-8 text-center font-display font-extrabold text-slate-900">
                            {singleAdherence.weeklyGoal}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateWeeklyGoal(
                                singleProfile.id,
                                Math.min(14, singleAdherence.weeklyGoal + 1)
                              )
                            }
                            disabled={singleAdherence.weeklyGoal >= 14}
                            aria-label={language === 'es' ? 'Aumentar meta semanal' : 'Increase weekly goal'}
                            className="w-8 h-8 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 disabled:opacity-40 flex items-center justify-center text-slate-700 cursor-pointer"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                          {singleAdherence.isCustomGoal && (
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateWeeklyGoal(
                                  singleProfile.id,
                                  singleAdherence.defaultWeeklyGoal
                                )
                              }
                              title={
                                language === 'es'
                                  ? `Restaurar sugerido para ${singleProfile.grade}.° grado (${singleAdherence.defaultWeeklyGoal})`
                                  : `Reset to Grade ${singleProfile.grade} default (${singleAdherence.defaultWeeklyGoal})`
                              }
                              className="inline-flex items-center gap-1 px-2 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-800 text-[11px] font-bold cursor-pointer"
                            >
                              <RotateCcw className="w-3 h-3" />
                              {singleAdherence.defaultWeeklyGoal}
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${ADHERENCE_STATUS_STYLES[singleAdherence.status].bar}`}
                        style={{
                          width: `${Math.min(100, Math.max(singleAdherence.missionsThisWeek > 0 ? 6 : 0, singleAdherence.goalProgressPct))}%`,
                        }}
                      />
                    </div>

                    <p className="text-xs font-semibold text-slate-600">
                      {pickText(singleAdherence.statusReason, language)}{' '}
                      <span className="text-slate-400">
                        ·{' '}
                        {language === 'es'
                          ? `Sugerido para ${singleProfile.grade}.° grado: ${singleAdherence.defaultWeeklyGoal} misiones/sem.`
                          : `Suggested for Grade ${singleProfile.grade}: ${singleAdherence.defaultWeeklyGoal} missions/wk.`}
                      </span>
                    </p>
                    {singleLongTerm && (
                      <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-extrabold">
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900">
                          🔥{' '}
                          {language === 'es'
                            ? `${singleLongTerm.weeksGoalMet} sem. con meta cumplida`
                            : `${singleLongTerm.weeksGoalMet} wk(s) meeting goal`}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-cyan-100 text-cyan-900">
                          🥇{' '}
                          {language === 'es'
                            ? `${singleLongTerm.goldOrHigherZonesCount} zona(s) en Oro/Platino`
                            : `${singleLongTerm.goldOrHigherZonesCount} Gold/Platinum zone(s)`}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Active Days Strip + Effective Minutes */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="rounded-2xl p-3.5 bg-sky-50/70 border border-sky-200 space-y-2">
                      <div className="flex items-center justify-between text-xs font-bold text-sky-900">
                        <span>{language === 'es' ? 'Días activos esta semana' : 'Active days this week'}</span>
                        <span className="font-display text-base font-extrabold">
                          {singleAdherence.activeDaysThisWeek} / 7
                        </span>
                      </div>
                      <div className="grid grid-cols-7 gap-1.5">
                        {singleAdherence.weekDays.map((day) => (
                          <div
                            key={day.dateKey}
                            title={`${day.dateKey}: ${day.missionsCount} ${language === 'es' ? 'misiones' : 'missions'}`}
                            className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-extrabold border ${
                              day.active
                                ? 'bg-emerald-500 text-white border-emerald-600'
                                : day.isToday
                                  ? 'bg-white text-sky-800 border-sky-400 ring-1 ring-sky-300'
                                  : 'bg-white/70 text-slate-400 border-slate-200'
                            }`}
                          >
                            <span>{pickText(day.label, language)}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-2xl p-3.5 bg-indigo-50/70 border border-indigo-200 flex flex-col justify-between">
                      <div className="flex items-center justify-between text-xs font-bold text-indigo-900">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {language === 'es' ? 'Práctica efectiva' : 'Effective practice'}
                        </span>
                        <span className="text-[11px] text-indigo-700">
                          {language === 'es' ? 'Esta semana' : 'This week'}
                        </span>
                      </div>
                      <div className="mt-1">
                        <div className="font-display text-2xl font-extrabold text-indigo-950">
                          {singleAdherence.effectiveMinutesThisWeek}{' '}
                          <span className="text-sm font-bold text-indigo-700">min</span>
                        </div>
                        <div className="text-[11px] font-semibold text-indigo-800/80">
                          {singleAdherence.daysSinceLastActivity === null
                            ? language === 'es'
                              ? 'Sin sesiones previas'
                              : 'No previous sessions'
                            : singleAdherence.daysSinceLastActivity === 0
                              ? language === 'es'
                                ? 'Última práctica: hoy'
                                : 'Last practice: today'
                              : language === 'es'
                                ? `Última práctica: hace ${singleAdherence.daysSinceLastActivity} día(s)`
                                : `Last practice: ${singleAdherence.daysSinceLastActivity} day(s) ago`}
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                /* Group View Summary */
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-xs font-bold text-slate-500">
                        {language === 'es'
                          ? 'Avance semanal consolidado del grupo'
                          : 'Consolidated group weekly progress'}
                      </div>
                      <div className="font-display text-2xl font-extrabold text-slate-900">
                        {scopedAdherence.totalMissionsThisWeek} / {scopedAdherence.totalWeeklyGoal}{' '}
                        <span className="text-sm font-bold text-slate-500">
                          {language === 'es' ? 'misiones' : 'missions'} ({scopedAdherence.groupProgressPct}%)
                        </span>
                      </div>
                    </div>
                    <div className="text-right text-xs font-bold text-slate-600">
                      <div>
                        ⏱ {scopedAdherence.totalEffectiveMinutes}{' '}
                        {language === 'es' ? 'min efectivos' : 'effective min'}
                      </div>
                      <div className="text-slate-500">
                        {language === 'es'
                          ? `Prom. ${scopedAdherence.avgActiveDays} días activos/est.`
                          : `Avg. ${scopedAdherence.avgActiveDays} active days/student`}
                      </div>
                    </div>
                  </div>
                  <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-sky-500 transition-all"
                      style={{
                        width: `${Math.min(100, Math.max(scopedAdherence.totalMissionsThisWeek > 0 ? 6 : 0, scopedAdherence.groupProgressPct))}%`,
                      }}
                    />
                  </div>
                  <p className="text-xs text-slate-600">
                    {language === 'es'
                      ? 'Selecciona un estudiante arriba para ajustar su meta semanal individual o revisar sus días activos. El semáforo completo aparece en la tabla inferior.'
                      : 'Select an individual student above to customize their weekly goal or inspect active days. Full traffic-light status is shown in the table below.'}
                  </p>
                </div>
              )}
            </div>

            {/* Right: Competency Balance This Week */}
            <div className="lg:col-span-5 bg-slate-50 rounded-2xl p-4 border border-slate-200 flex flex-col justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-sm font-bold text-slate-900 flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-indigo-600" />
                    {language === 'es'
                      ? 'Balance de Competencias (esta semana)'
                      : 'Competency Balance (this week)'}
                  </h3>
                  {singleAdherence ? (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold ${
                        singleAdherence.isBalanced
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {singleAdherence.coveredCompetenciesCount}/4{' '}
                      {singleAdherence.isBalanced
                        ? language === 'es'
                          ? 'Equilibrado'
                          : 'Balanced'
                        : language === 'es'
                          ? `Meta: ≥${singleAdherence.targetCompetenciesCount}`
                          : `Goal: ≥${singleAdherence.targetCompetenciesCount}`}
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-indigo-100 text-indigo-800">
                      {scopedAdherence.coveredCompetenciesCount}/4{' '}
                      {language === 'es' ? 'áreas' : 'areas'}
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-500">
                  {language === 'es'
                    ? 'Evita repetir siempre la misma zona: busca cubrir al menos 2–3 ejes del CNEB cada semana.'
                    : 'Avoid repeating only one zone: aim to cover at least 2–3 CNEB math domains each week.'}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {ALL_COMPETENCIES.map((comp) => {
                  const count = singleAdherence
                    ? singleAdherence.competenciesThisWeek[comp]
                    : scopedAdherence.competenciesThisWeek[comp];
                  const covered = singleAdherence
                    ? !singleAdherence.missingCompetencies.includes(comp)
                    : count > 0;
                  return (
                    <div
                      key={comp}
                      className={`rounded-xl p-2.5 border flex flex-col justify-between gap-1.5 ${
                        covered
                          ? 'bg-emerald-50/70 border-emerald-200'
                          : 'bg-white border-slate-200'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-bold text-slate-800 truncate">
                          {pickText(COMPETENCY_SHORT[comp], language)}
                        </span>
                        <span
                          className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-full ${
                            covered
                              ? 'bg-emerald-200/80 text-emerald-900'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {covered ? `${Math.max(1, count)} ✓` : '0'}
                        </span>
                      </div>
                      {!covered && singleProfile && onLaunchRecommendedZone && (
                        <button
                          type="button"
                          onClick={() =>
                            onLaunchRecommendedZone(
                              singleProfile.id,
                              RECOMMENDED_ZONE_BY_COMPETENCY[comp],
                              1
                            )
                          }
                          className="print:hidden w-full py-1 px-2 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-800 font-bold text-[11px] inline-flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Play className="w-2.5 h-2.5 fill-indigo-800" />
                          {language === 'es' ? 'Practicar' : 'Practice'}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      )}

      {metrics.totalAttempts === 0 ? (
        <div className="bg-white rounded-3xl p-8 border-2 border-dashed border-slate-300 text-center text-slate-500 font-bold">
          {pickText(UI_TEXT.noDataYet, language)}
        </div>
      ) : (
        <>
          {/* PISA Readiness & 4 CNEB Competencies Section (Age/Grade Calibrated) */}
          <section className="bg-gradient-to-br from-indigo-50 via-white to-sky-50 rounded-3xl p-5 sm:p-6 border-2 border-indigo-200 shadow-sm space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-indigo-900 text-white">
                    {pisaReport.stage === 'foundations'
                      ? language === 'es'
                        ? '1.°–3.° Primaria · Cimientos Pre-PISA'
                        : 'Grades 1–3 · Pre-PISA Foundations'
                      : language === 'es'
                        ? '4.°–6.° Primaria · Estándar Pre-PISA'
                        : 'Grades 4–6 · Pre-PISA Standard'}
                  </span>
                  <span className="text-xs font-bold text-indigo-800 bg-indigo-100 px-2.5 py-0.5 rounded-full">
                    {language === 'es'
                      ? `Cobertura PISA: ${pisaReport.coveredDomainsCount}/4 áreas (${pisaReport.domainCoveragePct}%)`
                      : `PISA Coverage: ${pisaReport.coveredDomainsCount}/4 domains (${pisaReport.domainCoveragePct}%)`}
                  </span>
                </div>
                <h2 className="font-display text-xl font-bold text-slate-900 mt-1.5">
                  {pisaReport.stage === 'foundations'
                    ? language === 'es'
                      ? 'Trayectoria hacia Estándares PISA (Cimientos por Edad)'
                      : 'Trajectory toward PISA Standards (Age-Appropriate Foundations)'
                    : language === 'es'
                      ? 'Índice de Preparación Pre-PISA (4 Dominios Matemáticos)'
                      : 'Pre-PISA Readiness Index (4 Math Domains)'}
                </h2>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <div
                  className={`px-4 py-2 rounded-2xl border-2 text-center ${PISA_TIER_STYLES[pisaReport.tier].bg} ${PISA_TIER_STYLES[pisaReport.tier].text} ${PISA_TIER_STYLES[pisaReport.tier].border}`}
                >
                  {pisaReport.stage === 'pre_pisa' && pisaReport.tier !== 'insufficient_data' && (
                    <div className="font-display text-2xl font-extrabold leading-none">
                      {pisaReport.readinessScore}%
                    </div>
                  )}
                  <div className="text-xs font-extrabold">
                    {pickText(pisaReport.tierLabel, language)}
                  </div>
                </div>
              </div>
            </div>

            {/* Progress Thermometer + Projected Band */}
            <div className="bg-white rounded-2xl p-4 border border-indigo-100 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-bold">
                <span className="text-indigo-950">
                  {pickText(pisaReport.projectedPisaBand, language)}
                </span>
                <span className="text-slate-500">
                  {language === 'es'
                    ? `Evidencia: ${pisaReport.evidenceCount}/${pisaReport.minEvidenceRequired} retos mín.`
                    : `Evidence: ${pisaReport.evidenceCount}/${pisaReport.minEvidenceRequired} min. items`}
                </span>
              </div>
              <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${PISA_TIER_STYLES[pisaReport.tier].bar}`}
                  style={{ width: `${Math.min(100, Math.max(4, pisaReport.readinessScore))}%` }}
                />
              </div>
              <p className="text-xs sm:text-sm text-slate-600">
                {pickText(pisaReport.summaryMessage, language)}
              </p>
              <p className="text-[11px] text-slate-500">
                {language === 'es'
                  ? 'Indicador formativo interno del piloto inspirado en las 4 categorías de contenido del Marco de Matemática PISA (OCDE). PISA evalúa oficialmente a estudiantes de 15 años; este índice no es un puntaje oficial de la OCDE.'
                  : 'Internal formative pilot indicator inspired by the 4 content categories of the OECD PISA Mathematics Framework. PISA officially assesses 15-year-olds; this index is not an official OECD score.'}
              </p>
            </div>

            {/* 4 CNEB Competencies <-> 4 PISA Content Domains */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {ALL_COMPETENCIES.map((comp) => {
                const dom = pisaReport.domains[comp];
                const band = RUBRIC_BANDS[dom.stats.level];
                return (
                  <div
                    key={comp}
                    className="bg-white rounded-2xl p-3.5 border border-slate-200 flex flex-col justify-between gap-2.5"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-700">
                          {pickText(COMPETENCY_PISA_LABELS[comp], language)}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${band.bgClass} ${band.textClass}`}
                        >
                          {dom.stats.level === 'NONE' ? '—' : dom.stats.level}
                        </span>
                      </div>
                      <div className="text-xs font-bold text-slate-900 leading-snug">
                        {pickText(COMPETENCY_LABELS[comp], language)}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] font-bold text-slate-600">
                        <span>
                          {dom.stats.totalQuestions}{' '}
                          {language === 'es' ? 'retos' : 'items'}
                        </span>
                        <span>
                          {dom.stats.totalQuestions > 0 ? `${dom.stats.masteryScore}/100` : '—'}
                        </span>
                      </div>
                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${band.barColor}`}
                          style={{ width: `${dom.stats.masteryScore}%` }}
                        />
                      </div>
                      {singleProfile && onLaunchRecommendedZone && (
                        <button
                          type="button"
                          onClick={() =>
                            onLaunchRecommendedZone(singleProfile.id, dom.recommendedZone, 1)
                          }
                          className="w-full mt-1 py-1.5 px-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-900 font-bold text-xs inline-flex items-center justify-center gap-1 cursor-pointer print:hidden"
                        >
                          <Play className="w-3 h-3 fill-indigo-900" />
                          {language === 'es' ? 'Practicar área' : 'Practice area'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* 3 PISA Cognitive Processes */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {pisaReport.processes.map((proc) => (
                <div
                  key={proc.process}
                  className="bg-white/90 rounded-2xl p-3 border border-slate-200 space-y-1.5"
                >
                  <div className="flex items-center justify-between text-xs font-bold text-slate-800 gap-2">
                    <span className="truncate">{pickText(proc.label, language)}</span>
                    <span className="shrink-0 text-indigo-800">
                      {proc.questionCount > 0 ? `${proc.score}%` : '—'}
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-indigo-500"
                      style={{ width: `${proc.score}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Visual Analytics Row: 4-Axis MINEDU Radar + Frequency by Complexity */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* 4-Axis Radar Chart for MINEDU Capacities */}
            <section className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-sm space-y-4">
              <div className="space-y-2">
                <h2 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Target className="w-5 h-5 text-sky-600" />
                  {pickText(UI_TEXT.capacityBreakdownTitle, language)}
                </h2>
                <div className="flex flex-wrap gap-1.5 print:hidden">
                  <button
                    type="button"
                    onClick={() => setSelectedCapacityComp('all')}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer ${
                      selectedCapacityComp === 'all'
                        ? 'bg-sky-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {language === 'es' ? 'Todas (4 ejes)' : 'All (4 axes)'}
                  </button>
                  {ALL_COMPETENCIES.map((comp) => (
                    <button
                      key={comp}
                      type="button"
                      onClick={() => setSelectedCapacityComp(comp)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer ${
                        selectedCapacityComp === comp
                          ? 'bg-sky-600 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {pickText(COMPETENCY_SHORT[comp], language)}
                    </button>
                  ))}
                </div>
              </div>

              <CapacityRadarChart byCapacity={scopedCapacityStats} language={language} />

              <div className="space-y-2.5 pt-1">
                {capacities.map((cap) => {
                  const stat = scopedCapacityStats[cap];
                  const band = RUBRIC_BANDS[stat.level];
                  const capLabel =
                    selectedCapacityComp === 'all'
                      ? CAPACITY_LABELS[cap]
                      : COMPETENCY_CAPACITY_LABELS[selectedCapacityComp][cap];
                  return (
                    <div key={cap} className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-bold text-slate-700 gap-2">
                        <span className="leading-snug">{pickText(capLabel, language)}</span>
                        <div className="flex items-center gap-2 shrink-0">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${band.bgClass} ${band.textClass}`}
                          >
                            {stat.level === 'NONE' ? '—' : stat.level}
                          </span>
                          <span className="text-slate-800 w-16 text-right">
                            {stat.totalQuestions > 0 ? `${stat.masteryScore}/100` : '—'}
                          </span>
                        </div>
                      </div>
                      <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${band.barColor}`}
                          style={{ width: `${stat.masteryScore}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Correct vs Incorrect Frequency by Complexity Level */}
            <section className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-sm space-y-5">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-violet-600" />
                  {language === 'es'
                    ? 'Frecuencia de Correctas vs. Incorrectas por Complejidad'
                    : 'Correct vs. Incorrect Frequency by Complexity'}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {language === 'es'
                    ? 'Permite ver cómo responde el estudiante al subir de Nivel 1 (Básico) a Nivel 3 (Avanzado).'
                    : 'Shows how the student responds as complexity rises from Level 1 (Basic) to Level 3 (Advanced).'}
                </p>
              </div>

              <DifficultyFrequencyChart buckets={report.byDifficulty} language={language} />

              {/* Recent Learning Trend Sparkline */}
              <div className="pt-3 border-t border-slate-100 space-y-2">
                <h3 className="font-display text-sm font-bold text-slate-800 flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-emerald-600" />
                  {language === 'es'
                    ? 'Evolución de Acierto (1.er intento) y Complejidad'
                    : 'First-Try Accuracy & Complexity Trend'}
                </h3>
                <ProgressTrendChart points={report.trend} language={language} />
              </div>
            </section>
          </div>

          {/* UMC / ENLA Diagnostic Matrix + Actionable Advice */}
          <section className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-sm space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              {pickText(UI_TEXT.umcAlertsTitle, language)}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {umcAreas.map((area) => {
                const item = report.byUmc[area];
                const band = RUBRIC_BANDS[item.stats.level];
                const needsAttention = item.stats.level === 'C' || item.stats.level === 'B';
                return (
                  <div
                    key={area}
                    className={`p-4 rounded-2xl border-2 space-y-2 ${
                      item.stats.level === 'C'
                        ? 'bg-rose-50/70 border-rose-200'
                        : item.stats.level === 'B'
                          ? 'bg-amber-50/70 border-amber-200'
                          : item.stats.level === 'NONE'
                            ? 'bg-slate-50 border-slate-200'
                            : 'bg-emerald-50/60 border-emerald-200'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {needsAttention ? (
                          <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
                        ) : (
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                        )}
                        <div>
                          <div className="font-bold text-sm text-slate-900">
                            {pickText(UMC_LABELS[area], language)}
                          </div>
                          <div className="text-[11px] font-semibold text-slate-600">
                            {item.stats.totalQuestions > 0
                              ? language === 'es'
                                ? `${item.stats.correctFirstTry}/${item.stats.totalQuestions} al 1.er intento · ${item.stats.incorrectResponses} errores`
                                : `${item.stats.correctFirstTry}/${item.stats.totalQuestions} first try · ${item.stats.incorrectResponses} errors`
                              : language === 'es'
                                ? 'Sin intentos aún'
                                : 'No attempts yet'}
                          </div>
                        </div>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold border shrink-0 ${band.bgClass} ${band.textClass} ${band.borderClass}`}
                      >
                        {pickText(band.shortLabel, language)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed">
                      {pickText(item.recommendation, language)}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>
        </>
      )}

      {/* Personalized Adaptive Learning Path Section */}
      <section className="bg-gradient-to-br from-sky-50 via-white to-indigo-50 rounded-3xl p-5 sm:p-6 border-2 border-sky-200 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-sky-950 flex items-center gap-2">
              <Compass className="w-5 h-5 text-sky-600" />
              {language === 'es'
                ? 'Ruta Personalizada de Aprendizaje (Adaptativa)'
                : 'Personalized Adaptive Learning Path'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              {language === 'es'
                ? 'Ordenada por prioridad pedagógica. Durante cada misión, la dificultad sube tras 2 aciertos seguidos sin pistas y baja suavemente si aparecen errores repetidos.'
                : 'Ordered by pedagogical priority. Inside each quest, difficulty rises after 2 clean first-try answers in a row and softens if repeated errors occur.'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {report.personalizedPath.map((step, idx) => {
            const zone = ZONES.find((z) => z.id === step.zoneId);
            const band = RUBRIC_BANDS[step.currentLevel];
            const diffMeta = COMPLEXITY_META[step.recommendedDifficulty];
            const priorityBadge =
              step.priority === 'reinforce'
                ? {
                    es: '1. Refuerzo prioritario',
                    en: '1. Priority reinforcement',
                    cls: 'bg-rose-100 text-rose-800 border-rose-200',
                  }
                : step.priority === 'consolidate'
                  ? {
                      es: 'Consolidar base',
                      en: 'Consolidate',
                      cls: 'bg-amber-100 text-amber-800 border-amber-200',
                    }
                  : step.priority === 'diagnose'
                    ? {
                        es: 'Diagnóstico',
                        en: 'Diagnostic',
                        cls: 'bg-slate-100 text-slate-700 border-slate-200',
                      }
                    : {
                        es: 'Desafío avanzado',
                        en: 'Advance challenge',
                        cls: 'bg-emerald-100 text-emerald-800 border-emerald-200',
                      };

            return (
              <div
                key={step.id}
                className="bg-white rounded-2xl p-4 border border-sky-200/80 shadow-2xs flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="inline-flex items-center gap-1.5 font-display font-bold text-slate-900 text-sm">
                      <span className="w-6 h-6 rounded-full bg-sky-600 text-white text-xs flex items-center justify-center font-extrabold">
                        {idx + 1}
                      </span>
                      <span>{zone?.emoji}</span>
                      <span>{zone ? pickText(zone.title, language) : step.zoneId}</span>
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold border ${priorityBadge.cls}`}
                    >
                      {priorityBadge[language]}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                      {pickText(UMC_LABELS[step.umcFocus], language)}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full ${band.bgClass} ${band.textClass}`}
                    >
                      {pickText(band.shortLabel, language)}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full border ${diffMeta.bgClass} ${diffMeta.textClass} ${diffMeta.borderClass}`}
                    >
                      {language === 'es' ? 'Inicio:' : 'Start:'}{' '}
                      {pickText(diffMeta.badge, language)}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 leading-snug">
                    {pickText(step.reason, language)}
                  </p>
                  <p className="text-[11px] font-bold text-sky-800">
                    🎯 {pickText(step.targetGoal, language)}
                  </p>
                </div>

                {singleProfile && onLaunchRecommendedZone && (
                  <button
                    type="button"
                    onClick={() =>
                      onLaunchRecommendedZone(
                        singleProfile.id,
                        step.zoneId,
                        step.recommendedDifficulty
                      )
                    }
                    className="print:hidden self-start inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-white" />
                    {language === 'es' ? 'Iniciar esta misión' : 'Start this quest'}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Classroom Multi-Profile Table */}
      {profiles.length > 0 && (
        <section className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-sm overflow-x-auto">
          <h2 className="font-display text-lg font-bold text-slate-900 mb-4">
            👥 {pickText(UI_TEXT.allStudentsTab, language)}
          </h2>
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 text-xs uppercase">
                <th className="py-2 pr-3">{language === 'es' ? 'Estudiante' : 'Student'}</th>
                <th className="py-2 px-3">{language === 'es' ? 'Grado' : 'Grade'}</th>
                <th className="py-2 px-3">{language === 'es' ? 'Constancia' : 'Consistency'}</th>
                <th className="py-2 px-3">{language === 'es' ? 'Meta semanal' : 'Weekly Goal'}</th>
                <th className="py-2 px-3">{language === 'es' ? 'Nivel MINEDU' : 'MINEDU Level'}</th>
                <th className="py-2 px-3">{language === 'es' ? 'Retos' : 'Items'}</th>
                <th className="py-2 px-3">{language === 'es' ? '1.er intento' : '1st try'}</th>
                <th className="py-2 px-3">{language === 'es' ? 'Errores' : 'Errors'}</th>
                <th className="py-2 pl-3 text-right print:hidden">
                  {language === 'es' ? 'Acción' : 'Action'}
                </th>
              </tr>
            </thead>
            <tbody>
              {profiles.map((p) => {
                const pReport = computeCompetencyReport([p]);
                const band = RUBRIC_BANDS[pReport.overall.level];
                const pAdherence = allAdherence.byProfileId[p.id];
                const stStyle = ADHERENCE_STATUS_STYLES[pAdherence.status];
                return (
                  <tr key={p.id} className="border-b last:border-b-0 border-slate-100">
                    <td className="py-3 pr-3">
                      <button
                        type="button"
                        onClick={() => setSelectedId(p.id)}
                        className="flex items-center gap-2.5 hover:underline cursor-pointer"
                      >
                        <AvatarBadge companion={p.companion} accessory={p.accessory} size="sm" />
                        <span className="font-bold text-slate-900">{p.nickname}</span>
                      </button>
                    </td>
                    <td className="py-3 px-3 font-semibold text-slate-700">
                      {pickText(GRADE_SHORT[p.grade as Grade], language)}
                    </td>
                    <td className="py-3 px-3">
                      <span
                        title={pickText(pAdherence.statusReason, language)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-extrabold border ${stStyle.bg} ${stStyle.text} ${stStyle.border}`}
                      >
                        <span className={`w-2 h-2 rounded-full ${stStyle.dot}`} />
                        {pickText(pAdherence.statusLabel, language)}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-bold text-slate-800">
                        {pAdherence.missionsThisWeek}/{pAdherence.weeklyGoal}
                      </div>
                      <div className="text-[11px] font-semibold text-slate-500">
                        {pAdherence.effectiveMinutesThisWeek} min · {pAdherence.coveredCompetenciesCount}/4{' '}
                        {language === 'es' ? 'ejes' : 'axes'}
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-extrabold ${band.bgClass} ${band.textClass}`}
                      >
                        {pickText(band.shortLabel, language)}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-bold">{pReport.overall.totalQuestions}</td>
                    <td className="py-3 px-3 font-bold text-sky-800">
                      {pReport.overall.firstTryRate}%
                    </td>
                    <td className="py-3 px-3 font-bold text-rose-600">
                      {pReport.overall.incorrectResponses}
                    </td>
                    <td className="py-3 pl-3 text-right print:hidden">
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm(pickText(UI_TEXT.confirmDelete, language))) {
                            onDeleteProfile(p.id);
                            if (selectedId === p.id) setSelectedId('all');
                          }
                        }}
                        className="inline-flex items-center gap-1 text-xs font-bold text-rose-600 hover:text-rose-800 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        {pickText(UI_TEXT.deleteProfile, language)}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
}

function MiniFreqCard({
  label,
  value,
  sub,
  tone,
}: {
  label: string;
  value: string;
  sub: string;
  tone: 'emerald' | 'amber' | 'rose' | 'sky';
}) {
  const styles = {
    emerald: 'bg-emerald-50 border-emerald-200 text-emerald-950',
    amber: 'bg-amber-50 border-amber-200 text-amber-950',
    rose: 'bg-rose-50 border-rose-200 text-rose-950',
    sky: 'bg-sky-50 border-sky-200 text-sky-950',
  }[tone];

  return (
    <div className={`rounded-2xl p-3 border ${styles}`}>
      <div className="text-[11px] font-bold opacity-80 leading-tight">{label}</div>
      <div className="font-display text-2xl font-bold mt-1">{value}</div>
      <div className="text-[11px] font-semibold opacity-75">{sub}</div>
    </div>
  );
}

function CompetencyGauge({
  score,
  level,
  language,
}: {
  score: number;
  level: CompetencyLevelCode;
  language: Language;
}) {
  const band = RUBRIC_BANDS[level];
  const clamped = Math.max(0, Math.min(100, score));
  const radius = 70;
  const circumference = Math.PI * radius;
  const dashOffset = circumference * (1 - clamped / 100);

  return (
    <div className="relative w-48 h-28 flex items-end justify-center">
      <svg viewBox="0 0 180 105" className="w-full h-full overflow-visible">
        <path
          d="M 20 90 A 70 70 0 0 1 160 90"
          fill="none"
          stroke="#e2e8f0"
          strokeWidth="16"
          strokeLinecap="round"
        />
        <path
          d="M 20 90 A 70 70 0 0 1 160 90"
          fill="none"
          stroke={band.hex}
          strokeWidth="16"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
        />
      </svg>
      <div className="absolute bottom-1 text-center">
        <div className="font-display text-3xl font-extrabold text-slate-900 leading-none">
          {level === 'NONE' ? '—' : level}
        </div>
        <div className="text-xs font-bold text-slate-500 mt-0.5">
          {level === 'NONE'
            ? language === 'es'
              ? 'Sin datos'
              : 'No data'
            : `${clamped} / 100`}
        </div>
      </div>
    </div>
  );
}

function CapacityRadarChart({
  byCapacity,
  language,
}: {
  byCapacity: Record<MineduCapacity, MasteryStats>;
  language: Language;
}) {
  const cx = 130;
  const cy = 105;
  const maxR = 72;
  const axes: Array<{ key: MineduCapacity; label: string; angle: number }> = [
    { key: 'traduce', label: language === 'es' ? 'Traduce' : 'Translates', angle: -Math.PI / 2 },
    { key: 'comunica', label: language === 'es' ? 'Comunica' : 'Communicates', angle: 0 },
    { key: 'estrategias', label: language === 'es' ? 'Estrategias' : 'Strategies', angle: Math.PI / 2 },
    { key: 'argumenta', label: language === 'es' ? 'Argumenta' : 'Justifies', angle: Math.PI },
  ];

  const pointAt = (angle: number, ratio: number) => ({
    x: cx + Math.cos(angle) * maxR * ratio,
    y: cy + Math.sin(angle) * maxR * ratio,
  });

  const rings = [0.48, 0.72, 1.0];
  const dataPoints = axes.map((axis) => {
    const score = byCapacity[axis.key].masteryScore;
    return pointAt(axis.angle, Math.max(0.08, score / 100));
  });
  const polygonPoints = dataPoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  return (
    <div className="flex justify-center">
      <svg viewBox="0 0 260 210" className="w-full max-w-[280px] h-auto">
        {rings.map((r, i) => {
          const ringPts = axes
            .map((a) => {
              const pt = pointAt(a.angle, r);
              return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
            })
            .join(' ');
          return (
            <polygon
              key={i}
              points={ringPts}
              fill="none"
              stroke={i === 1 ? '#bae6fd' : '#e2e8f0'}
              strokeDasharray={i === 1 ? '4 2' : undefined}
              strokeWidth={i === 1 ? 1.5 : 1}
            />
          );
        })}

        {axes.map((a) => {
          const end = pointAt(a.angle, 1);
          return (
            <line
              key={a.key}
              x1={cx}
              y1={cy}
              x2={end.x}
              y2={end.y}
              stroke="#cbd5e1"
              strokeWidth="1"
            />
          );
        })}

        <polygon
          points={polygonPoints}
          fill="rgba(14, 165, 233, 0.22)"
          stroke="#0284c7"
          strokeWidth="2.5"
        />

        {dataPoints.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r="4" fill="#0284c7" stroke="#fff" strokeWidth="1.5" />
        ))}

        {axes.map((a) => {
          const lbl = pointAt(a.angle, 1.24);
          return (
            <text
              key={a.key}
              x={lbl.x}
              y={lbl.y}
              textAnchor="middle"
              dominantBaseline="middle"
              className="fill-slate-700 text-[10px] font-bold"
            >
              {a.label}
            </text>
          );
        })}
      </svg>
    </div>
  );
}

function DifficultyFrequencyChart({
  buckets,
  language,
}: {
  buckets: DifficultyFrequencyBucket[];
  language: Language;
}) {
  const maxSubmissions = Math.max(
    1,
    ...buckets.map((b) => b.correctFirstTry + b.assistedCorrect + b.incorrectResponses)
  );

  return (
    <div className="space-y-3.5">
      <div className="flex flex-wrap gap-3 text-[11px] font-bold text-slate-600">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-xs bg-emerald-500 inline-block" />
          {language === 'es' ? '1.er intento' : '1st try'}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-xs bg-amber-400 inline-block" />
          {language === 'es' ? 'Con pistas/reintentos' : 'Assisted'}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-xs bg-rose-400 inline-block" />
          {language === 'es' ? 'Respuestas incorrectas' : 'Incorrect tries'}
        </span>
      </div>

      {buckets.map((b) => {
        const totalBar = b.correctFirstTry + b.assistedCorrect + b.incorrectResponses;
        const wFirst = (b.correctFirstTry / maxSubmissions) * 100;
        const wAssist = (b.assistedCorrect / maxSubmissions) * 100;
        const wWrong = (b.incorrectResponses / maxSubmissions) * 100;

        return (
          <div key={b.difficulty} className="space-y-1">
            <div className="flex items-center justify-between text-xs font-bold text-slate-700">
              <span>{pickText(b.label, language)}</span>
              <span className="text-slate-500">
                {b.totalQuestions > 0
                  ? `${b.correctFirstTry} ✓ · ${b.assistedCorrect} 💡 · ${b.incorrectResponses} ✗ (${b.firstTryRate}%)`
                  : language === 'es'
                    ? 'Sin retos aún'
                    : 'No items yet'}
              </span>
            </div>
            <div className="w-full h-5 bg-slate-100 rounded-lg overflow-hidden flex">
              {totalBar > 0 && (
                <>
                  {wFirst > 0 && (
                    <div
                      className="h-full bg-emerald-500 transition-all"
                      style={{ width: `${wFirst}%` }}
                    />
                  )}
                  {wAssist > 0 && (
                    <div
                      className="h-full bg-amber-400 transition-all"
                      style={{ width: `${wAssist}%` }}
                    />
                  )}
                  {wWrong > 0 && (
                    <div
                      className="h-full bg-rose-400 transition-all"
                      style={{ width: `${wWrong}%` }}
                    />
                  )}
                </>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function ProgressTrendChart({
  points,
  language,
}: {
  points: ProgressTrendPoint[];
  language: Language;
}) {
  if (points.length === 0) {
    return (
      <p className="text-xs text-slate-400 font-semibold">
        {language === 'es' ? 'Aún no hay suficientes bloques para graficar.' : 'Not enough blocks yet.'}
      </p>
    );
  }

  const width = 320;
  const height = 96;
  const padX = 20;
  const padY = 14;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const coords = points.map((pt, i) => {
    const x = points.length === 1 ? width / 2 : padX + (i / (points.length - 1)) * innerW;
    const y = padY + (1 - pt.accuracyRate / 100) * innerH;
    return { x, y, pt };
  });

  const polyline = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');

  return (
    <div className="bg-slate-50 rounded-2xl p-2.5 border border-slate-100">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-24">
        <line
          x1={padX}
          y1={padY + innerH * 0.28}
          x2={width - padX}
          y2={padY + innerH * 0.28}
          stroke="#bae6fd"
          strokeDasharray="3 3"
          strokeWidth="1"
        />
        {coords.length > 1 && (
          <polyline
            fill="none"
            stroke="#10b981"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={polyline}
          />
        )}
        {coords.map((c) => (
          <g key={c.pt.index}>
            <circle cx={c.x} cy={c.y} r="4" fill="#10b981" stroke="#fff" strokeWidth="1.5" />
            <text
              x={c.x}
              y={height - 2}
              textAnchor="middle"
              className="fill-slate-500 text-[9px] font-bold"
            >
              {c.pt.label} · Nv.{Math.round(c.pt.avgDifficulty)}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
