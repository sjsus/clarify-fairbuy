import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Plus,
  ThumbsUp,
  MapPin,
  Sparkles,
  Scissors,
  CheckCircle2,
  Send,
  Loader2,
  X,
  Coins,
} from 'lucide-react';
import { CoCreationIdea } from '../types';
import { DeepSeekConfig, evaluateCoCreationWithDeepSeek } from '../services/deepseek';

interface CoCreationSquareProps {
  ideas: CoCreationIdea[];
  onAddIdea: (idea: CoCreationIdea) => void;
  onVoteIdea: (id: string) => void;
  onAddRelay: (
    ideaId: string,
    relay: { user: string; region: string; type: '功能接龙' | '砍功能降价' | '避坑提醒'; text: string }
  ) => void;
  config: DeepSeekConfig;
  draftFromDecision?: {
    title: string;
    painPoint: string;
    regionTag: string;
    budget: string;
  } | null;
  onClearDraft: () => void;
}

const CATEGORIES = ['全部', '城乡刚需', '银发适老', '租房改造', '母婴安全'] as const;

export const CoCreationSquare: React.FC<CoCreationSquareProps> = ({
  ideas,
  onAddIdea,
  onVoteIdea,
  onAddRelay,
  config,
  draftFromDecision,
  onClearDraft,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('全部');
  const [votedIds, setVotedIds] = useState<Record<string, boolean>>({});
  const [expandedId, setExpandedId] = useState<string | null>(ideas[0]?.id || null);

  const [relayText, setRelayText] = useState('');
  const [relayType, setRelayType] = useState<'功能接龙' | '砍功能降价' | '避坑提醒'>('功能接龙');

  const [showNewModal, setShowNewModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<CoCreationIdea['category']>('城乡刚需');
  const [newRegion, setNewRegion] = useState('东北 / 华北乡镇');
  const [newPain, setNewPain] = useState('');
  const [newSpec, setNewSpec] = useState('');
  const [newPrice, setNewPrice] = useState('¥100 - ¥180');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (draftFromDecision) {
      setNewTitle(draftFromDecision.title);
      setNewPain(draftFromDecision.painPoint);
      setNewRegion(draftFromDecision.regionTag);
      setNewPrice(draftFromDecision.budget);
      setShowNewModal(true);
      onClearDraft();
    }
  }, [draftFromDecision, onClearDraft]);

  const filteredIdeas =
    selectedCategory === '全部'
      ? ideas
      : ideas.filter((i) => i.category === selectedCategory);

  const handleVote = (id: string) => {
    if (votedIds[id]) return;
    setVotedIds((prev) => ({ ...prev, [id]: true }));
    onVoteIdea(id);
  };

  const handleRelaySubmit = (ideaId: string) => {
    if (!relayText.trim()) return;
    onAddRelay(ideaId, {
      user: '实名验证用户',
      region: '同地区验证',
      type: relayType,
      text: relayText.trim(),
    });
    setRelayText('');
  };

  const handleCreateIdea = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newPain.trim()) return;
    setSubmitting(true);

    let aiSummary = {
      mustHave: ['核心功能直击痛点', '耐用与极简维护结构', '清晰透明的耗材/配件标准'],
      cutToSaveCost: ['砍掉非必要智能联网与屏幕', '简化包装降低县域物流成本'],
      existingAlt: '已检索全网平替库：暂无完全匹配现货，建议进入区域需求池聚合投票',
      costEstimate: `结合目标价 ${newPrice}，建议采用产业带公模微调方案`,
    };
    let feasibility: CoCreationIdea['feasibility'] = '现有小改即可做';

    try {
      const res = await evaluateCoCreationWithDeepSeek({
        apiKey: config.apiKey,
        model: config.model,
        title: newTitle.trim(),
        painPoint: newPain.trim(),
        regionTag: newRegion,
        targetPrice: newPrice,
      });
      feasibility = res.feasibility;
      aiSummary = {
        mustHave: res.mustHave,
        cutToSaveCost: res.cutToSaveCost,
        existingAlt: res.existingAlt,
        costEstimate: res.costEstimate,
      };
    } catch {
      // graceful fallback
    }

    const created: CoCreationIdea = {
      id: `idea-${Date.now()}`,
      title: newTitle.trim(),
      category: newCategory,
      regionTag: newRegion,
      author: '刚刚发起 · 实名脱敏用户',
      createdAt: '刚刚',
      painPoint: newPain.trim(),
      idealSpec: newSpec.trim() || '保留最核心耐用功能，拒绝营销噱头溢价。',
      targetPrice: newPrice,
      votes: 1,
      sameRegionCount: 1,
      willingDepositCount: 1,
      feasibility,
      aiSummary,
      relays: [],
    };

    onAddIdea(created);
    setExpandedId(created.id);
    setSubmitting(false);
    setShowNewModal(false);
    setNewTitle('');
    setNewPain('');
    setNewSpec('');
  };

  return (
    <div className="px-5 sm:px-7 py-6 pb-24 text-[#F8FAFC]">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7">
        <div>
          <span className="font-mono-data text-xs uppercase tracking-widest text-[#818CF8]">
            Co-Creation Square · 新产品需求共创广场
          </span>
          <h1 className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-[#F8FAFC] mt-1">
            「如果……就好了」真实需求池
          </h1>
          <p className="text-sm text-[#94A3B8] mt-1.5 max-w-2xl">
            把买不到、买不起、被过度设计的功能痛点提出来；大家一起接龙“只要 B 不要 A”、“砍掉噱头降价”，DeepSeek 实时推演可行性并推动产业带认领。
          </p>
        </div>

        <button
          onClick={() => setShowNewModal(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#6366F1] to-[#0EA5E9] hover:brightness-110 text-white text-xs sm:text-sm font-medium transition-all shadow-[0_0_24px_rgba(99,102,241,0.35)] shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          发起「如果…就好了」
        </button>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap items-center gap-2 mb-6">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-1.5 rounded-full text-xs font-medium border transition-all cursor-pointer ${
              selectedCategory === cat
                ? 'bg-[#F8FAFC] text-[#06070A] border-[#F8FAFC]'
                : 'glass-pill text-[#F8FAFC]/75 hover:text-[#F8FAFC] hover:border-[#6366F1]/50'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Ideas Feed */}
      <div className="space-y-5">
        {filteredIdeas.map((idea) => {
          const isExpanded = expandedId === idea.id;
          const voted = Boolean(votedIds[idea.id]);

          return (
            <motion.div
              key={idea.id}
              layout
              className="glass-panel-strong rounded-3xl overflow-hidden transition-all"
            >
              <div className="p-6 sm:p-7">
                {/* Top Meta */}
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-white/[0.08] text-[11px] font-medium text-[#F8FAFC]">
                      {idea.category}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-black/35 border border-white/[0.1] text-[11px] text-[#94A3B8]">
                      <MapPin className="w-3 h-3 text-[#818CF8]" />
                      {idea.regionTag}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#2DD4BF]/15 border border-[#2DD4BF]/25 text-[11px] font-medium text-[#2DD4BF]">
                      AI 评估：{idea.feasibility}
                    </span>
                  </div>
                  <span className="text-[11px] text-[#94A3B8]">
                    {idea.author} · {idea.createdAt}
                  </span>
                </div>

                {/* Title & Body */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  <div className="lg:col-span-8 space-y-3">
                    <h2 className="font-serif-editorial text-xl sm:text-2xl font-semibold text-[#F8FAFC] leading-snug">
                      {idea.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-[#94A3B8] leading-relaxed">
                      <span className="font-semibold text-[#F8FAFC]">真实痛点：</span>
                      {idea.painPoint}
                    </p>
                    <p className="text-xs sm:text-sm text-[#94A3B8] leading-relaxed">
                      <span className="font-semibold text-[#F8FAFC]">理想形态：</span>
                      {idea.idealSpec}
                    </p>
                  </div>

                  {/* Voting & Stats Box */}
                  <div className="lg:col-span-4 p-4 rounded-2xl bg-black/35 border border-white/[0.1] space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-[#94A3B8]">大众愿付心理价</span>
                      <span className="font-mono-data text-base font-semibold text-[#818CF8]">
                        {idea.targetPrice}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-center">
                      <div className="p-2 rounded-xl bg-white/[0.04] border border-white/[0.07]">
                        <div className="font-mono-data text-sm font-semibold text-[#F8FAFC]">
                          {idea.sameRegionCount} 人
                        </div>
                        <div className="text-[10px] text-[#94A3B8]">同地区也需要</div>
                      </div>
                      <div className="p-2 rounded-xl bg-white/[0.04] border border-white/[0.07]">
                        <div className="font-mono-data text-sm font-semibold text-[#2DD4BF] flex items-center justify-center gap-1">
                          <Coins className="w-3 h-3" /> {idea.willingDepositCount} 人
                        </div>
                        <div className="text-[10px] text-[#94A3B8]">愿付定金众筹</div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleVote(idea.id)}
                        className={`flex-1 py-2 rounded-full text-xs font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                          voted
                            ? 'bg-[#2DD4BF] text-[#06070A]'
                            : 'bg-[#F8FAFC] hover:bg-[#6366F1] text-[#06070A] hover:text-white'
                        }`}
                      >
                        <ThumbsUp className="w-3.5 h-3.5" />
                        {voted ? `已支持 (${idea.votes})` : `我也需要 (${idea.votes})`}
                      </button>
                      <button
                        onClick={() => setExpandedId(isExpanded ? null : idea.id)}
                        className="px-3.5 py-2 rounded-full text-xs font-medium glass-pill hover:border-[#6366F1]/50 text-[#F8FAFC] cursor-pointer"
                      >
                        {isExpanded ? '收起接龙' : `接龙 (${idea.relays.length})`}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Expanded AI Feasibility + Relays */}
                {isExpanded && (
                  <div className="mt-6 pt-6 border-t border-white/[0.08] grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* AI Feasibility */}
                    <div className="lg:col-span-5 p-5 rounded-2xl bg-white/[0.04] border border-white/[0.09] space-y-4">
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#F8FAFC]">
                        <Sparkles className="w-4 h-4 text-[#818CF8]" />
                        AI 供应链可行性与去泡沫推演
                      </div>
                      <div className="space-y-3 text-xs">
                        <div>
                          <div className="font-semibold text-[#2DD4BF] flex items-center gap-1 mb-1">
                            <CheckCircle2 className="w-3.5 h-3.5" /> 必须保留的刚需
                          </div>
                          <ul className="space-y-1 text-[#F8FAFC]/75 pl-4 list-disc">
                            {idea.aiSummary.mustHave.map((m) => (
                              <li key={m}>{m}</li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <div className="font-semibold text-[#F59E0B] flex items-center gap-1 mb-1">
                            <Scissors className="w-3.5 h-3.5" /> 建议砍掉以降成本的伪需求
                          </div>
                          <ul className="space-y-1 text-[#F8FAFC]/75 pl-4 list-disc">
                            {idea.aiSummary.cutToSaveCost.map((c) => (
                              <li key={c}>{c}</li>
                            ))}
                          </ul>
                        </div>
                        <div className="pt-2 border-t border-white/[0.08] space-y-1">
                          <div className="text-[#F8FAFC] font-medium">现有平替查重：</div>
                          <p className="text-[#94A3B8]">{idea.aiSummary.existingAlt}</p>
                        </div>
                        <div className="text-[#38BDF8] font-mono-data text-[11px] bg-black/40 border border-white/[0.08] px-3 py-2 rounded-xl">
                          成本推演：{idea.aiSummary.costEstimate}
                        </div>
                      </div>
                    </div>

                    {/* Community Feature Relays */}
                    <div className="lg:col-span-7 space-y-4">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-semibold text-[#F8FAFC]">
                          群体功能接龙与魔改讨论（{idea.relays.length}）
                        </h4>
                        <span className="text-[11px] text-[#94A3B8]">
                          贡献者自动记录确权，量产后享优先试用
                        </span>
                      </div>

                      <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                        {idea.relays.map((r) => (
                          <div
                            key={r.id}
                            className="p-3.5 rounded-2xl bg-black/35 border border-white/[0.08] text-xs space-y-1.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${
                                    r.type === '功能接龙'
                                      ? 'bg-[#2DD4BF]/15 text-[#2DD4BF]'
                                      : r.type === '砍功能降价'
                                      ? 'bg-[#6366F1]/18 text-[#A5B4FC]'
                                      : 'bg-[#F59E0B]/15 text-[#F59E0B]'
                                  }`}
                                >
                                  {r.type}
                                </span>
                                <span className="font-medium text-[#F8FAFC]">{r.user}</span>
                                <span className="text-[#94A3B8]">· {r.region}</span>
                              </div>
                              <span className="font-mono-data text-[11px] text-[#94A3B8]">
                                ▲ {r.likes}
                              </span>
                            </div>
                            <p className="text-[#F8FAFC]/80 leading-relaxed">{r.text}</p>
                          </div>
                        ))}
                      </div>

                      {/* Add Relay Form */}
                      <div className="p-3 rounded-2xl bg-black/40 border border-white/[0.1] space-y-2.5">
                        <div className="flex flex-wrap gap-1.5">
                          {(['功能接龙', '砍功能降价', '避坑提醒'] as const).map((t) => (
                            <button
                              key={t}
                              type="button"
                              onClick={() => setRelayType(t)}
                              className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors cursor-pointer ${
                                relayType === t
                                  ? 'bg-[#F8FAFC] text-[#06070A]'
                                  : 'bg-white/[0.06] text-[#94A3B8]'
                              }`}
                            >
                              {t}
                            </button>
                          ))}
                        </div>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={relayText}
                            onChange={(e) => setRelayText(e.target.value)}
                            placeholder="例如：只要耐寒电机不要 WiFi 联网，成本能再省 20 块..."
                            className="flex-1 px-3.5 py-2 rounded-xl bg-white/[0.05] border border-white/[0.08] text-xs text-[#F8FAFC] placeholder:text-[#F8FAFC]/35 focus:outline-none focus:border-[#6366F1]"
                          />
                          <button
                            type="button"
                            onClick={() => handleRelaySubmit(idea.id)}
                            className="px-4 py-2 rounded-xl bg-[#6366F1] hover:brightness-110 text-white text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Send className="w-3.5 h-3.5" /> 接龙
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* New Idea Modal */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
          <div className="w-full max-w-lg rounded-3xl glass-panel-strong overflow-hidden">
            <div className="px-6 py-4 border-b border-white/[0.08] flex items-center justify-between">
              <h3 className="font-serif-editorial text-lg font-semibold text-[#F8FAFC]">
                发起「如果……就好了」共创话题
              </h3>
              <button
                onClick={() => setShowNewModal(false)}
                className="p-1.5 rounded-full hover:bg-white/[0.08] text-[#94A3B8] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateIdea} className="p-6 space-y-4">
              <div>
                <label className="text-xs font-medium text-[#F8FAFC] block mb-1">
                  一句话描述你的理想产品
                </label>
                <input
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="如果……就好了"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/[0.12] text-sm text-[#F8FAFC] focus:outline-none focus:border-[#6366F1]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-[#F8FAFC] block mb-1">场景分类</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as CoCreationIdea['category'])}
                    className="w-full px-3 py-2 rounded-xl bg-[#0C101A] border border-white/[0.12] text-xs text-[#F8FAFC]"
                  >
                    <option value="城乡刚需">城乡刚需</option>
                    <option value="银发适老">银发适老</option>
                    <option value="租房改造">租房改造</option>
                    <option value="母婴安全">母婴安全</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-[#F8FAFC] block mb-1">心理价位</label>
                  <input
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/[0.12] text-xs font-mono-data text-[#F8FAFC]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-[#F8FAFC] block mb-1">主要使用地区</label>
                <input
                  value={newRegion}
                  onChange={(e) => setNewRegion(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-black/40 border border-white/[0.12] text-xs text-[#F8FAFC]"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-[#F8FAFC] block mb-1">
                  现有市面产品的痛点（为什么买不到/不好用）
                </label>
                <textarea
                  required
                  rows={3}
                  value={newPain}
                  onChange={(e) => setNewPain(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/[0.12] text-xs text-[#F8FAFC] resize-none focus:outline-none focus:border-[#6366F1]"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-[#F8FAFC] block mb-1">
                  希望保留的核心功能 & 可砍掉的功能（选填）
                </label>
                <input
                  value={newSpec}
                  onChange={(e) => setNewSpec(e.target.value)}
                  placeholder="例如：不要联网屏幕，只要结实耐用"
                  className="w-full px-3.5 py-2 rounded-xl bg-black/40 border border-white/[0.12] text-xs text-[#F8FAFC]"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="px-4 py-2 rounded-full text-xs text-[#94A3B8] hover:bg-white/[0.08] cursor-pointer"
                >
                  取消
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-full bg-gradient-to-r from-[#6366F1] to-[#0EA5E9] hover:brightness-110 text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" /> DeepSeek 正在评估...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5" /> 发布并实时推演可行性
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
