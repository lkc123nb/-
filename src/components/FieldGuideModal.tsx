import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { getSpriteAtlas } from '../game/sprites';
import { EnemyType, PowerUpType, UpgradeType } from '../game/types';
import { PowerUpSvg, UpgradeSvg } from './Icons';

interface FieldGuideModalProps {
  open: boolean;
  onClose: () => void;
}

const POWERUP_GUIDE: { type: PowerUpType; name: string; desc: string }[] = [
  { type: 'coffee', name: '加速咖啡', desc: '大幅提升移动速度 12 秒，轻松风筝怪群。' },
  { type: 'machine_gun', name: '加特林机枪', desc: '射速翻倍连发 10 秒，瞬间压制敌潮。' },
  { type: 'wagon_wheel', name: '八方马车轮', desc: '同时向八个方向齐射 9 秒，突围利器。' },
  { type: 'sheriff_badge', name: '警长徽章', desc: '三发散射 + 射速与移速全面加强。' },
  { type: 'shotgun', name: '重型霰弹枪', desc: '5 弹片扇形重击，近距离爆发并击退怪物。' },
  { type: 'smoke_bomb', name: '烟雾弹', desc: '震晕周围敌人并进入隐身，安全脱离险境。' },
  { type: 'nuke', name: '清屏炸药', desc: '全屏爆破秒杀普通怪，对首领造成高额伤害。' },
];

const UPGRADE_GUIDE: { type: UpgradeType; name: string; desc: string }[] = [
  { type: 'boots', name: '疾风马靴', desc: '永久提升移速并缩短闪避冲刺冷却（最高 Lv.3）。' },
  { type: 'gun', name: '精工左轮', desc: '永久提升射击频率与弹速（最高 Lv.3）。' },
  { type: 'ammo', name: '重型弹药', desc: '每级伤害 +1，满级 Lv.3 子弹可穿透目标。' },
];

const MONSTER_GUIDE: {
  type: EnemyType;
  name: string;
  hp: string;
  trait: string;
}[] = [
  { type: 'orc', name: '绿皮兽人', hp: 'HP 1', trait: '草原最常见近战怪，成群结队逼近。' },
  { type: 'imp', name: '红魔小鬼', hp: 'HP 1', trait: '速度极快且会蛇皮走位，优先清理。' },
  { type: 'ogre', name: '重装食人魔', hp: 'HP 3', trait: '体型庞大抗击退，击败后高概率掉金币道具。' },
  { type: 'bat', name: '紫翼蝙蝠', hp: 'HP 1', trait: '无视岩石与河流，直接飞越障碍俯冲。' },
  { type: 'spitter', name: '吐刺仙人掌', hp: 'HP 2', trait: '蓄力红圈预警后发射远程荆棘弹。' },
  { type: 'mummy', name: '荒漠木乃伊', hp: 'HP 4', trait: '幽影墓地重甲肉盾，建议升满弹药再快速击杀。' },
  { type: 'charger', name: '冲锋幽灵', hp: 'HP 2', trait: '拉出红线锁定方向后高速突刺，用冲刺躲避。' },
  { type: 'boss', name: '黑帽杰克 (首领)', hp: 'HP 125', trait: '三幕终极 Boss，拥有左轮齐射、炸药桶与狂牛冲锋。' },
];

export function FieldGuideModal({ open, onClose }: FieldGuideModalProps) {
  const [tab, setTab] = useState<'items' | 'monsters'>('items');
  const [spriteUrls, setSpriteUrls] = useState<Partial<Record<EnemyType, string>>>({});

  useEffect(() => {
    if (!open) return;
    const atlas = getSpriteAtlas();
    const urls: Partial<Record<EnemyType, string>> = {};
    (Object.keys(atlas.enemies) as EnemyType[]).forEach((key) => {
      urls[key] = atlas.enemies[key][0].normal.toDataURL();
    });
    setSpriteUrls(urls);
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#120b08]/82 px-4 py-6"
      role="dialog"
      aria-modal="true"
      aria-label="荒野图鉴"
    >
      <div className="w-full max-w-xl max-h-[86vh] flex flex-col rounded-xl bg-[#241811] border-2 border-[#b58441] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#4a3222] shrink-0">
          <div className="flex items-center gap-4">
            <h2 className="text-lg font-black text-[#ffebb8] tracking-wide">
              荒野图鉴
            </h2>
            <div className="flex items-center gap-1 p-1 rounded-lg bg-[#18100b] border border-[#4a3222]">
              <button
                type="button"
                onClick={() => setTab('items')}
                className={`px-3 py-1 rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  tab === 'items'
                    ? 'bg-[#d98c2b] text-[#1a0f08]'
                    : 'text-[#cbb291] hover:text-[#fff0d4]'
                }`}
              >
                道具与升级
              </button>
              <button
                type="button"
                onClick={() => setTab('monsters')}
                className={`px-3 py-1 rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  tab === 'monsters'
                    ? 'bg-[#d98c2b] text-[#1a0f08]'
                    : 'text-[#cbb291] hover:text-[#fff0d4]'
                }`}
              >
                怪物档案
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="关闭图鉴"
            className="w-9 h-9 inline-flex items-center justify-center rounded-md bg-[#332217] hover:bg-[#452e20] text-[#f2dfc0] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {tab === 'items' ? (
            <>
              <div>
                <h3 className="text-xs font-bold text-[#d4aa6a] mb-2.5">
                  战斗掉落道具（拾取后存入储备槽，按 E 或右键触发）
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {POWERUP_GUIDE.map((item) => (
                    <div
                      key={item.type}
                      className="flex items-start gap-3 p-2.5 rounded-lg bg-[#1c120c] border border-[#453021]"
                    >
                      <div className="w-9 h-9 rounded bg-[#291b12] border border-[#5c3e2a] flex items-center justify-center shrink-0">
                        <PowerUpSvg type={item.type} className="w-6 h-6" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-[#f7e7c8]">
                          {item.name}
                        </div>
                        <p className="text-xs text-[#bfa586] leading-relaxed mt-0.5">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold text-[#d4aa6a] mb-2.5">
                  关间旅商永久升级（消耗金币购买）
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {UPGRADE_GUIDE.map((u) => (
                    <div
                      key={u.type}
                      className="p-3 rounded-lg bg-[#1c120c] border border-[#453021]"
                    >
                      <div className="flex items-center gap-2 mb-1.5">
                        <UpgradeSvg type={u.type} className="w-5 h-5 shrink-0" />
                        <span className="text-sm font-bold text-[#f7e7c8]">
                          {u.name}
                        </span>
                      </div>
                      <p className="text-xs text-[#bfa586] leading-relaxed">
                        {u.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {MONSTER_GUIDE.map((m) => (
                <div
                  key={m.type}
                  className="flex items-start gap-3 p-3 rounded-lg bg-[#1c120c] border border-[#453021]"
                >
                  <div className="w-12 h-12 rounded bg-[#291b12] border border-[#5c3e2a] flex items-center justify-center shrink-0">
                    {spriteUrls[m.type] && (
                      <img
                        src={spriteUrls[m.type]}
                        alt={m.name}
                        className="pixel-canvas w-10 h-10 object-contain"
                      />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-2">
                      <span className="text-sm font-bold text-[#f7e7c8]">
                        {m.name}
                      </span>
                      <span className="font-mono-num text-xs text-[#f5c542]">
                        {m.hp}
                      </span>
                    </div>
                    <p className="text-xs text-[#bfa586] leading-relaxed mt-1">
                      {m.trait}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
