import React, { useState } from 'react';
import {
  Factory,
  CheckCircle2,
  MapPin,
  Users,
  ShieldCheck,
  Sparkles,
  PackageCheck,
  Coins,
} from 'lucide-react';
import { B2BDemandPoolItem } from '../types';
import { TiltGlassCard } from './TiltGlassCard';

interface B2BDashboardProps {
  items: B2BDemandPoolItem[];
  onClaimItem: (id: string, supplierName: string) => void;
}

export const B2BDashboard: React.FC<B2BDashboardProps> = ({
  items,
  onClaimItem,
}) => {
  const [filterType, setFilterType] = useState<string>('全部');
  const [claimingId, setClaimingId] = useState<string | null>(null);
  const [supplierInput, setSupplierInput] = useState('慈溪 / 顺德产业带联合直供厂');

  const filtered =
    filterType === '全部' ? items : items.filter((i) => i.gapType === filterType);

  const totalAggregatedUsers = items.reduce((s, i) => s + i.aggregatedUsers, 0);
  const claimedCount = items.filter((i) => i.status === '已认领开团').length;

  const confirmClaim = (id: string) => {
    onClaimItem(id, supplierInput.trim() || '认证产业带供应商');
    setClaimingId(null);
  };

  return (
    <div className="px-5 sm:px-7 py-6 pb-24 text-[#F8FAFC]">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-8">
        <div>
          <span className="font-mono-data text-xs uppercase tracking-widest text-[#818CF8]">
            Supplier & C2M Portal · B 端供给侧看板
          </span>
          <h1 className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-[#F8FAFC] mt-1">
            聚合真实需求池与反向供给认领
          </h1>
          <p className="text-sm text-[#94A3B8] mt-1.5 max-w-2xl">
            面向产业带工厂、本地商超与县域集运服务商：基于脱敏后的区域缺口数据与真实评论痛点，指导平价简化款生产、本地铺货与县域拼单。
          </p>
        </div>

        {/* Summary KPI Strip */}
        <div className="flex flex-wrap gap-3">
          <div className="glass-panel rounded-2xl px-4 py-3">
            <div className="text-[11px] text-[#94A3B8]">脱敏聚合有效需求</div>
            <div className="font-mono-data text-xl font-semibold text-[#F8FAFC]">
              {totalAggregatedUsers.toLocaleString()} 人
            </div>
          </div>
          <div className="glass-panel rounded-2xl px-4 py-3">
            <div className="text-[11px] text-[#94A3B8]">已认领开团 / 铺货</div>
            <div className="font-mono-data text-xl font-semibold text-[#2DD4BF]">
              {claimedCount} / {items.length} 项
            </div>
          </div>
        </div>
      </div>

      {/* Transparency Notice */}
      <div className="mb-6 p-4 rounded-2xl glass-panel flex flex-wrap items-center justify-between gap-3 text-xs text-[#94A3B8]">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="w-4 h-4 text-[#2DD4BF] shrink-0" />
          <span>
            <strong className="text-[#F8FAFC]">数据隐私与中立准则：</strong>
            B 端仅展示区县级聚合数据（单池 ≥ 50 人），不泄露任何个人地址；商业认领方案回流 C 端时将显著标注「商业认领供给」，不干扰自然决策排序。
          </span>
        </div>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-2 mb-6">
        {['全部', '物流集运缺口', 'C2M 反向定制', '本地铺货缺口', '平价简化款缺口'].map(
          (t) => (
            <button
              key={t}
              onClick={() => setFilterType(t)}
              className={`px-4 py-1.5 rounded-full text-xs font-medium border transition-all cursor-pointer ${
                filterType === t
                  ? 'bg-[#F8FAFC] text-[#06070A] border-[#F8FAFC]'
                  : 'glass-pill text-[#F8FAFC]/75 hover:text-[#F8FAFC] hover:border-[#6366F1]/50'
              }`}
            >
              {t}
            </button>
          )
        )}
      </div>

      {/* Demand Pool 3D Tilt Glass Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {filtered.map((item) => (
          <TiltGlassCard key={item.id} maxTilt={3.5} className="rounded-3xl p-6">
            <div className="flex flex-col justify-between gap-5 h-full">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="px-2.5 py-1 rounded-full bg-white/[0.08] text-[11px] font-medium text-[#F8FAFC]">
                    {item.gapType}
                  </span>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                      item.status === '已认领开团'
                        ? 'bg-[#2DD4BF]/15 text-[#2DD4BF] border-[#2DD4BF]/25'
                        : item.status === '工厂评估中'
                        ? 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/25'
                        : 'bg-[#6366F1]/15 text-[#A5B4FC] border-[#6366F1]/25'
                    }`}
                  >
                    {item.status}
                  </span>
                </div>

                <div>
                  <h3 className="font-serif-editorial text-xl font-semibold text-[#F8FAFC] leading-snug">
                    {item.functionTitle}
                  </h3>
                  <div className="flex flex-wrap items-center gap-1.5 mt-2">
                    <MapPin className="w-3.5 h-3.5 text-[#818CF8]" />
                    {item.regions.map((r) => (
                      <span
                        key={r}
                        className="px-2 py-0.5 rounded-md bg-black/35 border border-white/[0.08] text-[11px] text-[#94A3B8]"
                      >
                        {r}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Metrics */}
                <div className="grid grid-cols-3 gap-2.5">
                  <div className="p-3 rounded-2xl bg-black/35 border border-white/[0.07]">
                    <div className="text-[10px] text-[#94A3B8] flex items-center gap-1">
                      <Users className="w-3 h-3" /> 聚合人数
                    </div>
                    <div className="font-mono-data text-sm font-semibold text-[#F8FAFC] mt-1">
                      {item.aggregatedUsers} 人
                    </div>
                  </div>
                  <div className="p-3 rounded-2xl bg-black/35 border border-white/[0.07]">
                    <div className="text-[10px] text-[#94A3B8]">心理价位带</div>
                    <div className="font-mono-data text-sm font-semibold text-[#818CF8] mt-1">
                      {item.targetPrice}
                    </div>
                  </div>
                  <div className="p-3 rounded-2xl bg-black/35 border border-white/[0.07]">
                    <div className="text-[10px] text-[#94A3B8] flex items-center gap-1">
                      <Coins className="w-3 h-3" /> 意向定金
                    </div>
                    <div className="font-mono-data text-xs font-semibold text-[#2DD4BF] mt-1 truncate">
                      {item.depositIntent.split('（')[0]}
                    </div>
                  </div>
                </div>

                {/* Dehydrated Pain Insight */}
                <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-xs text-[#94A3B8] leading-relaxed">
                  <span className="font-semibold text-[#F8FAFC] inline-flex items-center gap-1 mr-1">
                    <Sparkles className="w-3.5 h-3.5 text-[#818CF8]" />
                    真实评论脱水改款建议：
                  </span>
                  {item.painInsight}
                </div>
              </div>

              {/* Action Footer */}
              <div className="pt-4 border-t border-white/[0.08]">
                {item.status === '已认领开团' ? (
                  <div className="flex items-center justify-between text-xs text-[#2DD4BF]">
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <PackageCheck className="w-4 h-4" />
                      已认领：{item.claimedBy}
                    </span>
                    <span className="text-[11px] text-[#94A3B8]">已回流至 C 端区域路由</span>
                  </div>
                ) : claimingId === item.id ? (
                  <div className="space-y-2.5">
                    <input
                      type="text"
                      value={supplierInput}
                      onChange={(e) => setSupplierInput(e.target.value)}
                      placeholder="输入认领工厂 / 县域集运商名称"
                      className="w-full px-3.5 py-2 rounded-xl bg-black/40 border border-white/[0.14] text-xs text-[#F8FAFC] focus:outline-none focus:border-[#6366F1]"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => setClaimingId(null)}
                        className="px-3.5 py-1.5 rounded-full text-xs text-[#94A3B8] hover:bg-white/[0.08] cursor-pointer"
                      >
                        取消
                      </button>
                      <button
                        onClick={() => confirmClaim(item.id)}
                        className="px-4 py-1.5 rounded-full bg-[#2DD4BF] hover:brightness-110 text-[#06070A] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> 确认认领并回流 C 端
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[11px] text-[#94A3B8]">
                      {item.claimedBy ? `当前进度：${item.claimedBy}` : '支持工厂小单打样 / 本地店铺货 / 县域集运'}
                    </span>
                    <button
                      onClick={() => setClaimingId(item.id)}
                      className="px-4 py-2 rounded-full bg-gradient-to-r from-[#6366F1] to-[#0EA5E9] hover:brightness-110 text-white text-xs font-medium inline-flex items-center gap-1.5 transition-all cursor-pointer shrink-0"
                    >
                      <Factory className="w-3.5 h-3.5" />
                      认领需求池
                    </button>
                  </div>
                )}
              </div>
            </div>
          </TiltGlassCard>
        ))}
      </div>
    </div>
  );
};
