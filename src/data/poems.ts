export type PoemKind = 'verse' | 'anime' | 'music' | 'original'

export interface Poem {
  kind: PoemKind
  lines: string[]
  author: string
  source: string
}

export interface PoemKindMeta {
  label: string
  en: string
}

/**
 * 今日一签的签库。kind 四选一：verse 诗 / anime 次元 / music 乐 / original 原创
 * 古典诗词与外国诗原文属于公有领域；未注明译者的中文译文为本站自译。
 */
export const poemKinds: Record<PoemKind, PoemKindMeta> = {
  verse: { label: '诗', en: 'Verse' },
  anime: { label: '次元', en: 'Anime' },
  music: { label: '乐', en: 'Music' },
  original: { label: '原创', en: 'Margin' },
}

export const poems: Poem[] = [
  {
    kind: 'verse',
    lines: ['空山不见人，但闻人语响。', '返景入深林，复照青苔上。'],
    author: '王维',
    source: '《鹿柴》',
  },
  {
    kind: 'verse',
    lines: ['众鸟高飞尽，孤云独去闲。', '相看两不厌，只有敬亭山。'],
    author: '李白',
    source: '《独坐敬亭山》',
  },
  {
    kind: 'verse',
    lines: ['几时归去，作个闲人。', '对一张琴，一壶酒，一溪云。'],
    author: '苏轼',
    source: '《行香子 · 述怀》',
  },
  {
    kind: 'verse',
    lines: ['采菊东篱下，悠然见南山。', '山气日夕佳，飞鸟相与还。'],
    author: '陶渊明',
    source: '《饮酒 · 其五》',
  },
  {
    kind: 'verse',
    lines: ['落霞与孤鹜齐飞，', '秋水共长天一色。'],
    author: '王勃',
    source: '《滕王阁序》',
  },
  {
    kind: 'verse',
    lines: ['争渡，争渡，', '惊起一滩鸥鹭。'],
    author: '李清照',
    source: '《如梦令 · 常记溪亭日暮》',
  },
  {
    kind: 'verse',
    lines: ['古池や', '蛙飛びこむ', '水の音'],
    author: '松尾芭蕉',
    source: '俳句 · 译文：古池塘，青蛙跃入，水声',
  },
  {
    kind: 'verse',
    lines: ['晚星啊，你带回了黎明驱散的一切——', '带回绵羊，也带回山羊，', '更把孩童带回母亲的怀抱。'],
    author: '萨福',
    source: '残篇 · 余白 译',
  },
  {
    kind: 'verse',
    lines: ['主啊，是时候了。夏天已很盛大。', '让你的影子落在长长的日晷上，', '再让风把最后的果实吹熟。'],
    author: '里尔克',
    source: '《秋日》· 余白 译',
  },
  {
    kind: 'verse',
    lines: ['我辽阔，我容纳众多。', '我歌唱身体，也歌唱灵魂。'],
    author: '沃尔特 · 惠特曼',
    source: '《自我之歌》· 余白 译',
  },
  {
    kind: 'verse',
    lines: ['希望是有羽毛的东西，', '它栖在灵魂里，', '唱着没有歌词的曲子，', '从来不曾停下。'],
    author: '艾米莉 · 狄金森',
    source: '《希望是有羽毛的东西》· 余白 译',
  },
  {
    kind: 'anime',
    lines: ['我们每天度过的平凡日常，', '也许就是连续发生的奇迹。'],
    author: '《日常》',
    source: '新井圭一',
  },
  {
    kind: 'anime',
    lines: ['春天，马上就要来了。', '让我与你相遇的春天，就要来了。', '再也没有你的春天，就要来了。'],
    author: '《四月是你的谎言》',
    source: '动画台词',
  },
  {
    kind: 'anime',
    lines: ['樱花飘落的速度，', '是每秒五厘米。'],
    author: '《秒速五厘米》',
    source: '动画台词',
  },
  {
    kind: 'anime',
    lines: ['魔法少女的变身时长，', '刚好够我写完一个组件。'],
    author: '余白',
    source: '二次元手记 · 原创',
  },
  {
    kind: 'anime',
    lines: ['我的生活没有片头曲，', '但每一天都值得一个下集预告。'],
    author: '余白',
    source: '二次元手记 · 原创',
  },
  {
    kind: 'music',
    lines: ['音乐是比一切智慧、', '一切哲学更高的启示。'],
    author: '贝多芬',
    source: '书信与札记',
  },
  {
    kind: 'music',
    lines: ['演奏时无需多想，', '只需在恰当的时刻，', '按下恰当的音键，', '音乐自会流淌。'],
    author: '约翰 · 塞巴斯蒂安 · 巴赫',
    source: '流传的轶语',
  },
  {
    kind: 'music',
    lines: ['作曲并不难，', '难的是把多余的音符删掉。'],
    author: '勃拉姆斯',
    source: '一副扑克牌 · 流传的轶语',
  },
  {
    kind: 'music',
    lines: ['弹错的音不是错误，', '只要下一个音足够诚实，', '它就成了经过音。'],
    author: '余白',
    source: '作曲碎念 · 原创',
  },
  {
    kind: 'music',
    lines: ['八音盒的每个音只有一次机会，', '所以它比谁都懂得珍惜余音。'],
    author: '余白',
    source: '作曲碎念 · 原创',
  },
  {
    kind: 'original',
    lines: ['调试到凌晨三点才明白：', 'bug 不在代码里，', '在昨晚自信满满的自己身上。'],
    author: '余白',
    source: '原创',
  },
  {
    kind: 'original',
    lines: ['诗，是排版之后的省略号。', '而余白，是没舍得删掉的那一行。'],
    author: '余白',
    source: '原创',
  },
  {
    kind: 'original',
    lines: ['好照片是等来的，', '好旋律是删出来的，', '好日子是过出来的，不是想出来的。'],
    author: '余白',
    source: '原创',
  },
]
