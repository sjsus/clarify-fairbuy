import React, { useState, useRef, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, PanelRight, ShieldCheck } from 'lucide-react';
import { LeftIconDock } from './components/LeftIconDock';
import { RightCopilotPane } from './components/RightCopilotPane';
import { HomeLanding } from './components/HomeLanding';
import { DecisionConsole } from './components/DecisionConsole';
import { CoCreationSquare } from './components/CoCreationSquare';
import { RegionalRadar } from './components/RegionalRadar';
import { B2BDashboard } from './components/B2BDashboard';
import { ApiConfigModal } from './components/ApiConfigModal';
import { ProfileGovernanceDrawer } from './components/ProfileGovernanceDrawer';
import { CommandPalette } from './components/CommandPalette';
import { ParticleField3D } from './components/ParticleField3D';
import {
  B2BDemandPoolItem,
  CoCreationIdea,
  DecisionReport,
  PageId,
} from './types';
import {
  INITIAL_B2B_DEMAND_POOL,
  INITIAL_CO_CREATION_IDEAS,
} from './data/mockData';
import {
  DeepSeekConfig,
  loadDeepSeekConfig,
  saveDeepSeekConfig,
} from './services/deepseek';

const SAVED_REPORTS_KEY = 'clarify_saved_reports_v1';

const PAGE_META: Record<PageId, { title: string; tag: string }> = {
  home: { title: '明衡 · 消费决策工作台', tag: '总览' },
  decision: { title: 'AI 消费决策台', tag: 'TCO 与口碑脱水' },
  square: { title: '需求共创广场', tag: '功能接龙' },
  radar: { title: '区域供需缺口雷达', tag: '消费公平指数' },
  b2b: { title: 'B 端供给认领看板', tag: 'C2M 与县域集运' },
};

const QUICK_TABS: { id: PageId; label: string }[] = [
  { id: 'home', label: '工作台总览' },
  { id: 'decision', label: 'AI 决策台' },
  { id: 'square', label: '共创广场' },
  { id: 'radar', label: '缺口雷达' },
  { id: 'b2b', label: 'B 端供给' },
];

export function App() {
  const [activePage, setActivePage] = useState<PageId>('home');
  const [config, setConfig] = useState<DeepSeekConfig>(() => loadDeepSeekConfig());
  const [apiModalOpen, setApiModalOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [focusReading, setFocusReading] = useState(false);
  const [copilotOpen, setCopilotOpen] = useState(true);

  const centerScrollRef = useRef<HTMLDivElement | null>(null);

  // Persistent Saved Decision Bookmarks
  const [savedReports, setSavedReports] = useState<DecisionReport[]>(() => {
    try {
      const raw = localStorage.getItem(SAVED_REPORTS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [selectedSavedReport, setSelectedSavedReport] = useState<DecisionReport | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_REPORTS_KEY, JSON.stringify(savedReports));
    } catch {
      // ignore
    }
  }, [savedReports]);

  // Global Cmd+K / Ctrl+K Command Palette Shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Cross-page closed-loop state
  const [decisionPreset, setDecisionPreset] = useState<{
    key: 'seal' | 'washer' | 'custom';
    customText?: string;
  } | null>(null);
  const [ideas, setIdeas] = useState<CoCreationIdea[]>(INITIAL_CO_CREATION_IDEAS);
  const [squareDraft, setSquareDraft] = useState<{
    title: string;
    painPoint: string;
    regionTag: string;
    budget: string;
  } | null>(null);
  const [extraRadarSignals, setExtraRadarSignals] = useState(0);
  const [b2bItems, setB2bItems] = useState<B2BDemandPoolItem[]>(INITIAL_B2B_DEMAND_POOL);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const navigateTo = (page: PageId) => {
    setActivePage(page);
    centerScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveConfig = (next: DeepSeekConfig) => {
    setConfig(next);
    saveDeepSeekConfig(next);
    showToast(`推理引擎已切换为 ${next.model}`);
  };

  const handleStartDemoQuery = (
    key: 'seal' | 'washer' | 'custom',
    customText?: string
  ) => {
    setSelectedSavedReport(null);
    setDecisionPreset({ key, customText });
    navigateTo('decision');
  };

  const handleToggleSaveReport = (report: DecisionReport) => {
    setSavedReports((prev) => {
      const exists = prev.some((r) => r.id === report.id);
      if (exists) {
        showToast('已从收藏夹移除该决策卡');
        return prev.filter((r) => r.id !== report.id);
      }
      showToast('已收藏至本地档案，可按 ⌘K 随时调出');
      return [report, ...prev].slice(0, 12);
    });
  };

  const handleOpenSavedReport = (report: DecisionReport) => {
    setDecisionPreset(null);
    setSelectedSavedReport(report);
    navigateTo('decision');
  };

  const handleSendToSquare = (
    title: string,
    painPoint: string,
    regionTag: string,
    budget: string
  ) => {
    setSquareDraft({ title, painPoint, regionTag, budget });
    navigateTo('square');
  };

  const handleReportGapToRadar = (summary: string) => {
    setExtraRadarSignals((c) => c + 1);
    showToast(`已脱敏沉淀至区域缺口雷达：「${summary}」(+1 信号)`);
  };

  const handleAddIdea = (idea: CoCreationIdea) => {
    setIdeas((prev) => [idea, ...prev]);
    showToast('新需求已发布至共创广场，供应链可行性推演已生成');
  };

  const handleVoteIdea = (id: string) => {
    setIdeas((prev) =>
      prev.map((i) =>
        i.id === id
          ? { ...i, votes: i.votes + 1, sameRegionCount: i.sameRegionCount + 1 }
          : i
      )
    );
  };

  const handleAddRelay = (
    ideaId: string,
    relay: {
      user: string;
      region: string;
      type: '功能接龙' | '砍功能降价' | '避坑提醒';
      text: string;
    }
  ) => {
    setIdeas((prev) =>
      prev.map((i) =>
        i.id === ideaId
          ? {
              ...i,
              relays: [
                ...i.relays,
                { ...relay, id: `r-${Date.now()}`, likes: 1 },
              ],
            }
          : i
      )
    );
    showToast('功能接龙已提交，贡献凭证已记录');
  };

  const handleClaimB2B = (id: string, supplierName: string) => {
    setB2bItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, status: '已认领开团', claimedBy: supplierName }
          : item
      )
    );
    showToast(`「${supplierName}」已成功认领该需求池，供给方案将回流 C 端`);
  };

  const isReadingDensePage =
    activePage === 'decision' || activePage === 'square' || activePage === 'b2b';

  return (
    <div className="h-screen w-screen overflow-hidden relative bg-[#0A0C10] bg-subtle-grain text-[#F5F7FA] md:p-3 lg:p-4 flex items-center justify-center">
      {/* Lightweight 3D Perspective Particle Field */}
      <ParticleField3D dimmed={isReadingDensePage} paused={focusReading} />

      {/* Restrained Chromatic Depth Washes (Zero Garish Neon Purple Blobs) */}
      <div
        className={`pointer-events-none fixed -top-36 -left-24 w-[520px] h-[520px] rounded-full blur-[130px] animate-aurora z-0 transition-opacity duration-500 ${
          focusReading ? 'opacity-5' : 'opacity-22'
        }`}
        style={{ background: 'radial-gradient(circle, #1E3A5F 0%, transparent 70%)' }}
        aria-hidden="true"
      />
      <div
        className={`pointer-events-none fixed -bottom-32 -right-24 w-[480px] h-[480px] rounded-full blur-[135px] animate-aurora-delayed z-0 transition-opacity duration-500 ${
          focusReading ? 'opacity-5' : 'opacity-18'
        }`}
        style={{ background: 'radial-gradient(circle, #0284C7 0%, transparent 72%)' }}
        aria-hidden="true"
      />

      {/* 3-Pane Floating Liquid Glass OS Cockpit Shell */}
      <div className="relative z-10 w-full h-full max-w-[1680px] md:rounded-[26px] border border-white/[0.11] bg-transparent flex overflow-hidden shadow-[0_32px_96px_-24px_rgba(0,0,0,0.92)]">
        {/* PANE 1: Slim Vertical Icon Dock */}
        <LeftIconDock
          activePage={activePage}
          onNavigate={navigateTo}
          focusReading={focusReading}
          onToggleFocusReading={() => setFocusReading((v) => !v)}
          onOpenProfileDrawer={() => setProfileOpen(true)}
          onQuickCreate={() => navigateTo('decision')}
          copilotOpen={copilotOpen}
          onToggleCopilot={() => setCopilotOpen((v) => !v)}
          savedCount={savedReports.length}
        />

        {/* PANE 2: Center Main Dynamic Workspace (Transparent so 3D particles refract naturally behind glass cards) */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden bg-transparent">
          {/* Sleek Center Workspace Top Bar */}
          <header className="h-14 px-5 sm:px-7 border-b border-white/[0.08] flex items-center justify-between gap-4 shrink-0 bg-[#0B0E15]/55 backdrop-blur-xl">
            <div className="flex items-center gap-2.5 min-w-0">
              <h2 className="font-display text-sm sm:text-base font-semibold text-[#F5F7FA] truncate">
                {PAGE_META[activePage].title}
              </h2>
              <span className="hidden sm:inline-block px-2 py-0.5 rounded-md bg-white/[0.05] border border-white/[0.08] text-[11px] text-[#8E98A8]">
                {PAGE_META[activePage].tag}
              </span>
            </div>

            {/* Clean Monochrome Pill Tabs + Cmd+K Search Trigger */}
            <div className="flex items-center gap-2">
              <div className="hidden lg:flex items-center gap-0.5 p-1 rounded-xl bg-white/[0.035] border border-white/[0.08]">
                {QUICK_TABS.map((t) => {
                  const active = activePage === t.id;
                  return (
                    <button
                      key={t.id}
                      onClick={() => navigateTo(t.id)}
                      className={`px-3 py-1 rounded-lg text-[11px] font-medium transition-all duration-150 cursor-pointer ${
                        active
                          ? 'bg-[#F5F7FA] text-[#0A0C10] shadow-sm'
                          : 'text-[#8E98A8] hover:text-[#F5F7FA] hover:bg-white/[0.05]'
                      }`}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>

              <button
                onClick={() => setCmdOpen(true)}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.045] hover:bg-white/[0.09] border border-white/[0.09] text-xs text-[#8E98A8] hover:text-[#F5F7FA] transition-colors cursor-pointer"
                title="全局快捷检索 (Ctrl+K / ⌘K)"
              >
                <Search className="w-3.5 h-3.5" />
                <span className="hidden xl:inline text-[11px]">快速检索</span>
                <kbd className="hidden sm:inline-block px-1.5 py-0.5 rounded bg-black/40 border border-white/[0.1] text-[10px] font-mono-data text-[#8E98A8]">
                  ⌘K
                </kbd>
              </button>

              <button
                onClick={() => setProfileOpen(true)}
                className="md:hidden p-2 rounded-xl bg-white/[0.05] border border-white/[0.08] text-[#F5F7FA]"
                title="收藏、档案与治理"
              >
                <ShieldCheck className="w-4 h-4" />
              </button>

              {!copilotOpen && (
                <button
                  onClick={() => setCopilotOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.07] hover:bg-white/[0.12] border border-white/[0.12] text-xs font-medium text-[#F5F7FA] transition-colors cursor-pointer"
                >
                  <PanelRight className="w-3.5 h-3.5 text-[#38BDF8]" />
                  <span className="hidden sm:inline">消费管家</span>
                </button>
              )}
            </div>
          </header>

          {/* Independently Scrollable Center Stage with Weighted macOS Transitions */}
          <div ref={centerScrollRef} className="flex-1 overflow-y-auto scroll-smooth">
            <AnimatePresence mode="wait">
              <motion.div
                key={activePage}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="min-h-full"
              >
                {activePage === 'home' && (
                  <HomeLanding
                    onNavigate={navigateTo}
                    onStartDemoQuery={handleStartDemoQuery}
                    ideas={ideas}
                  />
                )}

                {activePage === 'decision' && (
                  <DecisionConsole
                    config={config}
                    initialPreset={decisionPreset}
                    initialSavedReport={selectedSavedReport}
                    savedReports={savedReports}
                    onToggleSaveReport={handleToggleSaveReport}
                    onOpenSavedReport={handleOpenSavedReport}
                    onOpenApiModal={() => setApiModalOpen(true)}
                    onSendToSquare={handleSendToSquare}
                    onReportGapToRadar={handleReportGapToRadar}
                  />
                )}

                {activePage === 'square' && (
                  <CoCreationSquare
                    ideas={ideas}
                    onAddIdea={handleAddIdea}
                    onVoteIdea={handleVoteIdea}
                    onAddRelay={handleAddRelay}
                    config={config}
                    draftFromDecision={squareDraft}
                    onClearDraft={() => setSquareDraft(null)}
                  />
                )}

                {activePage === 'radar' && (
                  <RegionalRadar
                    extraSignalsCount={extraRadarSignals}
                    onNavigate={navigateTo}
                  />
                )}

                {activePage === 'b2b' && (
                  <B2BDashboard items={b2bItems} onClaimItem={handleClaimB2B} />
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* PANE 3: Persistent Right AI Co-Pilot & 3D Topology Stream */}
        <RightCopilotPane
          config={config}
          isOpen={copilotOpen}
          onCloseMobile={() => setCopilotOpen(false)}
          onOpenProfileDrawer={() => setProfileOpen(true)}
          onLaunchFullDecision={(q) => handleStartDemoQuery('custom', q)}
        />
      </div>

      {/* Modals, Command Palette & Drawers */}
      <CommandPalette
        isOpen={cmdOpen}
        onClose={() => setCmdOpen(false)}
        onNavigate={navigateTo}
        onLaunchQuery={handleStartDemoQuery}
        savedReports={savedReports}
        onOpenSavedReport={handleOpenSavedReport}
      />
      <ApiConfigModal
        isOpen={apiModalOpen}
        config={config}
        onClose={() => setApiModalOpen(false)}
        onSave={handleSaveConfig}
      />
      <ProfileGovernanceDrawer
        isOpen={profileOpen}
        onClose={() => setProfileOpen(false)}
        onOpenEngineConfig={() => setApiModalOpen(true)}
        savedReports={savedReports}
        onOpenSavedReport={handleOpenSavedReport}
        onDeleteSavedReport={(id) =>
          setSavedReports((prev) => prev.filter((r) => r.id !== id))
        }
      />

      {/* Floating Glass Toast */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-full glass-panel-strong text-[#F5F7FA] text-xs font-medium shadow-2xl border border-white/[0.16]">
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;
