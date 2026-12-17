import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  Sparkles,
  ArrowUpRight,
  RotateCcw,
  ShieldCheck,
  Loader2,
  X,
  Bot,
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
      '你好，我是明衡 AI 消费管家。无论你在浏览哪个板块，都可以直接把商品链接、评论片段或购物纠结发给我，我会即时给出 TCO 避坑判断。',
    time: '在线',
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
              '你是「明衡 Clarify」右侧常驻 AI 消费决策管家。请用简明、专业、客观的语气回答用户消费疑问（控制在 130 字以内）：点出真实痛点、是否存在营销溢价/假评风险、并给出一个高性价比平替或避坑参数建议。',
          },
          ...nextHistory.slice(-6).map((m) => ({ role: m.role, content: m.content })),
        ],
        temperature: 0.4,
      });
      const replyText =
        data?.choices?.[0]?.message?.content?.trim() ||
        '已收到你的需求，建议点击下方按钮在主决策台生成完整红绿灯与口碑脱水报告。';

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
          content: '当前实时连接稍有波动，你可以直接点击下方按钮送入主决策台进行完整分析。',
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
    <aside className="fixed inset-y-0 right-0 z-40 w-[340px] xl:static xl:w-[355px] shrink-0 flex flex-col border-l border-white/[0.08] bg-[#0A0E18]/88 xl:bg-[#090C14]/55 backdrop-blur-2xl">
      {/* Right Pane Top Bar (Mirrors reference right header) */}
      <div className="h-14 px-5 border-b border-white/[0.08] flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#2DD4BF] shadow-[0_0_10px_#2DD4BF] animate-pulse" />
          <span className="font-display text-sm font-semibold text-[#F8FAFC]">
            明衡 AI 消费管家
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setMessages(INITIAL_MESSAGES)}
            className="p-1.5 rounded-xl text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-white/[0.08] transition-colors cursor-pointer"
            title="重置对话"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onOpenProfileDrawer}
            className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#6366F1]/25 to-[#38BDF8]/20 border border-white/15 flex items-center justify-center text-[#A5B4FC] hover:border-[#6366F1]/60 transition-colors cursor-pointer"
            title="个人与家庭消费档案"
          >
            <ShieldCheck className="w-4 h-4" />
          </button>
          <button
            onClick={onCloseMobile}
            className="xl:hidden p-1.5 rounded-xl text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-white/[0.08] cursor-pointer"
            aria-label="关闭右侧栏"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Scrollable Live Stream */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        <div className="text-center">
          <span className="px-2.5 py-0.5 rounded-full bg-white/[0.05] text-[10px] font-mono-data text-[#94A3B8]">
            TODAY · DEEPSEEK LIVE STREAM
          </span>
        </div>

        {/* Embedded 3D Holographic Topology Card (Inspired by reference visual media card) */}
        <div className="rounded-3xl p-4 bg-gradient-to-br from-[#6366F1]/18 via-[#0C101A]/90 to-[#0EA5E9]/14 border border-white/[0.12] shadow-lg space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-xl bg-[#6366F1]/25 border border-[#6366F1]/40 flex items-center justify-center text-[#A5B4FC]">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-semibold text-[#F8FAFC]">多维需求拓扑内核</div>
                <div className="text-[10px] font-mono-data text-[#94A3B8]">
                  TCO 测算 · 评价脱水 · 区域路由
                </div>
              </div>
            </div>
            <span className="text-[10px] font-mono-data text-[#2DD4BF]">ACTIVE</span>
          </div>

          <div className="rounded-2xl bg-[#06070A]/75 border border-white/[0.07] py-1.5 overflow-hidden">
            <HoloMesh3D width={280} height={140} />
          </div>

          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {[
              '帮我挑 150 元内防冻甩干机',
              '网红小海豹抱枕有平替吗？',
            ].map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => handleSend(q)}
                className="px-2.5 py-1 rounded-full bg-white/[0.06] hover:bg-[#6366F1]/25 border border-white/[0.08] text-[10px] text-[#F8FAFC]/85 transition-colors cursor-pointer"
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
                className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-gradient-to-r from-[#6366F1] to-[#4F46E5] text-white rounded-br-sm shadow-[0_6px_20px_-6px_rgba(99,102,241,0.55)]'
                    : 'bg-white/[0.06] border border-white/[0.09] text-[#F8FAFC]/90 rounded-bl-sm'
                }`}
              >
                <p className="whitespace-pre-wrap">{msg.content}</p>
                {msg.canLaunchDecision && (
                  <button
                    type="button"
                    onClick={() => onLaunchFullDecision(msg.canLaunchDecision!)}
                    className="mt-2.5 w-full py-1.5 px-2.5 rounded-xl bg-[#2DD4BF]/15 hover:bg-[#2DD4BF]/25 border border-[#2DD4BF]/30 text-[11px] font-medium text-[#2DD4BF] inline-flex items-center justify-center gap-1 transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-3 h-3" />
                    在主工作台生成完整决策卡
                    <ArrowUpRight className="w-3 h-3" />
                  </button>
                )}
              </div>
              <span className="text-[10px] font-mono-data text-[#94A3B8]/65 mt-1 px-1">
                {msg.time}
              </span>
            </div>
          ))}

          {loading && (
            <div className="flex items-start">
              <div className="rounded-2xl rounded-bl-sm px-3.5 py-2.5 bg-white/[0.06] border border-white/[0.09] text-xs text-[#94A3B8] inline-flex items-center gap-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#38BDF8]" />
                DeepSeek 实时推演中...
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Chat Pill Input (Mirrors reference bottom pill + circular gradient button) */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="p-3.5 border-t border-white/[0.08] bg-[#06070A]/45 shrink-0"
      >
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="随时问明衡：查商品、找平替..."
            className="flex-1 px-4 py-2.5 rounded-full bg-white/[0.06] border border-white/[0.1] text-xs text-[#F8FAFC] placeholder:text-[#94A3B8]/70 focus:outline-none focus:border-[#6366F1]"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="w-9 h-9 rounded-full bg-gradient-to-br from-[#6366F1] to-[#38BDF8] hover:brightness-110 disabled:opacity-45 text-white flex items-center justify-center shadow-[0_0_18px_rgba(99,102,241,0.5)] shrink-0 transition-all cursor-pointer"
            aria-label="发送消息"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </form>
    </aside>
  );
};
