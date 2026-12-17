export type PageId = 'home' | 'decision' | 'square' | 'radar' | 'b2b';

export type RegionTier = '一线城市（如上海/北京）' | '三四线县城（如山东威海荣成）' | '西南/西北乡镇（如四川凉山/甘肃定西）' | '东北寒区农村（如黑龙江绥化乡镇）';

export interface UserWeights {
  price: number;      // 省钱优先 0-100
  durability: number; // 品质耐用 0-100
  localAccess: number;// 本地可达 0-100
  eco: number;        // 反过度消费/环保 0-100
}

export interface DecodedNeed {
  coreFunctions: string[];
  emotionalValues: string[];
  constraints: string[];
  detoxAdvice: string; // 去伪需求/防营销话术提醒
  buyUrgency: '刚需建议购入' | '可平替/组合解决' | '建议冷静 48 小时';
}

export interface ReviewAudit {
  totalAnalyzed: number;
  aiGeneratedPct: number;
  shillFarmPct: number;
  verifiedRealPct: number;
  realPros: string[];
  realCons: string[];
  evidenceSnippets: {
    id: string;
    author: string;
    region: string;
    daysUsed: string;
    tag: '真实追评' | 'AI模板已过滤' | '刷单返现已剔除';
    content: string;
  }[];
  marketingTranslations: {
    hype: string;
    reality: string;
  }[];
}

export interface MatchItem {
  dimension: string;
  status: 'green' | 'yellow' | 'red';
  summary: string;
  evidence: string;
}

export interface AlternativeOption {
  id: string;
  type: '同源白牌平替' | '跨品类替代' | '组合方案' | '租赁/二手' | '不买替代';
  title: string;
  priceRange: string;
  tcoNote: string; // 全生命周期成本
  pros: string;
  tradeoff: string; // 明确牺牲什么
  matchScore: number;
  searchKeyword: string; // 电商防坑精准搜索词
  verifyQuestion: string; // 问客服防踩雷话术
}

export interface ChannelRoute {
  channel: string;
  type: '电商直达' | '本地门店/批发' | '县域集运/拼单' | '村级代订';
  price: string;
  shipping: string;
  eta: string;
  available: boolean;
  note: string;
}

export interface DecisionReport {
  id: string;
  queryTitle: string;
  queryInput: string;
  region: string;
  budget: string;
  verdict: {
    actionLabel: '推荐平替方案' | '建议直接购入' | '组合方案更优' | '建议暂缓消费';
    headline: string;
    savingsNote: string;
    honestyBoundary: string; // 数据与分析边界诚实声明
  };
  decoded: DecodedNeed;
  reviewAudit: ReviewAudit;
  matchMatrix: MatchItem[];
  alternatives: AlternativeOption[];
  channels: ChannelRoute[];
  hasRegionalGap: boolean;
  gapSummary?: string;
  source: 'demo' | 'deepseek';
}

export interface CoCreationIdea {
  id: string;
  title: string;
  category: '城乡刚需' | '银发适老' | '租房改造' | '母婴安全' | '效率工具';
  regionTag: string;
  author: string;
  createdAt: string;
  painPoint: string;
  idealSpec: string;
  targetPrice: string;
  votes: number;
  sameRegionCount: number;
  willingDepositCount: number;
  feasibility: '现有小改即可做' | '已有平替可直达' | '需产业带开模(C2M)' | '建议 DIY 方案';
  aiSummary: {
    mustHave: string[];
    cutToSaveCost: string[];
    existingAlt: string;
    costEstimate: string;
  };
  relays: {
    id: string;
    user: string;
    region: string;
    type: '功能接龙' | '砍功能降价' | '避坑提醒';
    text: string;
    likes: number;
  }[];
}

export interface RegionGapData {
  id: string;
  name: string;
  province: string;
  coordinates: { x: number; y: number }; // 0-100 SVG map space
  gapIndex: number; // 0-100 缺口强度
  fairnessScore: number; // 0-100 消费公平指数（越低越不公平）
  unmetSignals30d: number;
  topGaps: {
    functionName: string;
    budget: string;
    peopleCount: number;
    primaryReason: '不包邮/运费倒挂' | '缺低价简化款' | '本地无现货' | '售后网点缺失';
    willingDeposit: string;
  }[];
  reasonBreakdown: {
    logistics: number;
    price: number;
    assortment: number;
    service: number;
  };
  cityVsCounty: {
    metric: string;
    tier1: string;
    local: string;
    gapLabel: string;
  }[];
}

export interface B2BDemandPoolItem {
  id: string;
  functionTitle: string;
  regions: string[];
  aggregatedUsers: number; // 脱敏聚合人数 >= 50
  targetPrice: string;
  depositIntent: string;
  gapType: '物流集运缺口' | '平价简化款缺口' | '本地铺货缺口' | 'C2M 反向定制';
  painInsight: string;
  status: '待认领' | '工厂评估中' | '已认领开团';
  claimedBy?: string;
}
