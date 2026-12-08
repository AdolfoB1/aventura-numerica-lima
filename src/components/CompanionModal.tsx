import { CheckCircle2, Sparkles, X } from 'lucide-react';
import type { CompanionId, Language, StudentProfile } from '../types/curriculum';
import { pickText, UI_TEXT } from '../i18n/translations';
import { COMPANIONS } from '../curriculum/taxonomy';
import { getCompanionLevel, getCompanionPoints } from '../storage/store';
import { AvatarBadge } from './AvatarBadge';
import { playTone } from '../utils/speech';

interface CompanionModalProps {
  profile: StudentProfile;
  language: Language;
  soundEnabled: boolean;
  onSelectCompanion: (companionId: CompanionId) => void;
  onClose: () => void;
}

export function CompanionModal({
  profile,
  language,
  soundEnabled,
  onSelectCompanion,
  onClose,
}: CompanionModalProps) {
  const activeMeta = COMPANIONS.find((c) => c.id === profile.companion) || COMPANIONS[0];
  const activePoints = getCompanionPoints(profile, profile.companion);
  const activeLevel = getCompanionLevel(activePoints);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border-4 border-sky-300 shadow-2xl p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-sky-950">
              🐾 {pickText(UI_TEXT.companionModalTitle, language)}
            </h2>
            <p className="text-sm text-slate-600">
              {pickText(UI_TEXT.companionModalSubtitle, language)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
            aria-label={pickText(UI_TEXT.cancel, language)}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Active Companion Spotlight (celebrating!) */}
        <div className="flex items-center justify-between gap-4 bg-gradient-to-r from-sky-50 via-amber-50 to-emerald-50 p-4 rounded-2xl border-2 border-sky-200 mb-5">
          <div className="flex items-center gap-4 min-w-0">
            <AvatarBadge
              companion={profile.companion}
              accessory={profile.accessory}
              size="lg"
              mood="celebrate"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-display font-bold text-xl text-slate-900">
                  {pickText(activeMeta.name, language)}
                </span>
                <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                  {pickText(UI_TEXT.levelShort, language)} {activeLevel}
                </span>
              </div>
              <p className="text-xs font-bold text-sky-700 mt-0.5">
                {pickText(activeMeta.species, language)} · {pickText(activeMeta.bio, language)}
              </p>
              <div className="inline-flex items-center gap-1.5 text-amber-800 font-extrabold text-sm mt-2 bg-amber-100 px-3 py-1 rounded-full border border-amber-200">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span>{activePoints} pts</span>
              </div>
            </div>
          </div>
        </div>

        {/* Companion Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {COMPANIONS.map((c) => {
            const isSelected = profile.companion === c.id;
            const pts = getCompanionPoints(profile, c.id);
            const lvl = getCompanionLevel(pts);
            const progressInLevel = pts % 50;
            const pct = Math.round((progressInLevel / 50) * 100);

            return (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  playTone(isSelected ? 'click' : 'correct', soundEnabled);
                  onSelectCompanion(c.id);
                }}
                className={`btn-tactile text-left p-3.5 rounded-2xl border-2 flex items-center gap-3.5 transition cursor-pointer ${
                  isSelected
                    ? 'bg-sky-50 border-sky-500 ring-2 ring-sky-200 shadow-sm'
                    : 'bg-white border-slate-200 hover:border-sky-300 hover:bg-amber-50/40'
                }`}
              >
                <AvatarBadge
                  companion={c.id}
                  accessory={profile.accessory}
                  size="md"
                  mood={isSelected ? 'celebrate' : 'idle'}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display font-bold text-base text-slate-900 truncate">
                      {pickText(c.name, language)}
                    </span>
                    {isSelected ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {pickText(UI_TEXT.activeCompanion, language)}
                      </span>
                    ) : (
                      <span className="text-[11px] font-extrabold text-sky-700 bg-sky-100 px-2 py-0.5 rounded-full shrink-0">
                        {pickText(UI_TEXT.selectCompanion, language)}
                      </span>
                    )}
                  </div>
                  <div className="text-xs font-semibold text-slate-500 truncate">
                    {pickText(c.species, language)}
                  </div>

                  {/* Companion Points & Level Progress */}
                  <div className="mt-2">
                    <div className="flex items-center justify-between text-[11px] font-extrabold text-amber-800 mb-1">
                      <span>⭐ {pts} pts</span>
                      <span>
                        {pickText(UI_TEXT.levelShort, language)} {lvl}
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-amber-100 overflow-hidden border border-amber-200/80">
                      <div
                        className="h-full bg-gradient-to-r from-amber-400 to-emerald-400 rounded-full transition-all duration-300"
                        style={{ width: `${Math.max(pts > 0 ? 12 : 0, pct)}%` }}
                      />
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
