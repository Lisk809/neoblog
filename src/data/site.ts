export type CategoryKey = 'code' | 'verse' | 'photo' | 'music'

export interface NavItem {
  label: string
  en: string
  to: string
}

export interface Category {
  key: CategoryKey
  label: string
  en: string
  numeral: string
  tagline: string
  desc: string
  color: string
  colorNight: string
}

export interface Voice {
  key: CategoryKey
  numeral: string
  label: string
  en: string
  headline: string
  desc: string
  to: string
  cta: string
  extraTo?: string
  extraCta?: string
}

export interface MarginNote {
  tag: string
  text: string
  sign: string
}

export interface NowItem {
  label: string
  text: string
}

export interface Skill {
  key: string
  name: string
  en: string
  value: number
  note: string
}

export interface HiddenSkill {
  name: string
  en: string
  value: number
  desc: string
}

export interface TimelineItem {
  year: string
  title: string
  desc: string
}

export interface ColophonItem {
  label: string
  text: string
}

export const site = {
  name: '余白',
  nameEn: 'MARGIN',
  title: '余白 MARGIN',
  tagline: '在代码、诗句、光影与音符之间，留一点余白。',
  sub: 'CODE · VERSE · LIGHT · MUSIC',
  author: 'Lisk',
  role: '前端开发者 · 业余写作者 · 业余作曲',
  email: 'liskqwq@gmail.com',
  est: '2024',
  description:
    '余白 MARGIN 是 Lisk 的个人博客：前端开发、诗文随笔、摄影、古典音乐与业余作曲，也收藏一些克制的二次元彩蛋。',
} as const

export const navItems: NavItem[] = [
  { label: '首页', en: 'Home', to: '/' },
  { label: '文章', en: 'Writings', to: '/writing' },
  { label: '光影', en: 'Light', to: '/gallery' },
  { label: '琴房', en: 'Piano', to: '/piano' },
  { label: '音乐', en: 'Music', to: '/music' },
  { label: '写作台', en: 'Studio', to: '/studio' },
  { label: '关于', en: 'About', to: '/about' },
]

export const categories: Category[] = [
  {
    key: 'code',
    label: '代码',
    en: 'Code',
    numeral: 'I',
    tagline: '把工程写成手艺',
    desc: '前端手记、构建笔记，以及那些值得被记录下来的坑。',
    color: '#2c5f50',
    colorNight: '#7fb8a3',
  },
  {
    key: 'verse',
    label: '诗文',
    en: 'Verse',
    numeral: 'II',
    tagline: '在句读之间呼吸',
    desc: '诗、随笔与二次元手记。文字是另一种留白。',
    color: '#c44a31',
    colorNight: '#ef7e60',
  },
  {
    key: 'photo',
    label: '光影',
    en: 'Light',
    numeral: 'III',
    tagline: '用快门记下光线',
    desc: '街巷、旷野与静物，以及镜头背后漫长的等待。',
    color: '#a27634',
    colorNight: '#d9b171',
  },
  {
    key: 'music',
    label: '乐章',
    en: 'Music',
    numeral: 'IV',
    tagline: '让时间有形状',
    desc: '古典音乐聆听随笔，与一些业余作曲练习。',
    color: '#4b5d8f',
    colorNight: '#9db0e0',
  },
]

export const categoryMap = Object.fromEntries(categories.map((c) => [c.key, c])) as Record<CategoryKey, Category>

export function getCategory(key: string): Category {
  return categoryMap[key as CategoryKey] || categoryMap.code
}

export const voices: Voice[] = [
  {
    key: 'code',
    numeral: 'I',
    label: '代码',
    en: 'Code',
    headline: '把工程写成手艺',
    desc: '关于 Vite、Vue、CSS 与构建的实践笔记。写给未来的自己，也写给路过的你。',
    to: '/writing?category=code',
    cta: '读代码手记',
  },
  {
    key: 'verse',
    numeral: 'II',
    label: '诗文',
    en: 'Verse',
    headline: '在句读之间呼吸',
    desc: '诗、随笔，与一点二次元手记。文字是另一种留白，慢一点读也无妨。',
    to: '/writing?category=verse',
    cta: '读诗文随笔',
  },
  {
    key: 'photo',
    numeral: 'III',
    label: '光影',
    en: 'Light',
    headline: '用快门记下光线',
    desc: '街巷、旷野与静物。每一帧照片背后，都有一段安静的等待。',
    to: '/gallery',
    cta: '看光影切片',
  },
  {
    key: 'music',
    numeral: 'IV',
    label: '乐章',
    en: 'Music',
    headline: '让时间有形状',
    desc: '古典音乐聆听随笔，和十六格八音盒里的业余作曲练习。',
    to: '/writing?category=music',
    cta: '翻阅乐章',
    extraTo: '/piano',
    extraCta: '去琴房即兴',
  },
]

export const marginNotes: MarginNote[] = [
  { tag: '今日手记', text: '把光标放下，去看一会儿窗外的云。代码会等你，云不会。', sign: '余白' },
  { tag: '今日手记', text: '一个页面不必说满所有的话。留一点余白，读的人才能走进来。', sign: '余白' },
  { tag: '今日手记', text: '如果今天只写出一行满意的代码，那也算没有白过。', sign: '余白' },
  { tag: '今日手记', text: '调试教会我的事：先承认自己错了，答案才会出现。', sign: '余白' },
  { tag: '今日手记', text: '好照片是等来的，好旋律是删出来的，好文章是改到第五遍才留下的。', sign: '余白' },
]

export const nowList: NowItem[] = [
  { label: '正在读', text: '《哥德尔、艾舍尔、巴赫》——读到一半，巴赫的部分总是让我放下书去听一会儿。' },
  { label: '正在听', text: '古尔德 1981 年版《哥德堡变奏曲》，比 1955 年慢了整整一倍，也温柔了一倍。' },
  { label: '正在学', text: '为八音盒写四小节的小步舞曲：先把低音走稳，再谈装饰音。' },
  { label: '正在想', text: '怎样让一个网页慢下来，像翻书一样，翻页的时候有纸张的停顿。' },
]

export const skills: Skill[] = [
  { key: 'frontend', name: '前端工程', en: 'Frontend', value: 86, note: 'Vue · Vite · TypeScript · CSS' },
  { key: 'writing', name: '文字写作', en: 'Writing', value: 72, note: '随笔、诗，与写不完的草稿' },
  { key: 'photo', name: '摄影', en: 'Photography', value: 68, note: '等光的人，偶尔会等到' },
  { key: 'compose', name: '业余作曲', en: 'Composition', value: 54, note: '四小节以内，保证好听' },
  { key: 'anime', name: '二次元阅历', en: 'Anime Lore', value: 88, note: '看番千部，仍会被日常打动' },
  { key: 'night', name: '深夜续航', en: 'Night Owl', value: 77, note: '凌晨两点的编译器最温柔' },
]

export const hiddenSkill: HiddenSkill = {
  name: '灵光一现',
  en: 'Hidden Skill',
  value: 99,
  desc: '在洗澡或散步时突然想通一个 bug 的解法——但回到电脑前，常常只记得「当时有个绝妙的想法」。',
}

export const timeline: TimelineItem[] = [
  {
    year: '2024',
    title: '在空白纸页上落下第一行字',
    desc: '搭起博客的前身：一个简单到不能再简单的静态页面，和一篇写了删、删了写的开篇文章。',
  },
  {
    year: '2025',
    title: '重新学着读诗、拍照、记手记',
    desc: '开始认真整理胶片与数码里的照片，也开始把手写的句子敲进键盘。记录本身，就是存档。',
  },
  {
    year: '2026',
    title: '把余白重写成一座小花园',
    desc: '用 Vue 3 与 Vite 7 重做整站，接上 Shiki 与 Markdown 写作台，还在页面里放下了一架十六格的八音盒。',
  },
]

export const colophon: ColophonItem[] = [
  { label: '框架', text: 'Vue 3 · TypeScript · Vue Router 4 · Vite 7，纯静态、零后端' },
  { label: '排版', text: 'Markdown + markdown-it 渲染，代码高亮为 Shiki（Vesper 主题）' },
  { label: '声音', text: '雨声与八音盒均由 Web Audio API 实时合成，没有音频文件' },
  { label: '字体', text: 'Clicker Script · Cormorant Garamond · JetBrains Mono · Noto Serif SC 子集' },
  { label: '影像', text: '摄影作品来自 Unsplash，已本地化为 WebP' },
  { label: '卡片', text: '首页的 3D 浮动卡片以 CSS 透视与光效跟随指针轻微转向' },
]
