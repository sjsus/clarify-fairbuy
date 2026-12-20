import React, { useState } from 'react';
import {
  X,
  ShieldCheck,
  HeartHandshake,
  Clock,
  Users,
  Lock,
  CheckCircle2,
  Cpu,
  Bookmark,
  Trash2,
  ArrowUpRight,
} from 'lucide-react';
import { DecisionReport } from '../types';

interface ProfileGovernanceDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenEngineConfig: () => void;
  savedReports: DecisionReport[];
  onOpenSavedReport: (report: DecisionReport) => void;
  onDeleteSavedReport: (id: string) => void;
}

export const ProfileGovernanceDrawer: React.FC<ProfileGovernanceDrawerProps> = ({
  isOpen,
  onClose,
  onOpenEngineConfig,
  savedReports,
  onOpenSavedReport,
  onDeleteSavedReport,
}) => {
  const [coolingOffEnabled, setCoolingOffEnabled] = useState(true);
  const [elderModePreview, setElderModePreview] = useState(false);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md glass-panel-strong h-full border-l border-white/[0.12] flex flex-col text-[#F5F7FA]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 border-b border-white/[0.08] flex items-center justify-between">
          <div>
            <h3 className="font-display text-lg font-semibold text-[#F5F7FA]">
              收藏夹、消费档案与治理中心
            </h3>
            <p className="text-xs text-[#8E98A8]">本地收藏记录 · 家庭偏好记忆 · 隐私与中立公约</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/[0.08] text-[#8E98A8] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Saved Bookmarks */}
          <section className="space-y-3">
            <h4 className="text-xs font-semibold text-[#8E98A8] flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Bookmark className="w-3.5 h-3.5 text-[#38BDF8]" /> 已收藏的决策卡 ({savedReports.length})
              </span>
              <span className="text-[10px] font-mono-data">本地持久化</span>
            </h4>
            {savedReports.length === 0 ? (
              <div className="p-4 rounded-2xl bg-black/30 border border-white/[0.07] text-xs text-[#8E98A8]">
                暂未收藏决策卡。在 AI 决策台点击右上角「收藏」即可把报告保存到这里，方便随时对比复查。
              </div>
            ) : (
              <div className="space-y-2">
                {savedReports.map((r) => (
                  <div
                    key={r.id}
                    className="p-3.5 rounded-2xl bg-black/35 border border-white/[0.09] hover:border-white/[0.2] transition-colors flex items-center justify-between gap-3"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onOpenSavedReport(r);
                        onClose();
                      }}
                      className="min-w-0 flex-1 text-left cursor-pointer group"
                    >
                      <div className="text-xs font-semibold text-[#F5F7FA] truncate group-hover:text-[#38BDF8] transition-colors flex items-center gap-1">
                        {r.queryTitle}
                        <ArrowUpRight className="w-3 h-3 shrink-0 opacity-60" />
                      </div>
                      <div className="text-[11px] text-[#8E98A8] truncate mt-0.5">
                        {r.verdict.actionLabel} · {r.budget}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteSavedReport(r.id)}
                      className="p-1.5 rounded-lg text-[#8E98A8] hover:text-[#F43F5E] hover:bg-white/[0.06] cursor-pointer shrink-0"
                      title="取消收藏"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Family Profile */}
          <section className="space-y-3">
            <h4 className="text-xs font-semibold text-[#8E98A8] flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-[#F5F7FA]" /> 个人与家庭协同档案
            </h4>
            <div className="p-4 rounded-2xl bg-black/30 border border-white/[0.08] space-y-3 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-[#8E98A8]">常驻关注地区</span>
                <span className="font-medium text-[#F5F7FA] text-right">山东威海 + 黑龙江绥化（父母代下单）</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#8E98A8]">材质与操作约束</span>
                <span className="font-medium text-[#F5F7FA] text-right">避开高致敏化纤 · 电器优先实体按键</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#8E98A8]">本月理性预算健康度</span>
                <span className="font-mono-data font-semibold text-[#10B981]">已省 ¥342（拦截 2 次溢价）</span>
              </div>
            </div>
          </section>

          {/* Anti-Overconsumption & Care Toggles */}
          <section className="space-y-3">
            <h4 className="text-xs font-semibold text-[#8E98A8] flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#F5F7FA]" /> 理性护航与适老关怀
            </h4>
            <div className="space-y-2.5">
              <div className="p-4 rounded-2xl bg-black/30 border border-white/[0.08] flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold text-[#F5F7FA]">
                    反过度消费 48 小时冷静期
                  </div>
                  <p className="text-[11px] text-[#8E98A8] mt-0.5">
                    对非刚需情绪消费自动提示“不买替代”与闲置风险
                  </p>
                </div>
                <button
                  onClick={() => setCoolingOffEnabled(!coolingOffEnabled)}
                  className={`w-10 h-5.5 rounded-full transition-colors p-0.5 cursor-pointer shrink-0 ${
                    coolingOffEnabled ? 'bg-[#10B981]' : 'bg-white/20'
                  }`}
                >
                  <div
                    className={`w-4.5 h-4.5 rounded-full bg-white shadow transition-transform ${
                      coolingOffEnabled ? 'translate-x-4.5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className="p-4 rounded-2xl bg-black/30 border border-white/[0.08] flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold text-[#F5F7FA]">
                    子女远程代决策 · 适老防骗保护
                  </div>
                  <p className="text-[11px] text-[#8E98A8] mt-0.5">
                    自动解码直播间伪健康话术，生成简洁核验卡发给父母
                  </p>
                </div>
                <button
                  onClick={() => setElderModePreview(!elderModePreview)}
                  className={`w-10 h-5.5 rounded-full transition-colors p-0.5 cursor-pointer shrink-0 ${
                    elderModePreview ? 'bg-[#38BDF8]' : 'bg-white/20'
                  }`}
                >
                  <div
                    className={`w-4.5 h-4.5 rounded-full bg-white shadow transition-transform ${
                      elderModePreview ? 'translate-x-4.5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>
          </section>

          {/* Governance & Neutrality Principles */}
          <section className="space-y-3">
            <h4 className="text-xs font-semibold text-[#8E98A8] flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#10B981]" /> 平台中立性与隐私治理公约
            </h4>
            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08] space-y-3 text-xs text-[#8E98A8]">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#F5F7FA]">不售卖唯一推荐位：</strong>
                  自然匹配与商业认领严格视觉分离，所有结论均可溯源依据边界。
                </span>
              </div>
              <div className="flex items-start gap-2">
                <Lock className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#F5F7FA]">K-匿名区域聚合：</strong>
                  区域供需雷达仅在区县/乡镇级聚合达 ≥ 50 人时展示，B 端绝不可见个体画像。
                </span>
              </div>
              <div className="flex items-start gap-2">
                <HeartHandshake className="w-4 h-4 text-[#38BDF8] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#F5F7FA]">共创贡献确权：</strong>
                  广场发起者与功能接龙者均记录贡献凭证，C2M 量产后享优先试用权益。
                </span>
              </div>
            </div>
          </section>

          {/* Engine Settings tucked cleanly inside System Drawer */}
          <section className="pt-2 border-t border-white/[0.08]">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenEngineConfig();
              }}
              className="w-full p-3.5 rounded-2xl bg-black/35 hover:bg-white/[0.06] border border-white/[0.09] flex items-center justify-between text-xs transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2 text-[#F5F7FA] font-medium">
                <Cpu className="w-4 h-4 text-[#38BDF8]" />
                推理引擎与模型参数配置
              </span>
              <span className="text-[11px] font-mono-data text-[#10B981]">已就绪 →</span>
            </button>
          </section>
        </div>
      </div>
    </div>
  );
};
