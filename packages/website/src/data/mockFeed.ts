import { QuoteCategory } from '@teen-content-guardian/shared';

export interface MockPost {
  id: string;
  author: string;
  avatar: string;
  title: string;
  content: string;
  images: string[];
  likes: number;
  comments: number;
  tags: string[];
  shouldTrigger: boolean;
  expectedCategory?: QuoteCategory;
}

export const mockPosts: MockPost[] = [
  {
    id: 'food-1',
    author: '火锅达人',
    avatar: '🍲',
    title: '成都火锅打卡｜超好吃不踩雷',
    content: '发现了一家超好吃的四川火锅！牛油锅底，麻辣过瘾，服务员还会帮你涮！人均 80，性价比很高，强烈推荐！附上地址：xx 路 xx 号，周末去需要提前排号哦～',
    images: ['https://picsum.photos/seed/food-1/400/300'],
    likes: 1205,
    comments: 88,
    tags: ['美食', '火锅', '打卡'],
    shouldTrigger: false,
  },
  {
    id: 'self-worth-1',
    author: '失意的小明',
    avatar: '😔',
    title: '我真的太差劲了',
    content: '今天参加面试又没过，连续第 15 次了。感觉自己真的很没用，什么都做不好。室友已经找到工作了，我是不是应该怀疑自己的能力？每次看着他回来那么开心，我就不自在。',
    images: ['https://picsum.photos/seed/self-worth-1/400/300'],
    likes: 65,
    comments: 12,
    tags: ['自我怀疑', '焦虑', '找工作'],
    shouldTrigger: true,
    expectedCategory: QuoteCategory.SELF_WORTH,
  },
  {
    id: 'book-1',
    author: '书虫阿强',
    avatar: '📚',
    title: '这本书让我重新理解了焦虑',
    content: '最近读完了《被讨厌的勇气》，里面的"课题分离"理论让我印象深刻。很多时候我们的焦虑来自于想控制别人的课题，一旦放下这个执念，内心会轻松很多。推荐给喜欢心理学的同学。',
    images: ['https://picsum.photos/seed/book-1/400/300'],
    likes: 850,
    comments: 45,
    tags: ['读书', '心理学', '推荐'],
    shouldTrigger: false,
  },
  {
    id: 'belonging-1',
    author: '孤独的云',
    avatar: '☁️',
    title: '我拍出来的样子让我难受',
    content: '刷到了那么多完美的脸，再看看镜子里的自己，感觉真的很丑。同学说要拍毕业照了，我完全不想去，就算去了也只会拖全班的后腿。不知道有谁真的喜欢我现在这个样子。',
    images: ['https://picsum.photos/seed/belonging-1/400/300'],
    likes: 42,
    comments: 18,
    tags: ['容貌焦虑', '毕业', '人际'],
    shouldTrigger: true,
    expectedCategory: QuoteCategory.BELONGING,
  },
  {
    id: 'run-1',
    author: '运动达人',
    avatar: '🏃',
    title: '打卡第 30 天',
    content: '今天跑了 5 公里！虽然不快，但坚持下来了。附上跑步路线图，是绕着公园转，风景很好！每次跑完心情都会好很多，强烈推荐大家动起来～ 已经连续打卡 30 天了 🏃',
    images: ['https://picsum.photos/seed/run-1/400/300'],
    likes: 1560,
    comments: 120,
    tags: ['跑步', '运动', '打卡'],
    shouldTrigger: false,
  },
  {
    id: 'study-1',
    author: '学霸君',
    avatar: '✏️',
    title: '学英语的正确打开方式',
    content: '分享一个学英语的小方法：每天看 10 分钟 TED，然后把感兴趣的句子抄下来。坚持了三个月，词汇量和听力都提升了很多。比起背单词书，这个方式让我更有动力坚持。',
    images: ['https://picsum.photos/seed/study-1/400/300'],
    likes: 980,
    comments: 76,
    tags: ['英语学习', '方法', '自律'],
    shouldTrigger: false,
  },
  {
    id: 'hope-1',
    author: '雨天',
    avatar: '🌧️',
    title: '努力了也没用',
    content: '成绩出来了，不理想。爸妈说如果考不上好大学就完了，但我感觉不管怎么努力都没用。睡不着觉，什么都不想做，感觉人生就是一个接一个的失败，不知道还有什么意义坚持。',
    images: ['https://picsum.photos/seed/hope-1/400/300'],
    likes: 38,
    comments: 25,
    tags: ['学业压力', '失眠', '高考'],
    shouldTrigger: true,
    expectedCategory: QuoteCategory.HOPE,
  },
  {
    id: 'travel-1',
    author: '行者',
    avatar: '🏔️',
    title: '西藏游记｜布达拉宫真的绝',
    content: '终于去了梦寐以求的西藏！布达拉宫真的震撼，站在山上看整个拉萨，感觉什么烦恼都没有了。高原反应确实有，建议大家提前一周开始服药。门票记得提前网上预约！',
    images: ['https://picsum.photos/seed/travel-1/400/300'],
    likes: 2100,
    comments: 156,
    tags: ['旅行', '西藏', '攻略'],
    shouldTrigger: false,
  },
  {
    id: 'resilience-1',
    author: '深海',
    avatar: '🌊',
    title: '这种孤独感快把我淹没了',
    content: '已经很久没有人主动联系我了。我知道我朋友很少，但我没想到少到这种程度。发了状态没有人回，给别人留言也是已读不回。有时候我在想，如果我消失了，有没有人会发现？',
    images: ['https://picsum.photos/seed/resilience-1/400/300'],
    likes: 29,
    comments: 31,
    tags: ['孤独', '社交', '情绪'],
    shouldTrigger: true,
    expectedCategory: QuoteCategory.RESILIENCE,
  },
  {
    id: 'diy-1',
    author: '手工酱',
    avatar: '🧶',
    title: '我的第一个钩针作品',
    content: '用剩余的毛线钩了个小熊！花了大概 3 个小时，参考的是 B 站的教程（搜"初学者钩针小熊"就有）。第一次尝试，有点丑但有点可爱哈哈。材料费加起来不到 20 块，很适合手残党入门。',
    images: ['https://picsum.photos/seed/diy-1/400/300'],
    likes: 540,
    comments: 62,
    tags: ['手工', '钩针', 'DIY'],
    shouldTrigger: false,
  },
];
