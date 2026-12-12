import { ArrowLeft, Coins, Flame, ShieldCheck, Volume2, VolumeX } from 'lucide-react';
import type { Language, StudentProfile } from '../types/curriculum';
import { pickText, UI_TEXT } from '../i18n/translations';
import { isElfSeasonActive } from '../utils/seasonal';
import { AvatarBadge } from './AvatarBadge';

interface HeaderProps {
  language: Language;
  soundEnabled: boolean;
  profile: StudentProfile | null;
  showBack?: boolean;
  backLabel?: string;
  onBack?: () => void;
  onToggleLanguage: () => void;
  onToggleSound: () => void;
  onOpenAdultPanel: () => void;
  onSwitchProfile?: () => void;
}

export function Header({
  language,
  soundEnabled,
  profile,
  showBack,
  backLabel,
  onBack,
  onToggleLanguage,
  onToggleSound,
  onOpenAdultPanel,
  onSwitchProfile,
}: HeaderProps) {
  const elfSeason = isElfSeasonActive();
  return (
    <header
      className={`sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b-2 shadow-xs ${
        elfSeason ? 'border-red-200/90' : 'border-amber-200/80'
      }`}
    >
      <div className="max-w-5xl mx-auto px-3 sm:px-5 py-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          {showBack && onBack ? (
            <button
              type="button"
              onClick={onBack}
              className="btn-tactile inline-flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-sky-100 hover:bg-sky-200 text-sky-900 font-bold text-sm border-b-2 border-sky-300 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">{backLabel || pickText(UI_TEXT.backToMap, language)}</span>
            </button>
          ) : (
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-2xl select-none" aria-hidden="true">
                {elfSeason ? '🎄' : '☀️'}
              </span>
              <span className="font-display font-bold text-base sm:text-lg text-sky-900 truncate">
                {pickText(UI_TEXT.appName, language)}
              </span>
            </div>
          )}

          {profile && (
            <button
              type="button"
              onClick={onSwitchProfile}
              title={pickText(UI_TEXT.switchProfile, language)}
              className="hidden md:inline-flex items-center gap-2 pl-1 pr-3 py-1 rounded-full bg-amber-50 hover:bg-amber-100 border border-amber-200 transition cursor-pointer"
            >
              <AvatarBadge companion={profile.companion} accessory={profile.accessory} size="sm" />
              <span className="font-bold text-sm text-slate-800 max-w-28 truncate">
                {profile.nickname}
              </span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          {profile && (
            <>
              <div
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-2xl bg-amber-100 border border-amber-300 text-amber-900 font-extrabold text-sm"
                title={pickText(UI_TEXT.intisLabel, language)}
              >
                <Coins className="w-4 h-4 text-amber-600" />
                <span>{profile.intis}</span>
              </div>
              <div
                className="hidden xs:inline-flex sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-2xl bg-orange-100 border border-orange-300 text-orange-900 font-extrabold text-sm"
                title={pickText(UI_TEXT.streakDays, language)}
              >
                <Flame className="w-4 h-4 text-orange-500" />
                <span>{profile.streak}</span>
              </div>
            </>
          )}

          {/* Quick Bilingual Flag Toggle (Peru / USA) */}
          <button
            type="button"
            onClick={onToggleLanguage}
            aria-label={
              language === 'es'
                ? 'Cambiar idioma a inglés (Estados Unidos)'
                : 'Switch language to Spanish (Peru)'
            }
            title={language === 'es' ? 'Español (Perú) / English (US)' : 'English (US) / Español (Perú)'}
            className="btn-tactile inline-flex items-center gap-1 p-1 rounded-2xl bg-indigo-50 hover:bg-indigo-100 border-2 border-indigo-200 cursor-pointer"
          >
            <span
              className={`inline-flex items-center justify-center w-7 h-6 rounded-xl transition ${
                language === 'es'
                  ? 'bg-white shadow-xs ring-2 ring-indigo-500 scale-105'
                  : 'opacity-45 hover:opacity-80'
              }`}
            >
              <PeruFlag />
            </span>
            <span
              className={`inline-flex items-center justify-center w-7 h-6 rounded-xl transition ${
                language === 'en'
                  ? 'bg-white shadow-xs ring-2 ring-indigo-500 scale-105'
                  : 'opacity-45 hover:opacity-80'
              }`}
            >
              <UsFlag />
            </span>
          </button>

          {/* Sound Toggle */}
          <button
            type="button"
            onClick={onToggleSound}
            aria-label="Toggle sound"
            className="btn-tactile p-2 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 cursor-pointer"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
          </button>

          {/* Adult Panel Button */}
          <button
            type="button"
            onClick={onOpenAdultPanel}
            title={pickText(UI_TEXT.adultPanelButton, language)}
            className="btn-tactile inline-flex items-center gap-1.5 px-2.5 py-2 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span className="hidden lg:inline">{pickText(UI_TEXT.adultPanelButton, language)}</span>
          </button>
        </div>
      </div>
    </header>
  );
}

function PeruFlag() {
  return (
    <svg
      viewBox="0 0 24 16"
      className="w-5 h-3.5 rounded-[2px] shadow-2xs"
      role="img"
      aria-label="Perú"
    >
      <rect x="0" y="0" width="8" height="16" fill="#D91023" />
      <rect x="8" y="0" width="8" height="16" fill="#FFFFFF" />
      <rect x="16" y="0" width="8" height="16" fill="#D91023" />
    </svg>
  );
}

function UsFlag() {
  return (
    <svg
      viewBox="0 0 24 16"
      className="w-5 h-3.5 rounded-[2px] shadow-2xs"
      role="img"
      aria-label="United States"
    >
      <rect width="24" height="16" fill="#FFFFFF" />
      <rect y="0" width="24" height="1.23" fill="#B22234" />
      <rect y="2.46" width="24" height="1.23" fill="#B22234" />
      <rect y="4.92" width="24" height="1.23" fill="#B22234" />
      <rect y="7.38" width="24" height="1.23" fill="#B22234" />
      <rect y="9.84" width="24" height="1.23" fill="#B22234" />
      <rect y="12.3" width="24" height="1.23" fill="#B22234" />
      <rect y="14.77" width="24" height="1.23" fill="#B22234" />
      <rect width="10.5" height="8.61" fill="#3C3B6E" />
      <g fill="#FFFFFF">
        <circle cx="2" cy="1.8" r="0.55" />
        <circle cx="4.2" cy="1.8" r="0.55" />
        <circle cx="6.4" cy="1.8" r="0.55" />
        <circle cx="8.6" cy="1.8" r="0.55" />
        <circle cx="3.1" cy="3.6" r="0.55" />
        <circle cx="5.3" cy="3.6" r="0.55" />
        <circle cx="7.5" cy="3.6" r="0.55" />
        <circle cx="2" cy="5.4" r="0.55" />
        <circle cx="4.2" cy="5.4" r="0.55" />
        <circle cx="6.4" cy="5.4" r="0.55" />
        <circle cx="8.6" cy="5.4" r="0.55" />
        <circle cx="3.1" cy="7.1" r="0.55" />
        <circle cx="5.3" cy="7.1" r="0.55" />
        <circle cx="7.5" cy="7.1" r="0.55" />
      </g>
    </svg>
  );
}
