import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  ShieldCheck,
  AlertTriangle,
  XCircle,
  CheckCircle2,
  MapPin,
  Sliders,
  Eye,
  Truck,
  ArrowUpRight,
  Radar,
  MessageSquarePlus,
  Loader2,
  Share2,
  Check,
  ImagePlus,
  Copy,
  ChevronDown,
  ChevronUp,
  Send,
  Info,
  X,
  MessageCircleQuestion,
} from 'lucide-react';
import { DecisionReport, RegionTier, UserWeights } from '../types';
import { DEMO_REPORTS } from '../data/mockData';
import {
  DeepSeekConfig,
  followUpDecisionWithDeepSeek,
  generateDecisionWithDeepSeek,
} from '../services/deepseek';
import { TiltGlassCard } from './TiltGlassCard';

interface DecisionConsoleProps {
  config: DeepSeekConfig;
  initialPreset?: { key: 'seal' | 'washer' | 'custom'; customText?: string } | null;
  onOpenApiModal: () => void;
  onSendToSquare: (title: string, painPoint: string, regionTag: string, budget: string) => void;
  onReportGapToRadar: (summary: string) => void;
}

const REGIONS: RegionTier[] = [
  '一线城市（如上海/北京）',
  '三四线县城（如山东威海荣成）',
  '西南/西北乡镇（如四川凉山/甘肃定西）',
  '东北寒区农村（如黑龙江绥化乡镇）',
];

const QUICK_PROFILES: {
  id: string;
  label: string;
  weights: UserWeights;
}[] = [
  { id: 'tco', label: '极致省钱 TCO', weights: { price: 95, durability: 75, localAccess: 60, eco: 80 } },
  { id: 'elder', label: '长辈适老耐用', weights: { price: 70, durability: 95, localAccess: 90, eco: 65 } },
  { id: 'rural', label: '县乡可达优先', weights: { price: 80, durability: 85, localAccess: 98, eco: 60 } },
  { id: 'calm', label: '反过度消费', weights: { price: 85, durability: 90, localAccess: 60, eco: 95 } },
];

export const DecisionConsole: React.FC<DecisionConsoleProps> = ({
  config,
  initialPreset,
  onOpenApiModal,
  onSendToSquare,
  onReportGapToRadar,
}) => {
  const [query, setQuery] = useState(DEMO_REPORTS.seal.queryInput);
  const [region, setRegion] = useState<RegionTier>('三四线县城（如山东威海荣成）');
  const [budget, setBudget] = useState('¥50 - ¥80');
  const [activeProfile, setActiveProfile] = useState<string>('tco');
  const [weights, setWeights] = useState<UserWeights>(QUICK_PROFILES[0].weights);
  const [showAdvancedSliders, setShowAdvancedSliders] = useState(false);

  // Real local image upload preview
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [attachedImageUrl, setAttachedImageUrl] = useState<string | null>(null);

  const [report, setReport] = useState<DecisionReport>(DEMO_REPORTS.seal);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStage, setLoadingStage] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showEvidence, setShowEvidence] = useState(false);
  const [copiedCard, setCopiedCard] = useState(false);
  const [copiedKeywordId, setCopiedKeywordId] = useState<string | null>(null);
  const [gapReported, setGapReported] = useState(false);

  // Contextual multi-turn follow-up chat
  const [followUpInput, setFollowUpInput] = useState('');
  const [followUpHistory, setFollowUpHistory] = useState<
    { role: 'user' | 'assistant'; content: string }[]
  >([]);
  const [isFollowUpLoading, setIsFollowUpLoading] = useState(false);

  useEffect(() => {
    if (!initialPreset) return;
    if (initialPreset.key === 'seal') {
      loadPopularQuery('seal');
    } else if (initialPreset.key === 'washer') {
      loadPopularQuery('washer');
    } else if (initialPreset.key === 'custom' && initialPreset.customText) {
      setQuery(initialPreset.customText);
      runAnalysis(initialPreset.customText, region, budget);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialPreset]);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setAttachedImageUrl(url);
  };

  const clearAttachedImage = () => {
    if (attachedImageUrl) URL.revokeObjectURL(attachedImageUrl);
    setAttachedImageUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const loadPopularQuery = (key: 'seal' | 'washer') => {
    const preset = DEMO_REPORTS[key];
    setQuery(preset.queryInput);
    setRegion(preset.region as RegionTier);
    setBudget(preset.budget);
    setErrorMsg(null);
    setGapReported(false);
    setFollowUpHistory([]);
    runAnalysis(preset.queryInput, preset.region as RegionTier, preset.budget);
  };

  const runAnalysis = async (q = query, r = region, b = budget) => {
    if (!q.trim()) return;
    setErrorMsg(null);
    setGapReported(false);
    setFollowUpHistory([]);
    setIsLoading(true);
    setLoadingStage('正在连接 DeepSeek 引擎，解码真实功能与约束条件...');

    try {
      const liveResult = await generateDecisionWithDeepSeek({
        apiKey: config.apiKey,
        model: config.model,
        query: q,
        region: r,
        budget: b,
        weights,
        hasAttachedImage: Boolean(attachedImageUrl),
        onProgress: (stage) => setLoadingStage(stage),
      });
      setReport(liveResult);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '网络或接口响应异常';
      setErrorMsg(`DeepSeek 实时调用失败：${msg}`);
    } finally {
      setIsLoading(false);
      setLoadingStage('');
    }
  };

  const handleFollowUp = async (customQ?: string) => {
    const q = (customQ ?? followUpInput).trim();
    if (!q || isFollowUpLoading) return;
    setFollowUpInput('');
    const nextHistory = [...followUpHistory, { role: 'user' as const, content: q }];
    setFollowUpHistory(nextHistory);
    setIsFollowUpLoading(true);

    try {
      const reply = await followUpDecisionWithDeepSeek({
        apiKey: config.apiKey,
        model: config.model,
        report,
        history: followUpHistory,
        question: q,
      });
      setFollowUpHistory([...nextHistory, { role: 'assistant', content: reply }]);
    } catch {
      setFollowUpHistory([
        ...nextHistory,
        { role: 'assistant', content: '当前网络波动，暂未获取到补充回复，请重试。' },
      ]);
    } finally {
      setIsFollowUpLoading(false);
    }
  };

  const handleCopyCard = () => {
    const text = `【明衡 Clarify 决策卡】\n核心结论：${report.verdict.headline}\n需求：${report.queryTitle}\n地区：${report.region} | 预算：${report.budget}\n去伪建议：${report.decoded.detoxAdvice}\n首选平替：${report.alternatives[0]?.title}（${report.alternatives[0]?.priceRange}）\n防坑搜索词：${report.alternatives[0]?.searchKeyword}`;
    navigator.clipboard?.writeText(text);
    setCopiedCard(true);
    setTimeout(() => setCopiedCard(false), 2000);
  };

  const handleCopyKeyword = (id: string, keyword: string) => {
    navigator.clipboard?.writeText(keyword);
    setCopiedKeywordId(id);
    setTimeout(() => setCopiedKeywordId(null), 2000);
  };

  const renderStatusBadge = (status: 'green' | 'yellow' | 'red') => {
    if (status === 'green') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#2DD4BF]/15 text-[#2DD4BF] border border-[#2DD4BF]/25">
          <CheckCircle2 className="w-3 h-3" /> 绿灯匹配
        </span>
      );
    }
    if (status === 'yellow') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#F59E0B]/15 text-[#F59E0B] border border-[#F59E0B]/25">
          <AlertTriangle className="w-3 h-3" /> 黄灯妥协
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#F43F5E]/15 text-[#F43F5E] border border-[#F43F5E]/25">
        <XCircle className="w-3 h-3" /> 红灯避坑
      </span>
    );
  };

  return (
    <div className="px-5 sm:px-7 py-6 pb-24 text-[#F8FAFC]">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <span className="font-mono-data text-xs uppercase tracking-widest text-[#818CF8]">
            AI Decision Engine · 消费决策台
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#F8FAFC] mt-1">
            真实需求解码与口碑脱水
          </h1>
        </div>

        {/* Popular Queries (Real-user phrasing) */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-[#94A3B8]">大家都在查：</span>
          <button
            onClick={() => loadPopularQuery('seal')}
            className="px-3.5 py-1.5 rounded-full text-xs font-medium glass-pill hover:border-[#6366F1]/60 hover:bg-[#6366F1]/15 text-[#F8FAFC] transition-all cursor-pointer"
          >
            小海豹抱枕值不值 ¥129
          </button>
          <button
            onClick={() => loadPopularQuery('washer')}
            className="px-3.5 py-1.5 rounded-full text-xs font-medium glass-pill hover:border-[#6366F1]/60 hover:bg-[#6366F1]/15 text-[#F8FAFC] transition-all cursor-pointer"
          >
            寒区农村 ¥200 防冻洗衣
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left Glass Control Column */}
        <div className="xl:col-span-4 space-y-4 xl:sticky xl:top-5">
          <div className="glass-panel-strong rounded-3xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-[#F8FAFC]">
                粘贴商品链接 / 评论文本 / 需求描述
              </label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageSelect}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] bg-white/[0.06] border border-white/[0.1] text-[#94A3B8] hover:text-[#F8FAFC] hover:border-[#6366F1]/50 transition-colors cursor-pointer"
              >
                <ImagePlus className="w-3 h-3" />
                上传商品图
              </button>
            </div>

            <textarea
              rows={4}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="支持直接粘贴淘宝/京东口令、商品详情或评论区片段，也可以直接说出你的预算和使用场景..."
              className="w-full p-3.5 rounded-2xl bg-black/45 border border-white/[0.1] text-sm text-[#F8FAFC] placeholder:text-[#F8FAFC]/35 focus:outline-none focus:border-[#6366F1] resize-none leading-relaxed"
            />

            {/* Uploaded Image Thumbnail Preview */}
            {attachedImageUrl && (
              <div className="relative flex items-center gap-3 p-2.5 rounded-2xl bg-white/[0.04] border border-[#2DD4BF]/30">
                <img
                  src={attachedImageUrl}
                  alt="已上传的商品截图"
                  className="w-12 h-12 rounded-xl object-cover shrink-0 border border-white/10"
                />
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-medium text-[#2DD4BF]">已附加商品截图</div>
                  <div className="text-[11px] text-[#94A3B8] truncate">
                    将结合文字描述进行多维参数核验
                  </div>
                </div>
                <button
                  type="button"
                  onClick={clearAttachedImage}
                  className="p-1 rounded-full hover:bg-white/10 text-[#94A3B8] cursor-pointer"
                  aria-label="移除图片"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Region & Budget */}
            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium text-[#94A3B8] flex items-center gap-1.5 mb-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#818CF8]" /> 收货与使用地区（校验运费与可达性）
                </label>
                <select
                  value={region}
                  onChange={(e) => setRegion(e.target.value as RegionTier)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0C101A] border border-white/[0.12] text-xs text-[#F8FAFC] focus:outline-none focus:border-[#6366F1]"
                >
                  {REGIONS.map((r) => (
                    <option key={r} value={r} className="bg-[#0C101A] text-[#F8FAFC]">
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-medium text-[#94A3B8] block mb-1.5">
                  期望预算范围
                </label>
                <input
                  type="text"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-black/45 border border-white/[0.12] text-xs font-mono-data text-[#F8FAFC] focus:outline-none focus:border-[#6366F1]"
                />
              </div>
            </div>

            {/* Quick Preference Chips (Replaces heavy form friction) */}
            <div className="pt-3 border-t border-white/[0.08] space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#F8FAFC]">决策倾向预设</span>
                <button
                  type="button"
                  onClick={() => setShowAdvancedSliders(!showAdvancedSliders)}
                  className="inline-flex items-center gap-1 text-[11px] text-[#94A3B8] hover:text-[#818CF8] cursor-pointer"
                >
                  <Sliders className="w-3 h-3" />
                  高级权重参数
                  {showAdvancedSliders ? (
                    <ChevronUp className="w-3 h-3" />
                  ) : (
                    <ChevronDown className="w-3 h-3" />
                  )}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                {QUICK_PROFILES.map((prof) => {
                  const active = activeProfile === prof.id;
                  return (
                    <button
                      key={prof.id}
                      type="button"
                      onClick={() => {
                        setActiveProfile(prof.id);
                        setWeights(prof.weights);
                      }}
                      className={`px-3 py-1.5 rounded-xl text-[11px] font-medium border transition-all cursor-pointer ${
                        active
                          ? 'bg-[#6366F1]/20 border-[#6366F1]/60 text-[#F8FAFC]'
                          : 'bg-white/[0.04] border-white/[0.08] text-[#94A3B8] hover:text-[#F8FAFC]'
                      }`}
                    >
                      {prof.label}
                    </button>
                  );
                })}
              </div>

              {/* Collapsible Fine-Grained Sliders */}
              {showAdvancedSliders && (
                <div className="pt-2 space-y-2.5">
                  {[
                    { key: 'price' as const, label: '省钱与全周期成本(TCO)' },
                    { key: 'durability' as const, label: '耐用度与低故障率' },
                    { key: 'localAccess' as const, label: '本地可达与售后便利' },
                    { key: 'eco' as const, label: '反过度消费 / 可修复' },
                  ].map((w) => (
                    <div key={w.key} className="space-y-1">
                      <div className="flex justify-between text-[11px] text-[#94A3B8]">
                        <span>{w.label}</span>
                        <span className="font-mono-data text-[#F8FAFC]">{weights[w.key]}%</span>
                      </div>
                      <input
                        type="range"
                        min={10}
                        max={100}
                        value={weights[w.key]}
                        onChange={(e) => {
                          setActiveProfile('custom');
                          setWeights((prev) => ({ ...prev, [w.key]: Number(e.target.value) }));
                        }}
                        className="w-full accent-[#6366F1] h-1.5 bg-white/[0.12] rounded-lg cursor-pointer"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              onClick={() => runAnalysis()}
              disabled={isLoading}
              className="w-full py-3 rounded-full bg-gradient-to-r from-[#6366F1] to-[#0EA5E9] hover:brightness-110 disabled:opacity-60 text-white text-sm font-medium flex items-center justify-center gap-2 transition-all shadow-[0_0_24px_rgba(99,102,241,0.35)] cursor-pointer"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  DeepSeek 实时推理中...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  生成可解释决策报告
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Explainable Glass Decision Card */}
        <div className="xl:col-span-8 space-y-5">
          {errorMsg && (
            <div className="px-4 py-3 rounded-2xl bg-[#F43F5E]/15 border border-[#F43F5E]/30 text-xs text-[#FDA4AF] flex items-center justify-between gap-3">
              <span>{errorMsg}</span>
              <button
                onClick={onOpenApiModal}
                className="shrink-0 underline font-medium cursor-pointer"
              >
                检查引擎配置
              </button>
            </div>
          )}

          <AnimatePresence mode="wait">
            {isLoading ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="glass-panel-strong rounded-3xl p-12 flex flex-col items-center justify-center text-center min-h-[420px]"
              >
                <div className="w-14 h-14 rounded-2xl bg-[#6366F1]/15 border border-[#6366F1]/35 text-[#818CF8] flex items-center justify-center mb-4 shadow-[0_0_30px_rgba(99,102,241,0.25)]">
                  <Loader2 className="w-7 h-7 animate-spin" />
                </div>
                <h3 className="font-display text-2xl font-semibold text-[#F8FAFC]">
                  DeepSeek 多智能体协同核验中
                </h3>
                <p className="text-sm text-[#94A3B8] mt-2">{loadingStage}</p>
                <div className="mt-6 flex items-center gap-2 text-[11px] font-mono-data text-[#F8FAFC]/55">
                  <span className="text-[#818CF8]">[需求解码]</span>
                  <span>→</span>
                  <span className="text-[#2DD4BF]">[假评脱水]</span>
                  <span>→</span>
                  <span className="text-[#38BDF8]">[区域履约]</span>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key={report.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
                className="space-y-5"
              >
                {/* 0. Executive 3-Second Verdict Card (Answer First!) */}
                <div className="glass-panel-strong rounded-3xl p-6 sm:p-7 border-l-4 border-l-[#2DD4BF] relative overflow-hidden">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-2 max-w-2xl">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#2DD4BF]/18 text-[#2DD4BF] border border-[#2DD4BF]/30">
                          3 秒核心结论 · {report.verdict.actionLabel}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] bg-[#6366F1]/18 text-[#A5B4FC] font-medium border border-[#6366F1]/25">
                          {report.decoded.buyUrgency}
                        </span>
                      </div>
                      <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#F8FAFC] leading-snug">
                        {report.verdict.headline}
                      </h2>
                      <p className="text-sm font-medium text-[#2DD4BF]">
                        {report.verdict.savingsNote}
                      </p>
                    </div>
                    <button
                      onClick={handleCopyCard}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full glass-pill text-xs font-medium text-[#F8FAFC] hover:border-[#6366F1]/50 transition-colors cursor-pointer shrink-0"
                    >
                      {copiedCard ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#2DD4BF]" /> 已复制决策卡
                        </>
                      ) : (
                        <>
                          <Share2 className="w-3.5 h-3.5" /> 分享决策卡
                        </>
                      )}
                    </button>
                  </div>

                  {/* Honest Data Boundary Notice */}
                  <div className="mt-4 pt-3.5 border-t border-white/[0.08] flex items-start gap-2 text-[11px] text-[#94A3B8]">
                    <Info className="w-3.5 h-3.5 text-[#38BDF8] shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-[#F8FAFC]/85">依据与边界：</strong>
                      {report.verdict.honestyBoundary}
                    </span>
                  </div>
                </div>

                {/* 1. Decoded Need & Detox */}
                <div className="glass-panel-strong rounded-3xl p-6 sm:p-7">
                  <div className="pb-4 border-b border-white/[0.08]">
                    <h3 className="font-display text-lg font-semibold text-[#F8FAFC]">
                      {report.queryTitle}
                    </h3>
                    <p className="text-xs text-[#94A3B8] mt-1">
                      地区：{report.region} · 目标预算：{report.budget}
                    </p>
                  </div>

                  {/* Decoded Tags */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-5">
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8] mb-2">
                        核心功能诉求
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {report.decoded.coreFunctions.map((f) => (
                          <span
                            key={f}
                            className="px-2.5 py-1 rounded-lg bg-white/[0.06] border border-white/[0.1] text-xs text-[#F8FAFC]"
                          >
                            {f}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8] mb-2">
                        情绪与体验价值
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {report.decoded.emotionalValues.map((v) => (
                          <span
                            key={v}
                            className="px-2.5 py-1 rounded-lg bg-[#6366F1]/15 border border-[#6366F1]/25 text-xs text-[#38BDF8]"
                          >
                            {v}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8] mb-2">
                        硬性约束条件
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {report.decoded.constraints.map((c) => (
                          <span
                            key={c}
                            className="px-2.5 py-1 rounded-lg bg-black/35 border border-white/[0.08] text-xs text-[#94A3B8]"
                          >
                            {c}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Detox Callout */}
                  <div className="p-4 rounded-2xl bg-[#2DD4BF]/[0.08] border border-[#2DD4BF]/20 flex items-start gap-3">
                    <ShieldCheck className="w-5 h-5 text-[#2DD4BF] shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs font-semibold text-[#F8FAFC]">
                        去营销 / 伪需求排毒提示
                      </div>
                      <p className="text-xs text-[#F8FAFC]/80 mt-1 leading-relaxed">
                        {report.decoded.detoxAdvice}
                      </p>
                    </div>
                  </div>
                </div>

                {/* 2. Functional Equivalents & Actionable Search Keywords (Moved higher for real users!) */}
                <div className="glass-panel-strong rounded-3xl p-6 sm:p-7">
                  <div className="mb-4">
                    <h3 className="font-display text-xl font-semibold text-[#F8FAFC]">
                      功能等价与平替方案（含 TCO 全周期成本与防坑搜索词）
                    </h3>
                    <p className="text-xs text-[#94A3B8] mt-0.5">
                      明衡明确标出每个方案的「妥协与牺牲点」，并提供可直接复制去电商检索的参数关键词
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {report.alternatives.map((alt, idx) => (
                      <TiltGlassCard
                        key={alt.id}
                        maxTilt={3.5}
                        className={`rounded-2xl p-4 ${
                          idx === 0 ? 'border-[#6366F1]/55' : ''
                        }`}
                      >
                        <div className="flex flex-col h-full justify-between gap-3">
                          <div>
                            <div className="flex items-center justify-between gap-2 mb-2.5">
                              <span className="px-2 py-0.5 rounded-md bg-white/[0.1] text-[#F8FAFC] text-[10px] font-medium">
                                {alt.type}
                              </span>
                              <span className="font-mono-data text-xs font-semibold text-[#2DD4BF]">
                                匹配 {alt.matchScore}%
                              </span>
                            </div>
                            <h4 className="text-sm font-semibold text-[#F8FAFC] leading-snug">
                              {alt.title}
                            </h4>
                            <div className="font-mono-data text-base font-semibold text-[#818CF8] mt-1.5">
                              {alt.priceRange}
                            </div>
                            <p className="text-[11px] text-[#94A3B8] mt-1">{alt.tcoNote}</p>

                            <div className="mt-3 pt-3 border-t border-white/[0.08] space-y-2 text-xs">
                              <div>
                                <span className="font-medium text-[#2DD4BF]">优势：</span>
                                <span className="text-[#F8FAFC]/85">{alt.pros}</span>
                              </div>
                              <div>
                                <span className="font-medium text-[#F59E0B]">明确牺牲：</span>
                                <span className="text-[#F8FAFC]/75">{alt.tradeoff}</span>
                              </div>
                            </div>
                          </div>

                          {/* Actionable Search Keyword & Verify Question */}
                          <div className="pt-3 border-t border-white/[0.08] space-y-2">
                            {alt.searchKeyword && (
                              <button
                                type="button"
                                onClick={() => handleCopyKeyword(alt.id, alt.searchKeyword)}
                                className="w-full p-2.5 rounded-xl bg-black/45 hover:bg-[#6366F1]/18 border border-white/[0.1] hover:border-[#6366F1]/45 text-left transition-all cursor-pointer group"
                              >
                                <div className="flex items-center justify-between text-[10px] text-[#94A3B8] mb-1">
                                  <span>电商防坑搜索词</span>
                                  <span className="inline-flex items-center gap-1 text-[#38BDF8] font-medium">
                                    {copiedKeywordId === alt.id ? (
                                      <>
                                        <Check className="w-3 h-3 text-[#2DD4BF]" /> 已复制
                                      </>
                                    ) : (
                                      <>
                                        <Copy className="w-3 h-3" /> 一键复制
                                      </>
                                    )}
                                  </span>
                                </div>
                                <div className="font-mono-data text-[11px] text-[#F8FAFC] leading-snug break-all">
                                  {alt.searchKeyword}
                                </div>
                              </button>
                            )}
                            {alt.verifyQuestion && (
                              <div className="text-[11px] text-[#94A3B8] leading-relaxed">
                                <span className="text-[#A5B4FC] font-medium">下单前问客服：</span>
                                “{alt.verifyQuestion}”
                              </div>
                            )}
                          </div>
                        </div>
                      </TiltGlassCard>
                    ))}
                  </div>
                </div>

                {/* 3. Review Audit & AI Fake Review Dehydration */}
                <div className="glass-panel-strong rounded-3xl p-6 sm:p-7 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="font-display text-xl font-semibold text-[#F8FAFC]">
                        真实评价脱水仪
                      </h3>
                      <p className="text-xs text-[#94A3B8] mt-0.5">
                        基于品类抽样与语义特征（参考样本 {report.reviewAudit.totalAnalyzed.toLocaleString()} 条），过滤模板化好评与刷单噪声
                      </p>
                    </div>
                    <button
                      onClick={() => setShowEvidence(!showEvidence)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full glass-pill hover:border-[#6366F1]/50 text-xs font-medium text-[#F8FAFC] cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      {showEvidence ? '收起证据链溯源' : '展开证据链溯源'}
                    </button>
                  </div>

                  {/* Segmented Bar */}
                  <div className="space-y-2">
                    <div className="h-3 rounded-full overflow-hidden flex bg-black/40 p-0.5 border border-white/[0.08]">
                      <div
                        style={{ width: `${report.reviewAudit.verifiedRealPct}%` }}
                        className="bg-[#2DD4BF] h-full rounded-l-full shadow-[0_0_12px_rgba(45,212,191,0.5)]"
                      />
                      <div
                        style={{ width: `${report.reviewAudit.aiGeneratedPct}%` }}
                        className="bg-[#6366F1] h-full"
                      />
                      <div
                        style={{ width: `${report.reviewAudit.shillFarmPct}%` }}
                        className="bg-[#F43F5E] h-full rounded-r-full"
                      />
                    </div>
                    <div className="flex flex-wrap items-center gap-4 text-[11px] font-mono-data">
                      <span className="flex items-center gap-1.5 text-[#2DD4BF]">
                        <span className="w-2 h-2 rounded-full bg-[#2DD4BF]" />
                        真实有效 {report.reviewAudit.verifiedRealPct}%
                      </span>
                      <span className="flex items-center gap-1.5 text-[#818CF8]">
                        <span className="w-2 h-2 rounded-full bg-[#6366F1]" />
                        AI 模板评已过滤 {report.reviewAudit.aiGeneratedPct}%
                      </span>
                      <span className="flex items-center gap-1.5 text-[#F43F5E]">
                        <span className="w-2 h-2 rounded-full bg-[#F43F5E]" />
                        刷单返现已剔除 {report.reviewAudit.shillFarmPct}%
                      </span>
                    </div>
                  </div>

                  {/* Pros & Cons */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-2xl bg-[#2DD4BF]/[0.06] border border-[#2DD4BF]/20">
                      <div className="text-xs font-semibold text-[#2DD4BF] mb-2">
                        脱水后真实优点
                      </div>
                      <ul className="space-y-1.5 text-xs text-[#F8FAFC]/85">
                        {report.reviewAudit.realPros.map((p) => (
                          <li key={p} className="flex items-start gap-2">
                            <span className="text-[#2DD4BF] mt-0.5">•</span>
                            <span>{p}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="p-4 rounded-2xl bg-[#F43F5E]/[0.06] border border-[#F43F5E]/20">
                      <div className="text-xs font-semibold text-[#FDA4AF] mb-2">
                        高频避坑与追评暴露缺点
                      </div>
                      <ul className="space-y-1.5 text-xs text-[#F8FAFC]/85">
                        {report.reviewAudit.realCons.map((c) => (
                          <li key={c} className="flex items-start gap-2">
                            <span className="text-[#F43F5E] mt-0.5">•</span>
                            <span>{c}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Marketing Translations */}
                  {report.reviewAudit.marketingTranslations?.length > 0 && (
                    <div className="pt-2 space-y-2">
                      <div className="text-xs font-semibold text-[#F8FAFC]">
                        商家宣传话术解码对照
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {report.reviewAudit.marketingTranslations.map((t) => (
                          <div
                            key={t.hype}
                            className="p-3.5 rounded-2xl bg-black/35 border border-white/[0.08] text-xs"
                          >
                            <div className="text-[#94A3B8] line-through">{t.hype}</div>
                            <div className="text-[#F8FAFC] mt-1 font-medium">→ {t.reality}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Evidence Chain Drawer */}
                  {showEvidence && (
                    <div className="pt-3 border-t border-white/[0.08] space-y-2.5">
                      <div className="text-xs font-semibold text-[#F8FAFC]">
                        样本特征对照（可追溯证据链）
                      </div>
                      {report.reviewAudit.evidenceSnippets.map((ev) => (
                        <div
                          key={ev.id}
                          className={`p-3.5 rounded-2xl border text-xs ${
                            ev.tag === '真实追评'
                              ? 'bg-[#2DD4BF]/[0.05] border-[#2DD4BF]/25'
                              : 'bg-black/30 border-[#F43F5E]/25 opacity-80'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                            <span className="font-medium text-[#F8FAFC]">
                              {ev.author} · <span className="text-[#94A3B8] font-normal">{ev.region} · {ev.daysUsed}</span>
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${
                                ev.tag === '真实追评'
                                  ? 'bg-[#2DD4BF]/15 text-[#2DD4BF]'
                                  : 'bg-[#F43F5E]/15 text-[#FDA4AF]'
                              }`}
                            >
                              {ev.tag}
                            </span>
                          </div>
                          <p className="text-[#F8FAFC]/80 leading-relaxed">{ev.content}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* 4. Traffic Light Match Matrix */}
                <div className="glass-panel-strong rounded-3xl p-6 sm:p-7">
                  <h3 className="font-display text-xl font-semibold text-[#F8FAFC] mb-4">
                    需求-商品契合度红绿灯
                  </h3>
                  <div className="space-y-3">
                    {report.matchMatrix.map((m) => (
                      <div
                        key={m.dimension}
                        className="p-4 rounded-2xl bg-black/30 border border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2.5">
                            <span className="text-sm font-semibold text-[#F8FAFC]">
                              {m.dimension}
                            </span>
                            {renderStatusBadge(m.status)}
                          </div>
                          <p className="text-xs text-[#F8FAFC]/80">{m.summary}</p>
                        </div>
                        <div className="text-[11px] text-[#94A3B8] sm:text-right max-w-xs">
                          依据：{m.evidence}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 5. Omnichannel & Rural Fulfillment Routing */}
                <div className="glass-panel-strong rounded-3xl p-6 sm:p-7 space-y-4">
                  <div>
                    <h3 className="font-display text-xl font-semibold text-[#F8FAFC] flex items-center gap-2">
                      <Truck className="w-5 h-5 text-[#818CF8]" />
                      全渠道有货与区域履约路由
                    </h3>
                    <p className="text-xs text-[#94A3B8] mt-0.5">
                      基于「{report.region}」检测配送可达性、运费倒挂与县域拼单路径
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                    {report.channels.map((ch) => (
                      <div
                        key={ch.channel}
                        className={`p-4 rounded-2xl border text-xs space-y-2 ${
                          ch.available
                            ? 'bg-black/30 border-white/[0.1]'
                            : 'bg-[#F43F5E]/[0.08] border-[#F43F5E]/30'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="px-2 py-0.5 rounded-full bg-white/[0.08] text-[10px] font-medium text-[#F8FAFC]/80">
                            {ch.type}
                          </span>
                          <span
                            className={`text-[10px] font-semibold ${
                              ch.available ? 'text-[#2DD4BF]' : 'text-[#FDA4AF]'
                            }`}
                          >
                            {ch.available ? '推荐可达' : '运费倒挂/受限'}
                          </span>
                        </div>
                        <div className="font-semibold text-sm text-[#F8FAFC]">{ch.channel}</div>
                        <div className="flex items-baseline justify-between font-mono-data">
                          <span className="text-base font-semibold text-[#F8FAFC]">{ch.price}</span>
                          <span className="text-[11px] text-[#94A3B8]">{ch.eta}</span>
                        </div>
                        <div className="text-[11px] text-[#818CF8] font-medium">{ch.shipping}</div>
                        <p className="text-[11px] text-[#94A3B8] pt-1 border-t border-white/[0.08]">
                          {ch.note}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Closed-Loop Action Banner */}
                  <div className="mt-4 p-5 rounded-2xl bg-gradient-to-r from-[#6366F1]/15 via-white/[0.04] to-[#2DD4BF]/10 border border-white/[0.12] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="text-xs font-mono-data text-[#818CF8] flex items-center gap-1.5">
                        <Radar className="w-3.5 h-3.5" />
                        {report.hasRegionalGap ? '已捕获区域供需缺口信号' : '仍觉得市面上没有完美产品？'}
                      </div>
                      <p className="text-xs text-[#F8FAFC]/80 leading-relaxed max-w-xl">
                        {report.gapSummary ||
                          '你可以将本次未满足的功能诉求一键转入「需求共创广场」发起功能接龙，或匿名计入区域供需雷达。'}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2 shrink-0">
                      <button
                        onClick={() => {
                          setGapReported(true);
                          onReportGapToRadar(report.queryTitle);
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full glass-pill hover:bg-white/[0.12] text-xs font-medium text-[#F8FAFC] transition-colors cursor-pointer"
                      >
                        {gapReported ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#2DD4BF]" /> 已记入区域雷达
                          </>
                        ) : (
                          <>
                            <Radar className="w-3.5 h-3.5" /> 记入区域缺口
                          </>
                        )}
                      </button>
                      <button
                        onClick={() =>
                          onSendToSquare(
                            `如果${report.queryTitle}能做得更实用就好了`,
                            report.queryInput,
                            report.region.split('（')[0],
                            report.budget
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-[#6366F1] to-[#0EA5E9] hover:brightness-110 text-xs font-medium text-white transition-all cursor-pointer"
                      >
                        <MessageSquarePlus className="w-3.5 h-3.5" />
                        一键转入共创广场
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* 6. Contextual Multi-Turn Follow-Up Chat */}
                <div className="glass-panel-strong rounded-3xl p-6 sm:p-7 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h3 className="font-display text-lg font-semibold text-[#F8FAFC] flex items-center gap-2">
                        <MessageCircleQuestion className="w-5 h-5 text-[#38BDF8]" />
                        基于当前决策报告继续追问
                      </h3>
                      <p className="text-xs text-[#94A3B8] mt-0.5">
                        针对尺寸、水压、预算浮动或具体店铺参数，实时追问 DeepSeek 决策顾问
                      </p>
                    </div>
                  </div>

                  {/* Quick Follow-Up Suggestions */}
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      '预算提高 50% 会有质的飞跃吗？',
                      '下单前最容易踩坑的隐藏参数是什么？',
                      '如果买给家中长辈用，最该注意哪一点？',
                    ].map((sq) => (
                      <button
                        key={sq}
                        type="button"
                        onClick={() => handleFollowUp(sq)}
                        disabled={isFollowUpLoading}
                        className="px-3 py-1.5 rounded-full bg-white/[0.05] hover:bg-[#6366F1]/20 border border-white/[0.08] text-[11px] text-[#F8FAFC]/85 transition-colors cursor-pointer"
                      >
                        {sq}
                      </button>
                    ))}
                  </div>

                  {/* Chat Thread */}
                  {followUpHistory.length > 0 && (
                    <div className="space-y-3 pt-2 max-h-72 overflow-y-auto pr-1">
                      {followUpHistory.map((msg, i) => (
                        <div
                          key={i}
                          className={`p-3.5 rounded-2xl text-xs leading-relaxed ${
                            msg.role === 'user'
                              ? 'bg-[#6366F1]/18 border border-[#6366F1]/30 text-[#F8FAFC] ml-8'
                              : 'bg-black/40 border border-white/[0.1] text-[#F8FAFC]/90 mr-8'
                          }`}
                        >
                          <div className="text-[10px] font-mono-data text-[#94A3B8] mb-1">
                            {msg.role === 'user' ? '你的追问' : '明衡决策顾问'}
                          </div>
                          {msg.content}
                        </div>
                      ))}
                      {isFollowUpLoading && (
                        <div className="p-3.5 rounded-2xl bg-black/40 border border-white/[0.1] text-xs text-[#94A3B8] flex items-center gap-2 mr-8">
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-[#38BDF8]" />
                          正在结合报告上下文生成补充建议...
                        </div>
                      )}
                    </div>
                  )}

                  {/* Follow-Up Input Bar */}
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleFollowUp();
                    }}
                    className="flex gap-2"
                  >
                    <input
                      type="text"
                      value={followUpInput}
                      onChange={(e) => setFollowUpInput(e.target.value)}
                      placeholder="继续追问细节（例如：家里没有独立上下水能安装吗？）..."
                      className="flex-1 px-4 py-2.5 rounded-full bg-black/45 border border-white/[0.12] text-xs text-[#F8FAFC] placeholder:text-[#F8FAFC]/35 focus:outline-none focus:border-[#6366F1]"
                    />
                    <button
                      type="submit"
                      disabled={isFollowUpLoading || !followUpInput.trim()}
                      className="px-5 py-2.5 rounded-full bg-gradient-to-r from-[#6366F1] to-[#0EA5E9] hover:brightness-110 disabled:opacity-50 text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" /> 追问
                    </button>
                  </form>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
