import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  Sparkles,
  Compass,
  MessageSquarePlus,
  Radar,
  Factory,
  Bookmark,
  ArrowRight,
  CornerDownLeft,
} from 'lucide-react';
import { DecisionReport, PageId } from '../types';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (page: PageId) => void;
  onLaunchQuery: (key: 'seal' | 'washer' | 'custom', customText?: string) => void;
  savedReports: DecisionReport[];
  onOpenSavedReport: (report: DecisionReport) => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  onNavigate,
  onLaunchQuery,
  savedReports,
  onOpenSavedReport,
}) => {
  const [input, setInput] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setInput('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const trimmed = input.trim();

  type CmdItem = {
    id: string;
    group: string;
    label: string;
    hint: string;
    icon: React.ReactNode;
    run: () => void;
  };

  const items: CmdItem[] = [];

  if (trimmed) {
    items.push({
      id: 'direct-decode',
      group: '立即分析',
      label: `解码并核验：「${trimmed}」`,
      hint: '送入 AI 决策台',
      icon: <Sparkles className="w-4 h-4 text-[#38BDF8]" />,
      run: () => {
        onLaunchQuery('custom', trimmed);
        onClose();
      },
    });
  }

  // Navigation items
  const navCommands: CmdItem[] = [
    {
      id: 'nav-home',
      group: '视图切换',
      label: '工作台总览',
      hint: '趋势与 3D 需求网络',
      icon: <Compass className="w-4 h-4 text-[#94A3B8]" />,
      run: () => {
        onNavigate('home');
        onClose();
      },
    },
    {
      id: 'nav-decision',
      group: '视图切换',
      label: 'AI 消费决策台',
      hint: '需求解码 · 口碑脱水 · TCO 平替',
      icon: <Sparkles className="w-4 h-4 text-[#94A3B8]" />,
      run: () => {
        onNavigate('decision');
        onClose();
      },
    },
    {
      id: 'nav-square',
      group: '视图切换',
      label: '需求共创广场',
      hint: '「如果…就好了」功能接龙',
      icon: <MessageSquarePlus className="w-4 h-4 text-[#94A3B8]" />,
      run: () => {
        onNavigate('square');
        onClose();
      },
    },
    {
      id: 'nav-radar',
      group: '视图切换',
      label: '区域供需缺口雷达',
      hint: '区县热力与消费公平指数',
      icon: <Radar className="w-4 h-4 text-[#94A3B8]" />,
      run: () => {
        onNavigate('radar');
        onClose();
      },
    },
    {
      id: 'nav-b2b',
      group: '视图切换',
      label: 'B 端供给认领看板',
      hint: 'C2M 简化款与县域集运认领',
      icon: <Factory className="w-4 h-4 text-[#94A3B8]" />,
      run: () => {
        onNavigate('b2b');
        onClose();
      },
    },
  ];

  // Saved bookmarks
  const savedCommands: CmdItem[] = savedReports.map((r) => ({
    id: `saved-${r.id}`,
    group: '已收藏决策卡',
    label: r.queryTitle,
    hint: `${r.region.split('（')[0]} · ${r.budget}`,
    icon: <Bookmark className="w-4 h-4 text-[#38BDF8]" />,
    run: () => {
      onOpenSavedReport(r);
      onClose();
    },
  }));

  // Popular queries
  const popularCommands: CmdItem[] = [
    {
      id: 'pop-seal',
      group: '热门查询',
      label: '网红小海豹抱枕值不值 ¥129？找可拆洗平替',
      hint: '三四线县城 · ¥50-80',
      icon: <ArrowRight className="w-4 h-4 text-[#94A3B8]" />,
      run: () => {
        onLaunchQuery('seal');
        onClose();
      },
    },
    {
      id: 'pop-washer',
      group: '热门查询',
      label: '东北寒区农村 ¥200 内冬季防冻省力洗衣方案',
      hint: '东北乡镇 · 运费倒挂路由',
      icon: <ArrowRight className="w-4 h-4 text-[#94A3B8]" />,
      run: () => {
        onLaunchQuery('washer');
        onClose();
      },
    },
  ];

  const filterMatch = (c: CmdItem) =>
    !trimmed ||
    c.label.toLowerCase().includes(trimmed.toLowerCase()) ||
    c.hint.toLowerCase().includes(trimmed.toLowerCase());

  items.push(
    ...savedCommands.filter(filterMatch),
    ...popularCommands.filter(filterMatch),
    ...navCommands.filter(filterMatch)
  );

  const safeIdx = Math.min(selectedIndex, Math.max(0, items.length - 1));

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((i) => (i + 1) % Math.max(1, items.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((i) => (i - 1 + Math.max(1, items.length)) % Math.max(1, items.length));
    } else if (e.key === 'Enter' && items[safeIdx]) {
      e.preventDefault();
      items[safeIdx].run();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[14vh] p-4 bg-black/65 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-2xl glass-panel-strong overflow-hidden border border-white/[0.14] shadow-[0_32px_90px_-20px_rgba(0,0,0,0.95)]"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        {/* Input Header */}
        <div className="px-4 py-3.5 border-b border-white/[0.08] flex items-center gap-3">
          <Search className="w-4 h-4 text-[#8E98A8] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="输入商品或需求直接解码，或搜索模块与已收藏决策卡..."
            className="flex-1 bg-transparent text-sm text-[#F5F7FA] placeholder:text-[#8E98A8]/70 focus:outline-none"
          />
          <kbd className="px-2 py-0.5 rounded-md bg-white/[0.06] border border-white/[0.1] text-[10px] font-mono-data text-[#8E98A8]">
            ESC
          </kbd>
        </div>

        {/* Results List */}
        <div className="max-h-[380px] overflow-y-auto p-2 space-y-1">
          {items.map((item, idx) => {
            const active = idx === safeIdx;
            const showGroup = idx === 0 || items[idx - 1].group !== item.group;
            return (
              <React.Fragment key={item.id}>
                {showGroup && (
                  <div className="px-3 pt-2 pb-1 text-[10px] font-medium text-[#8E98A8] tracking-wide">
                    {item.group}
                  </div>
                )}
                <button
                  type="button"
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={item.run}
                  className={`w-full px-3 py-2.5 rounded-xl flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                    active
                      ? 'bg-white/[0.09] text-[#F5F7FA]'
                      : 'text-[#F5F7FA]/80 hover:bg-white/[0.05]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {item.icon}
                    <span className="text-xs sm:text-sm truncate">{item.label}</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[11px] text-[#8E98A8] hidden sm:inline">
                      {item.hint}
                    </span>
                    {active && <CornerDownLeft className="w-3.5 h-3.5 text-[#38BDF8]" />}
                  </div>
                </button>
              </React.Fragment>
            );
          })}
        </div>

        {/* Footer Hints */}
        <div className="px-4 py-2.5 border-t border-white/[0.08] bg-black/25 flex items-center justify-between text-[10px] font-mono-data text-[#8E98A8]">
          <span>↑↓ 选择 · Enter 确认</span>
          <span>明衡 · Clarify 快捷命令</span>
        </div>
      </div>
    </div>
  );
};
