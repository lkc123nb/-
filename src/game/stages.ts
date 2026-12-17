import { BiomeId, StageConfig, TileType } from './types';

export const GRID_SIZE = 16;
export const TILE_SIZE = 32;
export const ARENA_SIZE = GRID_SIZE * TILE_SIZE; // 512x512 crisp pixel arena

// Legend for 16x16 maps:
// '#' = wall, 'F' = fence, 'G' = spawn gate (open entry), '.' = ground
// 'R' = rock, 'C' = cactus, 'T' = tombstone, 'W' = water, 'B' = bridge

export const CAMPAIGN_STAGES: StageConfig[] = [
  {
    index: 0,
    code: '1-1',
    name: '烈日草原',
    biome: 'prairie',
    duration: 42,
    spawnIntervalStart: 1.55,
    spawnIntervalEnd: 0.85,
    maxEnemies: 18,
    enemyWeights: { orc: 72, imp: 20, ogre: 8 },
    layout: [
      'FFFFFFGGGGFFFFFF',
      'F..............F',
      'F..............F',
      'F...C......C...F',
      'F..............F',
      'F..............F',
      'G..............G',
      'G..............G',
      'G..............G',
      'G..............G',
      'F..............F',
      'F..............F',
      'F...C......C...F',
      'F..............F',
      'F..............F',
      'FFFFFFGGGGFFFFFF',
    ],
  },
  {
    index: 1,
    code: '1-2',
    name: '荒漠峡谷',
    biome: 'prairie',
    duration: 48,
    spawnIntervalStart: 1.35,
    spawnIntervalEnd: 0.72,
    maxEnemies: 22,
    enemyWeights: { orc: 52, imp: 26, ogre: 14, spitter: 8 },
    layout: [
      '######GGGG######',
      '#..............#',
      '#..RR......RR..#',
      '#..R........R..#',
      '#..............#',
      '#......CC......#',
      'G..............G',
      'G..............G',
      'G..............G',
      'G..............G',
      '#......CC......#',
      '#..............#',
      '#..R........R..#',
      '#..RR......RR..#',
      '#..............#',
      '######GGGG######',
    ],
  },
  {
    index: 2,
    code: '2-1',
    name: '暮色荒原',
    biome: 'badlands',
    duration: 50,
    spawnIntervalStart: 1.25,
    spawnIntervalEnd: 0.65,
    maxEnemies: 24,
    enemyWeights: { orc: 36, imp: 22, ogre: 14, bat: 18, spitter: 10 },
    layout: [
      '######GGGG######',
      '#..............#',
      '#.....WWWW.....#',
      '#....WWBBWW....#',
      '#..............#',
      '#..C........C..#',
      'G..............G',
      'G..............G',
      'G..............G',
      'G..............G',
      '#..C........C..#',
      '#..............#',
      '#....WWBBWW....#',
      '#.....WWWW.....#',
      '#..............#',
      '######GGGG######',
    ],
  },
  {
    index: 3,
    code: '2-2',
    name: '仙人掌谷',
    biome: 'badlands',
    duration: 54,
    spawnIntervalStart: 1.12,
    spawnIntervalEnd: 0.58,
    maxEnemies: 26,
    enemyWeights: { orc: 26, imp: 20, ogre: 16, bat: 18, spitter: 20 },
    layout: [
      '######GGGG######',
      '#..............#',
      '#..C........C..#',
      '#....RR..RR....#',
      '#..............#',
      '#..R........R..#',
      'G..............G',
      'G....C....C....G',
      'G....C....C....G',
      'G..............G',
      '#..R........R..#',
      '#..............#',
      '#....RR..RR....#',
      '#..C........C..#',
      '#..............#',
      '######GGGG######',
    ],
  },
  {
    index: 4,
    code: '3-1',
    name: '幽影墓地',
    biome: 'graveyard',
    duration: 56,
    spawnIntervalStart: 1.05,
    spawnIntervalEnd: 0.54,
    maxEnemies: 28,
    enemyWeights: { imp: 20, bat: 20, mummy: 28, charger: 18, spitter: 14 },
    layout: [
      '######GGGG######',
      '#..............#',
      '#..T...TT...T..#',
      '#..............#',
      '#....T....T....#',
      '#..............#',
      'G..T........T..G',
      'G..............G',
      'G..............G',
      'G..T........T..G',
      '#..............#',
      '#....T....T....#',
      '#..............#',
      '#..T...TT...T..#',
      '#..............#',
      '######GGGG######',
    ],
  },
  {
    index: 5,
    code: '3-2',
    name: '诅咒高地',
    biome: 'graveyard',
    duration: 60,
    spawnIntervalStart: 0.96,
    spawnIntervalEnd: 0.48,
    maxEnemies: 30,
    enemyWeights: { ogre: 16, bat: 20, mummy: 28, charger: 24, spitter: 12 },
    layout: [
      '######GGGG######',
      '#..............#',
      '#...W......W...#',
      '#..TW......WT..#',
      '#..............#',
      '#.....R..R.....#',
      'G..............G',
      'G..............G',
      'G..............G',
      'G..............G',
      '#.....R..R.....#',
      '#..............#',
      '#..TW......WT..#',
      '#...W......W...#',
      '#..............#',
      '######GGGG######',
    ],
  },
  {
    index: 6,
    code: '3-3',
    name: '荒野决战',
    biome: 'boss',
    duration: 0,
    spawnIntervalStart: 3.6,
    spawnIntervalEnd: 2.2,
    maxEnemies: 7,
    enemyWeights: { imp: 45, bat: 35, orc: 20 },
    isBossStage: true,
    layout: [
      '######GGGG######',
      '#..............#',
      '#..............#',
      '#...R......R...#',
      '#..............#',
      '#..............#',
      'G..............G',
      'G..............G',
      'G..............G',
      'G..............G',
      '#..............#',
      '#..............#',
      '#...R......R...#',
      '#..............#',
      '#..............#',
      '######GGGG######',
    ],
  },
];

export function getStageConfig(stageIndex: number): StageConfig {
  if (stageIndex < CAMPAIGN_STAGES.length) {
    return CAMPAIGN_STAGES[stageIndex];
  }
  // Endless Frontier scaling after beating campaign
  const endlessWave = stageIndex - CAMPAIGN_STAGES.length + 1;
  const biomes: BiomeId[] = ['prairie', 'badlands', 'graveyard'];
  const biome = biomes[(endlessWave - 1) % biomes.length];
  const baseTemplate = CAMPAIGN_STAGES[(endlessWave - 1) % 6];

  return {
    index: stageIndex,
    code: `∞-${endlessWave}`,
    name: `无尽荒野 第${endlessWave}波`,
    biome,
    duration: 55 + Math.min(20, endlessWave * 3),
    spawnIntervalStart: Math.max(0.55, 0.92 - endlessWave * 0.04),
    spawnIntervalEnd: Math.max(0.32, 0.48 - endlessWave * 0.025),
    maxEnemies: Math.min(42, 30 + endlessWave * 2),
    enemyWeights: {
      orc: 12,
      imp: 18,
      ogre: 18,
      bat: 18,
      spitter: 14,
      mummy: 22,
      charger: 22,
    },
    isEndless: true,
    layout: baseTemplate.layout,
  };
}

export function charToTile(ch: string): TileType {
  switch (ch) {
    case '#':
      return 'wall';
    case 'F':
      return 'fence';
    case 'R':
      return 'rock';
    case 'C':
      return 'cactus';
    case 'T':
      return 'tombstone';
    case 'W':
      return 'water';
    case 'B':
      return 'bridge';
    case 'G':
      return 'gate';
    default:
      return 'ground';
  }
}

export function isSolidForGround(tile: TileType): boolean {
  return (
    tile === 'wall' ||
    tile === 'fence' ||
    tile === 'rock' ||
    tile === 'cactus' ||
    tile === 'tombstone' ||
    tile === 'water'
  );
}

export function isSolidForBullet(tile: TileType): boolean {
  return (
    tile === 'wall' ||
    tile === 'fence' ||
    tile === 'rock' ||
    tile === 'cactus' ||
    tile === 'tombstone'
  );
}

export function isPerimeterBlocked(tile: TileType): boolean {
  return tile === 'wall' || tile === 'fence';
}
