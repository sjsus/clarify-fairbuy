import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ShieldCheck,
  ArrowRight,
  MapPin,
  TrendingUp,
  Factory,
  AlertCircle,
} from 'lucide-react';
import { REGION_GAP_DATA } from '../data/mockData';
import { PageId } from '../types';

interface RegionalRadarProps {
  extraSignalsCount: number;
  onNavigate: (page: PageId) => void;
}

export const RegionalRadar: React.FC<RegionalRadarProps> = ({
  extraSignalsCount,
  onNavigate,
}) => {
  const [selectedId, setSelectedId] = useState<string>(REGION_GAP_DATA[0].id);
  const activeRegion =
    REGION_GAP_DATA.find((r) => r.id === selectedId) || REGION_GAP_DATA[0];

  const totalSignals =
    REGION_GAP_DATA.reduce((sum, r) => sum + r.unmetSignals30d, 0) + extraSignalsCount;

  return (
    <div className="text-[#F5F7FA] pb-24">
      <div className="px-5 sm:px-7 pt-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-7">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#F5F7FA]">
              区域供需缺口雷达与消费公平指数
            </h1>
            <p className="text-xs sm:text-sm text-[#8E98A8] mt-1.5 max-w-2xl">
              自动捕获 C 端“不包邮、运费倒挂、缺低价简化款、线下无现货”信号，经 K-匿名脱敏聚合（单点 ≥ 50 人方展示）呈现城乡供给差距。
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="px-4 py-2.5 rounded-2xl glass-panel">
              <div className="text-[11px] text-[#8E98A8]">近 30 天捕获缺口信号</div>
              <div className="font-mono-data text-lg font-semibold text-[#38BDF8]">
                {totalSignals.toLocaleString()}
              </div>
            </div>
            <div className="px-4 py-2.5 rounded-2xl glass-panel">
              <div className="text-[11px] text-[#8E98A8]">监测重点县域/乡镇</div>
              <div className="font-mono-data text-lg font-semibold text-[#F5F7FA]">
                128 个
              </div>
            </div>
            <button
              onClick={() => onNavigate('b2b')}
              className="px-5 py-3 rounded-2xl btn-primary-crisp text-xs inline-flex items-center gap-2 cursor-pointer"
            >
              <Factory className="w-4 h-4" />
              去 B 端认领缺口
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Main Split Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Interactive High-Craft China Geographic Radar Map */}
          <div className="lg:col-span-7 glass-panel-strong rounded-3xl p-6 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-base font-semibold text-[#F5F7FA]">
                  全国重点县域供需缺口分布图
                </h2>
                <p className="text-xs text-[#8E98A8] mt-0.5">
                  点击脉冲节点或下方地区标签，切换查看区域归因与一线对照
                </p>
              </div>
              <div className="flex items-center gap-3 text-[11px] font-mono-data text-[#8E98A8]">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#F59E0B]" /> 高缺口
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#10B981]" /> 较均衡
                </span>
              </div>
            </div>

            {/* SVG Interactive Map Canvas */}
            <div className="relative w-full aspect-[16/10] rounded-2xl bg-[#080A0F] border border-white/[0.08] overflow-hidden">
              <svg
                viewBox="0 0 100 84"
                className="w-full h-full"
                aria-label="中国区域供需缺口交互雷达图"
              >
                <defs>
                  <pattern
                    id="radarGrid"
                    width="8"
                    height="8"
                    patternUnits="userSpaceOnUse"
                  >
                    <path
                      d="M 8 0 L 0 0 0 8"
                      fill="none"
                      stroke="rgba(255,255,255,0.035)"
                      strokeWidth="0.22"
                    />
                  </pattern>
                  <radialGradient id="heatHigh" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
                  </radialGradient>
                  <radialGradient id="heatMid" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#10B981" stopOpacity="0.38" />
                    <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
                  </radialGradient>
                </defs>
                <rect width="100" height="84" fill="url(#radarGrid)" />

                {/* Subtle Latitude / Longitude Reference Crosshair */}
                <line x1="0" y1="45" x2="100" y2="45" stroke="rgba(255,255,255,0.05)" strokeWidth="0.2" strokeDasharray="1 2" />
                <line x1="56" y1="0" x2="56" y2="84" stroke="rgba(255,255,255,0.05)" strokeWidth="0.2" strokeDasharray="1 2" />

                {/* Refined Recognizable Geographic Silhouette of China (Mainland + Hainan + Taiwan) */}
                <path
                  d="M 10 38 C 11 32, 16 26, 22 24 L 27 21 L 34 25 L 40 27 L 48 30 L 56 26 L 63 23 L 69 17 L 74 11 L 80 10 L 86 15 L 89 20 L 85 26 L 81 29 L 79 34 L 74 37 L 78 41 L 76 46 L 80 51 L 82 57 L 79 64 L 74 69 L 67 73 L 60 74 L 55 72 L 50 75 L 44 72 L 40 67 L 35 64 L 26 62 L 19 56 L 13 49 Z"
                  fill="rgba(245,247,250,0.035)"
                  stroke="rgba(245,247,250,0.22)"
                  strokeWidth="0.48"
                  strokeLinejoin="round"
                />
                {/* Hainan Island */}
                <path
                  d="M 60 77.5 C 61.5 76.5, 63.2 77.2, 62.6 79 C 61.8 80, 60 79.4, 60 77.5 Z"
                  fill="rgba(245,247,250,0.05)"
                  stroke="rgba(245,247,250,0.2)"
                  strokeWidth="0.35"
                />
                {/* Taiwan Island */}
                <path
                  d="M 81.5 64.5 C 82.8 63.8, 83.2 66.2, 82 68.5 C 80.9 68.5, 80.8 66, 81.5 64.5 Z"
                  fill="rgba(245,247,250,0.05)"
                  stroke="rgba(245,247,250,0.2)"
                  strokeWidth="0.35"
                />

                {/* Animated Supply-Demand Flow Arcs from Eastern Industrial Belts */}
                {REGION_GAP_DATA.map((reg) => {
                  const isSelected = reg.id === activeRegion.id;
                  return (
                    <path
                      key={`arc-${reg.id}`}
                      d={`M 77 55 Q ${(77 + reg.coordinates.x) / 2} ${
                        Math.min(55, reg.coordinates.y) - 11
                      } ${reg.coordinates.x} ${reg.coordinates.y}`}
                      fill="none"
                      stroke={isSelected ? '#38BDF8' : 'rgba(245,247,250,0.14)'}
                      strokeWidth={isSelected ? '0.65' : '0.3'}
                      strokeDasharray={isSelected ? '2 2' : '1.2 1.8'}
                      className={isSelected ? 'animate-flow-dash' : ''}
                    />
                  );
                })}

                {/* Industrial Belt Origin Marker */}
                <g transform="translate(77, 55)">
                  <circle r="1.4" fill="#38BDF8" />
                  <circle r="3" fill="none" stroke="#38BDF8" strokeWidth="0.25" opacity="0.5" />
                  <text
                    x="2.6"
                    y="0.8"
                    fill="rgba(245,247,250,0.65)"
                    fontSize="2.1"
                  >
                    东部产业带供给源
                  </text>
                </g>

                {/* Interactive Region Nodes with Pulsing Radar Rings */}
                {REGION_GAP_DATA.map((reg) => {
                  const isSelected = reg.id === activeRegion.id;
                  const isHighGap = reg.gapIndex >= 75;
                  const nodeColor = isHighGap ? '#F59E0B' : '#10B981';
                  return (
                    <g
                      key={reg.id}
                      transform={`translate(${reg.coordinates.x}, ${reg.coordinates.y})`}
                      onClick={() => setSelectedId(reg.id)}
                      className="cursor-pointer"
                    >
                      <circle
                        r={isSelected ? 10 : 6.5}
                        fill={isHighGap ? 'url(#heatHigh)' : 'url(#heatMid)'}
                      />
                      {isSelected && (
                        <>
                          <circle
                            r="3.8"
                            fill="none"
                            stroke={nodeColor}
                            strokeWidth="0.4"
                            className="animate-radar-ring"
                          />
                          <circle
                            r="3.6"
                            fill="none"
                            stroke="#F5F7FA"
                            strokeWidth="0.35"
                            opacity="0.85"
                          />
                        </>
                      )}
                      <circle
                        r={isSelected ? 2.2 : 1.6}
                        fill={nodeColor}
                        stroke="#080A0F"
                        strokeWidth="0.4"
                      />
                      <text
                        y="-3.8"
                        textAnchor="middle"
                        fill={isSelected ? '#F5F7FA' : 'rgba(245,247,250,0.72)'}
                        fontSize={isSelected ? '2.7' : '2.2'}
                        fontWeight={isSelected ? '600' : '400'}
                      >
                        {reg.province} · {reg.gapIndex}
                      </text>
                    </g>
                  );
                })}
              </svg>

              {/* Privacy Overlay Badge */}
              <div className="absolute bottom-3 left-3 px-3 py-1.5 rounded-full bg-[#0A0C10]/90 border border-white/[0.1] text-[10px] text-[#8E98A8] flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#10B981]" />
                K-匿名脱敏规则：仅聚合至区县/乡镇级，单点 ≥ 50 人方可见
              </div>
            </div>

            {/* Region Selector Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {REGION_GAP_DATA.map((reg) => {
                const active = reg.id === activeRegion.id;
                return (
                  <button
                    key={reg.id}
                    onClick={() => setSelectedId(reg.id)}
                    className={`p-2.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      active
                        ? 'bg-[#F5F7FA] border-[#F5F7FA] text-[#0A0C10]'
                        : 'bg-[#080A0F]/65 border-white/[0.08] text-[#F5F7FA]/80 hover:border-white/[0.22]'
                    }`}
                  >
                    <div className="text-xs font-semibold truncate">{reg.province}</div>
                    <div className="font-mono-data text-[11px] mt-0.5 flex items-center justify-between">
                      <span className={active ? 'text-[#0A0C10]/65' : 'text-[#8E98A8]'}>缺口</span>
                      <span
                        className={
                          active
                            ? 'font-bold text-[#0A0C10]'
                            : reg.gapIndex >= 75
                            ? 'text-[#F59E0B]'
                            : 'text-[#10B981]'
                        }
                      >
                        {reg.gapIndex}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Region Detail Panel */}
          <motion.div
            key={activeRegion.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 space-y-5"
          >
            {/* Region Fairness Summary */}
            <div className="glass-panel-strong rounded-3xl p-6 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-1.5 text-xs text-[#38BDF8] font-medium">
                    <MapPin className="w-3.5 h-3.5" /> 当前选中区域
                  </div>
                  <h3 className="font-display text-xl font-semibold mt-1 text-[#F5F7FA]">
                    {activeRegion.name}
                  </h3>
                </div>
                <div className="text-right">
                  <div className="text-[11px] text-[#8E98A8]">消费公平指数</div>
                  <div
                    className={`font-mono-data text-3xl font-semibold ${
                      activeRegion.fairnessScore < 55
                        ? 'text-[#F59E0B]'
                        : 'text-[#10B981]'
                    }`}
                  >
                    {activeRegion.fairnessScore}
                    <span className="text-xs text-[#8E98A8]">/100</span>
                  </div>
                </div>
              </div>

              {/* Gap Cause Breakdown */}
              <div className="space-y-2 pt-2">
                <div className="text-xs text-[#8E98A8]">缺口归因分布</div>
                <div className="h-2.5 rounded-full overflow-hidden flex bg-[#080A0F]">
                  <div
                    style={{ width: `${activeRegion.reasonBreakdown.logistics}%` }}
                    className="bg-[#38BDF8]"
                    title="物流/运费倒挂"
                  />
                  <div
                    style={{ width: `${activeRegion.reasonBreakdown.price}%` }}
                    className="bg-[#F59E0B]"
                    title="缺低价简化款"
                  />
                  <div
                    style={{ width: `${activeRegion.reasonBreakdown.assortment}%` }}
                    className="bg-[#10B981]"
                    title="本地品类无货"
                  />
                  <div
                    style={{ width: `${activeRegion.reasonBreakdown.service}%` }}
                    className="bg-[#64748B]"
                    title="售后网点缺失"
                  />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[10px] font-mono-data text-[#8E98A8]">
                  <span>■ 物流 {activeRegion.reasonBreakdown.logistics}%</span>
                  <span>■ 简化款 {activeRegion.reasonBreakdown.price}%</span>
                  <span>■ 无现货 {activeRegion.reasonBreakdown.assortment}%</span>
                  <span>■ 售后 {activeRegion.reasonBreakdown.service}%</span>
                </div>
              </div>
            </div>

            {/* Top Unmet Functions */}
            <div className="glass-panel-strong rounded-3xl p-6 space-y-3.5">
              <div className="flex items-center justify-between">
                <h4 className="font-display text-base font-semibold flex items-center gap-2 text-[#F5F7FA]">
                  <TrendingUp className="w-4 h-4 text-[#38BDF8]" />
                  当地 Top 未满足功能缺口
                </h4>
                <span className="font-mono-data text-[11px] text-[#8E98A8]">
                  30d 信号：{activeRegion.unmetSignals30d}
                </span>
              </div>

              <div className="space-y-2.5">
                {activeRegion.topGaps.map((g, idx) => (
                  <div
                    key={g.functionName}
                    className="p-3.5 rounded-2xl bg-[#080A0F]/75 border border-white/[0.08] space-y-1.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-medium text-[#F5F7FA]">
                        {idx + 1}. {g.functionName}
                      </span>
                      <span className="font-mono-data text-xs text-[#38BDF8] shrink-0">
                        {g.budget}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#8E98A8]">
                      <span className="inline-flex items-center gap-1 text-[#F59E0B]">
                        <AlertCircle className="w-3 h-3" /> {g.primaryReason}
                      </span>
                      <span className="font-mono-data">
                        {g.peopleCount} 人需要 · 意向金 {g.willingDeposit}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Tier 1 vs Local Fairness Table */}
            <div className="glass-panel-strong rounded-3xl p-6">
              <h4 className="font-display text-base font-semibold mb-3 text-[#F5F7FA]">
                城乡消费公平对照（同功能）
              </h4>
              <div className="space-y-2">
                {activeRegion.cityVsCounty.map((row) => (
                  <div
                    key={row.metric}
                    className="grid grid-cols-12 items-center py-2 border-b border-white/[0.08] last:border-0 text-xs"
                  >
                    <span className="col-span-4 text-[#8E98A8]">{row.metric}</span>
                    <span className="col-span-3 font-mono-data text-[#F5F7FA]/80">
                      一线：{row.tier1}
                    </span>
                    <span className="col-span-3 font-mono-data text-[#38BDF8]">
                      当地：{row.local}
                    </span>
                    <span className="col-span-2 text-right font-mono-data text-[10px] px-1.5 py-0.5 rounded bg-white/[0.06] text-[#F5F7FA]/90">
                      {row.gapLabel}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};
