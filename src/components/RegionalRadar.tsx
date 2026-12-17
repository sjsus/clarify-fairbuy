import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Radar,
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
    <div className="text-[#F8FAFC] pb-24">
      <div className="px-5 sm:px-7 pt-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#6366F1]/15 border border-[#6366F1]/30 text-[11px] font-mono-data text-[#818CF8] mb-3">
              <Radar className="w-3.5 h-3.5 animate-pulse" />
              REGIONAL SUPPLY-DEMAND GAP RADAR · 脱敏聚合至区县/乡镇
            </div>
            <h1 className="font-serif-editorial text-3xl sm:text-4xl font-semibold tracking-tight">
              区域供需缺口雷达 & 消费公平指数
            </h1>
            <p className="text-sm text-[#F8FAFC]/65 mt-2 max-w-2xl">
              自动捕捉 C 端“不包邮、运费倒挂、缺低价简化款、线下无现货”的挫败信号，脱敏聚合（单点 ≥ 50 人方展示）为可视化的城乡消费公平地图。
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <div className="px-4 py-2.5 rounded-2xl bg-[#111622] border border-[#F8FAFC]/10">
              <div className="text-[11px] text-[#F8FAFC]/55">近 30 天捕获缺口信号</div>
              <div className="font-mono-data text-xl font-semibold text-[#818CF8]">
                {totalSignals.toLocaleString()}
              </div>
            </div>
            <div className="px-4 py-2.5 rounded-2xl bg-[#111622] border border-[#F8FAFC]/10">
              <div className="text-[11px] text-[#F8FAFC]/55">监测重点县域/乡镇</div>
              <div className="font-mono-data text-xl font-semibold text-[#F8FAFC]">
                128 个
              </div>
            </div>
            <button
              onClick={() => onNavigate('b2b')}
              className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-[#6366F1] to-[#0EA5E9] hover:brightness-110 text-white text-xs font-medium inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Factory className="w-4 h-4" />
              去 B 端认领缺口
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Main Split Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Interactive Stylized China Radar Map */}
          <div className="lg:col-span-7 editorial-card-dark rounded-3xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-serif-editorial text-lg font-semibold">
                  中国重点县域供需缺口热力分布
                </h2>
                <p className="text-xs text-[#F8FAFC]/55">
                  点击地图上的脉冲节点或下方标签，切换查看各区域真实缺口与城乡公平对比
                </p>
              </div>
              <div className="flex items-center gap-3 text-[11px] font-mono-data text-[#F8FAFC]/65">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#6366F1]" /> 高缺口
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#2DD4BF]" /> 较均衡
                </span>
              </div>
            </div>

            {/* SVG Interactive Map Canvas */}
            <div className="relative w-full aspect-[16/10] rounded-2xl bg-[#0A0D14] border border-[#F8FAFC]/8 overflow-hidden">
              <svg
                viewBox="0 0 100 85"
                className="w-full h-full"
                aria-label="中国区域供需缺口交互雷达图"
              >
                {/* Subtle Editorial Grid */}
                <defs>
                  <pattern
                    id="radarGrid"
                    width="10"
                    height="10"
                    patternUnits="userSpaceOnUse"
                  >
                    <path
                      d="M 10 0 L 0 0 0 10"
                      fill="none"
                      stroke="rgba(248,250,252,0.05)"
                      strokeWidth="0.25"
                    />
                  </pattern>
                  <radialGradient id="heatHigh" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#6366F1" stopOpacity="0.55" />
                    <stop offset="100%" stopColor="#6366F1" stopOpacity="0" />
                  </radialGradient>
                  <radialGradient id="heatMid" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#2DD4BF" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#2DD4BF" stopOpacity="0" />
                  </radialGradient>
                </defs>
                <rect width="100" height="85" fill="url(#radarGrid)" />

                {/* Stylized Geographic Silhouette of China */}
                <path
                  d="M 14 34 L 22 24 L 34 23 L 45 28 L 58 24 L 72 16 L 83 12 L 88 22 L 82 32 L 77 38 L 81 44 L 77 54 L 79 62 L 72 70 L 62 74 L 52 74 L 44 72 L 38 66 L 26 62 L 15 52 Z"
                  fill="rgba(248,250,252,0.04)"
                  stroke="rgba(248,250,252,0.16)"
                  strokeWidth="0.5"
                  strokeLinejoin="round"
                />

                {/* Supply-demand flow arcs from Eastern industrial belts to County gaps */}
                {REGION_GAP_DATA.map((reg) => {
                  const isSelected = reg.id === activeRegion.id;
                  return (
                    <path
                      key={`arc-${reg.id}`}
                      d={`M 76 56 Q ${(76 + reg.coordinates.x) / 2} ${
                        Math.min(56, reg.coordinates.y) - 10
                      } ${reg.coordinates.x} ${reg.coordinates.y}`}
                      fill="none"
                      stroke={isSelected ? '#6366F1' : 'rgba(248,250,252,0.12)'}
                      strokeWidth={isSelected ? '0.6' : '0.3'}
                      strokeDasharray="1.5 1.5"
                    />
                  );
                })}

                {/* Industrial Belt Origin Marker (Yangtze/Pearl Delta Reference) */}
                <g transform="translate(76, 56)">
                  <circle r="1.3" fill="#F8FAFC" opacity="0.6" />
                  <text
                    x="2.2"
                    y="0.8"
                    fill="rgba(248,250,252,0.5)"
                    fontSize="2.2"
                    fontFamily="sans-serif"
                  >
                    产业带供给源
                  </text>
                </g>

                {/* Interactive Region Nodes */}
                {REGION_GAP_DATA.map((reg) => {
                  const isSelected = reg.id === activeRegion.id;
                  const isHighGap = reg.gapIndex >= 75;
                  return (
                    <g
                      key={reg.id}
                      transform={`translate(${reg.coordinates.x}, ${reg.coordinates.y})`}
                      onClick={() => setSelectedId(reg.id)}
                      className="cursor-pointer"
                    >
                      <circle
                        r={isSelected ? 10 : 7}
                        fill={isHighGap ? 'url(#heatHigh)' : 'url(#heatMid)'}
                      />
                      {isSelected && (
                        <circle
                          r="4.2"
                          fill="none"
                          stroke="#6366F1"
                          strokeWidth="0.45"
                          opacity="0.9"
                        />
                      )}
                      <circle
                        r={isSelected ? 2.4 : 1.7}
                        fill={isHighGap ? '#6366F1' : '#2DD4BF'}
                        stroke="#080A10"
                        strokeWidth="0.4"
                      />
                      <text
                        y="-3.8"
                        textAnchor="middle"
                        fill={isSelected ? '#F8FAFC' : 'rgba(248,250,252,0.72)'}
                        fontSize={isSelected ? '2.8' : '2.3'}
                        fontWeight={isSelected ? '600' : '400'}
                      >
                        {reg.province} · {reg.gapIndex}
                      </text>
                    </g>
                  );
                })}
              </svg>

              {/* Privacy Overlay Badge */}
              <div className="absolute bottom-3 left-3 px-3 py-1.5 rounded-full bg-[#080A10]/85 border border-[#F8FAFC]/12 text-[10px] text-[#F8FAFC]/70 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#2DD4BF]" />
                脱敏规则：仅聚合至区县/乡镇级，单点 ≥ 50 人方可见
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
                        ? 'bg-[#6366F1]/18 border-[#6366F1] text-[#F8FAFC]'
                        : 'bg-[#0A0D14]/60 border-[#F8FAFC]/8 text-[#F8FAFC]/70 hover:border-[#F8FAFC]/25'
                    }`}
                  >
                    <div className="text-xs font-semibold truncate">{reg.province}</div>
                    <div className="font-mono-data text-[11px] mt-0.5 flex items-center justify-between">
                      <span className="opacity-65">缺口</span>
                      <span className={reg.gapIndex >= 75 ? 'text-[#818CF8]' : 'text-[#2DD4BF]'}>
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
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="lg:col-span-5 space-y-5"
          >
            {/* Region Fairness Summary */}
            <div className="editorial-card-dark rounded-3xl p-6 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-1.5 text-xs text-[#818CF8] font-medium">
                    <MapPin className="w-3.5 h-3.5" /> 当前选中区域
                  </div>
                  <h3 className="font-serif-editorial text-2xl font-semibold mt-1">
                    {activeRegion.name}
                  </h3>
                </div>
                <div className="text-right">
                  <div className="text-[11px] text-[#F8FAFC]/55">消费公平指数</div>
                  <div
                    className={`font-mono-data text-3xl font-semibold ${
                      activeRegion.fairnessScore < 55
                        ? 'text-[#818CF8]'
                        : 'text-[#2DD4BF]'
                    }`}
                  >
                    {activeRegion.fairnessScore}
                    <span className="text-xs text-[#F8FAFC]/45">/100</span>
                  </div>
                </div>
              </div>

              {/* Gap Cause Breakdown */}
              <div className="space-y-2 pt-2">
                <div className="text-xs text-[#F8FAFC]/70">缺口归因分布</div>
                <div className="h-2.5 rounded-full overflow-hidden flex bg-[#0A0D14]">
                  <div
                    style={{ width: `${activeRegion.reasonBreakdown.logistics}%` }}
                    className="bg-[#6366F1]"
                    title="物流/运费倒挂"
                  />
                  <div
                    style={{ width: `${activeRegion.reasonBreakdown.price}%` }}
                    className="bg-[#FBBF24]"
                    title="缺低价简化款"
                  />
                  <div
                    style={{ width: `${activeRegion.reasonBreakdown.assortment}%` }}
                    className="bg-[#2DD4BF]"
                    title="本地品类无货"
                  />
                  <div
                    style={{ width: `${activeRegion.reasonBreakdown.service}%` }}
                    className="bg-[#6B7280]"
                    title="售后网点缺失"
                  />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[10px] font-mono-data text-[#F8FAFC]/70">
                  <span>■ 物流运费 {activeRegion.reasonBreakdown.logistics}%</span>
                  <span>■ 缺简化款 {activeRegion.reasonBreakdown.price}%</span>
                  <span>■ 本地无货 {activeRegion.reasonBreakdown.assortment}%</span>
                  <span>■ 售后断层 {activeRegion.reasonBreakdown.service}%</span>
                </div>
              </div>
            </div>

            {/* Top Unmet Functions */}
            <div className="editorial-card-dark rounded-3xl p-6 space-y-3.5">
              <div className="flex items-center justify-between">
                <h4 className="font-serif-editorial text-lg font-semibold flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-[#818CF8]" />
                  当地 Top 未满足功能缺口
                </h4>
                <span className="font-mono-data text-[11px] text-[#F8FAFC]/55">
                  30d 信号：{activeRegion.unmetSignals30d}
                </span>
              </div>

              <div className="space-y-2.5">
                {activeRegion.topGaps.map((g, idx) => (
                  <div
                    key={g.functionName}
                    className="p-3.5 rounded-2xl bg-[#0A0D14]/75 border border-[#F8FAFC]/8 space-y-1.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-medium text-[#F8FAFC]">
                        {idx + 1}. {g.functionName}
                      </span>
                      <span className="font-mono-data text-xs text-[#818CF8] shrink-0">
                        {g.budget}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#F8FAFC]/60">
                      <span className="inline-flex items-center gap-1 text-[#FBBF24]">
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
            <div className="editorial-card-dark rounded-3xl p-6">
              <h4 className="font-serif-editorial text-lg font-semibold mb-3">
                城乡消费公平对照（同功能）
              </h4>
              <div className="space-y-2">
                {activeRegion.cityVsCounty.map((row) => (
                  <div
                    key={row.metric}
                    className="grid grid-cols-12 items-center py-2 border-b border-[#F8FAFC]/8 last:border-0 text-xs"
                  >
                    <span className="col-span-4 text-[#F8FAFC]/65">{row.metric}</span>
                    <span className="col-span-3 font-mono-data text-[#F8FAFC]/80">
                      一线：{row.tier1}
                    </span>
                    <span className="col-span-3 font-mono-data text-[#818CF8]">
                      当地：{row.local}
                    </span>
                    <span className="col-span-2 text-right font-mono-data text-[10px] px-1.5 py-0.5 rounded bg-[#F8FAFC]/8 text-[#F8FAFC]/85">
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
