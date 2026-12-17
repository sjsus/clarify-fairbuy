import { DecisionReport, UserWeights } from '../types';

const DEEPSEEK_DIRECT_URL = 'https://api.deepseek.com/chat/completions';
const NETLIFY_PROXY_URL = '/api/deepseek';

// Only read VITE_DEEPSEEK_API_KEY in local dev (.env.local); never ship secret key in production bundle
const DEV_API_KEY = import.meta.env.DEV
  ? import.meta.env.VITE_DEEPSEEK_API_KEY || ''
  : '';

export interface DeepSeekConfig {
  apiKey: string;
  model: 'deepseek-chat' | 'deepseek-reasoner';
}

const STORAGE_KEY = 'clarify_deepseek_config_v3';

export function loadDeepSeekConfig(): DeepSeekConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        apiKey: parsed.apiKey || DEV_API_KEY,
        model: parsed.model || 'deepseek-chat',
      };
    }
  } catch {
    // ignore storage errors
  }
  return { apiKey: DEV_API_KEY, model: 'deepseek-chat' };
}

export function saveDeepSeekConfig(config: DeepSeekConfig) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  } catch {
    // ignore storage errors
  }
}

/**
 * Unified chat completion caller:
 * - Production (Netlify): automatically calls /api/deepseek (Netlify Function using server-side DEEPSEEK_API_KEY)
 * - Local Dev (or custom user key): calls DeepSeek directly if apiKey is present, otherwise falls back to /api/deepseek
 */
export async function callDeepSeekCompletions(
  apiKey: string,
  payload: Record<string, unknown>
): Promise<any> {
  const useProxy = !import.meta.env.DEV && !apiKey;

  if (useProxy) {
    const response = await fetch(NETLIFY_PROXY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      throw new Error(`服务端代理请求异常 (${response.status}): ${errText.slice(0, 160)}`);
    }
    return response.json();
  }

  // If in production and no manual key, still prefer proxy; if in DEV with key, call direct
  if (!apiKey) {
    const response = await fetch(NETLIFY_PROXY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      throw new Error(`代理接口异常 (${response.status}): ${errText.slice(0, 160)}`);
    }
    return response.json();
  }

  const response = await fetch(DEEPSEEK_DIRECT_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`引擎请求异常 (${response.status}): ${errText.slice(0, 140)}`);
  }
  return response.json();
}

export async function generateDecisionWithDeepSeek(params: {
  apiKey: string;
  model: string;
  query: string;
  region: string;
  budget: string;
  weights: UserWeights;
  hasAttachedImage?: boolean;
  onProgress?: (stage: string) => void;
}): Promise<DecisionReport> {
  const { apiKey, model, query, region, budget, weights, hasAttachedImage, onProgress } = params;

  onProgress?.('正在解码核心功能诉求与约束条件...');

  const systemPrompt = `你是「明衡 Clarify」——一个中立、反广告、致力于破除信息不对称与城乡消费不公平的消费决策引擎。
请根据用户输入的商品/链接/评论文本、所在地区、预算和偏好权重，严格返回一个合法纯 JSON 对象（严禁 markdown 代码块包裹）。
诚实性要求：如果用户未粘贴具体店铺的原始评论，请在 honestyBoundary 中诚实说明“当前基于该品类常见口碑特征、供应链成本与参数逻辑推演，粘贴具体商品评论后可做单店精准脱水”，不要假装爬取了实时未抓取的店铺数据。

JSON 结构如下：
{
  "queryTitle": "精炼的需求标题（14字以内）",
  "verdict": {
    "actionLabel": "推荐平替方案" | "建议直接购入" | "组合方案更优" | "建议暂缓消费",
    "headline": "一句话明确结论（28字以内）",
    "savingsNote": "量化收益或核心避坑价值（24字以内）",
    "honestyBoundary": "诚实标注本次分析的数据依据与边界（45字以内）"
  },
  "decoded": {
    "coreFunctions": ["核心功能1", "核心功能2", "核心功能3"],
    "emotionalValues": ["情绪或体验价值1", "价值2"],
    "constraints": ["硬约束1", "硬约束2"],
    "detoxAdvice": "一段客观的去营销/伪需求排毒提示（55字以内）",
    "buyUrgency": "刚需建议购入" | "可平替/组合解决" | "建议冷静 48 小时"
  },
  "reviewAudit": {
    "totalAnalyzed": 1200,
    "aiGeneratedPct": 28,
    "shillFarmPct": 19,
    "verifiedRealPct": 53,
    "realPros": ["品类真实核心优点1", "优点2", "优点3"],
    "realCons": ["高频真实痛点与长期使用隐患1", "隐患2", "隐患3"],
    "evidenceSnippets": [
      {"id": "e1", "author": "典型长期使用反馈", "region": "相似使用环境", "daysUsed": "使用45天+特征", "tag": "真实追评", "content": "具象化的真实长期使用痛点或正向验证"},
      {"id": "e2", "author": "常见营销模板特征", "region": "高频雷同话术", "daysUsed": "签收即评特征", "tag": "AI模板已过滤", "content": "提醒用户警惕的典型空泛模板好评样式"}
    ],
    "marketingTranslations": [
      {"hype": "商家常见概念营销话术", "reality": "翻译成客观的材质/原理与真实体感"}
    ]
  },
  "matchMatrix": [
    {"dimension": "核心功能契合度", "status": "green"|"yellow"|"red", "summary": "简短结论", "evidence": "依据"},
    {"dimension": "预算与全生命周期成本(TCO)", "status": "green"|"yellow"|"red", "summary": "简短结论", "evidence": "依据"},
    {"dimension": "目标区域履约与售后可达性", "status": "green"|"yellow"|"red", "summary": "结合所在地区的真实物流与售后判断", "evidence": "依据"}
  ],
  "alternatives": [
    {"id": "alt1", "type": "同源白牌平替", "title": "具体方案名", "priceRange": "¥XX-XX", "tcoNote": "全周期成本说明", "pros": "核心优势", "tradeoff": "明确牺牲点", "matchScore": 92, "searchKeyword": "可直接去电商搜索的精准参数关键词", "verifyQuestion": "下单前直接发给客服的防踩坑核验问题"},
    {"id": "alt2", "type": "跨品类替代", "title": "具体方案名", "priceRange": "¥XX-XX", "tcoNote": "全周期成本说明", "pros": "核心优势", "tradeoff": "明确牺牲点", "matchScore": 85, "searchKeyword": "可直接去电商搜索的精准参数关键词", "verifyQuestion": "下单前发给客服的核验问题"},
    {"id": "alt3", "type": "不买替代", "title": "低成本/现有物品改造方案", "priceRange": "¥0-20", "tcoNote": "几乎零沉没成本", "pros": "核心优势", "tradeoff": "明确牺牲点", "matchScore": 76, "searchKeyword": "核心配件或改造件搜索词", "verifyQuestion": "关键尺寸或兼容性核验点"}
  ],
  "channels": [
    {"channel": "主流电商直发", "type": "电商直达", "price": "¥XX", "shipping": "结合地区说明运费", "eta": "X天", "available": true, "note": "避坑提示"},
    {"channel": "本地商超/五金/批发市场", "type": "本地门店/批发", "price": "¥XX", "shipping": "自提免运费", "eta": "当天", "available": true, "note": "现场核验要点"},
    {"channel": "县域拼单集运/村级代订", "type": "县域集运/拼单", "price": "¥XX", "shipping": "摊薄偏远运费", "eta": "3-5天", "available": true, "note": "适合县乡降本履约路径"}
  ],
  "hasRegionalGap": true,
  "gapSummary": "若该地区存在不包邮/运费倒挂/无简化款/售后缺失等缺口，用一句话总结，否则留空"
}`;

  const userPrompt = `用户需求/商品描述：${query}${hasAttachedImage ? '\n（用户已附加一张商品截图用于辅助参考）' : ''}
所在地区：${region}
预算范围：${budget}
决策权重（0-100）：TCO省钱=${weights.price}，耐用度=${weights.durability}，本地可达=${weights.localAccess}，反过度消费=${weights.eco}。
请输出客观、克制、可直接指导下单行动的结构化 JSON。`;

  const body: Record<string, unknown> = {
    model: model || 'deepseek-chat',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    temperature: 0.35,
  };

  if (model !== 'deepseek-reasoner') {
    body.response_format = { type: 'json_object' };
  }

  const data = await callDeepSeekCompletions(apiKey, body);

  onProgress?.('正在生成 TCO 平替方案与区域履约路由...');
  const content: string = data?.choices?.[0]?.message?.content || '';
  const cleaned = content.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
  const parsed = JSON.parse(cleaned);

  return {
    id: `live-${Date.now()}`,
    queryTitle: parsed.queryTitle || '消费决策分析报告',
    queryInput: query,
    region,
    budget,
    verdict: parsed.verdict || {
      actionLabel: '推荐平替方案',
      headline: '已完成多维功能匹配与口碑脱水分析',
      savingsNote: '请结合下方平替参数与履约路由决策',
      honestyBoundary: '基于该品类历史口碑特征与供应链成本模型推演。',
    },
    decoded: parsed.decoded,
    reviewAudit: parsed.reviewAudit,
    matchMatrix: parsed.matchMatrix,
    alternatives: parsed.alternatives,
    channels: parsed.channels,
    hasRegionalGap: Boolean(parsed.hasRegionalGap),
    gapSummary: parsed.gapSummary || undefined,
    source: 'deepseek',
  };
}

export async function followUpDecisionWithDeepSeek(params: {
  apiKey: string;
  model: string;
  report: DecisionReport;
  history: { role: 'user' | 'assistant'; content: string }[];
  question: string;
}): Promise<string> {
  const { apiKey, model, report, history, question } = params;

  const contextSummary = `当前决策报告摘要：
- 需求标题：${report.queryTitle}
- 地区：${report.region}，预算：${report.budget}
- 核心结论：${report.verdict.headline}
- 推荐平替：${report.alternatives.map((a) => `${a.title}(${a.priceRange})`).join('；')}
- 避坑提示：${report.decoded.detoxAdvice}`;

  const data = await callDeepSeekCompletions(apiKey, {
    model: model || 'deepseek-chat',
    messages: [
      {
        role: 'system',
        content: `你是「明衡 Clarify」的中立消费决策顾问。基于当前决策报告，针对用户的追问给出简洁、直接、可落地的回答（控制在 150 字以内，不要空泛客套，如有具体参数/搜索词/风险点请直接给出）。\n${contextSummary}`,
      },
      ...history,
      { role: 'user', content: question },
    ],
    temperature: 0.4,
  });

  return data?.choices?.[0]?.message?.content?.trim() || '暂时未能获取补充建议，请稍后再试。';
}

export async function evaluateCoCreationWithDeepSeek(params: {
  apiKey: string;
  model: string;
  title: string;
  painPoint: string;
  regionTag: string;
  targetPrice: string;
}): Promise<{
  feasibility: '现有小改即可做' | '已有平替可直达' | '需产业带开模(C2M)' | '建议 DIY 方案';
  mustHave: string[];
  cutToSaveCost: string[];
  existingAlt: string;
  costEstimate: string;
}> {
  const body: Record<string, unknown> = {
    model: params.model || 'deepseek-chat',
    messages: [
      {
        role: 'system',
        content:
          '你是「明衡 Clarify」新产品共创广场的供应链可行性评估引擎。请针对用户提出的“如果……就好了”产品需求，返回纯 JSON：{"feasibility":"现有小改即可做"|"已有平替可直达"|"需产业带开模(C2M)"|"建议 DIY 方案","mustHave":["刚需1","刚需2"],"cutToSaveCost":["可砍掉以控价的功能1","2"],"existingAlt":"现有最接近的平替说明","costEstimate":"BOM与零售价区间估算"}',
      },
      {
        role: 'user',
        content: `想法标题：${params.title}\n使用痛点：${params.painPoint}\n主要地区：${params.regionTag}\n期望价格：${params.targetPrice}`,
      },
    ],
    temperature: 0.4,
  };

  if (params.model !== 'deepseek-reasoner') {
    body.response_format = { type: 'json_object' };
  }

  const data = await callDeepSeekCompletions(params.apiKey, body);
  const content: string = data?.choices?.[0]?.message?.content || '';
  const cleaned = content.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
  return JSON.parse(cleaned);
}
