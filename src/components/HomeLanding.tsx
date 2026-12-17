import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Sparkles,
  Filter,
  Scale,
  MapPin,
  Users,
  Factory,
  Cpu,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import { PageId } from '../types';
import { ParticleGlobe3D } from './ParticleGlobe3D';
import { GlowingWaveChart } from './GlowingWaveChart';
import { TiltGlassCard } from './TiltGlassCard';

interface HomeLandingProps {
  onNavigate: (page: PageId) => void;
  onStartDemoQuery: (presetKey: 'seal' | 'washer' | 'custom', customText?: string) => void;
}

export const HomeLanding: React.FC<HomeLandingProps> = ({
  onNavigate,
  onStartDemoQuery,
}) => {
  const [heroInput, setHeroInput] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!heroInput.trim()) {
      onStartDemoQuery('seal');
      return;
    }
    onStartDemoQuery('custom', heroInput.trim());
  };

  return (
    <div className="px-5 sm:px-7 py-6 pb-24 space-y-6">
      {/* Row 1: Reference-inspired Bento Top Row — Glowing Wave Chart + 3D Particle Globe + KPI Tiles */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        {/* Left: Wave Chart + Quick KPI Tiles */}
        <div className="xl:col-span-7 flex flex-col gap-4 justify-between">
          <GlowingWaveChart />

          <div className="grid grid-cols-3 gap-3">
            <TiltGlassCard maxTilt={4} className="rounded-2xl p-4">
              <div className="text-[11px] text-[#94A3B8]">平均剔除假评水分</div>
              <div className="font-mono-data text-xl sm:text-2xl font-bold text-[#818CF8] mt-1">
                47.2%
              </div>
              <div className="text-[10px] text-[#2DD4BF] mt-0.5">语义脱水 · 证据可溯</div>
            </TiltGlassCard>
            <TiltGlassCard maxTilt={4} className="rounded-2xl p-4">
              <div className="text-[11px] text-[#94A3B8]">区域缺口监测县域</div>
              <div className="font-mono-data text-xl sm:text-2xl font-bold text-[#38BDF8] mt-1">
                128 县
              </div>
              <div className="text-[10px] text-[#94A3B8] mt-0.5">K-匿名 ≥50人聚合</div>
            </TiltGlassCard>
            <TiltGlassCard maxTilt={4} className="rounded-2xl p-4">
              <div className="text-[11px] text-[#94A3B8]">竞价推荐位占比</div>
              <div className="font-mono-data text-xl sm:text-2xl font-bold text-[#2DD4BF] mt-1">
                0.0%
              </div>
              <div className="text-[10px] text-[#94A3B8] mt-0.5">严格中立 · 反焦虑</div>
            </TiltGlassCard>
          </div>
        </div>

        {/* Right: 3D Rotating Fibonacci Particle Globe Showcase */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45 }}
          className="xl:col-span-5"
        >
          <TiltGlassCard className="rounded-3xl p-5 h-full" maxTilt={5}>
            <div className="flex flex-col h-full justify-between">
              <div className="flex items-center justify-between text-[10px] font-mono-data text-[#94A3B8]">
                <span className="inline-flex items-center gap-1.5 text-[#2DD4BF]">
                  <Cpu className="w-3.5 h-3.5" /> 3D DEMAND MESH
                </span>
                <span>DEEPSEEK-V3 LIVE</span>
              </div>

              <div className="my-1 flex items-center justify-center">
                <ParticleGlobe3D size={215} />
              </div>

              <div className="flex items-center justify-between gap-2 pt-3 border-t border-white/[0.08]">
                <div>
                  <div className="text-xs font-semibold text-[#F8FAFC]">
                    城乡数字零售公平网络
                  </div>
                  <div className="text-[11px] text-[#94A3B8]">
                    6,900+ 脱敏供需节点实时联动
                  </div>
                </div>
                <button
                  onClick={() => onNavigate('radar')}
                  className="px-3 py-1.5 rounded-full bg-white/[0.08] hover:bg-[#6366F1] text-[11px] font-medium text-[#F8FAFC] transition-colors cursor-pointer shrink-0"
                >
                  看雷达 ↗
                </button>
              </div>
            </div>
          </TiltGlassCard>
        </motion.div>
      </div>

      {/* Row 2: Central Luminous AI Prompt Command Bar */}
      <form onSubmit={handleSubmit}>
        <div className="glass-panel-strong rounded-3xl p-3 transition-all focus-within:border-[#6366F1]/60 focus-within:shadow-[0_0_36px_rgba(99,102,241,0.22)]">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 px-2 py-1">
            <div className="flex-1">
              <div className="text-[11px] font-mono-data text-[#818CF8] mb-1">
                CLARIFY DECISION ENGINE · 穿透信息迷雾，还原真实功能需求
              </div>
              <input
                type="text"
                value={heroInput}
                onChange={(e) => setHeroInput(e.target.value)}
                placeholder="粘贴淘宝/京东商品链接或评论、输入想买的商品，或直接说出你的生活痛点..."
                className="w-full text-sm sm:text-base bg-transparent focus:outline-none text-[#F8FAFC] placeholder:text-[#F8FAFC]/38"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-[#6366F1] to-[#0EA5E9] hover:brightness-110 text-white text-xs sm:text-sm font-medium transition-all shadow-[0_0_24px_rgba(99,102,241,0.4)] shrink-0 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              DeepSeek 实时解码
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 px-2 pt-2.5 mt-2 border-t border-white/[0.08] text-xs">
            <span className="text-[#94A3B8] mr-1">热门查询：</span>
            <button
              type="button"
              onClick={() => onStartDemoQuery('seal')}
              className="px-3 py-1 rounded-full bg-white/[0.06] hover:bg-[#6366F1]/20 border border-white/[0.08] text-[#F8FAFC]/85 transition-all cursor-pointer"
            >
              小海豹抱枕值不值 ¥129？
            </button>
            <button
              type="button"
              onClick={() => onStartDemoQuery('washer')}
              className="px-3 py-1 rounded-full bg-white/[0.06] hover:bg-[#6366F1]/20 border border-white/[0.08] text-[#F8FAFC]/85 transition-all cursor-pointer"
            >
              寒区农村 ¥200 防冻洗衣方案
            </button>
          </div>
        </div>
      </form>

      {/* Row 3: Four-Step Closed-Loop 3D Tilt Glass Cards */}
      <div>
        <div className="flex items-center justify-between mb-3.5">
          <div>
            <span className="font-mono-data text-[10px] uppercase tracking-widest text-[#818CF8]">
              CLOSED-LOOP ARCHITECTURE
            </span>
            <h3 className="font-display text-lg font-semibold text-[#F8FAFC]">
              “消费决策 → 需求沉淀 → 公平供给”四维飞轮
            </h3>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {[
            {
              step: '01',
              title: 'AI 需求解码与口碑脱水',
              desc: '拆解核心功能与硬约束，自动识别 AI 模板评与返现水军，输出 3 秒结论卡与证据链。',
              icon: <Filter className="w-4.5 h-4.5 text-[#818CF8]" />,
              action: () => onStartDemoQuery('seal'),
              cta: '进入决策台',
            },
            {
              step: '02',
              title: 'TCO 平替与城乡履约路由',
              desc: '提供白牌平替、跨品类组合与电商防坑搜索词，识别乡镇运费倒挂与县域拼单路径。',
              icon: <Scale className="w-4.5 h-4.5 text-[#2DD4BF]" />,
              action: () => onStartDemoQuery('washer'),
              cta: '体验履约路由',
            },
            {
              step: '03',
              title: '“如果…就好了”共创广场',
              desc: '买不到或被过度设计时发起话题，群体接龙砍功能降成本，DeepSeek 推演 BOM 可行性。',
              icon: <Users className="w-4.5 h-4.5 text-[#38BDF8]" />,
              action: () => onNavigate('square'),
              cta: '逛共创广场',
            },
            {
              step: '04',
              title: '区域缺口雷达与 B 端认领',
              desc: '将分散的“买不到”脱敏聚合至区县雷达，输出消费公平指数，指引工厂 C2M 简化款。',
              icon: <MapPin className="w-4.5 h-4.5 text-[#F8FAFC]" />,
              action: () => onNavigate('radar'),
              cta: '打开缺口雷达',
            },
          ].map((card) => (
            <TiltGlassCard
              key={card.step}
              onClick={card.action}
              maxTilt={5}
              className="rounded-3xl p-5 cursor-pointer group"
            >
              <div className="h-full flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3.5">
                    <div className="w-9 h-9 rounded-2xl bg-white/[0.06] border border-white/[0.1] flex items-center justify-center">
                      {card.icon}
                    </div>
                    <span className="font-mono-data text-[10px] text-[#94A3B8]">
                      STEP {card.step}
                    </span>
                  </div>
                  <h4 className="font-display text-base font-semibold text-[#F8FAFC] mb-1.5">
                    {card.title}
                  </h4>
                  <p className="text-xs text-[#94A3B8] leading-relaxed">{card.desc}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-white/[0.08] flex items-center justify-between text-xs font-medium text-[#F8FAFC]/85 group-hover:text-[#38BDF8] transition-colors">
                  <span>{card.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </TiltGlassCard>
          ))}
        </div>
      </div>

      {/* Row 4: Compact Social Fairness & Neutrality Bar */}
      <div className="glass-panel rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-2xl bg-[#2DD4BF]/15 border border-[#2DD4BF]/30 text-[#2DD4BF] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="text-sm font-semibold text-[#F8FAFC] flex items-center gap-2">
              严格中立与区县脱敏治理公约
              <span className="inline-flex items-center gap-1 text-[10px] font-mono-data text-[#2DD4BF] bg-[#2DD4BF]/10 px-2 py-0.5 rounded-full">
                <CheckCircle2 className="w-3 h-3" /> VERIFIED
              </span>
            </div>
            <p className="text-xs text-[#94A3B8] mt-0.5">
              自然推荐与商业认领严格视觉隔离；B 端仅见区县级 ≥50 人聚合信号，绝不泄露个体轨迹。
            </p>
          </div>
        </div>
        <button
          onClick={() => onNavigate('b2b')}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full glass-pill hover:border-[#6366F1]/50 text-xs font-medium text-[#F8FAFC] shrink-0 cursor-pointer"
        >
          <Factory className="w-3.5 h-3.5 text-[#818CF8]" />
          查看 B 端供给看板
        </button>
      </div>
    </div>
  );
};
