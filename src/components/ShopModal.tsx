import { useState } from 'react';
import { Coins, X } from 'lucide-react';
import type { AccessoryId, Language, StudentProfile } from '../types/curriculum';
import { pickText, UI_TEXT } from '../i18n/translations';
import { SHOP_ITEMS } from '../curriculum/taxonomy';
import { isElfSeasonActive } from '../utils/seasonal';
import { AvatarBadge } from './AvatarBadge';
import { playTone } from '../utils/speech';

interface ShopModalProps {
  profile: StudentProfile;
  language: Language;
  soundEnabled: boolean;
  onSelectAccessory: (id: AccessoryId) => void;
  onClose: () => void;
}

export function ShopModal({
  profile,
  language,
  soundEnabled,
  onSelectAccessory,
  onClose,
}: ShopModalProps) {
  const [celebrateTick, setCelebrateTick] = useState(0);
  const elfSeason = isElfSeasonActive();
  const visibleItems = SHOP_ITEMS.filter(
    (item) => item.seasonal !== 'elf' || elfSeason || profile.unlockedAccessories.includes(item.id)
  );
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border-4 border-amber-300 shadow-2xl p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-amber-950">
              🛍️ {pickText(UI_TEXT.shopTitle, language)}
            </h2>
            <p className="text-sm text-slate-600">{pickText(UI_TEXT.shopSubtitle, language)}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Preview */}
        <div className="flex items-center justify-between bg-gradient-to-r from-amber-50 to-sky-50 p-4 rounded-2xl border border-amber-200 mb-5">
          <div className="flex items-center gap-4">
            <AvatarBadge
              companion={profile.companion}
              accessory={profile.accessory}
              size="lg"
              celebrateTrigger={celebrateTick}
            />
            <div>
              <div className="font-display font-bold text-xl text-slate-900">{profile.nickname}</div>
              <div className="inline-flex items-center gap-1.5 text-amber-800 font-extrabold mt-1">
                <Coins className="w-5 h-5 text-amber-500" />
                <span>
                  {profile.intis} {pickText(UI_TEXT.intisLabel, language)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {visibleItems.map((item) => {
            const owned = profile.unlockedAccessories.includes(item.id);
            const equipped = profile.accessory === item.id;
            const canAfford = profile.intis >= item.price;

            return (
              <div
                key={item.id}
                className={`p-4 rounded-2xl border-2 flex items-center justify-between gap-3 ${
                  equipped
                    ? 'bg-emerald-50 border-emerald-400'
                    : item.seasonal === 'elf'
                      ? 'bg-gradient-to-br from-red-50/70 to-emerald-50/70 border-red-200'
                      : 'bg-white border-slate-200'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-3xl select-none">{item.emoji}</span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-display font-bold text-slate-900 truncate">
                        {pickText(item.name, language)}
                      </span>
                      {item.seasonal === 'elf' && elfSeason && (
                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-red-100 text-red-700 border border-red-200">
                          🎄 {pickText(UI_TEXT.elfLimitedBadge, language)}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-500">
                      {pickText(item.description, language)}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={!owned && !canAfford}
                  onClick={() => {
                    playTone(owned ? 'click' : 'coin', soundEnabled);
                    onSelectAccessory(item.id);
                    setCelebrateTick((t) => t + 1);
                  }}
                  className={`btn-tactile shrink-0 px-3.5 py-2 rounded-xl font-extrabold text-xs cursor-pointer ${
                    equipped
                      ? 'bg-emerald-500 text-white'
                      : owned
                        ? 'bg-sky-500 hover:bg-sky-600 text-white'
                        : canAfford
                          ? 'bg-amber-400 hover:bg-amber-500 text-amber-950 border-b-2 border-amber-600'
                          : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  {equipped
                    ? pickText(UI_TEXT.equipped, language)
                    : owned
                      ? pickText(UI_TEXT.equip, language)
                      : `🪙 ${item.price}`}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
