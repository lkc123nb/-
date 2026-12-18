export type HatStyleId =
  | 'stetson'
  | 'sheriff'
  | 'bandit'
  | 'straw'
  | 'witch'
  | 'crown';

export type HatColorId =
  | 'leather'
  | 'obsidian'
  | 'sand'
  | 'crimson'
  | 'emerald'
  | 'royal';

export type BandanaColorId =
  | 'red'
  | 'gold'
  | 'cyan'
  | 'violet'
  | 'emerald'
  | 'white';

export type OutfitColorId =
  | 'classic'
  | 'ranger'
  | 'outlaw'
  | 'knight'
  | 'sunset'
  | 'royal';

export type SkinToneId = 'warm' | 'fair' | 'tan' | 'deep';

export type TrailColorId = 'gold' | 'flame' | 'frost' | 'shadow' | 'wind';

export interface HeroAppearance {
  hatStyle: HatStyleId;
  hatColor: HatColorId;
  bandanaColor: BandanaColorId;
  outfitColor: OutfitColorId;
  skinTone: SkinToneId;
  trailColor: TrailColorId;
}

export interface OutfitPreset {
  id: string;
  name: string;
  appearance: HeroAppearance;
}

export const DEFAULT_APPEARANCE: HeroAppearance = {
  hatStyle: 'stetson',
  hatColor: 'leather',
  bandanaColor: 'red',
  outfitColor: 'classic',
  skinTone: 'warm',
  trailColor: 'gold',
};

export const HAT_STYLES: { id: HatStyleId; label: string }[] = [
  { id: 'stetson', label: '牛仔帽' },
  { id: 'sheriff', label: '警长帽' },
  { id: 'bandit', label: '宽檐大盗帽' },
  { id: 'straw', label: '农场草帽' },
  { id: 'witch', label: '荒野巫师帽' },
  { id: 'crown', label: '草原王冠' },
];

export const HAT_COLORS: Record<
  HatColorId,
  { label: string; main: string; light: string; band: string }
> = {
  leather: { label: '鞍棕', main: '#6b3a1f', light: '#9c5a30', band: '#d69c3e' },
  obsidian: { label: '黑曜', main: '#2c2730', light: '#4e4757', band: '#d93848' },
  sand: { label: '麦金', main: '#c9a050', light: '#edd082', band: '#7d3920' },
  crimson: { label: '绯红', main: '#8f242c', light: '#c73e47', band: '#f5c542' },
  emerald: { label: '森绿', main: '#2a6b41', light: '#479c63', band: '#e8b948' },
  royal: { label: '暮紫', main: '#4e2d7a', light: '#7a4db5', band: '#ffd447' },
};

export const BANDANA_COLORS: Record<
  BandanaColorId,
  { label: string; main: string; dark: string }
> = {
  red: { label: '烈焰红', main: '#d63333', dark: '#8f1b1b' },
  gold: { label: '耀金黄', main: '#f2be38', dark: '#a87816' },
  cyan: { label: '荒野青', main: '#2ea8b8', dark: '#1b6b78' },
  violet: { label: '幽影紫', main: '#9659d9', dark: '#5b2e91' },
  emerald: { label: '翡翠绿', main: '#3bb55d', dark: '#217538' },
  white: { label: '雪绸白', main: '#f2ece1', dark: '#b8ad9c' },
};

export const OUTFIT_COLORS: Record<
  OutfitColorId,
  {
    label: string;
    vest: string;
    sleeve: string;
    pants: string;
    pantsDark: string;
    boots: string;
    buckle: string;
  }
> = {
  classic: {
    label: '经典牛仔',
    vest: '#59331e',
    sleeve: '#e8d8be',
    pants: '#304970',
    pantsDark: '#21334f',
    boots: '#3d2214',
    buckle: '#f0c14b',
  },
  ranger: {
    label: '翠林游侠',
    vest: '#2c5e3b',
    sleeve: '#dfd6ba',
    pants: '#695238',
    pantsDark: '#473623',
    boots: '#382214',
    buckle: '#e8c456',
  },
  outlaw: {
    label: '赤黑大盗',
    vest: '#781f28',
    sleeve: '#3a343b',
    pants: '#28252e',
    pantsDark: '#17151c',
    boots: '#1c1412',
    buckle: '#ff5e4d',
  },
  knight: {
    label: '银铁警卫',
    vest: '#6e7c8f',
    sleeve: '#c7d2e0',
    pants: '#2e3f63',
    pantsDark: '#1e2a45',
    boots: '#3b424d',
    buckle: '#ffe066',
  },
  sunset: {
    label: '落日皮甲',
    vest: '#a85328',
    sleeve: '#f2d3a2',
    pants: '#543123',
    pantsDark: '#381f15',
    boots: '#2e1810',
    buckle: '#ffd447',
  },
  royal: {
    label: '金绒礼服',
    vest: '#4c266e',
    sleeve: '#f5ebd6',
    pants: '#3b2452',
    pantsDark: '#261638',
    boots: '#472a1c',
    buckle: '#ffe066',
  },
};

export const SKIN_TONES: Record<SkinToneId, { label: string; color: string }> = {
  warm: { label: '暖麦', color: '#f2c69c' },
  fair: { label: '白皙', color: '#fae0c8' },
  tan: { label: '古铜', color: '#d49a6a' },
  deep: { label: '深棕', color: '#8f5838' },
};

export const TRAIL_COLORS: Record<
  TrailColorId,
  { label: string; ghost: string; dust: string }
> = {
  gold: { label: '沙金', ghost: '#ffe07d', dust: '#e8cfa0' },
  flame: { label: '烈焰', ghost: '#ff7a45', dust: '#ffaa59' },
  frost: { label: '冰青', ghost: '#7be3f5', dust: '#a8eefc' },
  shadow: { label: '幽紫', ghost: '#c08cff', dust: '#9b6ee6' },
  wind: { label: '翠风', ghost: '#7ef09b', dust: '#98e8a8' },
};

export const OUTFIT_PRESETS: OutfitPreset[] = [
  {
    id: 'classic_ranger',
    name: '草原游侠',
    appearance: {
      hatStyle: 'stetson',
      hatColor: 'leather',
      bandanaColor: 'red',
      outfitColor: 'classic',
      skinTone: 'warm',
      trailColor: 'gold',
    },
  },
  {
    id: 'golden_sheriff',
    name: '金色警长',
    appearance: {
      hatStyle: 'sheriff',
      hatColor: 'sand',
      bandanaColor: 'gold',
      outfitColor: 'sunset',
      skinTone: 'warm',
      trailColor: 'gold',
    },
  },
  {
    id: 'cozy_farmer',
    name: '星露小农夫',
    appearance: {
      hatStyle: 'straw',
      hatColor: 'sand',
      bandanaColor: 'emerald',
      outfitColor: 'ranger',
      skinTone: 'fair',
      trailColor: 'wind',
    },
  },
  {
    id: 'dark_bounty',
    name: '暗夜赏金客',
    appearance: {
      hatStyle: 'bandit',
      hatColor: 'obsidian',
      bandanaColor: 'red',
      outfitColor: 'outlaw',
      skinTone: 'tan',
      trailColor: 'flame',
    },
  },
  {
    id: 'prairie_mage',
    name: '荒野小巫师',
    appearance: {
      hatStyle: 'witch',
      hatColor: 'royal',
      bandanaColor: 'violet',
      outfitColor: 'royal',
      skinTone: 'fair',
      trailColor: 'shadow',
    },
  },
  {
    id: 'prairie_king',
    name: '草原大王',
    appearance: {
      hatStyle: 'crown',
      hatColor: 'crimson',
      bandanaColor: 'gold',
      outfitColor: 'knight',
      skinTone: 'warm',
      trailColor: 'frost',
    },
  },
];

const APPEARANCE_STORAGE_KEY = 'prairie_king_appearance_v1';

export function loadHeroAppearance(): HeroAppearance {
  try {
    const raw = localStorage.getItem(APPEARANCE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<HeroAppearance>;
      return {
        hatStyle:
          parsed.hatStyle && HAT_STYLES.some((h) => h.id === parsed.hatStyle)
            ? parsed.hatStyle
            : DEFAULT_APPEARANCE.hatStyle,
        hatColor:
          parsed.hatColor && parsed.hatColor in HAT_COLORS
            ? parsed.hatColor
            : DEFAULT_APPEARANCE.hatColor,
        bandanaColor:
          parsed.bandanaColor && parsed.bandanaColor in BANDANA_COLORS
            ? parsed.bandanaColor
            : DEFAULT_APPEARANCE.bandanaColor,
        outfitColor:
          parsed.outfitColor && parsed.outfitColor in OUTFIT_COLORS
            ? parsed.outfitColor
            : DEFAULT_APPEARANCE.outfitColor,
        skinTone:
          parsed.skinTone && parsed.skinTone in SKIN_TONES
            ? parsed.skinTone
            : DEFAULT_APPEARANCE.skinTone,
        trailColor:
          parsed.trailColor && parsed.trailColor in TRAIL_COLORS
            ? parsed.trailColor
            : DEFAULT_APPEARANCE.trailColor,
      };
    }
  } catch {
    // ignore storage errors
  }
  return { ...DEFAULT_APPEARANCE };
}

export function saveHeroAppearance(appearance: HeroAppearance) {
  try {
    localStorage.setItem(APPEARANCE_STORAGE_KEY, JSON.stringify(appearance));
  } catch {
    // ignore storage errors
  }
}

export function getRandomHeroAppearance(): HeroAppearance {
  const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
  return {
    hatStyle: pick(HAT_STYLES).id,
    hatColor: pick(Object.keys(HAT_COLORS) as HatColorId[]),
    bandanaColor: pick(Object.keys(BANDANA_COLORS) as BandanaColorId[]),
    outfitColor: pick(Object.keys(OUTFIT_COLORS) as OutfitColorId[]),
    skinTone: pick(Object.keys(SKIN_TONES) as SkinToneId[]),
    trailColor: pick(Object.keys(TRAIL_COLORS) as TrailColorId[]),
  };
}
