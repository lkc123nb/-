export type GamePhase =
  | 'TITLE_MENU'
  | 'PLAYING'
  | 'MERCHANT'
  | 'PAUSED'
  | 'VICTORY'
  | 'GAME_OVER';

export type DifficultyId = 'casual' | 'normal' | 'hardcore';

export type BiomeId = 'prairie' | 'badlands' | 'graveyard' | 'boss';

export type TileType =
  | 'ground'
  | 'wall'
  | 'fence'
  | 'rock'
  | 'cactus'
  | 'tombstone'
  | 'water'
  | 'bridge'
  | 'gate';

export type EnemyType =
  | 'orc'
  | 'imp'
  | 'ogre'
  | 'bat'
  | 'spitter'
  | 'mummy'
  | 'charger'
  | 'boss';

export type PowerUpType =
  | 'coin'
  | 'coin_bag'
  | 'coffee'
  | 'machine_gun'
  | 'wagon_wheel'
  | 'sheriff_badge'
  | 'shotgun'
  | 'smoke_bomb'
  | 'nuke'
  | 'extra_life';

export type ActiveBuffType =
  | 'coffee'
  | 'machine_gun'
  | 'wagon_wheel'
  | 'sheriff_badge'
  | 'shotgun'
  | 'smoke_bomb';

export type UpgradeType = 'boots' | 'gun' | 'ammo' | 'life';

export interface UpgradeLevels {
  boots: number; // 0..3
  gun: number; // 0..3
  ammo: number; // 0..3
}

export interface MerchantOffer {
  id: string;
  type: UpgradeType;
  label: string;
  description: string;
  cost: number;
  x: number;
  y: number;
  purchased: boolean;
  levelAfter?: number;
}

export interface StageConfig {
  index: number;
  code: string;
  name: string;
  biome: BiomeId;
  duration: number; // seconds (0 for pure boss fight)
  spawnIntervalStart: number;
  spawnIntervalEnd: number;
  maxEnemies: number;
  enemyWeights: Partial<Record<EnemyType, number>>;
  isBossStage?: boolean;
  isEndless?: boolean;
  layout: string[]; // 16 rows of 16 chars
}

export interface PlayerState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  aimX: number;
  aimY: number;
  facingX: number;
  facingY: number;
  walkTime: number;
  shootCooldown: number;
  invulnTimer: number;
  dashTimer: number;
  dashCooldown: number;
  dashMaxCooldown: number;
  dashDirX: number;
  dashDirY: number;
  dashBufferTimer: number;
  recoilScaleX: number;
  recoilScaleY: number;
  smokeCloakTimer: number;
  muzzleFlashTimer: number;
  muzzleX: number;
  muzzleY: number;
}

export interface Enemy {
  id: number;
  type: EnemyType;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  hp: number;
  maxHp: number;
  speed: number;
  scoreValue: number;
  flying: boolean;
  animTime: number;
  hitFlash: number;
  knockVx: number;
  knockVy: number;
  stunTimer: number;
  // Special enemy behavior timers
  aiTimer: number;
  aiState: 'chase' | 'windup' | 'attack' | 'recover' | 'phase_dash';
  targetX: number;
  targetY: number;
  bossPhase?: number;
  scaleX: number;
  scaleY: number;
}

export interface Bullet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  damage: number;
  life: number;
  pierce: number;
  color: string;
  isHeavy?: boolean;
}

export interface EnemyBullet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  life: number;
  color: string;
  isBarrel?: boolean;
  explodeTimer?: number;
}

export interface Pickup {
  id: number;
  type: PowerUpType;
  x: number;
  y: number;
  life: number;
  maxLife: number;
  bobOffset: number;
}

export interface Particle {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  gravity: number;
  kind: 'pixel' | 'ring' | 'shell' | 'ghost';
  rotation?: number;
}

export interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  scale: number;
}

export interface ActiveBuffSnapshot {
  type: ActiveBuffType;
  label: string;
  remaining: number;
  duration: number;
}

export interface HudSnapshot {
  phase: GamePhase;
  difficulty: DifficultyId;
  score: number;
  highScore: number;
  bestStageCode: string;
  coins: number;
  lives: number;
  maxLives: number;
  kills: number;
  combo: number;
  stageIndex: number;
  stageCode: string;
  stageName: string;
  biome: BiomeId;
  stageProgress: number; // 0..1
  stageBannerText: string | null;
  heldItem: PowerUpType | null;
  activeBuffs: ActiveBuffSnapshot[];
  dashReadyRatio: number; // 0..1
  upgrades: UpgradeLevels;
  merchantOffers: MerchantOffer[];
  bossActive: boolean;
  bossName: string;
  bossHp: number;
  bossMaxHp: number;
  isNewHighScore: boolean;
  isEndless: boolean;
  maxUnlockedStageIndex: number;
  startedFromStageOne: boolean;
  unlockedAchievementsCount: number;
  totalAchievements: number;
}

export interface HighScoreData {
  highScore: number;
  bestStageCode: string;
  bestStageIndex: number;
  muted: boolean;
  bgmEnabled: boolean;
}
