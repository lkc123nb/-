export type AchievementTier = 'bronze' | 'silver' | 'gold' | 'legendary';

export type AchievementCategory = 'kills' | 'stages' | 'upgrades';

export interface AchievementReward {
  coins: number;
  score: number;
  extraLife?: boolean;
  label: string;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  category: AchievementCategory;
  tier: AchievementTier;
  target: number;
  reward: AchievementReward;
  secret?: boolean;
  hiddenHint?: string;
}

export interface AchievementSaveState {
  unlocked: Record<string, number>; // id -> unlock timestamp (ms)
  lifetimeKills: number;
  bestCombo: number;
  clearedStageIndex: number; // highest stage index cleared (-1 = none)
  maxBootsSeen: number;
  maxGunSeen: number;
  maxAmmoSeen: number;
}

export interface AchievementToastItem {
  key: string;
  achievement: AchievementDef;
}

const ACHIEVEMENTS_STORAGE_KEY = 'prairie_king_achievements_v1';

export const TIER_META: Record<
  AchievementTier,
  { label: string; accent: string; border: string; bg: string }
> = {
  bronze: {
    label: '青铜奖杯',
    accent: '#e09b63',
    border: '#8c5530',
    bg: '#2b1b12',
  },
  silver: {
    label: '白银奖杯',
    accent: '#dce4f0',
    border: '#7b8799',
    bg: '#20242c',
  },
  gold: {
    label: '黄金奖杯',
    accent: '#ffd94a',
    border: '#c79328',
    bg: '#2e220f',
  },
  legendary: {
    label: '传奇奖杯',
    accent: '#ff8a5c',
    border: '#d95338',
    bg: '#331714',
  },
};

export const ACHIEVEMENTS: AchievementDef[] = [
  // Kills & Combat Mastery
  {
    id: 'first_blood',
    title: '初出茅庐',
    description: '累计击败 10 只荒野怪物',
    category: 'kills',
    tier: 'bronze',
    target: 10,
    reward: { coins: 3, score: 300, label: '+3 金币 · +300 分' },
  },
  {
    id: 'prairie_hunter',
    title: '草原猎手',
    description: '累计击败 100 只荒野怪物',
    category: 'kills',
    tier: 'silver',
    target: 100,
    reward: { coins: 6, score: 800, label: '+6 金币 · +800 分' },
  },
  {
    id: 'slayer_300',
    title: '荒野清道夫',
    description: '累计击败 300 只荒野怪物',
    category: 'kills',
    tier: 'gold',
    target: 300,
    reward: { coins: 12, score: 1500, label: '+12 金币 · +1,500 分' },
  },
  {
    id: 'combo_master',
    title: '弹无虚发',
    description: '单局达成 20 连击',
    category: 'kills',
    tier: 'silver',
    target: 20,
    reward: { coins: 5, score: 600, label: '+5 金币 · +600 分' },
  },

  // Stage Progression
  {
    id: 'clear_prairie',
    title: '烈日行者',
    description: '通关第一幕（完成 1-2 荒漠峡谷）',
    category: 'stages',
    tier: 'bronze',
    target: 1,
    reward: { coins: 5, score: 500, label: '+5 金币 · +500 分' },
  },
  {
    id: 'clear_badlands',
    title: '荒原征服者',
    description: '通关第二幕（完成 2-2 仙人掌谷）',
    category: 'stages',
    tier: 'silver',
    target: 1,
    reward: { coins: 8, score: 1000, label: '+8 金币 · +1,000 分' },
  },
  {
    id: 'clear_graveyard',
    title: '幽影破晓',
    description: '通关第三幕（完成 3-2 诅咒高地）',
    category: 'stages',
    tier: 'gold',
    target: 1,
    reward: { coins: 10, score: 1500, label: '+10 金币 · +1,500 分' },
  },
  {
    id: 'boss_slayer',
    title: '草原之王',
    description: '击败荒野大盗首领「黑帽杰克」',
    category: 'stages',
    tier: 'legendary',
    target: 1,
    reward: {
      coins: 20,
      score: 3000,
      extraLife: true,
      label: '+20 金币 · +3,000 分 · +1 红心',
    },
  },

  // Max-Level Equipment Upgrades
  {
    id: 'max_boots',
    title: '疾风骑士',
    description: '将「疾风马靴」升级至顶级 Lv.3',
    category: 'upgrades',
    tier: 'silver',
    target: 3,
    reward: { coins: 6, score: 800, label: '+6 金币 · +800 分' },
  },
  {
    id: 'max_gun',
    title: '西部快枪手',
    description: '将「精工左轮」升级至顶级 Lv.3',
    category: 'upgrades',
    tier: 'silver',
    target: 3,
    reward: { coins: 6, score: 800, label: '+6 金币 · +800 分' },
  },
  {
    id: 'max_ammo',
    title: '穿甲弹神',
    description: '将「重型弹药」升级至顶级 Lv.3',
    category: 'upgrades',
    tier: 'gold',
    target: 3,
    reward: { coins: 10, score: 1200, label: '+10 金币 · +1,200 分' },
  },
  {
    id: 'all_maxed',
    title: '传奇军械库',
    description: '单局将马靴、左轮、弹药全部升至满级 Lv.3',
    category: 'upgrades',
    tier: 'legendary',
    target: 3,
    reward: {
      coins: 15,
      score: 2500,
      extraLife: true,
      label: '+15 金币 · +2,500 分 · +1 红心',
    },
  },
  {
    id: 'iron_journey',
    title: '完整征途 · 不屈传奇',
    description: '从 1-1 烈日草原出发，不跳关一气呵成通关最终首领「黑帽杰克」',
    category: 'stages',
    tier: 'legendary',
    target: 1,
    secret: true,
    hiddenHint: '隐藏成就 · 从第一关出发完成全程冒险即可揭晓',
    reward: {
      coins: 30,
      score: 5000,
      extraLife: true,
      label: '+30 金币 · +5,000 分 · +1 红心',
    },
  },
];

export function createDefaultAchievementSave(): AchievementSaveState {
  return {
    unlocked: {},
    lifetimeKills: 0,
    bestCombo: 0,
    clearedStageIndex: -1,
    maxBootsSeen: 0,
    maxGunSeen: 0,
    maxAmmoSeen: 0,
  };
}

export function loadAchievementSave(): AchievementSaveState {
  try {
    const raw = localStorage.getItem(ACHIEVEMENTS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AchievementSaveState>;
      return {
        unlocked:
          parsed.unlocked && typeof parsed.unlocked === 'object'
            ? parsed.unlocked
            : {},
        lifetimeKills:
          typeof parsed.lifetimeKills === 'number' ? parsed.lifetimeKills : 0,
        bestCombo: typeof parsed.bestCombo === 'number' ? parsed.bestCombo : 0,
        clearedStageIndex:
          typeof parsed.clearedStageIndex === 'number'
            ? parsed.clearedStageIndex
            : -1,
        maxBootsSeen:
          typeof parsed.maxBootsSeen === 'number' ? parsed.maxBootsSeen : 0,
        maxGunSeen:
          typeof parsed.maxGunSeen === 'number' ? parsed.maxGunSeen : 0,
        maxAmmoSeen:
          typeof parsed.maxAmmoSeen === 'number' ? parsed.maxAmmoSeen : 0,
      };
    }
  } catch {
    // ignore storage errors
  }
  return createDefaultAchievementSave();
}

export function saveAchievementSave(state: AchievementSaveState) {
  try {
    localStorage.setItem(ACHIEVEMENTS_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

/**
 * Passive perk from unlocked trophies: +1 starting gold coin per 3 unlocked trophies (max +4G).
 */
export function getStartingBonusCoins(save: AchievementSaveState): number {
  const count = Object.keys(save.unlocked).length;
  return Math.min(4, Math.floor(count / 3));
}

export function getAchievementProgress(
  def: AchievementDef,
  save: AchievementSaveState
): number {
  if (save.unlocked[def.id]) return def.target;

  switch (def.id) {
    case 'first_blood':
    case 'prairie_hunter':
    case 'slayer_300':
      return Math.min(def.target, save.lifetimeKills);
    case 'combo_master':
      return Math.min(def.target, save.bestCombo);
    case 'clear_prairie':
      return save.clearedStageIndex >= 1 ? 1 : 0;
    case 'clear_badlands':
      return save.clearedStageIndex >= 3 ? 1 : 0;
    case 'clear_graveyard':
      return save.clearedStageIndex >= 5 ? 1 : 0;
    case 'boss_slayer':
      return save.clearedStageIndex >= 6 ? 1 : 0;
    case 'iron_journey':
      return 0;
    case 'max_boots':
      return Math.min(3, save.maxBootsSeen);
    case 'max_gun':
      return Math.min(3, save.maxGunSeen);
    case 'max_ammo':
      return Math.min(3, save.maxAmmoSeen);
    case 'all_maxed': {
      let maxed = 0;
      if (save.maxBootsSeen >= 3) maxed++;
      if (save.maxGunSeen >= 3) maxed++;
      if (save.maxAmmoSeen >= 3) maxed++;
      return maxed;
    }
    default:
      return 0;
  }
}
