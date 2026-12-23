import { useEffect, useState } from 'react';
import type {
  AccessoryId,
  AttemptRecord,
  CompanionId,
  Grade,
  Language,
  StudentProfile,
  ZoneId,
} from './types/curriculum';
import {
  applyMissionResult,
  awardCompanionPoints,
  changeProfileCompanion,
  createStudentProfile,
  loadActiveProfileId,
  loadProfiles,
  loadSettings,
  purchaseOrEquipAccessory,
  recordElfFound,
  saveActiveProfileId,
  saveProfiles,
  saveSatisfactionOnLatestCompletion,
  saveSettings,
  updateProfileWeeklyGoal,
  upsertImportedProfile,
  VALID_ZONES,
} from './storage/store';
import { isElfSeasonActive } from './utils/seasonal';
import { pickText, UI_TEXT } from './i18n/translations';
import { Header } from './components/Header';
import { WelcomeScreen } from './components/WelcomeScreen';
import { LimaMap } from './components/LimaMap';
import { MissionRunner } from './components/MissionRunner';
import { ShopModal } from './components/ShopModal';
import { CompanionModal } from './components/CompanionModal';
import { AdultPanel } from './components/AdultPanel';
import { playTone } from './utils/speech';

type ViewState =
  | { name: 'welcome' }
  | { name: 'map' }
  | { name: 'mission'; zoneId: ZoneId; startDifficulty?: 1 | 2 | 3 }
  | { name: 'adult' };

function parseHashView(hasActiveProfile: boolean): ViewState {
  if (typeof window === 'undefined') return hasActiveProfile ? { name: 'map' } : { name: 'welcome' };
  const hash = window.location.hash.replace(/^#/, '');
  if (hash === '/adult') return { name: 'adult' };
  if (hash.startsWith('/mission/') && hasActiveProfile) {
    const zone = hash.replace('/mission/', '') as ZoneId;
    if (VALID_ZONES.includes(zone)) {
      return { name: 'mission', zoneId: zone };
    }
  }
  if (hash === '/map' && hasActiveProfile) return { name: 'map' };
  return hasActiveProfile ? { name: 'map' } : { name: 'welcome' };
}

export function App() {
  const [settings, setSettings] = useState(() => loadSettings());
  const [profiles, setProfiles] = useState<StudentProfile[]>(() => loadProfiles());
  const [activeProfileId, setActiveProfileId] = useState<string | null>(() => {
    const saved = loadActiveProfileId();
    const list = loadProfiles();
    return saved && list.some((p) => p.id === saved) ? saved : null;
  });

  const [view, setView] = useState<ViewState>(() => parseHashView(Boolean(activeProfileId)));
  const [shopOpen, setShopOpen] = useState(false);
  const [companionModalOpen, setCompanionModalOpen] = useState(false);

  const activeProfile = profiles.find((p) => p.id === activeProfileId) || null;

  // Sync language to <html lang="...">
  useEffect(() => {
    document.documentElement.lang = settings.language;
    saveSettings(settings);
  }, [settings]);

  // Persist profiles
  useEffect(() => {
    saveProfiles(profiles);
  }, [profiles]);

  // Persist active profile
  useEffect(() => {
    saveActiveProfileId(activeProfileId);
  }, [activeProfileId]);

  // Hash-based routing compatible with GitHub Pages (zero 404s on reload)
  const navigate = (next: ViewState) => {
    setView(next);
    if (typeof window !== 'undefined') {
      const targetHash =
        next.name === 'welcome'
          ? '#/'
          : next.name === 'map'
            ? '#/map'
            : next.name === 'adult'
              ? '#/adult'
              : `#/mission/${next.zoneId}`;
      if (window.location.hash !== targetHash) {
        window.location.hash = targetHash;
      }
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  };

  useEffect(() => {
    const onHashChange = () => {
      setView(parseHashView(Boolean(activeProfileId)));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [activeProfileId]);

  const updateActiveProfile = (updater: (p: StudentProfile) => StudentProfile) => {
    if (!activeProfileId) return;
    setProfiles((prev) => prev.map((p) => (p.id === activeProfileId ? updater(p) : p)));
  };

  const handleToggleLanguage = () => {
    playTone('click', settings.soundEnabled);
    const nextLang: Language = settings.language === 'es' ? 'en' : 'es';
    setSettings((s) => ({ ...s, language: nextLang }));
    if (activeProfileId) {
      updateActiveProfile((p) => ({ ...p, language: nextLang }));
    }
  };

  const handleToggleSound = () => {
    setSettings((s) => ({ ...s, soundEnabled: !s.soundEnabled }));
  };

  const handleSelectProfile = (id: string) => {
    const chosen = profiles.find((p) => p.id === id);
    setActiveProfileId(id);
    if (chosen) {
      setSettings((s) => ({ ...s, language: chosen.language }));
    }
    navigate({ name: 'map' });
  };

  const handleCreateProfile = (params: {
    nickname: string;
    grade: Grade;
    companion: CompanionId;
    language: Language;
  }) => {
    const created = createStudentProfile(params);
    setProfiles((prev) => [...prev, created]);
    setActiveProfileId(created.id);
    navigate({ name: 'map' });
  };

  const handleChangeGrade = (grade: Grade) => {
    updateActiveProfile((p) => ({ ...p, grade }));
  };

  const handleSelectAccessory = (accessoryId: AccessoryId) => {
    updateActiveProfile((p) => purchaseOrEquipAccessory(p, accessoryId));
  };

  const handleChangeCompanion = (companionId: CompanionId) => {
    updateActiveProfile((p) => changeProfileCompanion(p, companionId));
  };

  const handleAwardCompanionPoints = (points: number, companionId: CompanionId) => {
    updateActiveProfile((p) => awardCompanionPoints(p, points, companionId));
  };

  const handleImportProfile = (imported: StudentProfile) => {
    setProfiles((prev) => upsertImportedProfile(prev, imported));
    setActiveProfileId(imported.id);
    setSettings((s) => ({ ...s, language: imported.language }));
    navigate({ name: 'map' });
  };

  const handleCompleteMission = (
    zoneId: ZoneId,
    attempts: AttemptRecord[],
    language: Language,
    finalAdaptiveLevel?: 1 | 2 | 3
  ) => {
    if (!activeProfile) {
      return { stars: 1 as const, earnedIntis: 0, newBadges: [] };
    }
    const result = applyMissionResult(
      activeProfile,
      zoneId,
      attempts,
      language,
      finalAdaptiveLevel
    );
    setProfiles((prev) => prev.map((p) => (p.id === activeProfile.id ? result.updated : p)));
    return {
      stars: result.stars,
      earnedIntis: result.earnedIntis,
      newBadges: result.newBadges,
    };
  };

  const handleRateSatisfaction = (rating: number) => {
    updateActiveProfile((p) => saveSatisfactionOnLatestCompletion(p, rating));
  };

  const handleSpotElf = () => {
    if (!activeProfile) {
      return { earnedIntis: 0, earnedCompanionPts: 0, unlockedBadge: false };
    }
    const result = recordElfFound(activeProfile);
    setProfiles((prev) => prev.map((p) => (p.id === activeProfile.id ? result.updated : p)));
    return {
      earnedIntis: result.earnedIntis,
      earnedCompanionPts: result.earnedCompanionPts,
      unlockedBadge: result.unlockedBadge,
    };
  };

  const handleDeleteProfile = (id: string) => {
    setProfiles((prev) => prev.filter((p) => p.id !== id));
    if (activeProfileId === id) {
      setActiveProfileId(null);
    }
  };

  const handleUpdateWeeklyGoal = (profileId: string, goal: number) => {
    setProfiles((prev) =>
      prev.map((p) => (p.id === profileId ? updateProfileWeeklyGoal(p, goal) : p))
    );
  };

  const elfSeason = isElfSeasonActive();

  return (
    <div
      className={`min-h-screen flex flex-col ${
        elfSeason ? 'elf-season-pattern' : 'bg-amber-50 lima-pattern'
      }`}
    >
      <Header
        language={settings.language}
        soundEnabled={settings.soundEnabled}
        profile={view.name === 'welcome' ? null : activeProfile}
        showBack={view.name === 'mission' || view.name === 'adult'}
        backLabel={
          view.name === 'adult' && !activeProfile
            ? pickText(UI_TEXT.selectProfile, settings.language)
            : pickText(UI_TEXT.backToMap, settings.language)
        }
        onBack={() => navigate(activeProfile ? { name: 'map' } : { name: 'welcome' })}
        onToggleLanguage={handleToggleLanguage}
        onToggleSound={handleToggleSound}
        onOpenAdultPanel={() => navigate({ name: 'adult' })}
        onSwitchProfile={() => navigate({ name: 'welcome' })}
      />

      <main className="flex-1">
        {view.name === 'welcome' && (
          <WelcomeScreen
            profiles={profiles}
            language={settings.language}
            soundEnabled={settings.soundEnabled}
            onSelectProfile={handleSelectProfile}
            onCreateProfile={handleCreateProfile}
            onImportProfile={handleImportProfile}
          />
        )}

        {view.name === 'map' && activeProfile && (
          <LimaMap
            profile={activeProfile}
            language={settings.language}
            soundEnabled={settings.soundEnabled}
            onStartZone={(zoneId, startDifficulty) =>
              navigate({ name: 'mission', zoneId, startDifficulty })
            }
            onChangeGrade={handleChangeGrade}
            onOpenShop={() => setShopOpen(true)}
            onOpenCompanions={() => setCompanionModalOpen(true)}
            onImportProfile={handleImportProfile}
            onSpotElf={handleSpotElf}
            onSwitchProfile={() => navigate({ name: 'welcome' })}
          />
        )}

        {view.name === 'mission' && activeProfile && (
          <MissionRunner
            zoneId={view.zoneId}
            initialDifficulty={view.startDifficulty}
            profile={activeProfile}
            language={settings.language}
            soundEnabled={settings.soundEnabled}
            onAwardCompanionPoints={handleAwardCompanionPoints}
            onOpenCompanions={() => setCompanionModalOpen(true)}
            onCompleteMission={handleCompleteMission}
            onRateSatisfaction={handleRateSatisfaction}
            onExit={() => navigate({ name: 'map' })}
          />
        )}

        {view.name === 'adult' && (
          <AdultPanel
            profiles={profiles}
            language={settings.language}
            onDeleteProfile={handleDeleteProfile}
            onUpdateWeeklyGoal={handleUpdateWeeklyGoal}
            onLaunchRecommendedZone={(profileId, zoneId, startDifficulty) => {
              setActiveProfileId(profileId);
              navigate({ name: 'mission', zoneId, startDifficulty });
            }}
            onBack={() => navigate(activeProfile ? { name: 'map' } : { name: 'welcome' })}
          />
        )}
      </main>

      {shopOpen && activeProfile && (
        <ShopModal
          profile={activeProfile}
          language={settings.language}
          soundEnabled={settings.soundEnabled}
          onSelectAccessory={handleSelectAccessory}
          onClose={() => setShopOpen(false)}
        />
      )}

      {companionModalOpen && activeProfile && (
        <CompanionModal
          profile={activeProfile}
          language={settings.language}
          soundEnabled={settings.soundEnabled}
          onSelectCompanion={handleChangeCompanion}
          onClose={() => setCompanionModalOpen(false)}
        />
      )}

      <footer className="py-4 px-4 text-center text-xs font-semibold text-slate-400 space-y-1">
        <div>
          🇵🇪 {pickText(UI_TEXT.appName, settings.language)} ·{' '}
          {settings.language === 'es'
            ? 'MINEDU Primaria (1.°–6.°)'
            : 'MINEDU Elementary (Grades 1–6)'}{' '}
          · Local-First PWA
        </div>
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-100/80 border border-amber-200 text-amber-800 font-bold text-[11px]">
          <span>MVP</span>
          <span>·</span>
          <span>
            {settings.language === 'es'
              ? 'Versión piloto en validación educativa (Lima, Perú)'
              : 'Pilot MVP version for educational testing (Lima, Peru)'}
          </span>
        </div>
      </footer>
    </div>
  );
}

export default App;
