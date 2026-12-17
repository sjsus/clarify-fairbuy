import React from 'react';
import {
  Sparkles,
  Compass,
  MessageSquarePlus,
  Radar,
  Factory,
  ShieldCheck,
  Eye,
  EyeOff,
} from 'lucide-react';
import { PageId } from '../types';

interface NavbarProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  focusReading: boolean;
  onToggleFocusReading: () => void;
  onOpenProfileDrawer: () => void;
}

const CONSUMER_NAV: { id: PageId; label: string; icon: React.ReactNode }[] = [
  { id: 'home', label: '首页概览', icon: <Compass className="w-3.5 h-3.5" /> },
  { id: 'decision', label: 'AI 决策台', icon: <Sparkles className="w-3.5 h-3.5" /> },
  { id: 'square', label: '需求共创广场', icon: <MessageSquarePlus className="w-3.5 h-3.5" /> },
];

const ECOSYSTEM_NAV: { id: PageId; label: string; icon: React.ReactNode }[] = [
  { id: 'radar', label: '区域缺口雷达', icon: <Radar className="w-3.5 h-3.5" /> },
  { id: 'b2b', label: 'B 端供给看板', icon: <Factory className="w-3.5 h-3.5" /> },
];

export const Navbar: React.FC<NavbarProps> = ({
  activePage,
  onNavigate,
  focusReading,
  onToggleFocusReading,
  onOpenProfileDrawer,
}) => {
  return (
    <header className="sticky top-0 z-40 backdrop-blur-2xl bg-[#06070A]/75 border-b border-[#F8FAFC]/10 text-[#F8FAFC]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand Mark */}
        <button
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2.5 group text-left cursor-pointer shrink-0"
        >
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#6366F1] to-[#38BDF8] text-[#F8FAFC] flex items-center justify-center shadow-[0_0_20px_rgba(99,102,241,0.4)] group-hover:scale-105 transition-transform">
            <span className="font-display font-bold text-base leading-none">衡</span>
          </div>
          <div className="flex flex-col">
            <span className="font-display font-semibold text-base tracking-tight leading-none text-[#F8FAFC]">
              明衡 <span className="font-normal text-[#F8FAFC]/55 text-sm">Clarify</span>
            </span>
            <span className="text-[10px] text-[#F8FAFC]/50 tracking-wide mt-0.5 hidden sm:inline">
              AI 消费决策与区域供给公平平台
            </span>
          </div>
        </button>

        {/* Center Navigation: Clear separation between C-End & Data/Supply Ecosystem */}
        <nav className="hidden lg:flex items-center gap-2">
          <div className="flex items-center gap-1 p-1 rounded-full glass-pill">
            {CONSUMER_NAV.map((item) => {
              const active = activePage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                    active
                      ? 'bg-[#F8FAFC] text-[#06070A] shadow-[0_0_20px_rgba(248,250,252,0.25)]'
                      : 'text-[#F8FAFC]/70 hover:text-[#F8FAFC] hover:bg-white/[0.06]'
                  }`}
                >
                  {item.icon}
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="h-4 w-px bg-white/15 mx-0.5" aria-hidden="true" />

          <div className="flex items-center gap-1 p-1 rounded-full bg-white/[0.03] border border-white/[0.07]">
            <span className="text-[10px] font-mono-data text-[#94A3B8] pl-2.5 pr-1 hidden xl:inline">
              数据与供给
            </span>
            {ECOSYSTEM_NAV.map((item) => {
              const active = activePage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                    active
                      ? 'bg-[#6366F1] text-white shadow-[0_0_16px_rgba(99,102,241,0.45)]'
                      : 'text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-white/[0.06]'
                  }`}
                >
                  {item.icon}
                  {item.label}
                </button>
              );
            })}
          </div>
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={onToggleFocusReading}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all cursor-pointer ${
              focusReading
                ? 'border-[#2DD4BF]/40 bg-[#2DD4BF]/12 text-[#2DD4BF]'
                : 'glass-pill text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
            title={focusReading ? '关闭专注阅读（恢复 3D 背景粒子）' : '开启专注阅读（柔和隐藏背景粒子，减轻阅读疲劳）'}
          >
            {focusReading ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{focusReading ? '专注护眼中' : '专注阅读'}</span>
          </button>

          <button
            onClick={onOpenProfileDrawer}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium glass-pill text-[#F8FAFC]/85 hover:text-[#F8FAFC] hover:border-[#6366F1]/50 transition-all cursor-pointer"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#818CF8]" />
            <span className="hidden sm:inline">档案与治理</span>
          </button>
        </div>
      </div>

      {/* Tablet / Mobile Nav */}
      <div className="lg:hidden flex items-center gap-1 overflow-x-auto px-4 pb-2.5">
        {[...CONSUMER_NAV, ...ECOSYSTEM_NAV].map((item) => {
          const active = activePage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`shrink-0 flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                active
                  ? 'bg-[#F8FAFC] text-[#06070A]'
                  : 'text-[#F8FAFC]/70'
              }`}
            >
              {item.icon}
              {item.label}
            </button>
          );
        })}
      </div>
    </header>
  );
};
