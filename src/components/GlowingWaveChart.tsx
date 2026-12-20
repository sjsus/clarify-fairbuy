import React, { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';

interface DataPoint {
  day: string;
  signals: number;
  dehydratedPct: number;
  label: string;
}

const WEEK_DATA: DataPoint[] = [
  { day: '周一', signals: 420, dehydratedPct: 44, label: '420 条脱水核验' },
  { day: '周二', signals: 290, dehydratedPct: 39, label: '290 条脱水核验' },
  { day: '周三', signals: 610, dehydratedPct: 48, label: '610 条脱水核验' },
  { day: '周四', signals: 840, dehydratedPct: 52, label: '840 条高峰核验' },
  { day: '周五', signals: 510, dehydratedPct: 46, label: '510 条脱水核验' },
  { day: '周六', signals: 730, dehydratedPct: 51, label: '730 条周末采购' },
  { day: '周日', signals: 580, dehydratedPct: 47, label: '580 条脱水核验' },
];

export const GlowingWaveChart: React.FC = () => {
  const [activeIdx, setActiveIdx] = useState<number>(3);
  const maxVal = 920;

  const pts = WEEK_DATA.map((d, i) => {
    const x = 8 + i * 14;
    const y = 76 - (d.signals / maxVal) * 58;
    return { x, y };
  });

  const wavePath = pts.reduce((acc, pt, i, arr) => {
    if (i === 0) return `M ${pt.x} ${pt.y}`;
    const prev = arr[i - 1];
    const cx = (prev.x + pt.x) / 2;
    return `${acc} C ${cx} ${prev.y}, ${cx} ${pt.y}, ${pt.x} ${pt.y}`;
  }, '');

  const active = WEEK_DATA[activeIdx];

  return (
    <div className="glass-panel-strong rounded-3xl p-5 relative overflow-hidden">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div>
          <h3 className="font-display text-sm sm:text-base font-semibold text-[#F5F7FA]">
            近 7 日口碑脱水与区域缺口捕获趋势
          </h3>
          <p className="text-[11px] text-[#8E98A8] mt-0.5">
            悬停柱体查看当日假评过滤与未满足信号量
          </p>
        </div>
        <div className="px-3 py-1 rounded-full bg-[#0A0C10]/85 border border-white/[0.12] text-[11px] font-mono-data text-[#F5F7FA] inline-flex items-center gap-1">
          <span>{active.label}</span>
          <ArrowUpRight className="w-3 h-3 text-[#38BDF8]" />
        </div>
      </div>

      {/* Wave + Pill-Bar Interactive Canvas */}
      <div className="relative h-36 w-full mt-2 select-none">
        <svg viewBox="0 0 100 88" preserveAspectRatio="none" className="w-full h-full overflow-visible">
          <defs>
            <linearGradient id="waveLineGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#94A3B8" />
              <stop offset="55%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#10B981" />
            </linearGradient>
            <linearGradient id="waveAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="barActive" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F5F7FA" />
              <stop offset="100%" stopColor="#38BDF8" />
            </linearGradient>
            <linearGradient id="barNormal" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(148,163,184,0.34)" />
              <stop offset="100%" stopColor="rgba(148,163,184,0.08)" />
            </linearGradient>
          </defs>

          <path
            d={`${wavePath} L ${pts[pts.length - 1].x} 80 L ${pts[0].x} 80 Z`}
            fill="url(#waveAreaGrad)"
          />
          <path
            d={wavePath}
            fill="none"
            stroke="url(#waveLineGrad)"
            strokeWidth="0.85"
            strokeLinecap="round"
          />

          {WEEK_DATA.map((d, i) => {
            const pt = pts[i];
            const barH = 78 - pt.y;
            const isSelected = i === activeIdx;
            return (
              <g
                key={d.day}
                onMouseEnter={() => setActiveIdx(i)}
                onClick={() => setActiveIdx(i)}
                className="cursor-pointer"
              >
                <rect
                  x={pt.x - 1.8}
                  y={pt.y}
                  width={3.6}
                  height={Math.max(6, barH)}
                  rx={1.8}
                  fill={isSelected ? 'url(#barActive)' : 'url(#barNormal)'}
                  className="transition-all duration-300"
                />
                {isSelected && (
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={1.8}
                    fill="#FFFFFF"
                    stroke="#38BDF8"
                    strokeWidth="0.7"
                  />
                )}
              </g>
            );
          })}
        </svg>

        <div className="flex justify-between px-[5%] -mt-2 text-[10px] font-mono-data">
          {WEEK_DATA.map((d, i) => (
            <button
              key={d.day}
              type="button"
              onClick={() => setActiveIdx(i)}
              className={`transition-colors cursor-pointer ${
                i === activeIdx ? 'text-[#F5F7FA] font-semibold' : 'text-[#8E98A8]/70'
              }`}
            >
              {d.day}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
