import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Sparkles,
  MapPin,
  Users,
  Factory,
  ShieldCheck,
  ThumbsUp,
  ArrowUpRight,
  Radar,
} from 'lucide-react';
import { CoCreationIdea, PageId } from '../types';
import { REGION_GAP_DATA } from '../data/mockData';
import { ParticleGlobe3D } from './ParticleGlobe3D';
import { GlowingWaveChart } from './GlowingWaveChart';
import { TiltGlassCard } from './TiltGlassCard';

interface HomeLandingProps {
  onNavigate: (page: PageId) => void;
  onStartDemoQuery: (presetKey: 'seal' | 'washer' | 'custom', customText?: string) => void;
  ideas: CoCreationIdea[];
}

export const HomeLanding: React.FC<HomeLandingProps> = ({
  onNavigate,
  onStartDemoQuery,
  ideas,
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
      {/* Row 1: Action-First Hero Command Bar (Real Users Immediately Know What To Do) */}
      <form onSubmit={handleSubmit}>
        <div className="glass-panel-strong rounded-3xl p-4 sm:p-5 transition-all focus-within:border-white/[0.24]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
            <div>
              <h1 className="font-display text-xl sm:text-2xl font-semibold text-[#F5F7FA] tracking-tight">
                穿透信息迷雾，还原真实功能需求
              </h1>
              <p className="text-xs text-[#8E98A8] mt-0.5">
                输入商品链接、评论片段或预算痛点，即刻完成评价脱水、TCO 全周期成本核算与区域履约路由
              </p>
            </div>
            <span className="hidden md:inline-flex items-center gap-1.5 text-[11px] font-mono-data text-[#8E98A8] shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
              0 竞价排序 · 中立核验
            </span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 p-1.5 rounded-2xl bg-[#080A0F]/80 border border-white/[0.1] focus-within:border-[#38BDF8]/50 transition-colors">
            <input
              type="text"
              value={heroInput}
              onChange={(e) => setHeroInput(e.target.value)}
              placeholder="粘贴淘宝/京东商品链接或评论，或描述你的使用场景与预算..."
              className="flex-1 px-3 py-2 text-sm bg-transparent focus:outline-none text-[#F5F7FA] placeholder:text-[#8E98A8]/65"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl btn-primary-crisp text-xs sm:text-sm shrink-0 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              生成决策报告
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 mt-3 text-xs">
            <span className="text-[#8E98A8] mr-1">热门查询：</span>
            <button
              type="button"
              onClick={() => onStartDemoQuery('seal')}
              className="px-3 py-1 rounded-full bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.08] text-[#F5F7FA]/85 transition-colors cursor-pointer"
            >
              小海豹抱枕值不值 ¥129？
            </button>
            <button
              type="button"
              onClick={() => onStartDemoQuery('washer')}
              className="px-3 py-1 rounded-full bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.08] text-[#F5F7FA]/85 transition-colors cursor-pointer"
            >
              寒区农村 ¥200 防冻洗衣方案
            </button>
            <button
              type="button"
              onClick={() =>
                onStartDemoQuery(
                  'custom',
                  '租房 15 平米小卧室，梅雨季衣服晾不干，想买 200-350 元静音除湿机，不要智商税半导体小盒子'
                )
              }
              className="px-3 py-1 rounded-full bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.08] text-[#F5F7FA]/85 transition-colors cursor-pointer"
            >
              租房小卧室静音除湿机避坑
            </button>
          </div>
        </div>
      </form>

      {/* Row 2: Bento Telemetry — Wave Chart + 3 Metrics | 3D Fibonacci Particle Globe */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        <div className="xl:col-span-7 flex flex-col gap-4 justify-between">
          <GlowingWaveChart />

          <div className="grid grid-cols-3 gap-3">
            <TiltGlassCard maxTilt={3.5} className="rounded-2xl p-4">
              <div className="text-[11px] text-[#8E98A8]">抽样假评水分剔除</div>
              <div className="font-mono-data text-xl sm:text-2xl font-bold text-[#F5F7FA] mt-1">
                47.2%
              </div>
              <div className="text-[10px] text-[#10B981] mt-0.5">语义脱水 · 证据可溯</div>
            </TiltGlassCard>
            <TiltGlassCard maxTilt={3.5} className="rounded-2xl p-4">
              <div className="text-[11px] text-[#8E98A8]">监测县域/乡镇</div>
              <div className="font-mono-data text-xl sm:text-2xl font-bold text-[#38BDF8] mt-1">
                128 个
              </div>
              <div className="text-[10px] text-[#8E98A8] mt-0.5">K-匿名 ≥50人聚合</div>
            </TiltGlassCard>
            <TiltGlassCard maxTilt={3.5} className="rounded-2xl p-4">
              <div className="text-[11px] text-[#8E98A8]">竞价推荐位占比</div>
              <div className="font-mono-data text-xl sm:text-2xl font-bold text-[#F5F7FA] mt-1">
                0.0%
              </div>
              <div className="text-[10px] text-[#8E98A8] mt-0.5">自然排序与商业分离</div>
            </TiltGlassCard>
          </div>
        </div>

        {/* 3D Rotating Fibonacci Particle Globe Showcase */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="xl:col-span-5"
        >
          <TiltGlassCard className="rounded-3xl p-5 h-full" maxTilt={4.5}>
            <div className="flex flex-col h-full justify-between">
              <div className="flex items-center justify-between text-[11px] text-[#8E98A8]">
                <span className="font-medium text-[#F5F7FA]">区域供需拓扑网络</span>
                <span className="font-mono-data text-[10px] text-[#38BDF8]">6,900+ 脱敏节点</span>
              </div>

              <div className="my-1 flex items-center justify-center">
                <ParticleGlobe3D size={215} />
              </div>

              <div className="flex items-center justify-between gap-2 pt-3 border-t border-white/[0.08]">
                <div className="text-[11px] text-[#8E98A8]">
                  将“本地买不到、运费倒挂”汇聚为可量化供给信号
                </div>
                <button
                  onClick={() => onNavigate('radar')}
                  className="px-3 py-1.5 rounded-xl bg-white/[0.07] hover:bg-[#F5F7FA] hover:text-[#0A0C10] text-[11px] font-medium text-[#F5F7FA] transition-colors cursor-pointer shrink-0 inline-flex items-center gap-1"
                >
                  缺口雷达
                  <ArrowUpRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          </TiltGlassCard>
        </motion.div>
      </div>

      {/* Row 3: Asymmetric Real-Content Showcase (Eliminates Generic 4-Column AI Slop Grid) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Left 7 Cols: Live Co-Creation Square Hot Topics */}
        <div className="xl:col-span-7 glass-panel-strong rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-semibold text-[#F5F7FA] flex items-center gap-2">
                <Users className="w-4 h-4 text-[#38BDF8]" />
                需求共创广场 · 热门接龙
              </h3>
              <p className="text-xs text-[#8E98A8] mt-0.5">
                买不到、被过度设计的功能痛点，由用户接龙砍掉冗余并推动产业带认领
              </p>
            </div>
            <button
              onClick={() => onNavigate('square')}
              className="text-xs font-medium text-[#8E98A8] hover:text-[#F5F7FA] inline-flex items-center gap-1 cursor-pointer shrink-0"
            >
              全部议题 <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {ideas.slice(0, 2).map((idea) => (
              <button
                key={idea.id}
                onClick={() => onNavigate('square')}
                className="w-full p-4 rounded-2xl bg-[#080A0F]/65 hover:bg-white/[0.05] border border-white/[0.08] hover:border-white/[0.16] text-left transition-all cursor-pointer group"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-2 text-[11px]">
                    <span className="px-2 py-0.5 rounded-md bg-white/[0.07] text-[#F5F7FA]">
                      {idea.category}
                    </span>
                    <span className="text-[#8E98A8] inline-flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-[#38BDF8]" />
                      {idea.regionTag}
                    </span>
                  </div>
                  <span className="font-mono-data text-xs text-[#38BDF8]">
                    {idea.targetPrice}
                  </span>
                </div>
                <div className="text-sm font-medium text-[#F5F7FA] group-hover:text-white leading-snug">
                  {idea.title}
                </div>
                <div className="mt-2.5 flex items-center justify-between text-[11px] text-[#8E98A8]">
                  <span className="text-[#10B981]">AI 评估：{idea.feasibility}</span>
                  <span className="font-mono-data inline-flex items-center gap-1 text-[#F5F7FA]/80">
                    <ThumbsUp className="w-3 h-3" /> {idea.votes} 人同需 · {idea.relays.length} 条接龙
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Right 5 Cols: Regional Fairness Alert Snapshot + B2B Supply Shortcut */}
        <div className="xl:col-span-5 glass-panel-strong rounded-3xl p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-semibold text-[#F5F7FA] flex items-center gap-2">
                <Radar className="w-4 h-4 text-[#F59E0B]" />
                重点县域缺口预警
              </h3>
              <button
                onClick={() => onNavigate('radar')}
                className="text-xs font-medium text-[#8E98A8] hover:text-[#F5F7FA] inline-flex items-center gap-1 cursor-pointer"
              >
                全图 <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-2.5">
              {REGION_GAP_DATA.slice(0, 3).map((reg) => (
                <button
                  key={reg.id}
                  onClick={() => onNavigate('radar')}
                  className="w-full p-3.5 rounded-2xl bg-[#080A0F]/65 hover:bg-white/[0.05] border border-white/[0.08] text-left transition-colors cursor-pointer flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#F5F7FA] truncate">
                      {reg.name}
                    </div>
                    <div className="text-[11px] text-[#8E98A8] truncate mt-0.5">
                      Top 缺口：{reg.topGaps[0]?.functionName}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-mono-data text-sm font-semibold text-[#F59E0B]">
                      {reg.fairnessScore}
                      <span className="text-[10px] text-[#8E98A8]">/100</span>
                    </div>
                    <div className="text-[10px] text-[#8E98A8]">公平指数</div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-white/[0.08] flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-[11px] text-[#8E98A8]">
              <ShieldCheck className="w-4 h-4 text-[#10B981] shrink-0" />
              <span>产业带工厂可脱敏认领缺口</span>
            </div>
            <button
              onClick={() => onNavigate('b2b')}
              className="px-3.5 py-1.5 rounded-xl bg-white/[0.07] hover:bg-[#F5F7FA] hover:text-[#0A0C10] text-xs font-medium text-[#F5F7FA] inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
            >
              <Factory className="w-3.5 h-3.5" />
              B 端看板
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
