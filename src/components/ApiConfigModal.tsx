import React, { useState } from 'react';
import { X, KeyRound, Shield } from 'lucide-react';
import { DeepSeekConfig } from '../services/deepseek';

interface ApiConfigModalProps {
  isOpen: boolean;
  config: DeepSeekConfig;
  onClose: () => void;
  onSave: (next: DeepSeekConfig) => void;
}

export const ApiConfigModal: React.FC<ApiConfigModalProps> = ({
  isOpen,
  config,
  onClose,
  onSave,
}) => {
  const [apiKey, setApiKey] = useState(config.apiKey);
  const [model, setModel] = useState<'deepseek-chat' | 'deepseek-reasoner'>(config.model);

  if (!isOpen) return null;

  const handleSave = () => {
    onSave({
      apiKey: apiKey.trim() || config.apiKey,
      model,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
      <div className="w-full max-w-lg rounded-3xl glass-panel-strong overflow-hidden text-[#F8FAFC]">
        <div className="px-6 py-5 border-b border-white/[0.08] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#2DD4BF]/15 border border-[#2DD4BF]/30 text-[#2DD4BF] flex items-center justify-center">
              <KeyRound className="w-4.5 h-4.5" />
            </div>
            <div>
              <h3 className="font-serif-editorial text-lg font-semibold text-[#F8FAFC]">
                DeepSeek 实时引擎设置
              </h3>
              <p className="text-xs text-[#94A3B8]">
                全站已直连 DeepSeek API，可随时切换推理模型或更换 Key
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/[0.08] text-[#94A3B8] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* API Key Input */}
          <div className="space-y-2">
            <label className="text-xs font-medium text-[#F8FAFC] flex items-center justify-between">
              <span>DeepSeek API Key（已内置生效）</span>
              <span className="text-[11px] text-[#2DD4BF]">● 已连接</span>
            </label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="sk-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
              className="w-full px-4 py-2.5 rounded-xl bg-black/45 border border-white/[0.14] text-sm font-mono-data text-[#F8FAFC] focus:outline-none focus:border-[#6366F1]"
            />
          </div>

          {/* Model Selection */}
          <div className="space-y-2">
            <label className="text-xs font-medium text-[#F8FAFC]">DeepSeek 模型选择</label>
            <div className="grid grid-cols-2 gap-2.5">
              {(['deepseek-chat', 'deepseek-reasoner'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setModel(m)}
                  className={`px-3 py-2.5 rounded-xl text-xs font-mono-data border transition-all cursor-pointer ${
                    model === m
                      ? 'bg-[#F8FAFC] text-[#06070A] border-[#F8FAFC]'
                      : 'bg-white/[0.04] text-[#94A3B8] border-white/[0.12] hover:border-[#6366F1]/50'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-[#94A3B8]">
              推荐使用 <code className="font-mono-data text-[#F8FAFC]">deepseek-chat</code>（响应最快，适合现场演示）。
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/[0.08] flex items-start gap-2.5 text-[11px] text-[#94A3B8]">
            <Shield className="w-4 h-4 text-[#2DD4BF] shrink-0 mt-0.5" />
            <span>
              请求直连 <code className="font-mono-data text-[#F8FAFC]">api.deepseek.com</code>，用于实时生成消费决策卡、评论脱水分析及需求共创可行性推演。
            </span>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-white/[0.08] flex items-center justify-end gap-2.5">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-full text-xs font-medium text-[#94A3B8] hover:bg-white/[0.08] cursor-pointer"
          >
            取消
          </button>
          <button
            onClick={handleSave}
            className="px-5 py-2 rounded-full text-xs font-medium bg-gradient-to-r from-[#6366F1] to-[#0EA5E9] text-white hover:brightness-110 transition-all cursor-pointer"
          >
            保存设置
          </button>
        </div>
      </div>
    </div>
  );
};
