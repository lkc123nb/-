import {
  BANDANA_COLORS,
  DEFAULT_APPEARANCE,
  HAT_COLORS,
  HatStyleId,
  HeroAppearance,
  OUTFIT_COLORS,
  SKIN_TONES,
  TRAIL_COLORS,
} from './appearance';
import { BiomeId, EnemyType, PowerUpType, TileType, UpgradeType } from './types';

export interface SpritePair {
  normal: HTMLCanvasElement;
  flash: HTMLCanvasElement;
}

export interface PlayerSpriteSet {
  idle: SpritePair;
  walk1: SpritePair;
  walk2: SpritePair;
  dash: SpritePair;
}

export interface SpriteAtlas {
  player: PlayerSpriteSet;
  enemies: Record<EnemyType, [SpritePair, SpritePair]>;
  pickups: Record<PowerUpType, HTMLCanvasElement>;
  upgrades: Record<UpgradeType, HTMLCanvasElement>;
  merchant: [HTMLCanvasElement, HTMLCanvasElement];
  tiles: Record<BiomeId, Record<TileType, HTMLCanvasElement[]>>;
}

function renderMatrix(
  grid: string[],
  palette: Record<string, string>,
  scale = 2,
  solidColor?: string
): HTMLCanvasElement {
  const h = grid.length;
  const w = grid[0].length;
  const canvas = document.createElement('canvas');
  canvas.width = w * scale;
  canvas.height = h * scale;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  for (let y = 0; y < h; y++) {
    const row = grid[y];
    for (let x = 0; x < w; x++) {
      const ch = row[x];
      if (ch === '.' || ch === ' ') continue;
      const color = solidColor ?? palette[ch];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(x * scale, y * scale, scale, scale);
    }
  }
  return canvas;
}

function makePair(
  grid: string[],
  palette: Record<string, string>,
  scale = 2
): SpritePair {
  return {
    normal: renderMatrix(grid, palette, scale),
    flash: renderMatrix(grid, palette, scale, '#fff7e6'),
  };
}

// --- COWBOY HERO (16x16 with modular 4-row headgear + 12-row body) ---
const HAT_TOP_ROWS: Record<HatStyleId, [string, string, string, string]> = {
  stetson: [
    '....oooooooo....',
    '...oHHhhhhHHo...',
    '..oHHbbbbbbHHo..',
    '.oHHHHHHHHHHHHo.',
  ],
  sheriff: [
    '....oooooooo....',
    '...oHHhggHHHo...',
    '..oHHbbggbbHHo..',
    '.oHHHHHHHHHHHHo.',
  ],
  bandit: [
    '...oooooooooo...',
    '..oHHHhhhhHHHo..',
    '..oHHbbbbbbHHo..',
    'oHHHHHHHHHHHHHHo',
  ],
  straw: [
    '.....oooooo.....',
    '...ooHHhhHHoo...',
    '..oHbbbbbbbbHo..',
    'oHHhhhhhhhhhhHHo',
  ],
  witch: [
    '......oooo......',
    '.....oHhhHo.....',
    '...ooHbggbHoo...',
    '.oHHHHHHHHHHHHo.',
  ],
  crown: [
    '................',
    '...oo..oo..oo...',
    '...ogooGGoogo...',
    '...oggggggggo...',
  ],
};

const HERO_BODY_IDLE = [
  '..ooossssssooo..',
  '...osseesseoo...',
  '...osssssssso...',
  '...oorrrrrroo...',
  '..occRRrrRRcco..',
  '..ocovvvvvvoco..',
  '..ocovvgpvvoco..',
  '...ooppppppoo...',
  '...ooppooppoo...',
  '...ooPPooPPoo...',
  '...ookkookkoo...',
  '....oo....oo....',
];

const HERO_BODY_WALK1 = [
  '..ooossssssooo..',
  '...osseesseoo...',
  '...osssssssso...',
  '...oorrrrrroo...',
  '..occRRrrRRcco..',
  '..ocovvvvvvoco..',
  '...oovvgpvvoo...',
  '...ooppppppoo...',
  '..ooppo..oppoo..',
  '..ookko...oPPo..',
  '...ooo....okko..',
  '...........oo...',
];

const HERO_BODY_WALK2 = [
  '..ooossssssooo..',
  '...osseesseoo...',
  '...osssssssso...',
  '...oorrrrrroo...',
  '..occRRrrRRcco..',
  '..ocovvvvvvoco..',
  '...oovvgpvvoo...',
  '...ooppppppoo...',
  '..ooppo..oppoo..',
  '..oPPo...ookko..',
  '..okko....ooo...',
  '...oo...........',
];

const HERO_BODY_DASH = [
  '...ooossssssooo.',
  '....osseesseoo..',
  '..oorrrrrrrroo..',
  '.orRcovvvvvvoco.',
  '..oocovvgpvvoco.',
  '...oooppppppoo..',
  '..ooppo..ooppoo.',
  '.ookko....ookko.',
  '..ooo......ooo..',
  '................',
  '................',
  '................',
];

function shiftRowRight(row: string): string {
  return '.' + row.slice(0, row.length - 1);
}

export function buildHeroSprites(
  appearance: HeroAppearance = DEFAULT_APPEARANCE,
  scale = 2
): PlayerSpriteSet {
  const hatCol = HAT_COLORS[appearance.hatColor];
  const bandCol = BANDANA_COLORS[appearance.bandanaColor];
  const outCol = OUTFIT_COLORS[appearance.outfitColor];
  const skinCol = SKIN_TONES[appearance.skinTone];

  const palette: Record<string, string> = {
    o: '#1c120c',
    H: hatCol.main,
    h: hatCol.light,
    b: hatCol.band,
    G: '#ff3b5c', // ruby gem for crown
    s: skinCol.color,
    e: '#1a1412',
    r: bandCol.main,
    R: bandCol.dark,
    v: outCol.vest,
    c: outCol.sleeve,
    p: outCol.pants,
    P: outCol.pantsDark,
    k: outCol.boots,
    g: outCol.buckle,
  };

  const hatRows = HAT_TOP_ROWS[appearance.hatStyle];
  const dashHatRows = hatRows.map(shiftRowRight);
  const trailHex = TRAIL_COLORS[appearance.trailColor].ghost;

  return {
    idle: makePair([...hatRows, ...HERO_BODY_IDLE], palette, scale),
    walk1: makePair([...hatRows, ...HERO_BODY_WALK1], palette, scale),
    walk2: makePair([...hatRows, ...HERO_BODY_WALK2], palette, scale),
    dash: {
      normal: renderMatrix([...dashHatRows, ...HERO_BODY_DASH], palette, scale),
      flash: renderMatrix(
        [...dashHatRows, ...HERO_BODY_DASH],
        palette,
        scale,
        trailHex
      ),
    },
  };
}

// --- ENEMIES ---
const ORC_PAL: Record<string, string> = {
  o: '#162111',
  g: '#5da637',
  G: '#3d7822',
  l: '#8bd154',
  e: '#ff4242',
  w: '#f4f0dc',
  t: '#6e4729',
  T: '#4a2e19',
};

const ORC_1 = [
  '................',
  '....oooooooo....',
  '...olgggggglo...',
  '..oggggggggggo..',
  '.oGgeeggggeegGo.',
  '.oGggggggggggGo.',
  '..ogggwggwgggo..',
  '..oGGggggggGGo..',
  '..oottTTTTttoo..',
  '.oGgottttttoGGo.',
  '.oGgottttttoGGo.',
  '..ooottTTttooo..',
  '...ooGGoGGooo...',
  '...ooGGoGGoo....',
  '...oottootto....',
  '................',
];

const ORC_2 = [
  '....oooooooo....',
  '...olgggggglo...',
  '..oggggggggggo..',
  '.oGgeeggggeegGo.',
  '.oGggggggggggGo.',
  '..ogggwggwgggo..',
  '..oGGggggggGGo..',
  '.oGgotTTTTtoGGo.',
  '.oGgottttttoGGo.',
  '..ooottTTttooo..',
  '...ooGGoGGooo...',
  '..ooGGoo.oGGoo..',
  '..ootto...otto..',
  '...ooo.....oo...',
  '................',
  '................',
];

const IMP_PAL: Record<string, string> = {
  o: '#240c16',
  r: '#d93848',
  R: '#941b2c',
  l: '#ff7066',
  y: '#ffe359',
  k: '#4a1222',
};

const IMP_1 = [
  '................',
  '..oo........oo..',
  '..oRo.oooo.oRo..',
  '...oRorlrroRo...',
  '...orrrrrrrro...',
  '..oRryorroyrRo..',
  '..oRrrrrrrrrRo..',
  '...oRrkkkkrrRo..',
  '...oorrrrrroo...',
  '..oRrorrRrorRo..',
  '..oo.orrrro.oo..',
  '....oRroorRo....',
  '....oRroorRo....',
  '...ooko..okoo...',
  '................',
  '................',
];

const IMP_2 = [
  '..oo........oo..',
  '..oRo.oooo.oRo..',
  '...oRorlrroRo...',
  '...orrrrrrrro...',
  '..oRryorroyrRo..',
  '..oRrrrrrrrrRo..',
  '...oRrkkkkrrRo..',
  '..oRrorrrrorRo..',
  '..oo.orrRro.oo..',
  '....oRroorRo....',
  '...oRro..orRo...',
  '...oko....oko...',
  '................',
  '................',
  '................',
  '................',
];

const OGRE_PAL: Record<string, string> = {
  o: '#1a1924',
  b: '#5c758a',
  B: '#3d5163',
  l: '#8aa4b8',
  e: '#ff6e3d',
  w: '#f7f1d5',
  a: '#6b472b',
  A: '#472c18',
  m: '#99825c',
};

const OGRE_1 = [
  '.....oooooooooo.....',
  '...oolbbbbbbbbloo...',
  '..olbbbbbbbbbbbblo..',
  '.oBbbbeebbbbeebbbBo.',
  '.oBbbbbbbbbbbbbbbBo.',
  '.oBbbbwbbbbbbwbbbBo.',
  '..oBBbwwbbbbwwbBBo..',
  '.ooBBbbbbbbbbbbBBoo.',
  'oBBbaaAAAAAAAAaabBBo',
  'oBBbaaaammmmaaaabBBo',
  'oBbbbaaaaaaaaaabbbBo',
  'oBbbbaaaAAAAaaabbbBo',
  '.ooBBbaaaaaaaabBBoo.',
  '..oBBbBBooooBBbBBo..',
  '..oBBbBBo..oBBbBBo..',
  '..oAAaAAo..oAAaAAo..',
  '..oAAaAAo..oAAaAAo..',
  '...ooooo....ooooo...',
  '....................',
  '....................',
];

const OGRE_2 = [
  '....................',
  '.....oooooooooo.....',
  '...oolbbbbbbbbloo...',
  '..olbbbbbbbbbbbblo..',
  '.oBbbbeebbbbeebbbBo.',
  '.oBbbbbbbbbbbbbbbBo.',
  '.oBbbbwbbbbbbwbbbBo.',
  '..oBBbwwbbbbwwbBBo..',
  'oBBbaaAAAAAAAAaabBBo',
  'oBBbaaaammmmaaaabBBo',
  'oBbbbaaaaaaaaaabbbBo',
  'oBbbbaaaAAAAaaabbbBo',
  '.ooBBbaaaaaaaabBBoo.',
  '.oBBbBBo....oBBbBBo.',
  '.oAAaAAo....oAAaAAo.',
  '..ooooo......ooooo..',
  '....................',
  '....................',
  '....................',
  '....................',
];

const BAT_PAL: Record<string, string> = {
  o: '#140c1f',
  O: '#140c1f',
  p: '#6b3fa0',
  P: '#43236b',
  l: '#9c68d6',
  e: '#ffea4f',
  w: '#ffffff',
};

const BAT_1 = [
  '................',
  '................',
  '.oo..........oo.',
  'oPPo..o..o..oPPo',
  'oPPPooPoOPooPPPo',
  'oPplPPpllpPPplPo',
  '.oPplPpeepPplPo.',
  '..oPPPpwwpPPPo..',
  '...ooPppppPoo...',
  '.....ooPPoo.....',
  '.......oo.......',
  '................',
  '................',
  '................',
  '................',
  '................',
];

const BAT_2 = [
  '................',
  '......o..o......',
  '.....oPoOPo.....',
  '....oPpllpPo....',
  '...oPPpeepPPo...',
  '..oPPppwwppPPo..',
  '.oPplPppppPplPo.',
  'oPPplPppppPplPPo',
  'oPPo.ooPPoo.oPPo',
  '.oo....oo....oo.',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
];

const SPITTER_PAL: Record<string, string> = {
  o: '#122114',
  g: '#419449',
  G: '#286330',
  l: '#7fd16b',
  f: '#ff5277',
  y: '#ffe366',
  e: '#1f1014',
};

const SPITTER_1 = [
  '......offo......',
  '.....ofyffo.....',
  '....oooggGoo....',
  '...olggggggGo...',
  '.ooogggeeegGooo.',
  'olgoGggggggGoglo',
  'oGgoGggyyggGoGGo',
  '.oogGggggggGgoo.',
  '...oGggggggGo...',
  '...oGggllggGo...',
  '...oGggggggGo...',
  '...oGGgGGgGGo...',
  '...oGGooooGGo...',
  '...ooo....ooo...',
  '................',
  '................',
];

const SPITTER_2 = [
  '.....offffo.....',
  '....ofyyfffo....',
  '....oooggGoo....',
  '...olggggggGo...',
  '.ooogggeeegGooo.',
  'olgoGggyyggGoglo',
  'oGgoGgyyyyggoGGo',
  '.oogGggggggGgoo.',
  '...oGggggggGo...',
  '...oGggllggGo...',
  '...oGGgGGgGGo...',
  '..oGGoo..ooGGo..',
  '..ooo......ooo..',
  '................',
  '................',
  '................',
];

const MUMMY_PAL: Record<string, string> = {
  o: '#1f1a14',
  O: '#1f1a14',
  w: '#e8dfc5',
  W: '#bfb393',
  d: '#8c7e5d',
  e: '#5ef272',
};

const MUMMY_1 = [
  '....oooooooo....',
  '...owwwwwwwwO...',
  '..owwWWWWwwWWo..',
  '..owwdewwedwwo..',
  '..owwWWwwWWwwo..',
  '...oWddddddWo...',
  '..owwwwWWwwwwo..',
  '.owWWwwwwwwWWwo.',
  '.oWwwdWWWWdwwWo.',
  '..oowwwwwwwwoo..',
  '...oWWddddWWo...',
  '...owwwWWwwwo...',
  '...oWWwoowWWo...',
  '...owwwoowwwo...',
  '...oWWoo.oWWo...',
  '....oo....oo....',
];

const MUMMY_2 = [
  '....oooooooo....',
  '...owwwwwwwwO...',
  '..owwWWWWwwWWo..',
  '..owwdewwedwwo..',
  '..owwWWwwWWwwo..',
  '...oWddddddWo...',
  '.owWWwwwwwwWWwo.',
  '.oWwwdWWWWdwwWo.',
  '..oowwwwwwwwoo..',
  '...oWWddddWWo...',
  '...owwwWWwwwo...',
  '..oWWwo..owWWo..',
  '..owwo....owwo..',
  '...oo......oo...',
  '................',
  '................',
];

const CHARGER_PAL: Record<string, string> = {
  o: '#170a1c',
  p: '#492d6e',
  P: '#2c1747',
  c: '#8c5ad4',
  e: '#ff365b',
  w: '#e0d4ff',
};

const CHARGER_1 = [
  '.....oooooo.....',
  '...ooccccccoo...',
  '..occppppppcco..',
  '.oPpppepppeppPo.',
  '.oPpppepppeppPo.',
  '.oPppppwwppppPo.',
  '..oPPppppppPPo..',
  '.oPPpccccccpPPo.',
  '.oPppppppppppPo.',
  '..oPPppppppPPo..',
  '..oPppPppPppPo..',
  '.oPpo.oPPo.oPPo.',
  '.oo....oo....oo.',
  '................',
  '................',
  '................',
];

const CHARGER_2 = [
  '.....oooooo.....',
  '...ooccccccoo...',
  '..occppppppcco..',
  '.oPpppepppeppPo.',
  '.oPpppepppeppPo.',
  '.oPppppwwppppPo.',
  '.oPPpccccccpPPo.',
  '.oPppppppppppPo.',
  '..oPPppppppPPo..',
  '..oPppPppPppPo..',
  '...oPpo..oPPo...',
  '...oo......oo...',
  '................',
  '................',
  '................',
  '................',
];

// --- OUTLAW BOSS (24x24) ---
const BOSS_PAL: Record<string, string> = {
  o: '#120b0a',
  h: '#2d2429',
  H: '#4a3c45',
  r: '#d92b3a',
  R: '#8f1522',
  g: '#f0be46',
  s: '#d4a682',
  e: '#ff3d3d',
  c: '#3d2129',
  C: '#241117',
  m: '#9ba6b3',
  M: '#5c6673',
};

const BOSS_1 = [
  '......oooooooooooo......',
  '.....oHHhhhhhhhhHHo.....',
  '....oHHhrrrrrrrrhHHo....',
  '...oHHhrrggggggrrhHHo...',
  '.ooHHHHHHHHHHHHHHHHHHoo.',
  'oHHHHHHHHHHHHHHHHHHHHHHo',
  '.oooossssssssssssssoooo.',
  '....ossseesssseessso....',
  '....osssssssssssssso....',
  '....ooorrrrrrrrrrooo....',
  '...oRrrrrrrrrrrrrrrRo...',
  '..ocCRrrrrrrrrrrrrRCco..',
  '.oMMoCCccccccccCCoMMo...',
  '.oMmoCCccggggccCComMo...',
  '.oMMoCCccccccccCCoMMo...',
  '..oooCCCccccccCCCooo....',
  '....oCCCccggccCCCo......',
  '....oCCCccccccCCCo......',
  '....oCCCo....oCCCo......',
  '....oCCCo....oCCCo......',
  '...oHHHHo....oHHHHo.....',
  '...oHHHHo....oHHHHo.....',
  '....oooo......oooo......',
  '........................',
];

const BOSS_2 = [
  '........................',
  '......oooooooooooo......',
  '.....oHHhhhhhhhhHHo.....',
  '....oHHhrrrrrrrrhHHo....',
  '...oHHhrrggggggrrhHHo...',
  '.ooHHHHHHHHHHHHHHHHHHoo.',
  'oHHHHHHHHHHHHHHHHHHHHHHo',
  '.oooossssssssssssssoooo.',
  '....ossseesssseessso....',
  '....osssssssssssssso....',
  '....ooorrrrrrrrrrooo....',
  '..ocCRrrrrrrrrrrrrRCco..',
  '.oMMoCCccccccccCCoMMo...',
  '.oMmoCCccggggccCComMo...',
  '..oooCCCccccccCCCooo....',
  '....oCCCccggccCCCo......',
  '....oCCCccccccCCCo......',
  '...oCCCo......oCCCo.....',
  '...oHHHHo....oHHHHo.....',
  '....oooo......oooo......',
  '........................',
  '........................',
  '........................',
  '........................',
];

// --- MERCHANT (16x16) ---
const MERCH_PAL: Record<string, string> = {
  o: '#1c120c',
  p: '#7c3f8a',
  P: '#4f2259',
  g: '#f2c14e',
  s: '#f0c49b',
  e: '#1e1612',
  w: '#f7f2e4',
  b: '#5c3821',
};

const MERCH_1 = [
  '....oooooooo....',
  '...oPppppppPo...',
  '..oPppggggppPo..',
  '..oooooooooooo..',
  '...osssssssso...',
  '...osseesseso...',
  '...oswwwwwwso...',
  '...oowwwwwwoo...',
  '..oPpPggggPpPo..',
  '..oPppPggPppPo..',
  '..oPppppppppPo..',
  '...oPPppppPPo...',
  '...oPPo..oPPo...',
  '...obbo..obbo...',
  '....oo....oo....',
  '................',
];

const MERCH_2 = [
  '................',
  '....oooooooo....',
  '...oPppppppPo...',
  '..oPppggggppPo..',
  '..oooooooooooo..',
  '...osssssssso...',
  '...osseesseso...',
  '...oswwwwwwso...',
  '..oPpPggggPpPo..',
  '..oPppPggPppPo..',
  '..oPppppppppPo..',
  '...oPPppppPPo...',
  '...oPPo..oPPo...',
  '...obbo..obbo...',
  '....oo....oo....',
  '................',
];

// --- PICKUPS & UPGRADES (12x12) ---
const PICK_PAL: Record<string, string> = {
  o: '#1a110a',
  y: '#ffd94a',
  Y: '#d49a1e',
  w: '#fff9e6',
  r: '#e03636',
  R: '#991a1a',
  b: '#6e3d20',
  B: '#42220f',
  c: '#5e3a24',
  m: '#9ba7b5',
  M: '#5c6673',
  g: '#5bd45b',
  G: '#298a36',
  p: '#9b6ee6',
  P: '#5a3699',
  k: '#2c2930',
  K: '#45404d',
  f: '#ff7b29',
};

const SPRITE_COIN = [
  '...oooooo...',
  '..oyyyyyyo..',
  '.oyywwyyyyo.',
  '.oywyYyyyyo.',
  '.oywyYyyYyo.',
  '.oyyyYyyYyo.',
  '.oyyyYyyYyo.',
  '.oYyyYyyYyo.',
  '..oYYYYYYo..',
  '...oooooo...',
  '............',
  '............',
];

const SPRITE_COIN_BAG = [
  '....oooo....',
  '...oYyyYo...',
  '....oYYo....',
  '..ooYYYYoo..',
  '.oYyyyyyyYo.',
  '.oYyywwyyYo.',
  '.oYyyYyyyYo.',
  '.oYyyYyyyYo.',
  '.oYYyyyyYYo.',
  '..oYYYYYYo..',
  '...oooooo...',
  '............',
];

const SPRITE_COFFEE = [
  '....w..w....',
  '...w..w.....',
  '..oooooooo..',
  '.owwwwwwwwoo',
  '.owccccccwo.',
  '.owccccccwoo',
  '.owwccccwwo.',
  '.owwwwwwwwo.',
  '..owwwwwwo..',
  '...oooooo...',
  '............',
  '............',
];

const SPRITE_MACHINE_GUN = [
  '............',
  '....ooooo...',
  '..ooMMMMMoo.',
  '.oMMmmmmmMMo',
  'oMMmMMMMMMMo',
  'oMMooYYoMMoo',
  '.ooo.YY.o...',
  '.....YY.....',
  '....oBBo....',
  '....oBBo....',
  '.....oo.....',
  '............',
];

const SPRITE_WAGON_WHEEL = [
  '...oooooo...',
  '..oBbbbbBo..',
  '.oBbo..obBo.',
  '.oBo.bb.oBo.',
  'oBbobyybobBo',
  'oBbobyybobBo',
  '.oBo.bb.oBo.',
  '.oBbo..obBo.',
  '..oBbbbbBo..',
  '...oooooo...',
  '............',
  '............',
];

const SPRITE_SHERIFF = [
  '.....oo.....',
  '....oyyo....',
  '.oooywwyooo.',
  '.oyywwwwyyo.',
  '..oyywwyyo..',
  '..oyyyyyyo..',
  '.oyyYooYyyo.',
  '.oYYo..oYYo.',
  '..oo....oo..',
  '............',
  '............',
  '............',
];

const SPRITE_SHOTGUN = [
  '............',
  '............',
  '......ooooo.',
  '....ooMMMMMo',
  '..ooMMmmmMMo',
  '.oBBbMMMMMoo',
  'oBBbbbooo...',
  'oBbooo......',
  '.oo.........',
  '............',
  '............',
  '............',
];

const SPRITE_SMOKE = [
  '....oooo....',
  '...oPppPo...',
  '..oPpwwpPo..',
  '.oPppwwppPo.',
  '.oPppppppPo.',
  '.oPPppppPPo.',
  '..oPPppPPo..',
  '...oPPPPo...',
  '....oooo....',
  '............',
  '............',
  '............',
];

const SPRITE_NUKE = [
  '.......yf...',
  '......oyf...',
  '.....oKo....',
  '...ooKKKoo..',
  '..oKkkkkkKo.',
  '.oKkrrkrrkKo',
  '.oKkrkkkkrKo',
  '.oKkkkkkkkKo',
  '..oKKkkkKKo.',
  '...ooooooo..',
  '............',
  '............',
];

const SPRITE_HEART = [
  '............',
  '.ooo....ooo.',
  'orRro..orRro',
  'orwRroorRRro',
  'orwRRRRRRRro',
  'orRRRRRRRRro',
  '.orRRRRRRro.',
  '..orRRRRro..',
  '...orRRro...',
  '....orro....',
  '.....oo.....',
  '............',
];

const SPRITE_BOOTS = [
  '....oooo....',
  '...obbbbo...',
  '...obyybo...',
  '...obbbbo...',
  '...obBBbo...',
  '..oobBBbo...',
  '.obbbBBbo...',
  'obbbbBBBbo..',
  'oBBBBBBBbo..',
  '.oooooooo...',
  '............',
  '............',
];

const SPRITE_AMMO = [
  '............',
  '..oo....oo..',
  '.oyyo..oyyo.',
  '.oywo..oywo.',
  '.oYYo..oYYo.',
  '.oYYo..oYYo.',
  '.oYYo..oYYo.',
  '.oYYo..oYYo.',
  '.oYYo..oYYo.',
  '.oooo..oooo.',
  '............',
  '............',
];

// --- PROCEDURAL PIXEL TILE GENERATOR (32x32 native) ---
function createGroundTile(biome: BiomeId, variant: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 32;
  const ctx = c.getContext('2d')!;

  const palettes: Record<
    BiomeId,
    { base: string; speck1: string; speck2: string; accent: string }
  > = {
    prairie: {
      base: '#d9a45b',
      speck1: '#c99149',
      speck2: '#e3b36d',
      accent: '#7d8c45',
    },
    badlands: {
      base: '#b8764b',
      speck1: '#a3643b',
      speck2: '#c9885b',
      accent: '#785038',
    },
    graveyard: {
      base: '#5c5969',
      speck1: '#4e4b59',
      speck2: '#6b6878',
      accent: '#4a6b53',
    },
    boss: {
      base: '#a66544',
      speck1: '#8f5234',
      speck2: '#b87451',
      accent: '#593326',
    },
  };

  const p = palettes[biome];
  ctx.fillStyle = p.base;
  ctx.fillRect(0, 0, 32, 32);

  // Subtle deterministic pixel noise
  const seed = (variant + 1) * 97;
  const rand = (n: number) => {
    const x = Math.sin(seed + n * 12.9898) * 43758.5453;
    return x - Math.floor(x);
  };

  for (let i = 0; i < 10; i++) {
    const x = Math.floor(rand(i) * 15) * 2;
    const y = Math.floor(rand(i + 20) * 15) * 2;
    ctx.fillStyle = i % 2 === 0 ? p.speck1 : p.speck2;
    ctx.fillRect(x, y, 2, 2);
  }

  // Occasional grass tuft or pebble on variant 2 or 3
  if (variant === 2) {
    ctx.fillStyle = p.accent;
    ctx.fillRect(8, 18, 2, 4);
    ctx.fillRect(10, 16, 2, 6);
    ctx.fillRect(12, 18, 2, 4);
  } else if (variant === 3) {
    ctx.fillStyle = p.speck1;
    ctx.fillRect(20, 10, 4, 2);
    ctx.fillStyle = p.speck2;
    ctx.fillRect(20, 8, 2, 2);
  }

  return c;
}

function createWallTile(biome: BiomeId, kind: 'wall' | 'fence'): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 32;
  const ctx = c.getContext('2d')!;

  if (kind === 'fence') {
    // Ground underneath
    ctx.drawImage(createGroundTile(biome, 0), 0, 0);
    // Wooden Western ranch fence
    ctx.fillStyle = '#3b2112';
    ctx.fillRect(2, 6, 8, 22);
    ctx.fillRect(22, 6, 8, 22);
    ctx.fillRect(0, 10, 32, 6);
    ctx.fillRect(0, 20, 32, 6);

    ctx.fillStyle = '#7a4726';
    ctx.fillRect(4, 8, 4, 18);
    ctx.fillRect(24, 8, 4, 18);
    ctx.fillRect(0, 12, 32, 2);
    ctx.fillRect(0, 22, 32, 2);

    ctx.fillStyle = '#9e6238';
    ctx.fillRect(4, 8, 2, 4);
    ctx.fillRect(24, 8, 2, 4);
    return c;
  }

  // Solid mesa rock / perimeter stone wall
  const wallCol =
    biome === 'graveyard'
      ? { dark: '#272530', mid: '#3f3d4d', light: '#5c5970' }
      : biome === 'badlands' || biome === 'boss'
      ? { dark: '#3d1d14', mid: '#6e3423', light: '#994c33' }
      : { dark: '#452815', mid: '#784623', light: '#9e6034' };

  ctx.fillStyle = wallCol.dark;
  ctx.fillRect(0, 0, 32, 32);
  ctx.fillStyle = wallCol.mid;
  ctx.fillRect(2, 2, 12, 12);
  ctx.fillRect(16, 2, 14, 12);
  ctx.fillRect(2, 16, 18, 14);
  ctx.fillRect(22, 16, 8, 14);
  ctx.fillStyle = wallCol.light;
  ctx.fillRect(2, 2, 10, 4);
  ctx.fillRect(16, 2, 12, 4);
  ctx.fillRect(2, 16, 16, 4);
  ctx.fillRect(22, 16, 6, 4);
  return c;
}

function createObstacleTile(
  biome: BiomeId,
  kind: 'rock' | 'cactus' | 'tombstone' | 'water' | 'bridge'
): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 32;
  const ctx = c.getContext('2d')!;

  if (kind === 'water') {
    ctx.fillStyle = biome === 'graveyard' ? '#2c4a52' : '#2d6a8e';
    ctx.fillRect(0, 0, 32, 32);
    ctx.fillStyle = biome === 'graveyard' ? '#3d6670' : '#4287ad';
    ctx.fillRect(4, 6, 10, 2);
    ctx.fillRect(16, 16, 12, 2);
    ctx.fillRect(6, 24, 8, 2);
    ctx.fillStyle = '#7ec0de';
    ctx.fillRect(6, 6, 4, 2);
    ctx.fillRect(18, 16, 4, 2);
    return c;
  }

  if (kind === 'bridge') {
    ctx.drawImage(createObstacleTile(biome, 'water'), 0, 0);
    ctx.fillStyle = '#3b2213';
    ctx.fillRect(0, 2, 32, 28);
    for (let y = 4; y < 28; y += 6) {
      ctx.fillStyle = '#8a552f';
      ctx.fillRect(2, y, 28, 4);
      ctx.fillStyle = '#a86b3e';
      ctx.fillRect(4, y, 24, 2);
    }
    return c;
  }

  // Draw ground first
  ctx.drawImage(createGroundTile(biome, 1), 0, 0);

  if (kind === 'rock') {
    // Drop shadow
    ctx.fillStyle = 'rgba(20,12,8,0.28)';
    ctx.fillRect(4, 24, 24, 6);
    // Boulder
    ctx.fillStyle = '#292421';
    ctx.fillRect(6, 8, 20, 18);
    ctx.fillRect(4, 12, 24, 12);
    ctx.fillStyle = biome === 'graveyard' ? '#676878' : '#7d7369';
    ctx.fillRect(6, 10, 20, 14);
    ctx.fillStyle = biome === 'graveyard' ? '#8b8ca1' : '#a19588';
    ctx.fillRect(8, 10, 14, 6);
    ctx.fillStyle = biome === 'graveyard' ? '#494a57' : '#574e46';
    ctx.fillRect(8, 20, 16, 4);
    return c;
  }

  if (kind === 'cactus') {
    ctx.fillStyle = 'rgba(20,12,8,0.28)';
    ctx.fillRect(8, 26, 16, 4);
    // Outline
    ctx.fillStyle = '#132917';
    ctx.fillRect(10, 4, 12, 24);
    ctx.fillRect(4, 10, 6, 10);
    ctx.fillRect(22, 8, 6, 10);
    // Green body
    ctx.fillStyle = '#3c8c42';
    ctx.fillRect(12, 6, 8, 20);
    ctx.fillRect(6, 12, 6, 6);
    ctx.fillRect(20, 10, 6, 6);
    // Highlight ribs
    ctx.fillStyle = '#6ec263';
    ctx.fillRect(14, 6, 2, 20);
    ctx.fillRect(6, 12, 2, 4);
    ctx.fillRect(22, 10, 2, 4);
    // Little pink flower on top
    ctx.fillStyle = '#ff6b8b';
    ctx.fillRect(14, 4, 4, 2);
    return c;
  }

  // Tombstone
  ctx.fillStyle = 'rgba(15,10,20,0.32)';
  ctx.fillRect(6, 26, 20, 4);
  ctx.fillStyle = '#1f1d29';
  ctx.fillRect(6, 6, 20, 22);
  ctx.fillRect(8, 4, 16, 24);
  ctx.fillStyle = '#757485';
  ctx.fillRect(8, 8, 16, 18);
  ctx.fillRect(10, 6, 12, 20);
  ctx.fillStyle = '#9998ab';
  ctx.fillRect(10, 6, 10, 4);
  // Cross etching
  ctx.fillStyle = '#3d3c4a';
  ctx.fillRect(15, 10, 2, 10);
  ctx.fillRect(12, 13, 8, 2);
  return c;
}

function createGateTile(biome: BiomeId): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 32;
  const ctx = c.getContext('2d')!;
  ctx.drawImage(createGroundTile(biome, 0), 0, 0);
  // Worn dirt trail stones showing monster entry gate
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  ctx.fillRect(4, 4, 24, 24);
  return c;
}

let cachedAtlas: SpriteAtlas | null = null;

export function getSpriteAtlas(): SpriteAtlas {
  if (cachedAtlas) return cachedAtlas;

  const biomes: BiomeId[] = ['prairie', 'badlands', 'graveyard', 'boss'];
  const tiles = {} as Record<BiomeId, Record<TileType, HTMLCanvasElement[]>>;

  for (const b of biomes) {
    tiles[b] = {
      ground: [
        createGroundTile(b, 0),
        createGroundTile(b, 1),
        createGroundTile(b, 2),
        createGroundTile(b, 3),
      ],
      wall: [createWallTile(b, 'wall')],
      fence: [createWallTile(b, 'fence')],
      rock: [createObstacleTile(b, 'rock')],
      cactus: [createObstacleTile(b, 'cactus')],
      tombstone: [createObstacleTile(b, 'tombstone')],
      water: [createObstacleTile(b, 'water')],
      bridge: [createObstacleTile(b, 'bridge')],
      gate: [createGateTile(b)],
    };
  }

  cachedAtlas = {
    player: buildHeroSprites(DEFAULT_APPEARANCE, 2),
    enemies: {
      orc: [makePair(ORC_1, ORC_PAL, 2), makePair(ORC_2, ORC_PAL, 2)],
      imp: [makePair(IMP_1, IMP_PAL, 2), makePair(IMP_2, IMP_PAL, 2)],
      ogre: [makePair(OGRE_1, OGRE_PAL, 2), makePair(OGRE_2, OGRE_PAL, 2)],
      bat: [makePair(BAT_1, BAT_PAL, 2), makePair(BAT_2, BAT_PAL, 2)],
      spitter: [
        makePair(SPITTER_1, SPITTER_PAL, 2),
        makePair(SPITTER_2, SPITTER_PAL, 2),
      ],
      mummy: [makePair(MUMMY_1, MUMMY_PAL, 2), makePair(MUMMY_2, MUMMY_PAL, 2)],
      charger: [
        makePair(CHARGER_1, CHARGER_PAL, 2),
        makePair(CHARGER_2, CHARGER_PAL, 2),
      ],
      boss: [makePair(BOSS_1, BOSS_PAL, 2), makePair(BOSS_2, BOSS_PAL, 2)],
    },
    pickups: {
      coin: renderMatrix(SPRITE_COIN, PICK_PAL, 2),
      coin_bag: renderMatrix(SPRITE_COIN_BAG, PICK_PAL, 2),
      coffee: renderMatrix(SPRITE_COFFEE, PICK_PAL, 2),
      machine_gun: renderMatrix(SPRITE_MACHINE_GUN, PICK_PAL, 2),
      wagon_wheel: renderMatrix(SPRITE_WAGON_WHEEL, PICK_PAL, 2),
      sheriff_badge: renderMatrix(SPRITE_SHERIFF, PICK_PAL, 2),
      shotgun: renderMatrix(SPRITE_SHOTGUN, PICK_PAL, 2),
      smoke_bomb: renderMatrix(SPRITE_SMOKE, PICK_PAL, 2),
      nuke: renderMatrix(SPRITE_NUKE, PICK_PAL, 2),
      extra_life: renderMatrix(SPRITE_HEART, PICK_PAL, 2),
    },
    upgrades: {
      boots: renderMatrix(SPRITE_BOOTS, PICK_PAL, 2),
      gun: renderMatrix(SPRITE_MACHINE_GUN, PICK_PAL, 2),
      ammo: renderMatrix(SPRITE_AMMO, PICK_PAL, 2),
      life: renderMatrix(SPRITE_HEART, PICK_PAL, 2),
    },
    merchant: [
      renderMatrix(MERCH_1, MERCH_PAL, 2),
      renderMatrix(MERCH_2, MERCH_PAL, 2),
    ],
    tiles,
  };

  return cachedAtlas;
}
