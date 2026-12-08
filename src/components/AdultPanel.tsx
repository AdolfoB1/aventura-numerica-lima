import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Download,
  FileJson,
  Lock,
  Trash2,
  Users,
} from 'lucide-react';
import type { Language, MineduCapacity, StudentProfile, UmcFocusArea } from '../types/curriculum';
import {
  CAPACITY_LABELS,
  GRADE_SHORT,
  pickText,
  UI_TEXT,
  UMC_LABELS,
} from '../i18n/translations';
import { computePilotMetrics, exportProfilesToCsv } from '../storage/store';
import { AvatarBadge } from './AvatarBadge';

interface AdultPanelProps {
  profiles: StudentProfile[];
  language: Language;
  onDeleteProfile: (id: string) => void;
  onBack: () => void;
}

export function AdultPanel({ profiles, language, onDeleteProfile, onBack }: AdultPanelProps) {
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

  const scopedProfiles = useMemo(
    () => (selectedId === 'all' ? profiles : profiles.filter((p) => p.id === selectedId)),
    [profiles, selectedId]
  );

  const metrics = useMemo(() => computePilotMetrics(scopedProfiles), [scopedProfiles]);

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
    downloadFile(csv, `piloto_aritmetica_lima_${new Date().toISOString().slice(0, 10)}.csv`, 'text/csv;charset=utf-8;');
  };

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      curriculumStandard: 'MINEDU CNEB Primaria (2do-5to) - Resuelve problemas de cantidad',
      summary: metrics,
      profiles: scopedProfiles,
    };
    downloadFile(
      JSON.stringify(payload, null, 2),
      `piloto_aritmetica_lima_${new Date().toISOString().slice(0, 10)}.json`,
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
            <p className="text-sm font-bold text-rose-600">{pickText(UI_TEXT.wrongLock, language)}</p>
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

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 pb-14 space-y-6">
      {/* Header & Exports */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-400">
            MINEDU · UMC · Local-First Pilot Analytics
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold mt-0.5">
            {pickText(UI_TEXT.dashboardTitle, language)}
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={metrics.totalAttempts === 0}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 disabled:opacity-40 text-white font-bold text-sm cursor-pointer"
          >
            <Download className="w-4 h-4" />
            {pickText(UI_TEXT.exportCsv, language)}
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-bold text-sm cursor-pointer"
          >
            <FileJson className="w-4 h-4" />
            {pickText(UI_TEXT.exportJson, language)}
          </button>
        </div>
      </div>

      {/* Scope Filter (All classroom profiles vs Individual) */}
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

      {/* Top KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label={pickText(UI_TEXT.totalAttempts, language)}
          value={`${metrics.totalAttempts}`}
          sub={`ES: ${metrics.languageCounts.es} · EN: ${metrics.languageCounts.en}`}
        />
        <KpiCard
          label={pickText(UI_TEXT.firstTryAccuracy, language)}
          value={`${metrics.firstTryRate}%`}
          sub={language === 'es' ? 'Sin pistas ni errores' : 'No hints or errors'}
        />
        <KpiCard
          label={pickText(UI_TEXT.avgTime, language)}
          value={`${metrics.avgDurationSec}s`}
          sub={language === 'es' ? 'Por reto resuelto' : 'Per solved challenge'}
        />
        <KpiCard
          label={pickText(UI_TEXT.avgSatisfaction, language)}
          value={metrics.avgSatisfaction !== null ? `${metrics.avgSatisfaction} / 5` : '—'}
          sub={language === 'es' ? 'Escala infantil de caritas' : 'Kid smiley scale'}
        />
      </div>

      {metrics.totalAttempts === 0 ? (
        <div className="bg-white rounded-3xl p-8 border-2 border-dashed border-slate-300 text-center text-slate-500 font-bold">
          {pickText(UI_TEXT.noDataYet, language)}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* MINEDU Capacities Breakdown */}
          <section className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-sm space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-sky-600" />
              {pickText(UI_TEXT.capacityBreakdownTitle, language)}
            </h2>
            <div className="space-y-3.5">
              {capacities.map((cap) => {
                const stat = metrics.byCapacity[cap];
                return (
                  <div key={cap} className="space-y-1">
                    <div className="flex justify-between text-xs sm:text-sm font-bold text-slate-700 gap-2">
                      <span>{pickText(CAPACITY_LABELS[cap], language)}</span>
                      <span className="shrink-0 text-sky-800">
                        {stat.total > 0 ? `${stat.rate}% (${stat.firstTry}/${stat.total})` : '—'}
                      </span>
                    </div>
                    <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-sky-500 rounded-full transition-all"
                        style={{ width: `${stat.rate}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* UMC / ENLA Diagnostic Alerts */}
          <section className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-sm space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              {pickText(UI_TEXT.umcAlertsTitle, language)}
            </h2>
            <div className="space-y-3">
              {umcAreas.map((area) => {
                const stat = metrics.byUmcFocus[area];
                return (
                  <div
                    key={area}
                    className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 ${
                      stat.needsAttention
                        ? 'bg-rose-50 border-rose-200'
                        : stat.total > 0
                          ? 'bg-emerald-50/70 border-emerald-200'
                          : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      {stat.needsAttention ? (
                        <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
                      ) : (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                      )}
                      <div>
                        <div className="font-bold text-sm text-slate-900">
                          {pickText(UMC_LABELS[area], language)}
                        </div>
                        <div className="text-xs text-slate-600">
                          {stat.total === 0
                            ? language === 'es'
                              ? 'Sin intentos aún'
                              : 'No attempts yet'
                            : stat.needsAttention
                              ? language === 'es'
                                ? 'Refuerzo recomendado (< 65% en 1.er intento)'
                                : 'Reinforcement suggested (< 65% first try)'
                              : language === 'es'
                                ? 'Desempeño sólido'
                                : 'Solid performance'}
                        </div>
                      </div>
                    </div>
                    <span className="font-display font-bold text-lg text-slate-900 shrink-0">
                      {stat.total > 0 ? `${stat.rate}%` : '—'}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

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
                <th className="py-2 px-3">{language === 'es' ? 'Retos' : 'Items'}</th>
                <th className="py-2 px-3">{language === 'es' ? '1.er intento' : '1st try'}</th>
                <th className="py-2 px-3">ES / EN</th>
                <th className="py-2 pl-3 text-right">{language === 'es' ? 'Acción' : 'Action'}</th>
              </tr>
            </thead>
            <tbody>
              {profiles.map((p) => {
                const m = computePilotMetrics([p]);
                return (
                  <tr key={p.id} className="border-b last:border-b-0 border-slate-100">
                    <td className="py-3 pr-3">
                      <div className="flex items-center gap-2.5">
                        <AvatarBadge companion={p.companion} accessory={p.accessory} size="sm" />
                        <span className="font-bold text-slate-900">{p.nickname}</span>
                      </div>
                    </td>
                    <td className="py-3 px-3 font-semibold text-slate-700">
                      {pickText(GRADE_SHORT[p.grade], language)}
                    </td>
                    <td className="py-3 px-3 font-bold">{m.totalAttempts}</td>
                    <td className="py-3 px-3 font-bold text-sky-800">{m.firstTryRate}%</td>
                    <td className="py-3 px-3 text-xs font-bold text-slate-600">
                      {m.languageCounts.es} / {m.languageCounts.en}
                    </td>
                    <td className="py-3 pl-3 text-right">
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

function KpiCard({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs">
      <div className="text-xs font-bold text-slate-500 uppercase tracking-wide">{label}</div>
      <div className="font-display text-3xl font-bold text-slate-900 mt-1">{value}</div>
      <div className="text-xs font-semibold text-slate-500 mt-1">{sub}</div>
    </div>
  );
}
