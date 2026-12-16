export type PhotoCategoryKey = 'all' | 'city' | 'wild' | 'still'
export type PhotoCategory = Exclude<PhotoCategoryKey, 'all'>

export interface PhotoCategoryMeta {
  key: PhotoCategoryKey
  label: string
  en: string
}

export interface Photo {
  slug: string
  src: string
  title: string
  caption: string
  location: string
  date: string
  category: PhotoCategory
  w: number
  h: number
  camera: string
  lens: string
  settings: string
}

export const photoCategories: PhotoCategoryMeta[] = [
  { key: 'all', label: '全部', en: 'All' },
  { key: 'city', label: '街巷', en: 'City' },
  { key: 'wild', label: '旷野', en: 'Wild' },
  { key: 'still', label: '静物', en: 'Still' },
]

export const photos: Photo[] = [
  {
    slug: 'yasaka-slope',
    src: '/photos/kyoto.webp',
    title: '通往八坂之塔的坡道',
    caption: '傍晚六点十分，八坂之塔的灯亮起，石板路刚刚被一场小雨洗过。等了二十分钟，穿和服的姑娘走进了画面的左下角。',
    location: '京都 · 东山',
    date: '2025-11-03',
    category: 'city',
    w: 1600,
    h: 1068,
    camera: 'Fujifilm X-T5',
    lens: 'XF 23mm f/2 R WR',
    settings: 'Classic Chrome · f/4 · 1/125s · ISO 400',
  },
  {
    slug: 'sunset-grid',
    src: '/photos/city-sunset.webp',
    title: '暮色里的格子',
    caption: '太阳落到楼群后面只有四分钟，整座城市像被调低了饱和度，只剩玻璃幕墙还亮着。',
    location: '纽约 · 曼哈顿',
    date: '2025-10-19',
    category: 'city',
    w: 1600,
    h: 1067,
    camera: 'Sony A7C II',
    lens: 'FE 35mm f/1.8',
    settings: 'f/5.6 · 1/125s · ISO 100',
  },
  {
    slug: 'shibuya-crossing',
    src: '/photos/tokyo.webp',
    title: '涩谷的人潮与霓虹',
    caption: '绿灯亮起的二十八秒里，成千上万的人擦肩而过，却没有谁真的撞上谁——这大概是城市最温柔的默契。',
    location: '东京 · 涩谷',
    date: '2025-04-12',
    category: 'city',
    w: 1600,
    h: 1038,
    camera: 'Ricoh GR IIIx',
    lens: 'GR Lens 26.1mm f/2.8',
    settings: 'Positive Film · f/5.6 · 1/250s · ISO 800',
  },
  {
    slug: 'white-arches',
    src: '/photos/arch.webp',
    title: '白色拱廊',
    caption: '正午的光从肋拱之间漏下来，像一串被拉长的音符。我在阴影里站了很久，直到有人从桥的尽头走过。',
    location: '瓦伦西亚 · 艺术科学城',
    date: '2025-08-21',
    category: 'city',
    w: 1100,
    h: 1403,
    camera: 'Fujifilm X100VI',
    lens: '23mm f/2（固定）',
    settings: 'Reala Ace · f/8 · 1/500s · ISO 125',
  },
  {
    slug: 'green-cathedral',
    src: '/photos/sunforest.webp',
    title: '光的林间教堂',
    caption: '清晨七点，林子里只有鸟叫和快门声。光穿过树冠落下来的地方，像被谁按下了一束追光灯。',
    location: '杭州 · 九溪',
    date: '2025-07-06',
    category: 'wild',
    w: 1600,
    h: 1066,
    camera: 'Nikon Z6 III',
    lens: 'NIKKOR Z 24-70mm f/4 S',
    settings: 'f/8 · 1/160s · ISO 200',
  },
  {
    slug: 'mountain-veil',
    src: '/photos/fog.webp',
    title: '雾的山脊',
    caption: '云在脚下走，山在云里沉。那一刻突然明白了山水画为什么总把远山画得淡一些——因为确实是淡的。',
    location: '安徽 · 黄山',
    date: '2025-05-02',
    category: 'wild',
    w: 1600,
    h: 953,
    camera: 'Fujifilm X-T5',
    lens: 'XF 16-55mm f/2.8 R LM WR',
    settings: 'Astia · f/7.1 · 1/400s · ISO 320',
  },
  {
    slug: 'low-tide',
    src: '/photos/wave.webp',
    title: '低潮线',
    caption: '海浪退回去的时候，沙子上留下一行写了一半又擦掉的句子。我按下快门，算是替它续写。',
    location: '冲绳 · 古宇利岛',
    date: '2025-06-01',
    category: 'wild',
    w: 1600,
    h: 1067,
    camera: 'Sony A7C II',
    lens: 'FE 16-35mm f/4 G',
    settings: 'f/9 · 1/1000s · ISO 100',
  },
  {
    slug: 'star-road',
    src: '/photos/stars.webp',
    title: '银河与山影',
    caption: '海拔四千米，晚上十一点。曝光二十秒的时间里，山没有动，星星也没来得及走远。',
    location: '川西 · 牛背山',
    date: '2025-09-09',
    category: 'wild',
    w: 1600,
    h: 1068,
    camera: 'Nikon Z6 III',
    lens: 'NIKKOR Z 14-24mm f/2.8 S',
    settings: 'f/2.8 · 20s · ISO 3200 · 三脚架',
  },
  {
    slug: 'alpine-lake',
    src: '/photos/lake.webp',
    title: '雪山下的安静',
    caption: '湖面静得像一张还没写字的纸。我在岸边坐了半小时，最后一句话也没写，只是把这张照片带了回来。',
    location: '瑞士 · 厄希嫩湖',
    date: '2025-06-24',
    category: 'wild',
    w: 1600,
    h: 1067,
    camera: 'Sony A7C II',
    lens: 'FE 24-70mm f/2.8 GM II',
    settings: 'f/8 · 1/320s · ISO 100',
  },
  {
    slug: 'old-companion',
    src: '/photos/camera.webp',
    title: '老伙计',
    caption: '一台比我年纪还大的旁轴相机，快门有点涩，测光早就坏了。但每次把它拿起来，都会想起为什么喜欢拍照。',
    location: '书房 · 窗边',
    date: '2025-02-11',
    category: 'still',
    w: 1100,
    h: 1375,
    camera: 'Fujifilm X-T5',
    lens: 'XF 33mm f/1.4 R LM WR',
    settings: 'Classic Neg. · f/2.8 · 1/60s · ISO 640',
  },
  {
    slug: 'hall-of-books',
    src: '/photos/library.webp',
    title: '书页的穹顶',
    caption: '走进图书馆大厅的一瞬间，声音忽然变得很低。书脊一排一排向远处延伸，像被时间码好的五线谱。',
    location: '奥地利 · 阿德蒙特修道院图书馆',
    date: '2025-03-02',
    category: 'still',
    w: 1600,
    h: 938,
    camera: 'Fujifilm X100VI',
    lens: '23mm f/2（固定）',
    settings: 'Classic Chrome · f/2.8 · 1/80s · ISO 1600',
  },
  {
    slug: 'rain-window',
    src: '/photos/rain.webp',
    title: '雨天的窗',
    caption: '梅雨季的第三个星期，玻璃上的水珠把窗外的路灯晕成一团暖色。雨声很适合配着读诗、写代码，或者什么都不做。',
    location: '梅雨季 · 阳台',
    date: '2025-06-11',
    category: 'still',
    w: 1000,
    h: 1500,
    camera: 'Ricoh GR IIIx',
    lens: 'GR Lens 26.1mm f/2.8',
    settings: 'Negative Film · f/2.8 · 1/125s · ISO 400',
  },
]

export const photoMap = Object.fromEntries(photos.map((p) => [p.slug, p])) as Record<string, Photo>

export function getPhoto(slug: string): Photo | null {
  return photoMap[slug] || null
}

export function getPhotoCategoryLabel(key: string): string {
  return photoCategories.find((c) => c.key === key)?.label || key
}

export function formatPhotoDate(iso: string): string {
  return String(iso || '').replace(/-/g, '.')
}
