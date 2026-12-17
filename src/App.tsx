import React, { useState, useRef } from 'react';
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
import { ParticleField3D } from './components/ParticleField3D';
import {
  B2BDemandPoolItem,
  CoCreationIdea,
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

const PAGE_META: Record<PageId, { title: string; subtitle: string }> = {
  home: { title: '明衡 · 消费决策工作台', subtitle: 'CLARIFY WORKSPACE' },
  decision: { title: 'AI 消费决策台', subtitle: 'DECISION & TCO ENGINE' },
  square: { title: '需求共创广场', subtitle: 'CO-CREATION SQUARE' },
  radar: { title: '区域供需缺口雷达', subtitle: 'REGIONAL GAP RADAR' },
  b2b: { title: 'B 端供给认领看板', subtitle: 'SUPPLIER & C2M PORTAL' },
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
  const [focusReading, setFocusReading] = useState(false);
  const [copilotOpen, setCopilotOpen] = useState(true);

  const centerScrollRef = useRef<HTMLDivElement | null>(null);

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
    showToast(`DeepSeek 实时引擎已更新（${next.model}）`);
  };

  const handleStartDemoQuery = (
    key: 'seal' | 'washer' | 'custom',
    customText?: string
  ) => {
    setDecisionPreset({ key, customText });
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
    showToast(`已脱敏沉淀至区域缺口雷达：「${summary}」(+1 缺口信号)`);
  };

  const handleAddIdea = (idea: CoCreationIdea) => {
    setIdeas((prev) => [idea, ...prev]);
    showToast('新需求已发布至共创广场，AI 可行性推演已生成');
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
    <div className="h-screen w-screen overflow-hidden relative bg-[#06070A] text-[#F8FAFC] md:p-3 lg:p-4 flex items-center justify-center">
      {/* Lightweight 3D Perspective Particle Field floating behind the Glass OS Window */}
      <ParticleField3D dimmed={isReadingDensePage} paused={focusReading} />

      {/* GPU-Composited Ambient Aurora Lights */}
      <div
        className={`pointer-events-none fixed -top-32 -left-24 w-[520px] h-[520px] rounded-full blur-[120px] animate-aurora z-0 transition-opacity duration-500 ${
          focusReading ? 'opacity-5' : 'opacity-28'
        }`}
        style={{ background: 'radial-gradient(circle, #6366F1 0%, transparent 70%)' }}
        aria-hidden="true"
      />
      <div
        className={`pointer-events-none fixed -bottom-28 -right-24 w-[480px] h-[480px] rounded-full blur-[130px] animate-aurora-delayed z-0 transition-opacity duration-500 ${
          focusReading ? 'opacity-5' : 'opacity-24'
        }`}
        style={{ background: 'radial-gradient(circle, #0EA5E9 0%, transparent 70%)' }}
        aria-hidden="true"
      />

      {/* 3-Pane Floating Liquid Glass OS Cockpit Shell (transparent center canvas so 3D particles flow freely behind glass cards) */}
      <div className="relative z-10 w-full h-full max-w-[1680px] md:rounded-[28px] border border-white/[0.12] bg-transparent flex overflow-hidden shadow-[0_30px_90px_-20px_rgba(0,0,0,0.85)]">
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
        />

        {/* PANE 2: Center Main Dynamic Workspace (Transparent so 3D particles shine unobstructed between glass cards) */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden bg-transparent">
          {/* Sleek Center Workspace Top Bar */}
          <header className="h-14 px-5 sm:px-7 border-b border-white/[0.08] flex items-center justify-between gap-4 shrink-0 bg-[#080B12]/50 backdrop-blur-xl">
            <div className="flex items-center gap-3 min-w-0">
              <h2 className="font-display text-base sm:text-lg font-semibold text-[#F8FAFC] truncate">
                {PAGE_META[activePage].title}
              </h2>
              <span className="hidden sm:inline-block px-2 py-0.5 rounded-md bg-white/[0.05] border border-white/[0.08] text-[10px] font-mono-data text-[#94A3B8]">
                {PAGE_META[activePage].subtitle}
              </span>
            </div>

            {/* Reference-style Pill Tabs for Instant Switching + Quick Utility Icons */}
            <div className="flex items-center gap-2">
              <div className="hidden lg:flex items-center gap-1 p-1 rounded-xl bg-white/[0.04] border border-white/[0.08]">
                {QUICK_TABS.map((t) => {
                  const active = activePage === t.id;
                  return (
                    <button
                      key={t.id}
                      onClick={() => navigateTo(t.id)}
                      className={`px-3 py-1 rounded-lg text-[11px] font-medium transition-all cursor-pointer ${
                        active
                          ? 'bg-gradient-to-r from-[#6366F1] to-[#4F46E5] text-white shadow-[0_0_14px_rgba(99,102,241,0.45)]'
                          : 'text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-white/[0.05]'
                      }`}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>

              <button
                onClick={() => navigateTo('decision')}
                className="p-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-[#94A3B8] hover:text-[#F8FAFC] transition-colors cursor-pointer"
                title="快速检索与决策解码"
              >
                <Search className="w-4 h-4" />
              </button>

              <button
                onClick={() => setProfileOpen(true)}
                className="md:hidden p-2 rounded-xl bg-white/[0.05] border border-white/[0.08] text-[#818CF8]"
                title="档案与治理"
              >
                <ShieldCheck className="w-4 h-4" />
              </button>

              {!copilotOpen && (
                <button
                  onClick={() => setCopilotOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#6366F1]/20 border border-[#6366F1]/40 text-xs font-medium text-[#A5B4FC] hover:bg-[#6366F1]/30 transition-colors cursor-pointer"
                >
                  <PanelRight className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">AI 管家</span>
                </button>
              )}
            </div>
          </header>

          {/* Independently Scrollable Center Canvas with 3D Spatial Transitions */}
          <div ref={centerScrollRef} className="flex-1 overflow-y-auto scroll-smooth">
            <AnimatePresence mode="wait">
              <motion.div
                key={activePage}
                initial={{ opacity: 0, y: 10, scale: 0.99 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.99 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                className="min-h-full"
              >
                {activePage === 'home' && (
                  <HomeLanding
                    onNavigate={navigateTo}
                    onStartDemoQuery={handleStartDemoQuery}
                  />
                )}

                {activePage === 'decision' && (
                  <DecisionConsole
                    config={config}
                    initialPreset={decisionPreset}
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

      {/* Modals & Drawers */}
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
      />

      {/* Floating Glass Toast */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-full glass-panel-strong text-[#F8FAFC] text-xs font-medium shadow-2xl border border-[#6366F1]/45">
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;
