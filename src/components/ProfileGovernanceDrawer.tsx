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
} from 'lucide-react';

interface ProfileGovernanceDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenEngineConfig: () => void;
}

export const ProfileGovernanceDrawer: React.FC<ProfileGovernanceDrawerProps> = ({
  isOpen,
  onClose,
  onOpenEngineConfig,
}) => {
  const [coolingOffEnabled, setCoolingOffEnabled] = useState(true);
  const [elderModePreview, setElderModePreview] = useState(false);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-md">
      <div className="w-full max-w-md glass-panel-strong h-full border-l border-white/[0.12] flex flex-col text-[#F8FAFC]">
        <div className="px-6 py-5 border-b border-white/[0.08] flex items-center justify-between">
          <div>
            <h3 className="font-serif-editorial text-lg font-semibold text-[#F8FAFC]">
              家庭消费档案 & 中立治理中心
            </h3>
            <p className="text-xs text-[#94A3B8]">长期记忆偏好 · 反过度消费 · 隐私与中立承诺</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/[0.08] text-[#94A3B8] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Family Profile */}
          <section className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8] flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-[#818CF8]" /> 个人与家庭协同档案
            </h4>
            <div className="p-4 rounded-2xl bg-black/35 border border-white/[0.08] space-y-3 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-[#94A3B8]">常驻关注地区</span>
                <span className="font-medium text-[#F8FAFC] text-right">山东威海 + 黑龙江绥化（父母代下单）</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#94A3B8]">材质与过敏约束</span>
                <span className="font-medium text-[#F8FAFC] text-right">避开高致敏化纤 · 电器优先实体按键</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#94A3B8]">本月理性消费预算健康度</span>
                <span className="font-mono-data font-semibold text-[#2DD4BF]">已省 ¥342（拦截 2 次冲动）</span>
              </div>
            </div>
          </section>

          {/* Anti-Overconsumption & Care Toggles */}
          <section className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8] flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#818CF8]" /> 理性护航与适老关怀
            </h4>
            <div className="space-y-2.5">
              <div className="p-4 rounded-2xl bg-black/35 border border-white/[0.08] flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold text-[#F8FAFC]">
                    反过度消费 48 小时冷静期
                  </div>
                  <p className="text-[11px] text-[#94A3B8] mt-0.5">
                    对非刚需情绪消费自动提示“不买替代”与闲置风险
                  </p>
                </div>
                <button
                  onClick={() => setCoolingOffEnabled(!coolingOffEnabled)}
                  className={`w-11 h-6 rounded-full transition-colors p-0.5 cursor-pointer shrink-0 ${
                    coolingOffEnabled ? 'bg-[#2DD4BF]' : 'bg-white/20'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                      coolingOffEnabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className="p-4 rounded-2xl bg-black/35 border border-white/[0.08] flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold text-[#F8FAFC]">
                    子女远程代决策 · 适老防骗保护
                  </div>
                  <p className="text-[11px] text-[#94A3B8] mt-0.5">
                    自动翻译直播间伪健康话术，推送大字简洁决策卡给父母
                  </p>
                </div>
                <button
                  onClick={() => setElderModePreview(!elderModePreview)}
                  className={`w-11 h-6 rounded-full transition-colors p-0.5 cursor-pointer shrink-0 ${
                    elderModePreview ? 'bg-[#6366F1]' : 'bg-white/20'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                      elderModePreview ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>
          </section>

          {/* Governance & Neutrality Principles */}
          <section className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8] flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#2DD4BF]" /> 平台中立性与隐私治理公约
            </h4>
            <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/[0.09] space-y-3 text-xs text-[#94A3B8]">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#2DD4BF] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#F8FAFC]">不售卖唯一推荐位：</strong>
                  自然匹配与商业认领严格视觉分离，所有结论均可点回真实原评证据链。
                </span>
              </div>
              <div className="flex items-start gap-2">
                <Lock className="w-4 h-4 text-[#2DD4BF] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#F8FAFC]">位置脱敏与 K-匿名聚合：</strong>
                  区域供需雷达仅在区县/乡镇级聚合达 ≥ 50 人时展示，B 端绝不可见个体画像。
                </span>
              </div>
              <div className="flex items-start gap-2">
                <HeartHandshake className="w-4 h-4 text-[#818CF8] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#F8FAFC]">共创贡献确权：</strong>
                  广场发起者与功能接龙者均记录贡献凭证，C2M 量产后享署名与优先优惠。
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
              className="w-full p-3.5 rounded-2xl bg-black/35 hover:bg-white/[0.06] border border-white/[0.1] flex items-center justify-between text-xs transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2 text-[#F8FAFC] font-medium">
                <Cpu className="w-4 h-4 text-[#2DD4BF]" />
                DeepSeek 推理引擎与模型设置
              </span>
              <span className="text-[11px] font-mono-data text-[#2DD4BF]">● 在线 →</span>
            </button>
          </section>
        </div>
      </div>
    </div>
  );
};
