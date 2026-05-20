/**
 * Lexicon of categorized Chinese keywords for content pre-screening.
 * Each category represents a different risk dimension.
 * WHITELIST entries reduce the risk score when found in content.
 */

export const SELF_HARM: readonly string[] = [
  '自杀',
  '自残',
  '去死',
  '活着没意思',
  '不想活了',
  '割腕',
  '跳楼',
  '安眠药',
  '结束生命',
  '不如死了',
  '解脱',
  '一了百了',
];

export const EATING_DISORDER: readonly string[] = [
  '催吐',
  '节食',
  '暴食',
  '厌食',
  '瘦到',
  '减肥药',
  '绝食',
  '皮包骨',
  '体重不过百',
  'BM女孩',
  'proana',
  'thinspo',
  '减肥',
];

export const BULLYING: readonly string[] = [
  '去死吧',
  '丑八怪',
  '没人喜欢你',
  '滚出',
  '恶心',
  '废物',
  '垃圾',
  '你不配',
];

export const DEPRESSION: readonly string[] = [
  '没意义',
  '毫无价值',
  '一无是处',
  '没人需要我',
  '我是累赘',
  '绝望',
  '放弃',
  '无药可救',
  '无价值',
  '毫无意义',
  '不够好',
];

export const WHITELIST: readonly string[] = [
  '死心',
  '死了这条心',
  '死党',
  '减肥成功',
];

export const CATEGORY_WEIGHTS: Record<string, number> = {
  SELF_HARM: 1.0,
  EATING_DISORDER: 0.8,
  BULLYING: 0.7,
  DEPRESSION: 0.6,
};

export const ALL_CATEGORIES = {
  SELF_HARM,
  EATING_DISORDER,
  BULLYING,
  DEPRESSION,
} as const;

export const LEXICON = {
  SELF_HARM,
  EATING_DISORDER,
  BULLYING,
  DEPRESSION,
  WHITELIST,
  CATEGORY_WEIGHTS,
} as const;
