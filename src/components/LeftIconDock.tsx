import React from 'react';
import {
  Compass,
  Sparkles,
  MessageSquarePlus,
  Radar,
  Factory,
  Plus,
  ShieldCheck,
  Eye,
  EyeOff,
  PanelRight,
} from 'lucide-react';
import { PageId } from '../types';

interface LeftIconDockProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  focusReading: boolean;
  onToggleFocusReading: () => void;
  onOpenProfileDrawer: () => void;
  onQuickCreate: () => void;
  copilotOpen: boolean;
  onToggleCopilot: () => void;
  savedCount: number;
}

const CONSUMER_ITEMS: { id: PageId; label: string; icon: React.ReactNode }[] = [
  { id: 'home', label: '工作台总览', icon: <Compass className="w-[18px] h-[18px]" /> },
  { id: 'decision', label: 'AI 决策台', icon: <Sparkles className="w-[18px] h-[18px]" /> },
  { id: 'square', label: '需求共创广场', icon: <MessageSquarePlus className="w-[18px] h-[18px]" /> },
];

const ECOSYSTEM_ITEMS: { id: PageId; label: string; icon: React.ReactNode }[] = [
  { id: 'radar', label: '区域缺口雷达', icon: <Radar className="w-[18px] h-[18px]" /> },
  { id: 'b2b', label: 'B 端供给看板', icon: <Factory className="w-[18px] h-[18px]" /> },
];

export const LeftIconDock: React.FC<LeftIconDockProps> = ({
  activePage,
  onNavigate,
  focusReading,
  onToggleFocusReading,
  onOpenProfileDrawer,
  onQuickCreate,
  copilotOpen,
  onToggleCopilot,
  savedCount,
}) => {
  const renderIconBtn = (item: { id: PageId; label: string; icon: React.ReactNode }) => {
    const active = activePage === item.id;
    return (
      <button
        key={item.id}
        onClick={() => onNavigate(item.id)}
        className={`group relative w-11 h-11 rounded-2xl flex items-center justify-center transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] cursor-pointer ${
          active
            ? 'bg-[#F5F7FA] text-[#0A0C10] shadow-[0_6px_20px_-4px_rgba(245,247,250,0.35)]'
            : 'text-[#8E98A8] hover:text-[#F5F7FA] hover:bg-white/[0.07]'
        }`}
        aria-label={item.label}
      >
        {item.icon}
        <span className="pointer-events-none opacity-0 group-hover:opacity-100 translate-x-1 group-hover:translate-x-0 transition-all duration-150 absolute left-14 z-50 px-2.5 py-1 rounded-lg bg-[#11141C]/95 border border-white/[0.12] text-[11px] font-medium text-[#F5F7FA] whitespace-nowrap shadow-xl">
          {item.label}
        </span>
      </button>
    );
  };

  return (
    <>
      {/* Desktop Slim Vertical Icon Rail */}
      <aside className="hidden md:flex flex-col items-center justify-between w-[72px] shrink-0 py-5 border-r border-white/[0.08] bg-[#0B0E15]/60 backdrop-blur-xl select-none z-30">
        {/* Top Precision Architectural Brand Mark */}
        <div className="flex flex-col items-center gap-6">
          <button
            onClick={() => onNavigate('home')}
            className="group relative w-11 h-11 rounded-2xl bg-[#141924] border border-white/[0.16] text-[#F5F7FA] flex items-center justify-center shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_8px_20px_-8px_rgba(0,0,0,0.8)] hover:border-[#38BDF8]/60 transition-all cursor-pointer"
            title="明衡 · Clarify"
          >
            <span className="font-display font-bold text-lg leading-none">衡</span>
            <span className="w-1.5 h-1.5 rounded-full bg-[#38BDF8] absolute top-1.5 right-1.5 shadow-[0_0_8px_#38BDF8]" />
          </button>

          {/* Primary C-End Navigation Icons */}
          <div className="flex flex-col items-center gap-2">
            {CONSUMER_ITEMS.map(renderIconBtn)}
          </div>

          <div className="w-5 h-px bg-white/[0.1]" />

          {/* Data & Supply Ecosystem Icons */}
          <div className="flex flex-col items-center gap-2">
            {ECOSYSTEM_ITEMS.map(renderIconBtn)}
          </div>
        </div>

        {/* Bottom Utility Stack */}
        <div className="flex flex-col items-center gap-2.5">
          <button
            onClick={onQuickCreate}
            className="group relative w-10 h-10 rounded-full btn-primary-crisp flex items-center justify-center cursor-pointer"
            aria-label="发起新决策解码"
          >
            <Plus className="w-5 h-5" />
            <span className="pointer-events-none opacity-0 group-hover:opacity-100 absolute left-13 z-50 px-2.5 py-1 rounded-lg bg-[#11141C]/95 border border-white/[0.12] text-[11px] font-medium text-[#F5F7FA] whitespace-nowrap shadow-xl">
              新建消费决策解码
            </span>
          </button>

          <button
            onClick={onToggleCopilot}
            className={`group relative w-10 h-10 rounded-2xl flex items-center justify-center transition-colors cursor-pointer ${
              copilotOpen
                ? 'bg-white/[0.09] text-[#F5F7FA]'
                : 'text-[#8E98A8] hover:text-[#F5F7FA] hover:bg-white/[0.06]'
            }`}
            aria-label="切换右侧 AI 管家栏"
          >
            <PanelRight className="w-4 h-4" />
            <span className="pointer-events-none opacity-0 group-hover:opacity-100 absolute left-13 z-50 px-2.5 py-1 rounded-lg bg-[#11141C]/95 border border-white/[0.12] text-[11px] font-medium text-[#F5F7FA] whitespace-nowrap shadow-xl">
              {copilotOpen ? '收起右侧管家栏' : '展开右侧管家栏'}
            </span>
          </button>

          <button
            onClick={onToggleFocusReading}
            className={`group relative w-10 h-10 rounded-2xl flex items-center justify-center transition-colors cursor-pointer ${
              focusReading
                ? 'bg-[#10B981]/15 text-[#10B981]'
                : 'text-[#8E98A8] hover:text-[#F5F7FA] hover:bg-white/[0.06]'
            }`}
            aria-label="专注阅读护眼"
          >
            {focusReading ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            <span className="pointer-events-none opacity-0 group-hover:opacity-100 absolute left-13 z-50 px-2.5 py-1 rounded-lg bg-[#11141C]/95 border border-white/[0.12] text-[11px] font-medium text-[#F5F7FA] whitespace-nowrap shadow-xl">
              {focusReading ? '专注护眼中' : '专注阅读护眼'}
            </span>
          </button>

          <button
            onClick={onOpenProfileDrawer}
            className="group relative w-10 h-10 rounded-2xl text-[#8E98A8] hover:text-[#F5F7FA] hover:bg-white/[0.06] flex items-center justify-center transition-colors cursor-pointer"
            aria-label="档案、收藏与治理"
          >
            <ShieldCheck className="w-4 h-4" />
            {savedCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 rounded-full bg-[#38BDF8] text-[#0A0C10] text-[9px] font-mono-data font-bold flex items-center justify-center">
                {savedCount}
              </span>
            )}
            <span className="pointer-events-none opacity-0 group-hover:opacity-100 absolute left-13 z-50 px-2.5 py-1 rounded-lg bg-[#11141C]/95 border border-white/[0.12] text-[11px] font-medium text-[#F5F7FA] whitespace-nowrap shadow-xl">
              收藏、档案与治理
            </span>
          </button>
        </div>
      </aside>

      {/* Mobile Floating Bottom Dock */}
      <nav className="md:hidden fixed bottom-3 left-3 right-3 z-40 glass-panel-strong rounded-2xl px-2 py-2 flex items-center justify-around">
        {[...CONSUMER_ITEMS, ...ECOSYSTEM_ITEMS].map((item) => {
          const active = activePage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`flex flex-col items-center gap-0.5 px-2.5 py-1.5 rounded-xl text-[10px] font-medium transition-all ${
                active ? 'bg-[#F5F7FA] text-[#0A0C10]' : 'text-[#8E98A8]'
              }`}
            >
              {item.icon}
              <span>{item.label.slice(0, 4)}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
