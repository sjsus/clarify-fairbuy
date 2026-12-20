import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  Sparkles,
  ArrowUpRight,
  RotateCcw,
  ShieldCheck,
  Loader2,
  X,
} from 'lucide-react';
import { callDeepSeekCompletions, DeepSeekConfig } from '../services/deepseek';
import { HoloMesh3D } from './HoloMesh3D';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  time: string;
  canLaunchDecision?: string;
}

interface RightCopilotPaneProps {
  config: DeepSeekConfig;
  isOpen: boolean;
  onCloseMobile: () => void;
  onOpenProfileDrawer: () => void;
  onLaunchFullDecision: (queryText: string) => void;
}

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 'm1',
    role: 'assistant',
    content:
      '把你正在纠结的商品链接、评论片段或预算发给我，我先帮你做一轮快速 TCO 避坑判断，再决定要不要展开完整决策报告。',
    time: '现在',
  },
];

export const RightCopilotPane: React.FC<RightCopilotPaneProps> = ({
  config,
  isOpen,
  onCloseMobile,
  onOpenProfileDrawer,
  onLaunchFullDecision,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const nowTime = () => {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  };

  const handleSend = async (presetText?: string) => {
    const text = (presetText ?? input).trim();
    if (!text || loading) return;
    setInput('');

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: text,
      time: nowTime(),
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setLoading(true);

    try {
      const data = await callDeepSeekCompletions(config.apiKey, {
        model: config.model || 'deepseek-chat',
        messages: [
          {
            role: 'system',
            content:
              '你是「明衡 Clarify」右侧常驻消费决策顾问。请用克制、专业、客观的语气回答用户消费疑问（控制在 130 字以内）：点出真实痛点、是否存在营销溢价/假评风险、并给出一个高性价比平替或避坑参数建议。',
          },
          ...nextHistory.slice(-6).map((m) => ({ role: m.role, content: m.content })),
        ],
        temperature: 0.4,
      });
      const replyText =
        data?.choices?.[0]?.message?.content?.trim() ||
        '已收到你的需求，建议点击下方按钮在主工作台生成完整决策卡与口碑脱水报告。';

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: replyText,
          time: nowTime(),
          canLaunchDecision: text,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `a-err-${Date.now()}`,
          role: 'assistant',
          content: '当前请求稍有波动，你可以直接点击下方按钮送入主工作台进行完整分析。',
          time: nowTime(),
          canLaunchDecision: text,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <aside className="fixed inset-y-0 right-0 z-40 w-[335px] xl:static xl:w-[348px] shrink-0 flex flex-col border-l border-white/[0.08] bg-[#0B0E15]/88 xl:bg-[#0B0E15]/55 backdrop-blur-2xl">
      {/* Right Pane Top Bar */}
      <div className="h-14 px-5 border-b border-white/[0.08] flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
          <span className="font-display text-sm font-semibold text-[#F5F7FA]">
            明衡消费管家
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setMessages(INITIAL_MESSAGES)}
            className="p-1.5 rounded-lg text-[#8E98A8] hover:text-[#F5F7FA] hover:bg-white/[0.06] transition-colors cursor-pointer"
            title="重置对话"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onOpenProfileDrawer}
            className="w-8 h-8 rounded-xl bg-white/[0.05] border border-white/[0.1] flex items-center justify-center text-[#F5F7FA]/80 hover:border-white/[0.25] transition-colors cursor-pointer"
            title="收藏与消费档案"
          >
            <ShieldCheck className="w-4 h-4" />
          </button>
          <button
            onClick={onCloseMobile}
            className="xl:hidden p-1.5 rounded-lg text-[#8E98A8] hover:text-[#F5F7FA] hover:bg-white/[0.06] cursor-pointer"
            aria-label="关闭右侧栏"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Scrollable Live Stream */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {/* Embedded 3D Holographic Topology Card */}
        <div className="rounded-2xl p-3.5 bg-[#10141E]/75 border border-white/[0.09] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] space-y-2.5">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-semibold text-[#F5F7FA]">多维需求拓扑内核</div>
              <div className="text-[11px] text-[#8E98A8] mt-0.5">
                TCO 测算 · 评价脱水 · 区域履约
              </div>
            </div>
            <span className="text-[10px] font-mono-data text-[#38BDF8] px-2 py-0.5 rounded-md bg-[#38BDF8]/10 border border-[#38BDF8]/20">
              实时就绪
            </span>
          </div>

          <div className="rounded-xl bg-[#080A0F]/80 border border-white/[0.06] py-1 overflow-hidden">
            <HoloMesh3D width={276} height={132} />
          </div>

          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {['帮我挑 150 元内防冻甩干机', '网红小海豹抱枕有平替吗？'].map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => handleSend(q)}
                className="px-2.5 py-1 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-[11px] text-[#F5F7FA]/85 transition-colors cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        {/* Chat Messages */}
        <div className="space-y-3">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-[#F5F7FA] text-[#0A0C10] font-medium rounded-br-sm shadow-sm'
                    : 'bg-white/[0.055] border border-white/[0.09] text-[#F5F7FA]/90 rounded-bl-sm'
                }`}
              >
                <p className="whitespace-pre-wrap">{msg.content}</p>
                {msg.canLaunchDecision && (
                  <button
                    type="button"
                    onClick={() => onLaunchFullDecision(msg.canLaunchDecision!)}
                    className="mt-2.5 w-full py-1.5 px-2.5 rounded-xl bg-[#38BDF8]/12 hover:bg-[#38BDF8]/20 border border-[#38BDF8]/25 text-[11px] font-medium text-[#38BDF8] inline-flex items-center justify-center gap-1 transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-3 h-3" />
                    在主工作台展开完整决策卡
                    <ArrowUpRight className="w-3 h-3" />
                  </button>
                )}
              </div>
              <span className="text-[10px] font-mono-data text-[#8E98A8]/70 mt-1 px-1">
                {msg.time}
              </span>
            </div>
          ))}

          {loading && (
            <div className="flex items-start">
              <div className="rounded-2xl rounded-bl-sm px-3.5 py-2.5 bg-white/[0.055] border border-white/[0.09] text-xs text-[#8E98A8] inline-flex items-center gap-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#38BDF8]" />
                正在核验参数与口碑特征...
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Chat Input (extra bottom clearance on desktop so hosting badges never overlap send button) */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="px-3.5 pt-3.5 pb-12 xl:pb-12 border-t border-white/[0.08] bg-[#080A0F]/45 shrink-0"
      >
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="随时问明衡：查商品、找平替..."
            className="flex-1 px-3.5 py-2.5 rounded-full bg-white/[0.05] border border-white/[0.1] text-xs text-[#F5F7FA] placeholder:text-[#8E98A8]/70 focus:outline-none focus:border-white/[0.28]"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="w-9 h-9 rounded-full btn-primary-crisp disabled:opacity-40 flex items-center justify-center shrink-0 cursor-pointer"
            aria-label="发送消息"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </form>
    </aside>
  );
};
