import {
  ACHIEVEMENTS,
  AchievementDef,
  AchievementSaveState,
  getStartingBonusCoins,
  loadAchievementSave,
  saveAchievementSave,
} from './achievements';
import {
  HeroAppearance,
  loadHeroAppearance,
  saveHeroAppearance,
  TRAIL_COLORS,
} from './appearance';
import { retroAudio } from './audio';
import {
  buildHeroSprites,
  getSpriteAtlas,
  PlayerSpriteSet,
  SpriteAtlas,
} from './sprites';
import {
  ARENA_SIZE,
  CAMPAIGN_STAGES,
  charToTile,
  getStageConfig,
  GRID_SIZE,
  isPerimeterBlocked,
  isSolidForBullet,
  isSolidForGround,
  TILE_SIZE,
} from './stages';
import {
  ActiveBuffSnapshot,
  ActiveBuffType,
  Bullet,
  DifficultyId,
  Enemy,
  EnemyBullet,
  EnemyType,
  FloatingText,
  GamePhase,
  HighScoreData,
  HudSnapshot,
  MerchantOffer,
  Particle,
  Pickup,
  PlayerState,
  PowerUpType,
  StageConfig,
  TileType,
  UpgradeLevels,
  UpgradeType,
} from './types';

const STORAGE_KEY = 'prairie_king_save_v1';

export const POWERUP_LABELS: Record<PowerUpType, string> = {
  coin: '金币',
  coin_bag: '钱袋',
  coffee: '加速咖啡',
  machine_gun: '加特林机枪',
  wagon_wheel: '八方马车轮',
  sheriff_badge: '警长徽章',
  shotgun: '重型霰弹枪',
  smoke_bomb: '烟雾弹',
  nuke: '清屏炸药',
  extra_life: '额外红心',
};

const BUFF_DURATIONS: Record<ActiveBuffType, number> = {
  coffee: 12,
  machine_gun: 10,
  wagon_wheel: 9,
  sheriff_badge: 11,
  shotgun: 10,
  smoke_bomb: 4.5,
};

export function loadHighScoreData(): HighScoreData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<HighScoreData>;
      return {
        highScore: typeof parsed.highScore === 'number' ? parsed.highScore : 0,
        bestStageCode:
          typeof parsed.bestStageCode === 'string' ? parsed.bestStageCode : '1-1',
        bestStageIndex:
          typeof parsed.bestStageIndex === 'number' ? parsed.bestStageIndex : 0,
        muted: Boolean(parsed.muted),
        bgmEnabled: parsed.bgmEnabled !== false,
      };
    }
  } catch {
    // ignore storage errors
  }
  return {
    highScore: 0,
    bestStageCode: '1-1',
    bestStageIndex: 0,
    muted: false,
    bgmEnabled: true,
  };
}

export function saveHighScoreData(data: HighScoreData) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore storage errors
  }
}

export class PrairieKingEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private atlas: SpriteAtlas;
  private appearance: HeroAppearance;
  private playerSprites: PlayerSpriteSet;
  private onHudChange: (snapshot: HudSnapshot) => void;
  private onAchievementUnlock?: (
    def: AchievementDef,
    save: AchievementSaveState
  ) => void;

  // Offscreen static tilemap cache for the current stage
  private mapCache: HTMLCanvasElement;
  private tileGrid: TileType[][] = [];

  // Loop
  private rafId: number | null = null;
  private lastTime = 0;
  private totalTime = 0;
  private hudSyncTimer = 0;

  // Game State
  private phase: GamePhase = 'TITLE_MENU';
  private difficulty: DifficultyId = 'normal';
  private stageIndex = 0;
  private startedFromStageOne = true;
  private stageConfig: StageConfig = CAMPAIGN_STAGES[0];
  private stageElapsed = 0;
  private stageTimerDone = false;
  private stageBannerText: string | null = null;
  private stageBannerTimer = 0;
  private spawnTimer = 0.8;

  // Stats & Progression
  private score = 0;
  private coins = 0;
  private lives = 3;
  private maxLives = 5;
  private kills = 0;
  private combo = 0;
  private comboTimer = 0;
  private isNewHighScore = false;
  private saveData: HighScoreData;
  private achievementSave: AchievementSaveState;
  private upgrades: UpgradeLevels = { boots: 0, gun: 0, ammo: 0 };

  // Held & Active Powerups
  private heldItem: PowerUpType | null = null;
  private activeBuffs: Partial<Record<ActiveBuffType, number>> = {};

  // Entities
  private nextId = 1;
  private player: PlayerState;
  private enemies: Enemy[] = [];
  private bullets: Bullet[] = [];
  private enemyBullets: EnemyBullet[] = [];
  private pickups: Pickup[] = [];
  private particles: Particle[] = [];
  private floatingTexts: FloatingText[] = [];
  private merchantOffers: MerchantOffer[] = [];
  private merchantAnim = 0;
  private merchantEntryTimer = 0;

  // Juice & Camera
  private hitstopTimer = 0;
  private shakeTrauma = 0;
  private screenFlashAlpha = 0;
  private screenFlashColor = '#ffffff';
  private damageFlashAlpha = 0;

  // Input state
  private keys = new Set<string>();
  private mousePos = { x: ARENA_SIZE / 2, y: ARENA_SIZE / 2 };
  private mouseDown = false;
  private mouseActive = false;

  // Touch virtual stick & direct canvas touch-to-aim inputs
  private touchMove = { x: 0, y: 0 };
  private touchAim = { x: 0, y: 0, active: false };
  private canvasTouchAim = {
    id: null as number | null,
    x: ARENA_SIZE / 2,
    y: ARENA_SIZE / 2,
    active: false,
  };
  private autoAimEnabled = false;
  private lastTouchInputTime = 0;

  // Bound event listeners for cleanup
  private boundKeyDown: (e: KeyboardEvent) => void;
  private boundKeyUp: (e: KeyboardEvent) => void;
  private boundBlur: () => void;
  private boundVisibility: () => void;
  private boundMouseMove: (e: MouseEvent) => void;
  private boundMouseDown: (e: MouseEvent) => void;
  private boundMouseUp: (e: MouseEvent) => void;
  private boundCanvasTouchStart: (e: TouchEvent) => void;
  private boundCanvasTouchMove: (e: TouchEvent) => void;
  private boundCanvasTouchEnd: (e: TouchEvent) => void;
  private boundContextMenu: (e: MouseEvent) => void;

  constructor(
    canvas: HTMLCanvasElement,
    onHudChange: (snapshot: HudSnapshot) => void,
    onAchievementUnlock?: (def: AchievementDef, save: AchievementSaveState) => void
  ) {
    this.canvas = canvas;
    this.canvas.width = ARENA_SIZE;
    this.canvas.height = ARENA_SIZE;
    this.ctx = canvas.getContext('2d')!;
    this.ctx.imageSmoothingEnabled = false;

    this.atlas = getSpriteAtlas();
    this.appearance = loadHeroAppearance();
    this.playerSprites = buildHeroSprites(this.appearance, 2);
    this.onHudChange = onHudChange;
    this.onAchievementUnlock = onAchievementUnlock;
    this.saveData = loadHighScoreData();
    this.achievementSave = loadAchievementSave();
    retroAudio.setMuted(this.saveData.muted);
    retroAudio.setBgmEnabled(this.saveData.bgmEnabled);

    this.mapCache = document.createElement('canvas');
    this.mapCache.width = ARENA_SIZE;
    this.mapCache.height = ARENA_SIZE;

    // Initialize particle pool (260 slots)
    for (let i = 0; i < 260; i++) {
      this.particles.push({
        active: false,
        x: 0,
        y: 0,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        size: 3,
        color: '#fff',
        life: 0,
        maxLife: 1,
        gravity: 0,
        kind: 'pixel',
      });
    }

    this.player = this.createInitialPlayer();
    this.loadStage(0, false);

    // Event bindings
    this.boundKeyDown = this.handleKeyDown.bind(this);
    this.boundKeyUp = this.handleKeyUp.bind(this);
    this.boundBlur = this.handleBlur.bind(this);
    this.boundVisibility = () => {
      if (document.hidden) {
        this.handleBlur();
        if (this.phase === 'PLAYING') {
          this.setPaused(true);
        }
      }
    };
    this.boundMouseMove = this.handleMouseMove.bind(this);
    this.boundMouseDown = this.handleMouseDown.bind(this);
    this.boundMouseUp = this.handleMouseUp.bind(this);
    this.boundCanvasTouchStart = this.handleCanvasTouchStart.bind(this);
    this.boundCanvasTouchMove = this.handleCanvasTouchMove.bind(this);
    this.boundCanvasTouchEnd = this.handleCanvasTouchEnd.bind(this);
    this.boundContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      if (this.phase === 'PLAYING') {
        this.useHeldItem();
      }
    };

    window.addEventListener('keydown', this.boundKeyDown);
    window.addEventListener('keyup', this.boundKeyUp);
    window.addEventListener('blur', this.boundBlur);
    document.addEventListener('visibilitychange', this.boundVisibility);
    canvas.addEventListener('mousemove', this.boundMouseMove);
    canvas.addEventListener('mousedown', this.boundMouseDown);
    window.addEventListener('mouseup', this.boundMouseUp);
    canvas.addEventListener('touchstart', this.boundCanvasTouchStart, { passive: false });
    window.addEventListener('touchmove', this.boundCanvasTouchMove, { passive: false });
    window.addEventListener('touchend', this.boundCanvasTouchEnd, { passive: false });
    window.addEventListener('touchcancel', this.boundCanvasTouchEnd, { passive: false });
    canvas.addEventListener('contextmenu', this.boundContextMenu);

    this.pushHudSnapshot();
    this.startLoop();
  }

  public destroy() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    retroAudio.stopBgm();
    window.removeEventListener('keydown', this.boundKeyDown);
    window.removeEventListener('keyup', this.boundKeyUp);
    window.removeEventListener('blur', this.boundBlur);
    document.removeEventListener('visibilitychange', this.boundVisibility);
    this.canvas.removeEventListener('mousemove', this.boundMouseMove);
    this.canvas.removeEventListener('mousedown', this.boundMouseDown);
    window.removeEventListener('mouseup', this.boundMouseUp);
    this.canvas.removeEventListener('touchstart', this.boundCanvasTouchStart);
    window.removeEventListener('touchmove', this.boundCanvasTouchMove);
    window.removeEventListener('touchend', this.boundCanvasTouchEnd);
    window.removeEventListener('touchcancel', this.boundCanvasTouchEnd);
    this.canvas.removeEventListener('contextmenu', this.boundContextMenu);
  }

  private createInitialPlayer(): PlayerState {
    return {
      x: ARENA_SIZE / 2,
      y: ARENA_SIZE / 2,
      vx: 0,
      vy: 0,
      radius: 10,
      aimX: 1,
      aimY: 0,
      facingX: 1,
      facingY: 0,
      walkTime: 0,
      shootCooldown: 0,
      invulnTimer: 1.0,
      dashTimer: 0,
      dashCooldown: 0,
      dashMaxCooldown: 1.15,
      dashDirX: 1,
      dashDirY: 0,
      dashBufferTimer: 0,
      recoilScaleX: 1,
      recoilScaleY: 1,
      smokeCloakTimer: 0,
      muzzleFlashTimer: 0,
      muzzleX: 0,
      muzzleY: 0,
    };
  }

  // --- PUBLIC ACTIONS ---

  public getAchievementState(): AchievementSaveState {
    return {
      ...this.achievementSave,
      unlocked: { ...this.achievementSave.unlocked },
    };
  }

  public setAppearance(appearance: HeroAppearance) {
    this.appearance = { ...appearance };
    this.playerSprites = buildHeroSprites(this.appearance, 2);
    saveHeroAppearance(this.appearance);
  }

  public startNewGame(difficulty?: DifficultyId, startStageIndex = 0) {
    retroAudio.unlock();
    if (difficulty) {
      this.difficulty = difficulty;
    }

    const maxUnlocked = Math.min(
      CAMPAIGN_STAGES.length - 1,
      Math.max(0, this.saveData.bestStageIndex)
    );
    const safeStart = Math.max(0, Math.min(maxUnlocked, startStageIndex));
    this.startedFromStageOne = safeStart === 0;

    // Fair checkpoint gear & coins when jumping straight to an unlocked later stage
    const checkpointLoadouts: Record<
      number,
      { boots: number; gun: number; ammo: number; coins: number; held?: PowerUpType }
    > = {
      0: { boots: 0, gun: 0, ammo: 0, coins: 0 },
      1: { boots: 0, gun: 0, ammo: 0, coins: 5 },
      2: { boots: 1, gun: 1, ammo: 0, coins: 6 },
      3: { boots: 1, gun: 1, ammo: 1, coins: 8 },
      4: { boots: 2, gun: 2, ammo: 1, coins: 10 },
      5: { boots: 2, gun: 2, ammo: 2, coins: 12 },
      6: { boots: 2, gun: 2, ammo: 2, coins: 15, held: 'sheriff_badge' },
    };
    const loadout = checkpointLoadouts[safeStart] ?? checkpointLoadouts[0];

    const trophyBonusCoins = getStartingBonusCoins(this.achievementSave);
    this.score = 0;
    this.coins =
      (this.difficulty === 'casual' ? 4 : 0) +
      trophyBonusCoins +
      loadout.coins;
    this.lives =
      this.difficulty === 'casual' ? 5 : this.difficulty === 'hardcore' ? 2 : 3;
    this.maxLives =
      this.difficulty === 'casual' ? 6 : this.difficulty === 'hardcore' ? 4 : 5;
    this.kills = 0;
    this.combo = 0;
    this.comboTimer = 0;
    this.isNewHighScore = false;
    this.upgrades = {
      boots: loadout.boots,
      gun: loadout.gun,
      ammo: loadout.ammo,
    };
    this.heldItem = loadout.held ?? null;
    this.activeBuffs = {};
    this.keys.clear();
    this.mouseDown = false;
    this.touchMove = { x: 0, y: 0 };
    this.touchAim = { x: 0, y: 0, active: false };
    this.canvasTouchAim.id = null;
    this.canvasTouchAim.active = false;
    this.player = this.createInitialPlayer();
    this.phase = 'PLAYING';
    this.loadStage(safeStart, true);

    if (safeStart > 0) {
      this.spawnFloatingText(
        this.player.x,
        this.player.y - 26,
        `关卡补给已装配!`,
        '#9be8ff',
        1.1
      );
    } else if (trophyBonusCoins > 0) {
      this.spawnFloatingText(
        this.player.x,
        this.player.y - 26,
        `奖杯庇佑 +${trophyBonusCoins}G`,
        '#ffd94a',
        1.1
      );
    }
    retroAudio.startBgm(Boolean(this.stageConfig.isBossStage));
    this.pushHudSnapshot();
  }

  public continueEndless() {
    retroAudio.unlock();
    this.phase = 'PLAYING';
    this.lives = Math.min(this.maxLives, this.lives + 1);
    this.loadStage(CAMPAIGN_STAGES.length, true);
    retroAudio.startBgm(false);
    this.pushHudSnapshot();
  }

  public returnToTitle() {
    retroAudio.stopBgm();
    this.phase = 'TITLE_MENU';
    this.keys.clear();
    this.mouseDown = false;
    this.touchMove = { x: 0, y: 0 };
    this.touchAim = { x: 0, y: 0, active: false };
    this.canvasTouchAim.id = null;
    this.canvasTouchAim.active = false;
    this.pushHudSnapshot();
  }

  public setPaused(paused: boolean) {
    if (paused && (this.phase === 'PLAYING' || this.phase === 'MERCHANT')) {
      this.phase = 'PAUSED';
      retroAudio.stopBgm();
      this.keys.clear();
      this.mouseDown = false;
      this.touchMove = { x: 0, y: 0 };
      this.touchAim = { x: 0, y: 0, active: false };
      this.canvasTouchAim.id = null;
      this.canvasTouchAim.active = false;
      this.pushHudSnapshot();
    } else if (!paused && this.phase === 'PAUSED') {
      this.phase = this.stageTimerDone && this.merchantOffers.length > 0 ? 'MERCHANT' : 'PLAYING';
      if (this.phase === 'PLAYING') {
        retroAudio.startBgm(Boolean(this.stageConfig.isBossStage));
      }
      this.pushHudSnapshot();
    }
  }

  public toggleMute(): boolean {
    const next = !this.saveData.muted;
    this.saveData.muted = next;
    retroAudio.setMuted(next);
    if (!next && this.phase === 'PLAYING' && this.saveData.bgmEnabled) {
      retroAudio.startBgm(Boolean(this.stageConfig.isBossStage));
    }
    saveHighScoreData(this.saveData);
    return next;
  }

  public toggleBgm(): boolean {
    const next = !this.saveData.bgmEnabled;
    this.saveData.bgmEnabled = next;
    retroAudio.setBgmEnabled(next);
    if (next && !this.saveData.muted && this.phase === 'PLAYING') {
      retroAudio.startBgm(Boolean(this.stageConfig.isBossStage));
    }
    saveHighScoreData(this.saveData);
    return next;
  }

  public getAudioPrefs() {
    return {
      muted: this.saveData.muted,
      bgmEnabled: this.saveData.bgmEnabled,
    };
  }

  public triggerDash() {
    if (this.phase !== 'PLAYING' && this.phase !== 'MERCHANT') return;
    this.player.dashBufferTimer = 0.14;
  }

  public useHeldItem() {
    if (this.phase !== 'PLAYING' || !this.heldItem) return;
    const item = this.heldItem;
    this.heldItem = null;
    this.activatePowerUp(item);
    this.pushHudSnapshot();
  }

  public buyMerchantOffer(offerId: string) {
    if (this.phase !== 'MERCHANT') return;
    const offer = this.merchantOffers.find((o) => o.id === offerId);
    if (!offer || offer.purchased) return;
    if (this.coins < offer.cost) {
      this.spawnFloatingText(offer.x, offer.y - 16, '金币不足!', '#ff6b6b', 1);
      retroAudio.playEnemyHit();
      return;
    }

    this.coins -= offer.cost;
    offer.purchased = true;
    retroAudio.playBuy();
    this.addShake(0.2);

    if (offer.type === 'boots') {
      this.upgrades.boots = Math.min(3, this.upgrades.boots + 1);
      this.spawnFloatingText(this.player.x, this.player.y - 20, `马靴 Lv.${this.upgrades.boots}!`, '#ffd94a', 1.15);
    } else if (offer.type === 'gun') {
      this.upgrades.gun = Math.min(3, this.upgrades.gun + 1);
      this.spawnFloatingText(this.player.x, this.player.y - 20, `射速 Lv.${this.upgrades.gun}!`, '#ffd94a', 1.15);
    } else if (offer.type === 'ammo') {
      this.upgrades.ammo = Math.min(3, this.upgrades.ammo + 1);
      this.spawnFloatingText(this.player.x, this.player.y - 20, `弹药 Lv.${this.upgrades.ammo}!`, '#ffd94a', 1.15);
    } else if (offer.type === 'life') {
      this.lives = Math.min(this.maxLives, this.lives + 1);
      this.spawnFloatingText(this.player.x, this.player.y - 20, '+1 红心!', '#ff6b8b', 1.15);
    }

    this.burstParticles(offer.x, offer.y, '#ffd94a', 14, 100);
    this.evaluateUpgradeAchievements();
    this.pushHudSnapshot();
  }

  public proceedNextStage() {
    if (this.phase !== 'MERCHANT') return;
    this.merchantOffers = [];
    this.phase = 'PLAYING';
    this.loadStage(this.stageIndex + 1, true);
    retroAudio.startBgm(Boolean(this.stageConfig.isBossStage));
    this.pushHudSnapshot();
  }

  public setTouchMove(x: number, y: number) {
    this.lastTouchInputTime = performance.now();
    this.mouseActive = false;
    this.mouseDown = false;
    this.touchMove.x = x;
    this.touchMove.y = y;
  }

  public setTouchAim(x: number, y: number, active: boolean) {
    this.lastTouchInputTime = performance.now();
    this.mouseActive = false;
    this.mouseDown = false;
    if (active) {
      retroAudio.unlock();
    }
    this.touchAim.x = x;
    this.touchAim.y = y;
    this.touchAim.active = active;
  }

  public setAutoAim(enabled: boolean) {
    this.autoAimEnabled = enabled;
  }

  // --- STAGE LOADING ---

  private loadStage(index: number, showBanner: boolean) {
    this.stageIndex = index;
    this.stageConfig = getStageConfig(index);
    this.stageElapsed = 0;
    this.stageTimerDone = false;
    this.spawnTimer = 0.7;
    this.enemies = [];
    this.bullets = [];
    this.enemyBullets = [];
    this.pickups = [];
    this.merchantOffers = [];

    // Update best stage record
    if (index > this.saveData.bestStageIndex) {
      this.saveData.bestStageIndex = index;
      this.saveData.bestStageCode = this.stageConfig.code;
      saveHighScoreData(this.saveData);
    }

    // Build tile grid
    this.tileGrid = [];
    for (let r = 0; r < GRID_SIZE; r++) {
      const rowStr = this.stageConfig.layout[r] ?? '................';
      const row: TileType[] = [];
      for (let c = 0; c < GRID_SIZE; c++) {
        row.push(charToTile(rowStr[c] ?? '.'));
      }
      this.tileGrid.push(row);
    }
    this.bakeStageMap();

    // Place player safely in center
    this.player.x = ARENA_SIZE / 2;
    this.player.y = ARENA_SIZE / 2;
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.invulnTimer = 1.25;
    this.player.dashTimer = 0;

    if (showBanner) {
      this.stageBannerText = `${this.stageConfig.code}  ${this.stageConfig.name}`;
      this.stageBannerTimer = 2.6;
    }

    // Spawn Boss on Boss Stage!
    if (this.stageConfig.isBossStage) {
      this.spawnBoss();
      retroAudio.playBossWarn();
      this.addShake(0.45);
    }
  }

  private bakeStageMap() {
    const ctx = this.mapCache.getContext('2d')!;
    ctx.imageSmoothingEnabled = false;
    const biomeTiles = this.atlas.tiles[this.stageConfig.biome];

    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        const tile = this.tileGrid[r][c];
        const variants = biomeTiles[tile];
        const variantIdx = (r * 7 + c * 13) % variants.length;
        ctx.drawImage(variants[variantIdx], c * TILE_SIZE, r * TILE_SIZE);
      }
    }

    // Subtle warm sun/shadow vignette border inside perimeter
    const grad = ctx.createRadialGradient(
      ARENA_SIZE / 2,
      ARENA_SIZE / 2,
      ARENA_SIZE * 0.34,
      ARENA_SIZE / 2,
      ARENA_SIZE / 2,
      ARENA_SIZE * 0.62
    );
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, 'rgba(18,10,6,0.22)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, ARENA_SIZE, ARENA_SIZE);
  }

  // --- INPUT HANDLERS ---

  private handleKeyDown(e: KeyboardEvent) {
    const code = e.code;
    if (
      [
        'ArrowUp',
        'ArrowDown',
        'ArrowLeft',
        'ArrowRight',
        'Space',
      ].includes(code)
    ) {
      e.preventDefault();
    }

    if (code === 'Escape' || code === 'KeyP') {
      if (this.phase === 'PLAYING' || this.phase === 'MERCHANT') {
        this.setPaused(true);
      } else if (this.phase === 'PAUSED') {
        this.setPaused(false);
      }
      return;
    }

    if (this.phase === 'MERCHANT' && code === 'Enter') {
      this.proceedNextStage();
      return;
    }

    if (this.phase !== 'PLAYING' && this.phase !== 'MERCHANT') return;

    if (!this.keys.has(code)) {
      if (code === 'Space' || code === 'ShiftLeft' || code === 'ShiftRight') {
        this.player.dashBufferTimer = 0.14;
      }
      if (code === 'KeyE' || code === 'KeyQ') {
        this.useHeldItem();
      }
    }

    this.keys.add(code);
  }

  private handleKeyUp(e: KeyboardEvent) {
    this.keys.delete(e.code);
  }

  private handleBlur() {
    this.keys.clear();
    this.mouseDown = false;
    this.touchMove = { x: 0, y: 0 };
    this.touchAim = { x: 0, y: 0, active: false };
    this.canvasTouchAim.id = null;
    this.canvasTouchAim.active = false;
  }

  private handleMouseMove(e: MouseEvent) {
    // Ignore delayed synthetic mouse events emitted by mobile browsers after touch
    if (performance.now() - this.lastTouchInputTime < 800) return;
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    this.mousePos.x = ((e.clientX - rect.left) / rect.width) * ARENA_SIZE;
    this.mousePos.y = ((e.clientY - rect.top) / rect.height) * ARENA_SIZE;
    this.mouseActive = true;
  }

  private handleMouseDown(e: MouseEvent) {
    if (performance.now() - this.lastTouchInputTime < 800) return;
    if (e.button === 0) {
      retroAudio.unlock();
      this.mouseDown = true;
      this.handleMouseMove(e);
    }
  }

  private handleMouseUp(e: MouseEvent) {
    if (performance.now() - this.lastTouchInputTime < 800) return;
    if (e.button === 0) {
      this.mouseDown = false;
    }
  }

  private updateCanvasTouchCoords(clientX: number, clientY: number) {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    this.canvasTouchAim.x = Math.max(
      0,
      Math.min(ARENA_SIZE, ((clientX - rect.left) / rect.width) * ARENA_SIZE)
    );
    this.canvasTouchAim.y = Math.max(
      0,
      Math.min(ARENA_SIZE, ((clientY - rect.top) / rect.height) * ARENA_SIZE)
    );
  }

  private handleCanvasTouchStart(e: TouchEvent) {
    this.lastTouchInputTime = performance.now();
    this.mouseActive = false;
    this.mouseDown = false;
    if (this.phase !== 'PLAYING') return;
    if (this.canvasTouchAim.id !== null) return;
    const t = e.changedTouches[0];
    if (!t) return;
    e.preventDefault();
    retroAudio.unlock();
    this.canvasTouchAim.id = t.identifier;
    this.canvasTouchAim.active = true;
    this.updateCanvasTouchCoords(t.clientX, t.clientY);
  }

  private handleCanvasTouchMove(e: TouchEvent) {
    if (this.canvasTouchAim.id === null) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];
      if (t.identifier === this.canvasTouchAim.id) {
        e.preventDefault();
        this.lastTouchInputTime = performance.now();
        this.updateCanvasTouchCoords(t.clientX, t.clientY);
        break;
      }
    }
  }

  private handleCanvasTouchEnd(e: TouchEvent) {
    if (this.canvasTouchAim.id === null) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];
      if (t.identifier === this.canvasTouchAim.id) {
        this.canvasTouchAim.id = null;
        this.canvasTouchAim.active = false;
        break;
      }
    }
  }

  // --- MAIN LOOP ---

  private startLoop() {
    this.lastTime = performance.now();
    const tick = (now: number) => {
      const rawDt = (now - this.lastTime) / 1000;
      this.lastTime = now;
      const dt = Math.min(Math.max(rawDt, 0), 0.05);

      this.update(dt);
      this.render();

      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private update(dt: number) {
    this.totalTime += dt;

    if (this.phase === 'TITLE_MENU' || this.phase === 'PAUSED' || this.phase === 'GAME_OVER' || this.phase === 'VICTORY') {
      return;
    }

    // Screen flashes & shake always decay smoothly
    this.shakeTrauma = Math.max(0, this.shakeTrauma - dt * 2.1);
    this.screenFlashAlpha = Math.max(0, this.screenFlashAlpha - dt * 2.4);
    this.damageFlashAlpha = Math.max(0, this.damageFlashAlpha - dt * 2.2);

    if (this.stageBannerTimer > 0) {
      this.stageBannerTimer -= dt;
      if (this.stageBannerTimer <= 0) {
        this.stageBannerText = null;
      }
    }

    // Brief hitstop freeze for weighty impact feel
    if (this.hitstopTimer > 0) {
      this.hitstopTimer -= dt;
      this.updateParticles(dt * 0.25);
      return;
    }

    // Combo decay
    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) {
        this.combo = 0;
      }
    }

    // Active buffs decay
    for (const key of Object.keys(this.activeBuffs) as ActiveBuffType[]) {
      const rem = this.activeBuffs[key];
      if (rem !== undefined) {
        const next = rem - dt;
        if (next <= 0) {
          delete this.activeBuffs[key];
        } else {
          this.activeBuffs[key] = next;
        }
      }
    }

    this.updatePlayer(dt);
    this.updateBullets(dt);
    this.updateEnemyBullets(dt);
    this.updateParticles(dt);
    this.updateFloatingTexts(dt);

    if (this.phase === 'PLAYING') {
      this.updateWaveSpawner(dt);
      this.updateEnemies(dt);
      this.updatePickups(dt);
      this.checkStageClear();
    } else if (this.phase === 'MERCHANT') {
      this.updateMerchantPhase(dt);
    }

    // Throttled HUD sync (~15Hz) so React stays completely crisp without frame hitching
    this.hudSyncTimer += dt;
    if (this.hudSyncTimer >= 0.065) {
      this.hudSyncTimer = 0;
      this.pushHudSnapshot();
    }
  }

  // --- PLAYER MOVEMENT, DASH & SHOOTING ---

  private updatePlayer(dt: number) {
    const p = this.player;

    // Spring squash & stretch recovery
    p.recoilScaleX += (1 - p.recoilScaleX) * Math.min(1, dt * 16);
    p.recoilScaleY += (1 - p.recoilScaleY) * Math.min(1, dt * 16);

    if (p.invulnTimer > 0) p.invulnTimer = Math.max(0, p.invulnTimer - dt);
    if (p.smokeCloakTimer > 0) p.smokeCloakTimer = Math.max(0, p.smokeCloakTimer - dt);
    if (p.muzzleFlashTimer > 0) p.muzzleFlashTimer = Math.max(0, p.muzzleFlashTimer - dt);
    if (p.shootCooldown > 0) p.shootCooldown = Math.max(0, p.shootCooldown - dt);
    if (p.dashBufferTimer > 0) p.dashBufferTimer = Math.max(0, p.dashBufferTimer - dt);

    p.dashMaxCooldown = Math.max(0.62, 1.15 - this.upgrades.boots * 0.16);
    if (p.dashCooldown > 0) {
      p.dashCooldown = Math.max(0, p.dashCooldown - dt);
    }

    // Gather movement input (WASD + Touch Move)
    let mx = this.touchMove.x;
    let my = this.touchMove.y;
    if (this.keys.has('KeyW')) my -= 1;
    if (this.keys.has('KeyS')) my += 1;
    if (this.keys.has('KeyA')) mx -= 1;
    if (this.keys.has('KeyD')) mx += 1;

    const mLen = Math.hypot(mx, my);
    if (mLen > 0.05) {
      mx /= mLen;
      my /= mLen;
      p.facingX = mx;
      p.facingY = my;
    }

    // Trigger Dash if buffered and ready
    if (p.dashBufferTimer > 0 && p.dashCooldown <= 0 && p.dashTimer <= 0) {
      p.dashBufferTimer = 0;
      p.dashTimer = 0.16;
      p.dashCooldown = p.dashMaxCooldown;
      p.invulnTimer = Math.max(p.invulnTimer, 0.25);
      p.dashDirX = mLen > 0.05 ? mx : p.aimX;
      p.dashDirY = mLen > 0.05 ? my : p.aimY;
      p.recoilScaleX = 1.28;
      p.recoilScaleY = 0.76;
      retroAudio.playDash();
      this.burstParticles(
        p.x,
        p.y + 8,
        TRAIL_COLORS[this.appearance.trailColor].dust,
        9,
        75
      );
    }

    // Base move speed (Boots + Coffee + Sheriff Badge)
    let moveSpeed = 132 + this.upgrades.boots * 18;
    if (this.activeBuffs.coffee) moveSpeed *= 1.38;
    if (this.activeBuffs.sheriff_badge) moveSpeed *= 1.24;

    if (p.dashTimer > 0) {
      p.dashTimer -= dt;
      const dashSpeed = 385 + this.upgrades.boots * 24;
      p.vx = p.dashDirX * dashSpeed;
      p.vy = p.dashDirY * dashSpeed;

      // Spawn ghost trail
      if (Math.random() < 0.78) {
        this.spawnParticle({
          x: p.x,
          y: p.y,
          z: 0,
          vx: 0,
          vy: 0,
          vz: 0,
          size: 16,
          color: TRAIL_COLORS[this.appearance.trailColor].ghost,
          life: 0.2,
          maxLife: 0.2,
          gravity: 0,
          kind: 'ghost',
        });
      }
    } else {
      p.vx = mx * moveSpeed;
      p.vy = my * moveSpeed;

      if (mLen > 0.05) {
        p.walkTime += dt * (moveSpeed / 120) * 8;
        // Occasional boot dust puff
        if (Math.random() < dt * (this.activeBuffs.coffee ? 18 : 8)) {
          this.spawnParticle({
            x: p.x + (Math.random() - 0.5) * 8,
            y: p.y + 10,
            z: 0,
            vx: -mx * 18 + (Math.random() - 0.5) * 14,
            vy: -my * 18 + (Math.random() - 0.5) * 14,
            vz: 18,
            size: this.activeBuffs.coffee ? 4 : 3,
            color: this.activeBuffs.coffee
              ? '#ffe38a'
              : TRAIL_COLORS[this.appearance.trailColor].dust,
            life: 0.28,
            maxLife: 0.28,
            gravity: 40,
            kind: 'pixel',
          });
        }
      } else {
        p.walkTime = 0;
      }
    }

    // Move with smooth corner sliding
    this.moveCircleWithCollision(p, p.vx * dt, p.vy * dt, false, true);

    // Shooting input: 8-way Arrow keys OR Right Touch Aim Stick OR Direct Canvas Touch OR Mouse
    if (this.phase === 'PLAYING') {
      let sx = 0;
      let sy = 0;
      let wantsShoot = false;

      if (this.keys.has('ArrowUp')) sy -= 1;
      if (this.keys.has('ArrowDown')) sy += 1;
      if (this.keys.has('ArrowLeft')) sx -= 1;
      if (this.keys.has('ArrowRight')) sx += 1;

      if (sx !== 0 || sy !== 0) {
        const len = Math.hypot(sx, sy);
        p.aimX = sx / len;
        p.aimY = sy / len;
        wantsShoot = true;
      } else if (this.touchAim.active) {
        wantsShoot = true;
        const len = Math.hypot(this.touchAim.x, this.touchAim.y);
        if (len > 0.08) {
          // Manual right-stick tilt immediately steers 360-degree aim
          p.aimX = this.touchAim.x / len;
          p.aimY = this.touchAim.y / len;
        } else if (this.autoAimEnabled) {
          const target = this.findNearestEnemy();
          if (target) {
            const dx = target.x - p.x;
            const dy = target.y - p.y;
            const dLen = Math.hypot(dx, dy);
            if (dLen > 1) {
              p.aimX = dx / dLen;
              p.aimY = dy / dLen;
            }
          }
        }
      } else if (this.canvasTouchAim.active) {
        const dx = this.canvasTouchAim.x - p.x;
        const dy = this.canvasTouchAim.y - p.y;
        const len = Math.hypot(dx, dy);
        if (len > 4) {
          p.aimX = dx / len;
          p.aimY = dy / len;
        }
        wantsShoot = true;
      } else if (this.mouseDown && this.mouseActive) {
        const dx = this.mousePos.x - p.x;
        const dy = this.mousePos.y - p.y;
        const len = Math.hypot(dx, dy);
        if (len > 1) {
          p.aimX = dx / len;
          p.aimY = dy / len;
        }
        wantsShoot = true;
      } else if (this.mouseActive) {
        const dx = this.mousePos.x - p.x;
        const dy = this.mousePos.y - p.y;
        const len = Math.hypot(dx, dy);
        if (len > 4) {
          p.aimX = dx / len;
          p.aimY = dy / len;
        }
      } else if (this.autoAimEnabled) {
        const target = this.findNearestEnemy();
        if (target) {
          const dx = target.x - p.x;
          const dy = target.y - p.y;
          const dLen = Math.hypot(dx, dy);
          if (dLen > 1) {
            p.aimX = dx / dLen;
            p.aimY = dy / dLen;
          }
        }
      }

      if (wantsShoot && p.shootCooldown <= 0 && p.dashTimer <= 0) {
        this.firePlayerWeapon();
      }
    }
  }

  private findNearestEnemy(): Enemy | null {
    let best: Enemy | null = null;
    let bestDistSq = Infinity;
    for (let i = 0; i < this.enemies.length; i++) {
      const e = this.enemies[i];
      if (e.hp <= 0) continue;
      const dx = e.x - this.player.x;
      const dy = e.y - this.player.y;
      const dSq = dx * dx + dy * dy;
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        best = e;
      }
    }
    return best;
  }

  private firePlayerWeapon() {
    const p = this.player;
    const baseCooldown = Math.max(0.145, 0.285 - this.upgrades.gun * 0.042);
    let cooldown = baseCooldown;
    if (this.activeBuffs.machine_gun) cooldown *= 0.45;
    if (this.activeBuffs.sheriff_badge) cooldown *= 0.62;
    if (this.activeBuffs.shotgun) cooldown *= 1.25;
    p.shootCooldown = Math.max(0.075, cooldown);

    const baseDamage = 1 + this.upgrades.ammo;
    const bulletSpeed = 390 + this.upgrades.gun * 20;
    const baseAngle = Math.atan2(p.aimY, p.aimX);

    const muzzleDist = 13;
    p.muzzleX = p.x + Math.cos(baseAngle) * muzzleDist;
    p.muzzleY = p.y + Math.sin(baseAngle) * muzzleDist;
    p.muzzleFlashTimer = 0.055;
    p.recoilScaleX = 0.9;
    p.recoilScaleY = 1.12;

    const bulletColor =
      this.upgrades.ammo >= 2
        ? '#ff8c38'
        : this.upgrades.ammo === 1
        ? '#ffe066'
        : '#fff4c2';

    const spawnShot = (
      angle: number,
      speedMult = 1,
      dmgMult = 1,
      life = 1.15,
      radius = 3.5
    ) => {
      this.bullets.push({
        x: p.x + Math.cos(angle) * 10,
        y: p.y + Math.sin(angle) * 10,
        vx: Math.cos(angle) * bulletSpeed * speedMult,
        vy: Math.sin(angle) * bulletSpeed * speedMult,
        radius,
        damage: Math.max(1, Math.round(baseDamage * dmgMult)),
        life,
        pierce: this.upgrades.ammo >= 3 ? 1 : 0,
        color: bulletColor,
        isHeavy: this.upgrades.ammo >= 2,
      });
    };

    if (this.activeBuffs.wagon_wheel) {
      // 8-way radial spray!
      for (let i = 0; i < 8; i++) {
        spawnShot(baseAngle + (i * Math.PI) / 4, 0.95, 1, 0.95, 3.5);
      }
      retroAudio.playShoot(true);
      this.addShake(0.11);
    } else if (this.activeBuffs.shotgun) {
      // 5-pellet heavy close-range spread
      for (let i = -2; i <= 2; i++) {
        const jitter = (Math.random() - 0.5) * 0.05;
        spawnShot(baseAngle + i * 0.13 + jitter, 0.95 + Math.random() * 0.1, 1, 0.55, 4);
      }
      retroAudio.playShotgun();
      this.addShake(0.18);
    } else if (this.activeBuffs.sheriff_badge) {
      // Iconic Sheriff Badge triple spread!
      spawnShot(baseAngle - 0.17, 1.05, 1, 1.2, 4);
      spawnShot(baseAngle, 1.08, 1, 1.2, 4.2);
      spawnShot(baseAngle + 0.17, 1.05, 1, 1.2, 4);
      retroAudio.playShoot(true);
      this.addShake(0.1);
    } else {
      const spread = this.activeBuffs.machine_gun ? (Math.random() - 0.5) * 0.1 : 0;
      spawnShot(baseAngle + spread, 1, 1, 1.2, this.upgrades.ammo >= 2 ? 4.2 : 3.5);
      retroAudio.playShoot(this.upgrades.ammo >= 2);
      this.addShake(0.055);
    }

    // Eject bouncing brass shell casing
    const shellAngle = baseAngle + Math.PI / 2 + (Math.random() - 0.5) * 0.5;
    this.spawnParticle({
      x: p.x,
      y: p.y,
      z: 6,
      vx: Math.cos(shellAngle) * (35 + Math.random() * 25),
      vy: Math.sin(shellAngle) * (35 + Math.random() * 25),
      vz: 55 + Math.random() * 25,
      size: 3,
      color: '#e8b948',
      life: 0.55,
      maxLife: 0.55,
      gravity: 240,
      kind: 'shell',
    });
  }

  // --- WAVE SPAWNER & ENEMIES ---

  private updateWaveSpawner(dt: number) {
    const cfg = this.stageConfig;

    if (!cfg.isBossStage) {
      if (!this.stageTimerDone) {
        this.stageElapsed += dt;
        if (this.stageElapsed >= cfg.duration) {
          this.stageElapsed = cfg.duration;
          this.stageTimerDone = true;
          this.spawnFloatingText(ARENA_SIZE / 2, 120, '清理残余怪物!', '#ffe366', 1.2);
        }
      }
    }

    if (this.stageTimerDone) return;
    if (this.enemies.length >= cfg.maxEnemies) return;

    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      const progress = cfg.duration > 0 ? Math.min(1, this.stageElapsed / cfg.duration) : 0.5;
      const interval =
        cfg.spawnIntervalStart +
        (cfg.spawnIntervalEnd - cfg.spawnIntervalStart) * progress;
      const diffIntervalMult =
        this.difficulty === 'casual'
          ? 1.16
          : this.difficulty === 'hardcore'
          ? 0.82
          : 1.0;
      this.spawnTimer = interval * diffIntervalMult * (0.85 + Math.random() * 0.3);

      // Final 20% rush spawns pairs occasionally
      const count = !cfg.isBossStage && progress > 0.72 && Math.random() < 0.38 ? 2 : 1;
      for (let i = 0; i < count; i++) {
        if (this.enemies.length < cfg.maxEnemies) {
          this.spawnRandomEnemy();
        }
      }
    }
  }

  private pickWeightedEnemy(): EnemyType {
    const weights = this.stageConfig.enemyWeights;
    const entries = Object.entries(weights) as [EnemyType, number][];
    const total = entries.reduce((sum, [, w]) => sum + w, 0);
    let r = Math.random() * total;
    for (const [type, w] of entries) {
      r -= w;
      if (r <= 0) return type;
    }
    return 'orc';
  }

  private getGateSpawnPos(): { x: number; y: number } {
    const side = Math.floor(Math.random() * 4);
    const offset = 216 + Math.random() * 80; // tiles 6..9
    if (side === 0) return { x: offset, y: 12 }; // North
    if (side === 1) return { x: offset, y: ARENA_SIZE - 12 }; // South
    if (side === 2) return { x: 12, y: offset }; // West
    return { x: ARENA_SIZE - 12, y: offset }; // East
  }

  private spawnRandomEnemy() {
    const type = this.pickWeightedEnemy();
    const pos = this.getGateSpawnPos();
    const endlessBonusHp = this.stageConfig.isEndless
      ? Math.floor((this.stageIndex - CAMPAIGN_STAGES.length + 1) / 2)
      : 0;

    const specs: Record<
      EnemyType,
      { hp: number; speed: number; radius: number; score: number; flying: boolean }
    > = {
      orc: { hp: 1 + endlessBonusHp, speed: 56, radius: 11, score: 100, flying: false },
      imp: { hp: 1 + endlessBonusHp, speed: 84, radius: 10, score: 150, flying: false },
      ogre: { hp: 3 + endlessBonusHp * 2, speed: 42, radius: 15, score: 300, flying: false },
      bat: { hp: 1 + endlessBonusHp, speed: 74, radius: 10, score: 175, flying: true },
      spitter: { hp: 2 + endlessBonusHp, speed: 46, radius: 11, score: 225, flying: false },
      mummy: { hp: 4 + endlessBonusHp * 2, speed: 44, radius: 12, score: 325, flying: false },
      charger: { hp: 2 + endlessBonusHp, speed: 62, radius: 11, score: 275, flying: false },
      boss: { hp: 120, speed: 58, radius: 21, score: 3500, flying: false },
    };

    const s = specs[type];
    const diffSpeedMult =
      this.difficulty === 'casual'
        ? 0.9
        : this.difficulty === 'hardcore'
        ? 1.12
        : 1.0;
    const stageSpeedMult = (1 + Math.min(0.4, this.stageIndex * 0.045)) * diffSpeedMult;

    this.enemies.push({
      id: this.nextId++,
      type,
      x: pos.x,
      y: pos.y,
      vx: 0,
      vy: 0,
      radius: s.radius,
      hp: s.hp,
      maxHp: s.hp,
      speed: s.speed * stageSpeedMult,
      scoreValue: s.score,
      flying: s.flying,
      animTime: Math.random() * 5,
      hitFlash: 0,
      knockVx: 0,
      knockVy: 0,
      stunTimer: 0,
      aiTimer: 1.4 + Math.random() * 1.4,
      aiState: 'chase',
      targetX: this.player.x,
      targetY: this.player.y,
      scaleX: 1,
      scaleY: 1,
    });
  }

  private spawnBoss() {
    this.enemies.push({
      id: this.nextId++,
      type: 'boss',
      x: ARENA_SIZE / 2,
      y: 96,
      vx: 0,
      vy: 0,
      radius: 21,
      hp: 125,
      maxHp: 125,
      speed: 58,
      scoreValue: 5000,
      flying: false,
      animTime: 0,
      hitFlash: 0,
      knockVx: 0,
      knockVy: 0,
      stunTimer: 0,
      aiTimer: 2.0,
      aiState: 'chase',
      targetX: ARENA_SIZE / 2,
      targetY: ARENA_SIZE / 2,
      bossPhase: 1,
      scaleX: 1,
      scaleY: 1,
    });
  }

  private updateEnemies(dt: number) {
    const p = this.player;
    const cloaked = p.smokeCloakTimer > 0;

    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      e.animTime += dt * 7;
      if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt);
      e.scaleX += (1 - e.scaleX) * Math.min(1, dt * 14);
      e.scaleY += (1 - e.scaleY) * Math.min(1, dt * 14);

      // Decay knockback
      e.knockVx *= Math.pow(0.001, dt);
      e.knockVy *= Math.pow(0.001, dt);

      if (e.stunTimer > 0) {
        e.stunTimer -= dt;
        this.moveCircleWithCollision(e, e.knockVx * dt, e.knockVy * dt, e.flying, false);
        continue;
      }

      const dx = (cloaked ? ARENA_SIZE / 2 : p.x) - e.x;
      const dy = (cloaked ? ARENA_SIZE / 2 : p.y) - e.y;
      const dist = Math.hypot(dx, dy) || 1;
      const dirX = dx / dist;
      const dirY = dy / dist;

      // Check if enemy is still entering from gate corridor
      const inOuterCorridor =
        e.x < TILE_SIZE + 8 ||
        e.x > ARENA_SIZE - TILE_SIZE - 8 ||
        e.y < TILE_SIZE + 8 ||
        e.y > ARENA_SIZE - TILE_SIZE - 8;

      if (inOuterCorridor) {
        const cx = ARENA_SIZE / 2 - e.x;
        const cy = ARENA_SIZE / 2 - e.y;
        const clen = Math.hypot(cx, cy) || 1;
        e.x += (cx / clen) * e.speed * 1.15 * dt;
        e.y += (cy / clen) * e.speed * 1.15 * dt;
        continue;
      }

      if (e.type === 'boss') {
        this.updateBossBehavior(e, dt, dx, dy, dist, dirX, dirY);
      } else if (e.type === 'spitter') {
        this.updateSpitterBehavior(e, dt, dist, dirX, dirY, cloaked);
      } else if (e.type === 'charger') {
        this.updateChargerBehavior(e, dt, dist, dirX, dirY, cloaked);
      } else {
        // Standard chaser (Orc, Imp, Ogre, Bat, Mummy)
        let vx = dirX * e.speed;
        let vy = dirY * e.speed;

        if (e.type === 'imp') {
          // Agile weave for imps
          const weave = Math.sin(e.animTime * 1.2) * 32;
          vx += -dirY * weave;
          vy += dirX * weave;
        }

        if (cloaked) {
          // Wander aimlessly when player used smoke bomb
          vx = Math.cos(e.animTime * 0.5 + e.id) * e.speed * 0.5;
          vy = Math.sin(e.animTime * 0.5 + e.id) * e.speed * 0.5;
        }

        const beforeX = e.x;
        const beforeY = e.y;
        this.moveCircleWithCollision(
          e,
          (vx + e.knockVx) * dt,
          (vy + e.knockVy) * dt,
          e.flying,
          false
        );

        // Simple obstacle slide-around steering for ground enemies
        if (!e.flying && Math.hypot(e.x - beforeX, e.y - beforeY) < e.speed * dt * 0.35) {
          const sideSign = e.id % 2 === 0 ? 1 : -1;
          this.moveCircleWithCollision(
            e,
            -dirY * sideSign * e.speed * 0.9 * dt,
            dirX * sideSign * e.speed * 0.9 * dt,
            false,
            false
          );
        }
      }

      // Soft enemy-to-enemy separation so hordes read clearly
      for (let j = i - 1; j >= 0; j--) {
        const other = this.enemies[j];
        if (other.flying !== e.flying) continue;
        const sdx = e.x - other.x;
        const sdy = e.y - other.y;
        const minD = e.radius + other.radius - 2;
        const dSq = sdx * sdx + sdy * sdy;
        if (dSq > 0.01 && dSq < minD * minD) {
          const d = Math.sqrt(dSq);
          const push = (minD - d) * 0.35;
          const nx = sdx / d;
          const ny = sdy / d;
          if (e.type !== 'boss') {
            this.moveCircleWithCollision(e, nx * push, ny * push, e.flying, false);
          }
          if (other.type !== 'boss') {
            this.moveCircleWithCollision(other, -nx * push, -ny * push, other.flying, false);
          }
        }
      }

      // Player contact damage
      if (!cloaked && p.invulnTimer <= 0) {
        const pd = Math.hypot(p.x - e.x, p.y - e.y);
        if (pd < p.radius + e.radius - 3) {
          this.damagePlayer();
        }
      }
    }
  }

  private updateSpitterBehavior(
    e: Enemy,
    dt: number,
    dist: number,
    dirX: number,
    dirY: number,
    cloaked: boolean
  ) {
    e.aiTimer -= dt;
    if (e.aiState === 'chase') {
      if (dist > 115 || cloaked) {
        this.moveCircleWithCollision(
          e,
          (dirX * e.speed + e.knockVx) * dt,
          (dirY * e.speed + e.knockVy) * dt,
          false,
          false
        );
      }
      if (!cloaked && e.aiTimer <= 0 && dist < 260) {
        e.aiState = 'windup';
        e.aiTimer = 0.55;
        e.targetX = this.player.x;
        e.targetY = this.player.y;
      }
    } else if (e.aiState === 'windup') {
      e.scaleX = 1.18;
      e.scaleY = 0.85;
      if (e.aiTimer <= 0) {
        // Fire thorn projectile
        const angle = Math.atan2(this.player.y - e.y, this.player.x - e.x);
        this.enemyBullets.push({
          x: e.x,
          y: e.y,
          vx: Math.cos(angle) * 165,
          vy: Math.sin(angle) * 165,
          radius: 4.5,
          life: 2.5,
          color: '#ff5277',
        });
        e.scaleX = 0.86;
        e.scaleY = 1.22;
        e.aiState = 'chase';
        e.aiTimer = 2.4 + Math.random() * 0.9;
      }
    }
  }

  private updateChargerBehavior(
    e: Enemy,
    dt: number,
    dist: number,
    dirX: number,
    dirY: number,
    cloaked: boolean
  ) {
    e.aiTimer -= dt;
    if (e.aiState === 'chase') {
      this.moveCircleWithCollision(
        e,
        (dirX * e.speed + e.knockVx) * dt,
        (dirY * e.speed + e.knockVy) * dt,
        false,
        false
      );
      if (!cloaked && e.aiTimer <= 0 && dist < 220) {
        e.aiState = 'windup';
        e.aiTimer = 0.58;
        e.targetX = dirX;
        e.targetY = dirY;
      }
    } else if (e.aiState === 'windup') {
      // Lock dash angle during early windup
      if (e.aiTimer > 0.2) {
        e.targetX = dirX;
        e.targetY = dirY;
      }
      e.scaleX = 0.85;
      e.scaleY = 1.2;
      if (e.aiTimer <= 0) {
        e.aiState = 'phase_dash';
        e.aiTimer = 0.42;
        retroAudio.playDash();
      }
    } else if (e.aiState === 'phase_dash') {
      const dashSpd = 250;
      this.moveCircleWithCollision(
        e,
        e.targetX * dashSpd * dt,
        e.targetY * dashSpd * dt,
        false,
        false
      );
      if (Math.random() < 0.6) {
        this.spawnParticle({
          x: e.x,
          y: e.y,
          z: 0,
          vx: 0,
          vy: 0,
          vz: 0,
          size: 5,
          color: '#ff365b',
          life: 0.2,
          maxLife: 0.2,
          gravity: 0,
          kind: 'pixel',
        });
      }
      if (e.aiTimer <= 0) {
        e.aiState = 'recover';
        e.aiTimer = 0.45;
      }
    } else {
      if (e.aiTimer <= 0) {
        e.aiState = 'chase';
        e.aiTimer = 2.0 + Math.random() * 0.9;
      }
    }
  }

  private updateBossBehavior(
    e: Enemy,
    dt: number,
    _dx: number,
    _dy: number,
    dist: number,
    dirX: number,
    dirY: number
  ) {
    const enraged = e.hp <= e.maxHp * 0.5;
    if (enraged && e.bossPhase === 1) {
      e.bossPhase = 2;
      retroAudio.playBossWarn();
      this.addShake(0.45);
      this.spawnFloatingText(e.x, e.y - 28, '狂暴阶段!', '#ff4d4d', 1.3);
      this.burstParticles(e.x, e.y, '#ff5938', 24, 150);
    }

    e.aiTimer -= dt;
    const spdMult = enraged ? 1.25 : 1;

    if (e.aiState === 'chase') {
      // Strafe and keep medium range
      const desired = dist < 130 ? -0.45 : 1;
      const vx = (dirX * desired - dirY * 0.35) * e.speed * spdMult;
      const vy = (dirY * desired + dirX * 0.35) * e.speed * spdMult;
      this.moveCircleWithCollision(e, vx * dt, vy * dt, false, true);

      if (e.aiTimer <= 0) {
        const roll = Math.random();
        if (roll < 0.42) {
          e.aiState = 'windup';
          e.aiTimer = enraged ? 0.5 : 0.65;
          e.targetX = 1; // Pattern 1: Fan Volley
        } else if (roll < 0.74) {
          e.aiState = 'windup';
          e.aiTimer = enraged ? 0.55 : 0.7;
          e.targetX = 2; // Pattern 2: TNT Barrels
        } else {
          e.aiState = 'windup';
          e.aiTimer = enraged ? 0.55 : 0.7;
          e.targetX = 3; // Pattern 3: Bull Rush
          e.targetY = Math.atan2(this.player.y - e.y, this.player.x - e.x);
        }
      }
    } else if (e.aiState === 'windup') {
      e.scaleX = 1.15;
      e.scaleY = 0.88;
      if (e.targetX === 3 && e.aiTimer > 0.22) {
        e.targetY = Math.atan2(this.player.y - e.y, this.player.x - e.x);
      }
      if (e.aiTimer <= 0) {
        if (e.targetX === 1) {
          // Fan Revolver Volley
          const base = Math.atan2(this.player.y - e.y, this.player.x - e.x);
          const count = enraged ? 7 : 5;
          const half = Math.floor(count / 2);
          for (let k = -half; k <= half; k++) {
            const ang = base + k * 0.19;
            this.enemyBullets.push({
              x: e.x,
              y: e.y,
              vx: Math.cos(ang) * (enraged ? 185 : 155),
              vy: Math.sin(ang) * (enraged ? 185 : 155),
              radius: 5,
              life: 3.0,
              color: '#ffaa33',
            });
          }
          retroAudio.playShotgun();
          this.addShake(0.2);
          e.aiState = 'recover';
          e.aiTimer = enraged ? 0.45 : 0.7;
        } else if (e.targetX === 2) {
          // TNT Barrels
          const barrels = enraged ? 3 : 2;
          for (let b = 0; b < barrels; b++) {
            const tx = 80 + Math.random() * (ARENA_SIZE - 160);
            const ty = 80 + Math.random() * (ARENA_SIZE - 160);
            const ang = Math.atan2(ty - e.y, tx - e.x);
            this.enemyBullets.push({
              x: e.x,
              y: e.y,
              vx: Math.cos(ang) * 95,
              vy: Math.sin(ang) * 95,
              radius: 8,
              life: 1.5,
              color: '#ff3b3b',
              isBarrel: true,
              explodeTimer: 1.1 + b * 0.25,
            });
          }
          retroAudio.playShoot(true);
          e.aiState = 'recover';
          e.aiTimer = enraged ? 0.5 : 0.75;
        } else {
          // Bull Rush!
          e.aiState = 'phase_dash';
          e.aiTimer = 0.55;
          retroAudio.playDash();
          this.addShake(0.18);
        }
      }
    } else if (e.aiState === 'phase_dash') {
      const rushSpd = enraged ? 285 : 240;
      const vx = Math.cos(e.targetY) * rushSpd;
      const vy = Math.sin(e.targetY) * rushSpd;
      this.moveCircleWithCollision(e, vx * dt, vy * dt, false, true);
      if (Math.random() < 0.7) {
        this.spawnParticle({
          x: e.x,
          y: e.y + 12,
          z: 0,
          vx: (Math.random() - 0.5) * 40,
          vy: (Math.random() - 0.5) * 40,
          vz: 20,
          size: 5,
          color: '#d99a62',
          life: 0.3,
          maxLife: 0.3,
          gravity: 50,
          kind: 'pixel',
        });
      }
      if (e.aiTimer <= 0) {
        e.aiState = 'recover';
        e.aiTimer = enraged ? 0.45 : 0.7;
      }
    } else {
      if (e.aiTimer <= 0) {
        e.aiState = 'chase';
        e.aiTimer = enraged ? 1.15 : 1.7;
      }
    }
  }

  // --- BULLETS & COLLISIONS ---

  private updateBullets(dt: number) {
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.life -= dt;

      if (
        b.life <= 0 ||
        b.x < 8 ||
        b.x > ARENA_SIZE - 8 ||
        b.y < 8 ||
        b.y > ARENA_SIZE - 8
      ) {
        this.bullets.splice(i, 1);
        continue;
      }

      // Tile hit check
      const tc = Math.floor(b.x / TILE_SIZE);
      const tr = Math.floor(b.y / TILE_SIZE);
      if (
        tr >= 0 &&
        tr < GRID_SIZE &&
        tc >= 0 &&
        tc < GRID_SIZE &&
        isSolidForBullet(this.tileGrid[tr][tc])
      ) {
        this.burstParticles(b.x, b.y, '#e3c898', 4, 65);
        this.bullets.splice(i, 1);
        continue;
      }

      // Enemy hit check
      let consumed = false;
      for (let j = this.enemies.length - 1; j >= 0; j--) {
        const e = this.enemies[j];
        const d = Math.hypot(b.x - e.x, b.y - e.y);
        if (d <= b.radius + e.radius) {
          this.damageEnemy(e, j, b.damage, b.vx, b.vy);
          if (b.pierce > 0) {
            b.pierce -= 1;
          } else {
            consumed = true;
            break;
          }
        }
      }

      if (consumed) {
        this.bullets.splice(i, 1);
      }
    }
  }

  private updateEnemyBullets(dt: number) {
    const p = this.player;
    for (let i = this.enemyBullets.length - 1; i >= 0; i--) {
      const eb = this.enemyBullets[i];

      if (eb.isBarrel && eb.explodeTimer !== undefined) {
        eb.explodeTimer -= dt;
        eb.x += eb.vx * dt;
        eb.y += eb.vy * dt;
        eb.vx *= Math.pow(0.25, dt);
        eb.vy *= Math.pow(0.25, dt);

        if (eb.explodeTimer <= 0) {
          // Detonate into 6-way fiery shrapnel!
          retroAudio.playEnemyKill(true);
          this.addShake(0.26);
          this.burstParticles(eb.x, eb.y, '#ff7729', 16, 130);
          this.spawnRing(eb.x, eb.y, '#ff9c38', 26);
          for (let k = 0; k < 6; k++) {
            const ang = (k * Math.PI) / 3;
            this.enemyBullets.push({
              x: eb.x,
              y: eb.y,
              vx: Math.cos(ang) * 145,
              vy: Math.sin(ang) * 145,
              radius: 4.5,
              life: 1.6,
              color: '#ff6629',
            });
          }
          this.enemyBullets.splice(i, 1);
          continue;
        }
      } else {
        eb.x += eb.vx * dt;
        eb.y += eb.vy * dt;
        eb.life -= dt;

        const tc = Math.floor(eb.x / TILE_SIZE);
        const tr = Math.floor(eb.y / TILE_SIZE);
        if (
          eb.life <= 0 ||
          tr < 0 ||
          tr >= GRID_SIZE ||
          tc < 0 ||
          tc >= GRID_SIZE ||
          isSolidForBullet(this.tileGrid[tr][tc])
        ) {
          this.burstParticles(eb.x, eb.y, eb.color, 4, 55);
          this.enemyBullets.splice(i, 1);
          continue;
        }
      }

      // Hit player?
      if (p.invulnTimer <= 0 && p.smokeCloakTimer <= 0) {
        if (Math.hypot(p.x - eb.x, p.y - eb.y) < p.radius + eb.radius - 2) {
          this.enemyBullets.splice(i, 1);
          this.damagePlayer();
        }
      }
    }
  }

  private damageEnemy(
    e: Enemy,
    index: number,
    damage: number,
    bvx: number,
    bvy: number
  ) {
    e.hp -= damage;
    e.hitFlash = 0.085;
    e.scaleX = 1.22;
    e.scaleY = 0.82;

    const bLen = Math.hypot(bvx, bvy) || 1;
    const knock = e.type === 'boss' ? 18 : e.type === 'ogre' || e.type === 'mummy' ? 55 : 115;
    e.knockVx = (bvx / bLen) * knock;
    e.knockVy = (bvy / bLen) * knock;

    if (e.hp > 0) {
      retroAudio.playEnemyHit();
      this.burstParticles(e.x, e.y, '#fff2c2', 4, 70);
      if (e.type === 'boss') {
        this.addShake(0.06);
      }
      return;
    }

    // Enemy defeated!
    this.enemies.splice(index, 1);
    this.kills += 1;
    this.combo += 1;
    this.comboTimer = 2.4;

    const comboMult = 1 + Math.min(2.0, Math.floor(this.combo / 5) * 0.25);
    const diffScoreMult =
      this.difficulty === 'hardcore'
        ? 1.5
        : this.difficulty === 'casual'
        ? 0.85
        : 1.0;
    const earnedScore = Math.round(e.scoreValue * comboMult * diffScoreMult);
    this.addScore(earnedScore);
    this.evaluateKillAchievements();

    const isHeavy = e.type === 'ogre' || e.type === 'mummy' || e.type === 'boss';
    retroAudio.playEnemyKill(isHeavy);

    const splatColors: Record<EnemyType, string> = {
      orc: '#66bd3e',
      imp: '#e63e4f',
      ogre: '#6e8ba3',
      bat: '#8450bf',
      spitter: '#52b85b',
      mummy: '#dfd2b0',
      charger: '#a46ee8',
      boss: '#ff6e36',
    };

    this.burstParticles(e.x, e.y, splatColors[e.type], isHeavy ? 18 : 10, isHeavy ? 140 : 95);
    this.spawnRing(e.x, e.y, splatColors[e.type], isHeavy ? 26 : 16);

    if (e.type === 'boss') {
      this.hitstopTimer = 0.075;
      this.addShake(0.75);
      this.screenFlashColor = '#fff4d4';
      this.screenFlashAlpha = 0.75;
      this.enemyBullets = [];
      this.enemies = []; // Clear minions on boss defeat
      this.spawnFloatingText(e.x, e.y - 16, `+${earnedScore}`, '#ffd94a', 1.5);
      this.triggerVictory();
      return;
    }

    if (isHeavy) {
      this.hitstopTimer = 0.04;
      this.addShake(0.24);
    } else {
      this.addShake(0.08);
    }

    if (this.combo > 0 && this.combo % 5 === 0) {
      this.spawnFloatingText(e.x, e.y - 12, `${this.combo} 连击!`, '#ffe066', 1.05);
    }

    this.maybeDropLoot(e);
  }

  private maybeDropLoot(e: Enemy) {
    const isElite = e.type === 'ogre' || e.type === 'mummy' || e.type === 'charger';
    const roll = Math.random();

    // Base drop rate (~27% normal, ~68% elites), boosted in Casual mode
    const baseDrop = isElite ? 0.68 : 0.27;
    const dropChance =
      this.difficulty === 'casual' ? Math.min(0.88, baseDrop * 1.32) : baseDrop;
    if (roll > dropChance) return;

    const r2 = Math.random();
    let type: PowerUpType = 'coin';

    if (r2 < 0.44) {
      type = 'coin';
    } else if (r2 < 0.56) {
      type = 'coin_bag';
    } else if (r2 < 0.65) {
      type = 'coffee';
    } else if (r2 < 0.73) {
      type = 'machine_gun';
    } else if (r2 < 0.8) {
      type = 'wagon_wheel';
    } else if (r2 < 0.86) {
      type = 'shotgun';
    } else if (r2 < 0.91) {
      type = 'sheriff_badge';
    } else if (r2 < 0.95) {
      type = 'smoke_bomb';
    } else if (r2 < 0.982) {
      type = 'nuke';
    } else {
      type = 'extra_life';
    }

    // Keep pickup inside walkable bounds
    const px = Math.min(ARENA_SIZE - TILE_SIZE - 16, Math.max(TILE_SIZE + 16, e.x));
    const py = Math.min(ARENA_SIZE - TILE_SIZE - 16, Math.max(TILE_SIZE + 16, e.y));

    this.pickups.push({
      id: this.nextId++,
      type,
      x: px,
      y: py,
      life: 11.5,
      maxLife: 11.5,
      bobOffset: Math.random() * Math.PI * 2,
    });
  }

  private updatePickups(dt: number) {
    const p = this.player;
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const pk = this.pickups[i];
      pk.life -= dt;
      if (pk.life <= 0) {
        this.pickups.splice(i, 1);
        continue;
      }

      // Gentle magnet pull for coins when player runs close
      const dx = p.x - pk.x;
      const dy = p.y - pk.y;
      const d = Math.hypot(dx, dy);
      if ((pk.type === 'coin' || pk.type === 'coin_bag') && d < 64 && d > 1) {
        pk.x += (dx / d) * 155 * dt;
        pk.y += (dy / d) * 155 * dt;
      }

      if (d < p.radius + 14) {
        this.collectPickup(pk);
        this.pickups.splice(i, 1);
      }
    }
  }

  private collectPickup(pk: Pickup) {
    if (pk.type === 'coin') {
      this.coins += 1;
      this.addScore(50);
      retroAudio.playCoin(false);
      this.spawnFloatingText(pk.x, pk.y - 8, '+1 金币', '#ffd94a', 0.9);
      this.burstParticles(pk.x, pk.y, '#ffd94a', 6, 65);
    } else if (pk.type === 'coin_bag') {
      this.coins += 5;
      this.addScore(250);
      retroAudio.playCoin(true);
      this.spawnFloatingText(pk.x, pk.y - 10, '+5 金币!', '#ffd94a', 1.1);
      this.burstParticles(pk.x, pk.y, '#ffd94a', 12, 95);
    } else if (pk.type === 'extra_life') {
      if (this.lives < this.maxLives) {
        this.lives += 1;
        this.spawnFloatingText(pk.x, pk.y - 10, '+1 生命!', '#ff6b8b', 1.15);
      } else {
        this.addScore(500);
        this.spawnFloatingText(pk.x, pk.y - 10, '+500 分!', '#ffd94a', 1.1);
      }
      retroAudio.playPowerup();
      this.burstParticles(pk.x, pk.y, '#ff6b8b', 12, 90);
    } else {
      // Tactical power-up: store in Held Item slot if empty, otherwise trigger immediately!
      if (!this.heldItem) {
        this.heldItem = pk.type;
        retroAudio.playPowerup();
        this.spawnFloatingText(
          pk.x,
          pk.y - 10,
          `${POWERUP_LABELS[pk.type]} [E]`,
          '#9be8ff',
          1.0
        );
      } else {
        this.activatePowerUp(pk.type);
      }
    }
    this.pushHudSnapshot();
  }

  private activatePowerUp(type: PowerUpType) {
    const p = this.player;
    if (type === 'nuke') {
      retroAudio.playNuke();
      this.hitstopTimer = 0.065;
      this.addShake(0.85);
      this.screenFlashColor = '#fff6db';
      this.screenFlashAlpha = 0.9;
      this.spawnRing(p.x, p.y, '#ffaa33', 220);
      this.spawnFloatingText(p.x, p.y - 22, '清屏爆破!', '#ffaa33', 1.35);
      this.enemyBullets = [];

      // Destroy all normal enemies, deal heavy damage to boss
      for (let i = this.enemies.length - 1; i >= 0; i--) {
        const e = this.enemies[i];
        if (e.type === 'boss') {
          this.damageEnemy(e, i, 26, 0, -1);
        } else {
          this.damageEnemy(e, i, 999, e.x - p.x, e.y - p.y);
        }
      }
      return;
    }

    if (type === 'smoke_bomb') {
      retroAudio.playSmoke();
      this.activeBuffs.smoke_bomb = BUFF_DURATIONS.smoke_bomb;
      p.smokeCloakTimer = BUFF_DURATIONS.smoke_bomb;
      p.invulnTimer = Math.max(p.invulnTimer, 1.4);
      this.burstParticles(p.x, p.y, '#b699e6', 20, 120);
      this.spawnRing(p.x, p.y, '#b699e6', 90);
      this.spawnFloatingText(p.x, p.y - 18, '烟雾隐身!', '#d2b8ff', 1.15);
      for (const e of this.enemies) {
        if (e.type !== 'boss' && Math.hypot(e.x - p.x, e.y - p.y) < 120) {
          e.stunTimer = 2.0;
        }
      }
      return;
    }

    const buffKey = type as ActiveBuffType;
    if (BUFF_DURATIONS[buffKey]) {
      this.activeBuffs[buffKey] = BUFF_DURATIONS[buffKey];
      retroAudio.playPowerup();
      this.addShake(0.18);
      this.burstParticles(p.x, p.y, '#ffe066', 14, 110);
      this.spawnFloatingText(p.x, p.y - 18, `${POWERUP_LABELS[type]}!`, '#ffe066', 1.2);
    }
  }

  private damagePlayer() {
    const p = this.player;
    if (p.invulnTimer > 0) return;

    this.lives -= 1;
    this.combo = 0;
    this.comboTimer = 0;
    p.invulnTimer = 2.1;
    this.hitstopTimer = 0.06;
    this.addShake(0.6);
    this.damageFlashAlpha = 0.55;
    retroAudio.playPlayerHit();
    this.burstParticles(p.x, p.y, '#ff4d4d', 18, 130);
    this.spawnRing(p.x, p.y, '#ff4d4d', 44);
    this.spawnFloatingText(p.x, p.y - 18, '-1 生命', '#ff5959', 1.2);

    // Push nearby non-boss enemies back so player never gets stun-locked
    this.enemyBullets = [];
    for (const e of this.enemies) {
      if (e.type === 'boss') continue;
      const dx = e.x - p.x;
      const dy = e.y - p.y;
      const d = Math.hypot(dx, dy) || 1;
      if (d < 120) {
        e.knockVx = (dx / d) * 240;
        e.knockVy = (dy / d) * 240;
        e.stunTimer = 0.55;
      }
    }

    if (this.lives <= 0) {
      this.phase = 'GAME_OVER';
      retroAudio.stopBgm();
      retroAudio.playGameOver();
    }

    this.pushHudSnapshot();
  }

  // --- STAGE CLEAR & TRAVELING MERCHANT ---

  private checkStageClear() {
    if (this.stageConfig.isBossStage) return;
    if (!this.stageTimerDone) return;
    if (this.enemies.length > 0) return;

    // Stage cleared! Summon Traveling Merchant
    this.enemyBullets = [];
    this.pickups = [];
    this.coins += 2; // Clear bonus
    this.addScore(400);
    retroAudio.stopBgm();
    retroAudio.playStageClear();

    // Immediately unlock the next campaign stage on clear so player can select it anytime!
    const nextIdx = this.stageIndex + 1;
    if (nextIdx < CAMPAIGN_STAGES.length && nextIdx > this.saveData.bestStageIndex) {
      this.saveData.bestStageIndex = nextIdx;
      this.saveData.bestStageCode = CAMPAIGN_STAGES[nextIdx].code;
      saveHighScoreData(this.saveData);
    }

    this.phase = 'MERCHANT';
    this.merchantEntryTimer = 0;
    this.evaluateStageAchievements(this.stageIndex);
    this.buildMerchantOffers();
    this.stageBannerText = '旅商抵达 · 选择补给或从下方离开';
    this.stageBannerTimer = 3.2;
    this.pushHudSnapshot();
  }

  private buildMerchantOffers() {
    const offers: MerchantOffer[] = [];
    const slots = [
      { x: 164, y: 210 },
      { x: 256, y: 210 },
      { x: 348, y: 210 },
    ];

    const candidates: Omit<MerchantOffer, 'x' | 'y' | 'purchased'>[] = [];

    if (this.upgrades.boots < 3) {
      const nextLv = this.upgrades.boots + 1;
      candidates.push({
        id: 'boots',
        type: 'boots',
        label: `疾风马靴 Lv.${nextLv}`,
        description: '移速提升 & 冲刺冷却缩短',
        cost: 6 + this.upgrades.boots * 5,
        levelAfter: nextLv,
      });
    }
    if (this.upgrades.gun < 3) {
      const nextLv = this.upgrades.gun + 1;
      candidates.push({
        id: 'gun',
        type: 'gun',
        label: `精工左轮 Lv.${nextLv}`,
        description: '永久提升射击频率',
        cost: 8 + this.upgrades.gun * 6,
        levelAfter: nextLv,
      });
    }
    if (this.upgrades.ammo < 3) {
      const nextLv = this.upgrades.ammo + 1;
      candidates.push({
        id: 'ammo',
        type: 'ammo',
        label: `重型弹药 Lv.${nextLv}`,
        description:
          nextLv === 3 ? '伤害+1 且子弹可穿透目标' : '子弹基础伤害永久 +1',
        cost: 10 + this.upgrades.ammo * 7,
        levelAfter: nextLv,
      });
    }

    // If any slot is free (or player is hurt), offer Extra Life
    if (candidates.length < 3 || this.lives < 3) {
      candidates.push({
        id: 'life',
        type: 'life',
        label: '额外红心',
        description: '恢复 +1 点生命值',
        cost: 9,
      });
    }

    const selected = candidates.slice(0, 3);
    selected.forEach((item, idx) => {
      offers.push({
        ...item,
        x: slots[idx].x,
        y: slots[idx].y,
        purchased: false,
      });
    });

    this.merchantOffers = offers;
  }

  private updateMerchantPhase(dt: number) {
    this.merchantAnim += dt * 4;
    this.merchantEntryTimer = Math.min(1, this.merchantEntryTimer + dt * 2.2);

    const p = this.player;
    // Walk over offer pedestal to buy
    for (const offer of this.merchantOffers) {
      if (offer.purchased) continue;
      if (Math.hypot(p.x - offer.x, p.y - offer.y) < 22) {
        if (this.coins >= offer.cost) {
          this.buyMerchantOffer(offer.id);
        }
      }
    }

    // Walk into glowing south exit corridor to proceed to next stage
    if (p.y > ARENA_SIZE - TILE_SIZE - 20 && Math.abs(p.x - ARENA_SIZE / 2) < 56) {
      this.proceedNextStage();
    }
  }

  private triggerVictory() {
    this.evaluateStageAchievements(6);
    if (this.startedFromStageOne) {
      this.unlockAchievement('iron_journey');
    }
    this.phase = 'VICTORY';
    retroAudio.stopBgm();
    retroAudio.playVictory();
    this.pushHudSnapshot();
  }

  // --- ACHIEVEMENTS & REWARDS ---

  private unlockAchievement(id: string) {
    if (this.achievementSave.unlocked[id]) return;
    const def = ACHIEVEMENTS.find((a) => a.id === id);
    if (!def) return;

    this.achievementSave.unlocked[id] = Date.now();
    saveAchievementSave(this.achievementSave);

    // Grant concrete rewards immediately!
    if (def.reward.coins > 0) {
      this.coins += def.reward.coins;
    }
    if (def.reward.score > 0) {
      this.addScore(def.reward.score);
    }
    if (def.reward.extraLife) {
      this.lives = Math.min(this.maxLives, this.lives + 1);
    }

    // Audio & in-world golden trophy celebration
    retroAudio.playAchievement();
    this.burstParticles(this.player.x, this.player.y, '#ffd94a', 20, 130);
    this.spawnRing(this.player.x, this.player.y, '#ffd94a', 52);
    this.spawnFloatingText(
      this.player.x,
      this.player.y - 26,
      `成就解锁: ${def.title}!`,
      '#ffe366',
      1.2
    );

    this.onAchievementUnlock?.(def, this.getAchievementState());
    this.pushHudSnapshot();
  }

  private evaluateKillAchievements() {
    this.achievementSave.lifetimeKills += 1;
    if (this.combo > this.achievementSave.bestCombo) {
      this.achievementSave.bestCombo = this.combo;
    }
    saveAchievementSave(this.achievementSave);

    const total = this.achievementSave.lifetimeKills;
    if (total >= 10) this.unlockAchievement('first_blood');
    if (total >= 100) this.unlockAchievement('prairie_hunter');
    if (total >= 300) this.unlockAchievement('slayer_300');
    if (this.combo >= 20) this.unlockAchievement('combo_master');
  }

  private evaluateStageAchievements(clearedIdx: number) {
    if (clearedIdx > this.achievementSave.clearedStageIndex) {
      this.achievementSave.clearedStageIndex = clearedIdx;
      saveAchievementSave(this.achievementSave);
    }
    if (clearedIdx >= 1) this.unlockAchievement('clear_prairie');
    if (clearedIdx >= 3) this.unlockAchievement('clear_badlands');
    if (clearedIdx >= 5) this.unlockAchievement('clear_graveyard');
    if (clearedIdx >= 6) this.unlockAchievement('boss_slayer');
  }

  private evaluateUpgradeAchievements() {
    let changed = false;
    if (this.upgrades.boots > this.achievementSave.maxBootsSeen) {
      this.achievementSave.maxBootsSeen = this.upgrades.boots;
      changed = true;
    }
    if (this.upgrades.gun > this.achievementSave.maxGunSeen) {
      this.achievementSave.maxGunSeen = this.upgrades.gun;
      changed = true;
    }
    if (this.upgrades.ammo > this.achievementSave.maxAmmoSeen) {
      this.achievementSave.maxAmmoSeen = this.upgrades.ammo;
      changed = true;
    }
    if (changed) {
      saveAchievementSave(this.achievementSave);
    }

    if (this.upgrades.boots >= 3) this.unlockAchievement('max_boots');
    if (this.upgrades.gun >= 3) this.unlockAchievement('max_gun');
    if (this.upgrades.ammo >= 3) this.unlockAchievement('max_ammo');
    if (
      this.upgrades.boots >= 3 &&
      this.upgrades.gun >= 3 &&
      this.upgrades.ammo >= 3
    ) {
      this.unlockAchievement('all_maxed');
    }
  }

  // --- COLLISION HELPERS ---

  private moveCircleWithCollision(
    entity: { x: number; y: number; radius: number },
    dx: number,
    dy: number,
    flying: boolean,
    keepInsideArena: boolean
  ) {
    const r = entity.radius;
    const minBound = keepInsideArena ? TILE_SIZE + r : r;
    const maxBound = keepInsideArena ? ARENA_SIZE - TILE_SIZE - r : ARENA_SIZE - r;

    // Move X
    const nx = Math.min(maxBound, Math.max(minBound, entity.x + dx));
    if (!this.collidesTile(nx, entity.y, r, flying)) {
      entity.x = nx;
    }

    // Move Y
    const ny = Math.min(maxBound, Math.max(minBound, entity.y + dy));
    if (!this.collidesTile(entity.x, ny, r, flying)) {
      entity.y = ny;
    }
  }

  private collidesTile(x: number, y: number, r: number, flying: boolean): boolean {
    const left = Math.floor((x - r + 2) / TILE_SIZE);
    const right = Math.floor((x + r - 2) / TILE_SIZE);
    const top = Math.floor((y - r + 2) / TILE_SIZE);
    const bottom = Math.floor((y + r - 2) / TILE_SIZE);

    for (let row = top; row <= bottom; row++) {
      for (let col = left; col <= right; col++) {
        if (row < 0 || row >= GRID_SIZE || col < 0 || col >= GRID_SIZE) {
          return true;
        }
        const tile = this.tileGrid[row][col];
        if (flying) {
          if (isPerimeterBlocked(tile)) return true;
        } else {
          if (isSolidForGround(tile)) return true;
        }
      }
    }
    return false;
  }

  // --- SCORE, PARTICLES & FLOATING TEXT ---

  private addScore(points: number) {
    this.score += points;
    if (this.score > this.saveData.highScore) {
      this.saveData.highScore = this.score;
      this.isNewHighScore = true;
      saveHighScoreData(this.saveData);
    }
  }

  private addShake(amount: number) {
    this.shakeTrauma = Math.min(1, this.shakeTrauma + amount);
  }

  private spawnParticle(cfg: Omit<Particle, 'active'>) {
    for (let i = 0; i < this.particles.length; i++) {
      const pt = this.particles[i];
      if (!pt.active) {
        Object.assign(pt, cfg);
        pt.active = true;
        return;
      }
    }
  }

  private burstParticles(
    x: number,
    y: number,
    color: string,
    count: number,
    speed: number
  ) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = speed * (0.35 + Math.random() * 0.75);
      const life = 0.22 + Math.random() * 0.24;
      this.spawnParticle({
        x,
        y,
        z: 2,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        vz: 30 + Math.random() * 55,
        size: 3 + Math.floor(Math.random() * 3),
        color,
        life,
        maxLife: life,
        gravity: 160,
        kind: 'pixel',
      });
    }
  }

  private spawnRing(x: number, y: number, color: string, maxRadius: number) {
    this.spawnParticle({
      x,
      y,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      size: maxRadius,
      color,
      life: 0.26,
      maxLife: 0.26,
      gravity: 0,
      kind: 'ring',
    });
  }

  private updateParticles(dt: number) {
    for (let i = 0; i < this.particles.length; i++) {
      const pt = this.particles[i];
      if (!pt.active) continue;
      pt.life -= dt;
      if (pt.life <= 0) {
        pt.active = false;
        continue;
      }
      if (pt.kind === 'pixel' || pt.kind === 'shell') {
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vz -= pt.gravity * dt;
        pt.z += pt.vz * dt;
        if (pt.z < 0) {
          pt.z = 0;
          pt.vz = Math.abs(pt.vz) * 0.42;
          pt.vx *= 0.65;
          pt.vy *= 0.65;
        }
      }
    }
  }

  private spawnFloatingText(
    x: number,
    y: number,
    text: string,
    color: string,
    scale = 1
  ) {
    this.floatingTexts.push({
      x,
      y,
      vy: -26,
      text,
      color,
      life: 0.95,
      maxLife: 0.95,
      scale,
    });
  }

  private updateFloatingTexts(dt: number) {
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y += ft.vy * dt;
      ft.life -= dt;
      if (ft.life <= 0) {
        this.floatingTexts.splice(i, 1);
      }
    }
  }

  // --- RENDERING ---

  private render() {
    const ctx = this.ctx;
    ctx.imageSmoothingEnabled = false;
    ctx.save();

    // Decaying trauma camera shake
    if (this.shakeTrauma > 0.01) {
      const mag = this.shakeTrauma * this.shakeTrauma * 9;
      const sx = (Math.random() - 0.5) * 2 * mag;
      const sy = (Math.random() - 0.5) * 2 * mag;
      ctx.translate(Math.round(sx), Math.round(sy));
    }

    // 1. Static Arena Tilemap
    ctx.drawImage(this.mapCache, 0, 0);

    // 2. Merchant Rug, NPC & Exit Arrow during MERCHANT phase
    if (this.phase === 'MERCHANT') {
      this.renderMerchantScene(ctx);
    }

    // 3. Pickups
    this.renderPickups(ctx);

    // 4. Particles behind / ground level (shells, ghosts, rings)
    this.renderParticles(ctx, true);

    // 5. Telegraph indicators (Charger laser / Boss rush / TNT rings)
    this.renderTelegraphs(ctx);

    // 6. Enemies & Player depth-sorted by Y
    this.renderActors(ctx);

    // 7. Bullets & Enemy Bullets
    this.renderBullets(ctx);

    // 8. Top particles & Floating text
    this.renderParticles(ctx, false);
    this.renderFloatingTexts(ctx);

    // 9. Aim reticle when using mouse OR directional aim guide when using touch
    if (this.phase === 'PLAYING') {
      if (this.touchAim.active || this.canvasTouchAim.active) {
        this.renderTouchAimGuide(ctx);
      } else if (this.mouseActive) {
        this.renderCrosshair(ctx);
      }
    }

    // 10. Screen flashes (Nuke / Damage)
    if (this.screenFlashAlpha > 0.01) {
      ctx.fillStyle = this.screenFlashColor;
      ctx.globalAlpha = this.screenFlashAlpha;
      ctx.fillRect(0, 0, ARENA_SIZE, ARENA_SIZE);
      ctx.globalAlpha = 1;
    }

    if (this.damageFlashAlpha > 0.01) {
      const grad = ctx.createRadialGradient(
        ARENA_SIZE / 2,
        ARENA_SIZE / 2,
        ARENA_SIZE * 0.25,
        ARENA_SIZE / 2,
        ARENA_SIZE / 2,
        ARENA_SIZE * 0.58
      );
      grad.addColorStop(0, 'rgba(220, 38, 38, 0)');
      grad.addColorStop(1, `rgba(220, 38, 38, ${this.damageFlashAlpha})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, ARENA_SIZE, ARENA_SIZE);
    }

    ctx.restore();
  }

  private renderMerchantScene(ctx: CanvasRenderingContext2D) {
    const t = this.merchantEntryTimer;
    const rugY = 178;

    // Woven Western Merchant Carpet
    ctx.fillStyle = 'rgba(20, 10, 8, 0.35)';
    ctx.fillRect(122, rugY + 4, 268, 66);
    ctx.fillStyle = '#73262e';
    ctx.fillRect(124, rugY, 264, 64);
    ctx.strokeStyle = '#e0b04b';
    ctx.lineWidth = 3;
    ctx.strokeRect(128, rugY + 4, 256, 56);

    // Merchant NPC standing behind rug
    const frame = Math.floor(this.merchantAnim) % 2;
    const merchSprite = this.atlas.merchant[frame];
    const my = 100 + t * 52;
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(256, my + 14, 11, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.drawImage(merchSprite, Math.round(256 - 16), Math.round(my - 18));

    // Upgrade Pedestals
    for (const offer of this.merchantOffers) {
      if (offer.purchased) {
        ctx.fillStyle = 'rgba(255, 224, 102, 0.22)';
        ctx.font = 'bold 11px "Noto Sans SC", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('已购买', offer.x, offer.y + 4);
        continue;
      }

      const bob = Math.sin(this.totalTime * 4 + offer.x) * 2.5;
      const sprite = this.atlas.upgrades[offer.type];
      const canAfford = this.coins >= offer.cost;

      // Pedestal aura
      ctx.fillStyle = canAfford
        ? 'rgba(255, 217, 74, 0.22)'
        : 'rgba(20, 14, 12, 0.35)';
      ctx.beginPath();
      ctx.arc(offer.x, offer.y, 16, 0, Math.PI * 2);
      ctx.fill();

      ctx.drawImage(sprite, Math.round(offer.x - 12), Math.round(offer.y - 14 + bob));

      // Price tag directly below item
      ctx.font = 'bold 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#1a110a';
      ctx.fillText(`${offer.cost}G`, offer.x + 1, offer.y + 23);
      ctx.fillStyle = canAfford ? '#ffd94a' : '#ff7b7b';
      ctx.fillText(`${offer.cost}G`, offer.x, offer.y + 22);
    }

    // Glowing Southern Exit Arrow
    const arrowBob = Math.sin(this.totalTime * 6) * 4;
    ctx.save();
    ctx.translate(ARENA_SIZE / 2, ARENA_SIZE - 46 + arrowBob);
    ctx.fillStyle = '#ffe066';
    ctx.strokeStyle = '#1c120c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 14);
    ctx.lineTo(-14, -2);
    ctx.lineTo(-6, -2);
    ctx.lineTo(-6, -14);
    ctx.lineTo(6, -14);
    ctx.lineTo(6, -2);
    ctx.lineTo(14, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  private renderPickups(ctx: CanvasRenderingContext2D) {
    for (const pk of this.pickups) {
      // Blink smoothly when about to despawn
      if (pk.life < 2.5 && Math.floor(pk.life * 10) % 2 === 0) continue;

      const bob = Math.sin(this.totalTime * 5 + pk.bobOffset) * 2.5;
      const sprite = this.atlas.pickups[pk.type];

      ctx.fillStyle = 'rgba(20, 12, 8, 0.32)';
      ctx.beginPath();
      ctx.ellipse(pk.x, pk.y + 10, 8, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.drawImage(
        sprite,
        Math.round(pk.x - sprite.width / 2),
        Math.round(pk.y - sprite.height / 2 + bob)
      );
    }
  }

  private renderTelegraphs(ctx: CanvasRenderingContext2D) {
    for (const e of this.enemies) {
      if (e.aiState !== 'windup') continue;

      if (e.type === 'charger') {
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 54, 91, 0.72)';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(e.x, e.y);
        ctx.lineTo(e.x + e.targetX * 140, e.y + e.targetY * 140);
        ctx.stroke();
        ctx.restore();
      } else if (e.type === 'spitter') {
        ctx.strokeStyle = 'rgba(255, 82, 119, 0.85)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(e.x, e.y - 6, 10 + Math.sin(this.totalTime * 28) * 3, 0, Math.PI * 2);
        ctx.stroke();
      } else if (e.type === 'boss') {
        if (e.targetX === 3) {
          ctx.save();
          ctx.strokeStyle = 'rgba(255, 65, 54, 0.85)';
          ctx.lineWidth = 3;
          ctx.setLineDash([6, 4]);
          ctx.beginPath();
          ctx.moveTo(e.x, e.y);
          ctx.lineTo(
            e.x + Math.cos(e.targetY) * 180,
            e.y + Math.sin(e.targetY) * 180
          );
          ctx.stroke();
          ctx.restore();
        } else {
          ctx.strokeStyle = '#ffaa33';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(e.x, e.y, 26 + Math.sin(this.totalTime * 24) * 4, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    }

    // TNT Barrel explosion danger ring
    for (const eb of this.enemyBullets) {
      if (eb.isBarrel && eb.explodeTimer !== undefined) {
        const pulse = 1 - Math.min(1, eb.explodeTimer / 1.2);
        ctx.strokeStyle = `rgba(255, 64, 48, ${0.4 + pulse * 0.5})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(eb.x, eb.y, 12 + pulse * 18, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  }

  private renderActors(ctx: CanvasRenderingContext2D) {
    type DrawItem = { y: number; draw: () => void };
    const list: DrawItem[] = [];

    // Player draw entry
    list.push({
      y: this.player.y,
      draw: () => this.renderPlayer(ctx),
    });

    // Enemy draw entries
    for (const e of this.enemies) {
      list.push({
        y: e.y,
        draw: () => this.renderEnemy(ctx, e),
      });
    }

    list.sort((a, b) => a.y - b.y);
    for (const item of list) {
      item.draw();
    }
  }

  private renderPlayer(ctx: CanvasRenderingContext2D) {
    const p = this.player;

    // Blink during post-hit invulnerability (not during dash)
    if (p.invulnTimer > 0 && p.dashTimer <= 0 && Math.floor(this.totalTime * 18) % 2 === 0) {
      ctx.globalAlpha = 0.45;
    }
    if (p.smokeCloakTimer > 0) {
      ctx.globalAlpha = 0.52;
    }

    // Ground shadow
    ctx.fillStyle = 'rgba(20, 12, 8, 0.35)';
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 13, 10, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Subtle dash cooldown arc directly under boots when recharging
    if (p.dashCooldown > 0) {
      const ratio = 1 - p.dashCooldown / p.dashMaxCooldown;
      ctx.strokeStyle = 'rgba(255, 224, 102, 0.7)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(p.x, p.y + 13, 12, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
      ctx.stroke();
    }

    // Active Sheriff Badge golden aura
    if (this.activeBuffs.sheriff_badge) {
      ctx.strokeStyle = 'rgba(255, 217, 74, 0.75)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(p.x, p.y + 2, 16 + Math.sin(this.totalTime * 12) * 2, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Choose sprite frame
    let pair = this.playerSprites.idle;
    if (p.dashTimer > 0) {
      pair = this.playerSprites.dash;
    } else if (Math.hypot(p.vx, p.vy) > 10) {
      pair =
        Math.floor(p.walkTime) % 2 === 0
          ? this.playerSprites.walk1
          : this.playerSprites.walk2;
    }

    const sprite = p.dashTimer > 0 ? pair.normal : pair.normal;
    ctx.save();
    ctx.translate(Math.round(p.x), Math.round(p.y));
    const flipX = p.aimX < -0.15 ? -1 : 1;
    ctx.scale(flipX * p.recoilScaleX, p.recoilScaleY);
    ctx.drawImage(sprite, -sprite.width / 2, -sprite.height / 2);
    ctx.restore();

    // Muzzle flash star
    if (p.muzzleFlashTimer > 0) {
      ctx.fillStyle = '#fff5b8';
      ctx.beginPath();
      ctx.arc(p.muzzleX, p.muzzleY, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ff9c38';
      ctx.fillRect(p.muzzleX - 7, p.muzzleY - 1.5, 14, 3);
      ctx.fillRect(p.muzzleX - 1.5, p.muzzleY - 7, 3, 14);
    }

    ctx.globalAlpha = 1;
  }

  private renderEnemy(ctx: CanvasRenderingContext2D, e: Enemy) {
    const frames = this.atlas.enemies[e.type];
    const frameIdx = Math.floor(e.animTime) % 2;
    const pair = frames[frameIdx];
    const sprite = e.hitFlash > 0 ? pair.flash : pair.normal;

    const hoverY = e.flying ? Math.sin(this.totalTime * 9 + e.id) * 4 - 6 : 0;

    // Shadow
    ctx.fillStyle = 'rgba(18, 10, 8, 0.34)';
    ctx.beginPath();
    ctx.ellipse(
      e.x,
      e.y + (e.type === 'boss' ? 20 : e.type === 'ogre' ? 15 : 12),
      e.radius * 0.85,
      e.radius * 0.38,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();

    ctx.save();
    ctx.translate(Math.round(e.x), Math.round(e.y + hoverY));
    const flip = this.player.x < e.x ? -1 : 1;
    ctx.scale(flip * e.scaleX, e.scaleY);
    ctx.drawImage(sprite, -sprite.width / 2, -sprite.height / 2);
    ctx.restore();

    // Mini HP bar for multi-HP non-boss enemies once damaged
    if (e.type !== 'boss' && e.maxHp > 1 && e.hp < e.maxHp) {
      const bw = e.radius * 2;
      const bx = e.x - bw / 2;
      const by = e.y - sprite.height / 2 - 6;
      ctx.fillStyle = '#1c120c';
      ctx.fillRect(bx - 1, by - 1, bw + 2, 5);
      ctx.fillStyle = '#e63946';
      ctx.fillRect(bx, by, bw * Math.max(0, e.hp / e.maxHp), 3);
    }
  }

  private renderBullets(ctx: CanvasRenderingContext2D) {
    for (const b of this.bullets) {
      ctx.fillStyle = '#1c120c';
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius + 1.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(b.x - 1, b.y - 1, 2, 2);
    }

    for (const eb of this.enemyBullets) {
      if (eb.isBarrel) {
        // Draw TNT Barrel
        ctx.fillStyle = '#1c120c';
        ctx.fillRect(eb.x - 8, eb.y - 9, 16, 18);
        ctx.fillStyle = '#c42b2b';
        ctx.fillRect(eb.x - 6, eb.y - 7, 12, 14);
        ctx.fillStyle = '#ffd94a';
        ctx.fillRect(eb.x - 6, eb.y - 2, 12, 4);
        // Sparking fuse
        ctx.fillStyle = Math.floor(this.totalTime * 20) % 2 === 0 ? '#fff5b8' : '#ff7b29';
        ctx.fillRect(eb.x - 2, eb.y - 12, 4, 4);
      } else {
        ctx.fillStyle = '#1c120c';
        ctx.beginPath();
        ctx.arc(eb.x, eb.y, eb.radius + 1.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = eb.color;
        ctx.beginPath();
        ctx.arc(eb.x, eb.y, eb.radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#fff3d6';
        ctx.beginPath();
        ctx.arc(eb.x - 1, eb.y - 1, eb.radius * 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  private renderParticles(ctx: CanvasRenderingContext2D, groundLayer: boolean) {
    for (let i = 0; i < this.particles.length; i++) {
      const pt = this.particles[i];
      if (!pt.active) continue;
      const isGround = pt.kind === 'ring' || pt.kind === 'ghost' || pt.kind === 'shell';
      if (isGround !== groundLayer) continue;

      const alpha = Math.max(0, pt.life / pt.maxLife);
      ctx.globalAlpha = pt.kind === 'ghost' ? alpha * 0.4 : alpha;

      if (pt.kind === 'ring') {
        const radius = pt.size * (1 - alpha * 0.85);
        ctx.strokeStyle = pt.color;
        ctx.lineWidth = Math.max(1.5, 4 * alpha);
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, radius, 0, Math.PI * 2);
        ctx.stroke();
      } else if (pt.kind === 'ghost') {
        ctx.drawImage(
          this.playerSprites.dash.flash,
          Math.round(pt.x - 16),
          Math.round(pt.y - 16)
        );
      } else {
        ctx.fillStyle = pt.color;
        ctx.fillRect(
          Math.round(pt.x - pt.size / 2),
          Math.round(pt.y - pt.z - pt.size / 2),
          pt.size,
          pt.size
        );
      }
    }
    ctx.globalAlpha = 1;
  }

  private renderFloatingTexts(ctx: CanvasRenderingContext2D) {
    for (const ft of this.floatingTexts) {
      const alpha = Math.min(1, (ft.life / ft.maxLife) * 1.6);
      ctx.globalAlpha = alpha;
      ctx.font = `900 ${Math.round(12 * ft.scale)}px "Noto Sans SC", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#18100a';
      ctx.fillText(ft.text, Math.round(ft.x + 1), Math.round(ft.y + 1));
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, Math.round(ft.x), Math.round(ft.y));
    }
    ctx.globalAlpha = 1;
  }

  private renderCrosshair(ctx: CanvasRenderingContext2D) {
    const mx = Math.round(this.mousePos.x);
    const my = Math.round(this.mousePos.y);
    ctx.strokeStyle = 'rgba(255, 240, 180, 0.85)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(mx, my, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ffe066';
    ctx.fillRect(mx - 1, my - 1, 2, 2);
  }

  private renderTouchAimGuide(ctx: CanvasRenderingContext2D) {
    const p = this.player;
    const angle = Math.atan2(p.aimY, p.aimX);

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(angle);

    // Subtle glowing directional aim dots & arrow tip ahead of hero
    ctx.fillStyle = 'rgba(255, 224, 102, 0.82)';
    ctx.fillRect(19, -1.5, 4, 3);
    ctx.fillRect(27, -1.5, 4, 3);

    ctx.beginPath();
    ctx.moveTo(41, 0);
    ctx.lineTo(34, -4.5);
    ctx.lineTo(35.5, 0);
    ctx.lineTo(34, 4.5);
    ctx.closePath();
    ctx.fillStyle = '#ffd94a';
    ctx.fill();
    ctx.strokeStyle = 'rgba(28, 17, 9, 0.85)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();

    // If dragging directly on the arena canvas, show a crisp target ring under finger
    if (this.canvasTouchAim.active) {
      const tx = Math.round(this.canvasTouchAim.x);
      const ty = Math.round(this.canvasTouchAim.y);
      ctx.strokeStyle = 'rgba(255, 198, 92, 0.85)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(tx, ty, 9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#ffd94a';
      ctx.fillRect(tx - 1.5, ty - 1.5, 3, 3);
    }
  }

  // --- HUD SNAPSHOT ---

  private pushHudSnapshot() {
    const boss = this.enemies.find((e) => e.type === 'boss');
    const buffs: ActiveBuffSnapshot[] = [];
    for (const key of Object.keys(this.activeBuffs) as ActiveBuffType[]) {
      const rem = this.activeBuffs[key];
      if (rem && rem > 0) {
        buffs.push({
          type: key,
          label: POWERUP_LABELS[key],
          remaining: rem,
          duration: BUFF_DURATIONS[key],
        });
      }
    }

    const stageProgress = this.stageConfig.isBossStage
      ? boss
        ? 1 - boss.hp / boss.maxHp
        : 1
      : this.stageConfig.duration > 0
      ? Math.min(1, this.stageElapsed / this.stageConfig.duration)
      : 1;

    this.onHudChange({
      phase: this.phase,
      difficulty: this.difficulty,
      score: this.score,
      highScore: this.saveData.highScore,
      bestStageCode: this.saveData.bestStageCode,
      coins: this.coins,
      lives: Math.max(0, this.lives),
      maxLives: this.maxLives,
      kills: this.kills,
      combo: this.combo,
      stageIndex: this.stageIndex,
      stageCode: this.stageConfig.code,
      stageName: this.stageConfig.name,
      biome: this.stageConfig.biome,
      stageProgress,
      stageBannerText: this.stageBannerText,
      heldItem: this.heldItem,
      activeBuffs: buffs,
      dashReadyRatio:
        this.player.dashCooldown <= 0
          ? 1
          : Math.max(0, 1 - this.player.dashCooldown / this.player.dashMaxCooldown),
      upgrades: { ...this.upgrades },
      merchantOffers: this.merchantOffers.map((o) => ({ ...o })),
      bossActive: Boolean(boss),
      bossName: '黑帽杰克 · 荒野大盗首领',
      bossHp: boss ? Math.max(0, boss.hp) : 0,
      bossMaxHp: boss ? boss.maxHp : 125,
      isNewHighScore: this.isNewHighScore,
      isEndless: Boolean(this.stageConfig.isEndless),
      maxUnlockedStageIndex: Math.min(
        CAMPAIGN_STAGES.length - 1,
        Math.max(0, this.saveData.bestStageIndex)
      ),
      startedFromStageOne: this.startedFromStageOne,
      unlockedAchievementsCount: Object.keys(this.achievementSave.unlocked).length,
      totalAchievements: ACHIEVEMENTS.length,
    });
  }
}
