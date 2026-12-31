<p align="center">
  <img src="https://capsule-render.vercel.app/api?type=waving&color=0:223a32,100:2c5f50&height=200&section=header&text=%E4%BD%99%E7%99%BD%20MARGIN&fontSize=56&fontColor=f3efe6&desc=%E4%BB%A3%E7%A0%81%E3%80%81%E8%AF%97%E5%8F%A5%E3%80%81%E5%85%89%E5%BD%B1%E4%B8%8E%E9%9F%B3%E7%AC%A6&descSize=18&descAlignY=72&animation=fadeIn" alt="余白 MARGIN" />
</p>

<h1 align="center">余白 MARGIN</h1>

<p align="center">
  <img src="https://img.shields.io/badge/Vue-3.5-4FC08D?style=flat-square&logo=vue.js&logoColor=white" alt="Vue 3.5" />
  <img src="https://img.shields.io/badge/TypeScript-6.0-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript 6" />
  <img src="https://img.shields.io/badge/Vite-7-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite 7" />
  <img src="https://img.shields.io/badge/Shiki-4.6-1e1e1e?style=flat-square" alt="Shiki 4.6" />
  <img src="https://img.shields.io/badge/abcjs-6.7-4b5d8f?style=flat-square" alt="abcjs 6.7" />
  <img src="https://img.shields.io/badge/License-MIT-cf4a2f?style=flat-square" alt="License MIT" />
</p>

<p align="center">在代码、诗句、光影与音符之间，留一点余白。</p>

**余白 MARGIN** 是 Lisk 的个人博客 —— 一名前端开发者的纸上角落：这里存放前端手记、诗文随笔、街头与旷野的光影、古典音乐与业余作曲练习，也藏着一些克制的二次元彩蛋（樱吹雪、动画随笔与「次元」签），首页还有一张会随鼠标轻轻转动的 3D 光效卡片。

站点为零后端纯静态架构，以 Markdown 写作，使用 **Vue 3 + Vite 7 + TypeScript** 构建，代码高亮使用 **Shiki**。

---

## 亮点功能

| 模块 | 说明 |
| --- | --- |
| 首页 | 编辑部杂志式排版：巨幅主视觉、跑马灯、精选文章、四个声部（代码 / 诗文 / 光影 / 乐章）、今日一签、光影切片、写作台入口 |
| 文章 ` /writing ` | 四分类筛选、全文搜索、收藏筛选、编辑器式列表 |
| 文章详情 ` /writing/:slug ` | Markdown 渲染、Shiki 高亮与一键复制、标题目录与滚动高亮、阅读进度、字号切换、收藏、复制链接、上一篇 / 下一篇 |
| 五线谱 | Markdown 中用 `staff` 代码块写 ABC 记谱，由 [abcjs](https://www.abcjs.net/) 在客户端渲染为 SVG 五线谱（随文章宽度自适应、纸本 / 夜读双主题），支持点击播放与半透明播放线；abcjs 按需懒加载 |
| 光影 ` /gallery ` | 瀑布流画廊 + 胶片接触印样视图、分类筛选、灯箱（键盘 / 触摸滑动 / 缩略图 / 相机参数）、`?photo=slug` 深链 |
| 琴房 ` /piano ` | 原创 16 格 Web Audio 八音盒：点亮 / 拖动音符、播放、实时变速、示例曲、随机生成一首、自动保存到本地 |
| 音乐 ` /music ` | a_hisa《Caravan》口哨钢琴伴奏乐谱：三声部五线谱整首渲染并可播放，标注速度 Light and bouncy · ♩ = 120，附六段曲式、听前提示与元旦表演 PPT 链接 |
| 写作台 ` /studio ` | 浏览器内 Markdown 编辑器：实时预览（Shiki 高亮）、工具栏、元信息表单、草稿箱（localStorage）、导出 `.md`、复制 Markdown、自动暂存 |
| 雨声白噪音 | 纯 Web Audio 合成的雨声（粉噪 + 滤波 + 随机雨滴），可跨页面持续播放 |
| 樱吹雪 | Canvas 樱花花瓣飘落特效，可与雨声叠加 |
| 全局搜索 ⌘K | 搜索文章 / 照片 / 页面，或直接执行快捷动作（切换主题、雨声、樱吹雪、抽签、去琴房等） |
| 3D 光效卡片 | 首页 Hero 的浮动卡片，带流光边框、光晕与随光标移动的高光，并随鼠标位置轻微转向 |
| 今日一签 | 诗行、古典诗句、动画台词、作曲碎念与原创手记随机抽取，可「抄下这句」 |
| 纸本 / 夜读 | 两套完整主题，跟随 `localStorage` 记忆；支持 `prefers-reduced-motion` |

---

## 技术栈

- **TypeScript 6**（全项目 `.ts` + `<script setup lang="ts">`，`strict` 模式，`vue-tsc --noEmit` 类型检查）
- **Vue 3.5** + **Vue Router 4**
- **Vite 7** + `@vitejs/plugin-vue`
- **markdown-it 14** + `markdown-it-anchor` + `markdown-it-footnote`
- **Shiki 4.6**（Fine-grained bundle + JavaScript Regex Engine，无 WASM；Vesper 主题）
- **yaml**（解析 / 生成 frontmatter）
- **Web Audio API**（雨声、八音盒钢琴实时合成；五线谱播放使用本地 FluidR3_GM 钢琴采样）
- **abcjs 6.7**（`staff` 代码块的 ABC 乐谱渲染为 SVG，动态 `import` 拆成独立分包）
- **lucide-vue-next** 图标
- 字体全部本地自托管：
  - `Clicker Script`（英文艺术字：主视觉水印、章节字、签名）
  - `Cormorant Garamond`（拉丁衬线）
  - `JetBrains Mono`（等宽）
  - `Noto Serif SC` 子集（中文衬线，见「字体」）

---

## 快速开始

要求 Node.js ≥ 20.19（开发环境使用 Node 26）。

```bash
npm install
npm run dev        # http://localhost:5173
npm run type-check # vue-tsc --noEmit
npm run build      # 产物输出到 dist/
npm run preview    # 本地预览生产构建
```

### TypeScript

项目没有手写 JavaScript 文件：`src/**/*.ts` 负责配置、数据、内容管线与 composables，所有 `.vue` 单文件组件都使用 `<script setup lang="ts">`。`tsconfig.json` 开启 `strict`、`noUnusedLocals`、`noUnusedParameters`、`noFallthroughCasesInSwitch`、`isolatedModules`，路径别名 `@/*` 指向 `src/*`。提交前跑一次 `npm run type-check` 即可。

- 数据 / 类型：`src/data/*.ts` 导出 `CategoryKey`、`Photo`、`PhotoCategoryKey` 等类型，供视图复用。
- 内容管线：`src/lib/content.ts` 导出 `Post`、`TocItem`、`WordStats` 等接口。
- 文章正文是 `.md`，不参与 TypeScript 编译；写作台导出的 Markdown 同样如此。

---

## 写一篇文章

文章是 `src/content/posts/` 下的 `.md` 文件，**文件名即 URL slug**（例如 `my-new-post.md` → `/writing/my-new-post`）。Vite 会在构建时通过 `import.meta.glob(..., { query: '?raw', eager: true })` 读入，再异步交给 markdown-it + Shiki 编译。

### Frontmatter

```md
---
title: "把博客做成一座小花园：Vite 时代的 Markdown 写作流"
date: "2026-12-08"
category: code          # code | verse | photo | music
excerpt: "一两句话的摘要，会出现在列表、文章头部和搜索里。"
tags: [Vite, Vue, Markdown]
cover: /photos/desk.webp
coverAlt: "窗边木桌上的电脑、咖啡与手写笔记"
featured: true          # 可选，首页精选大图
draft: false            # 可选，true 时隐藏
---

正文从这里开始……
```

- `category` 四选一：`code` 代码、`verse` 诗文、`photo` 光影、`music` 乐章。写错会回退到 `code`。
- `date` 请用 `"YYYY-MM-DD"` 字符串，列表按日期倒序。
- 图片放在 `public/photos/`，正文里直接写 `![图注](/photos/rain.webp)`，会渲染成带图注的 `<figure>`。
- 站内图片推荐提前压成 WebP。

### 代码块（Shiki）

````md
```ts title="useRain.ts" {2,5-7}
const ctx = new AudioContext()
const master = ctx.createGain() // 第 2 行与 5–7 行会被高亮
```
````

- 支持语言：`js / ts / css / html / json / bash / markdown / vue / yaml / python`，其他语言按纯文本处理。
- `title="..."` 会显示在代码块顶栏；`{2,5-7}` 会高亮对应行。
- 顶栏自带语言标签和「复制」按钮（事件委托，见 `ArticleProse.vue`）。

### 嵌入五线谱（staff）

在 Markdown 里写一个语言为 `staff` 的代码块（别名 `score` / `sheet` / `abc`），内容用标准 ABC 记谱法书写，由 [abcjs](https://www.abcjs.net/) 在浏览器里渲染成 SVG 五线谱（文章阅读与写作台预览均可）：

````md
```staff
T: 四小节小步舞曲
C: Lisk
M: 3/4
L: 1/8
K: C
Q: 1/4=96
"C" E2 G2 c2 | "F" A2 F2 c2 | "G7" G B d2 B2 | "C" c6 |]
```
````

- 支持 abcjs / ABC 2.x 的全部常用语法：头字段（`T:` `C:` `M:` `L:` `K:` `Q:` …）、`|` `||` `|]` `|:` `:|` 小节与反复、`^ _ =` 临时记号、`z`/`x` 休止、`[CEG]` 和弦、`"C"` 和弦标记、`()` 圆滑线、`-` 延音线、`!f!` 等装饰记号、连音符 `(3abc`、多声部等；完整参考见 [ABC notation 标准](https://abcnotation.com/wiki/abc:standard:v2.1)。
- abcjs 把空行当作曲目结束（首个空行之后的内容会被忽略），`mountStaffScores` 渲染前会自动去掉源码中的空行；一个代码块只嵌入一首曲子，多首请拆成多个代码块。
- 排版：`src/lib/staff.ts` 按容器宽度设置 `staffwidth` 计算换行，`responsive: 'resize'` 让 SVG 随卡片宽度等比缩放；标题 / 作者 / 速度 / 和弦使用博客的衬线字体，SVG 颜色走 `currentColor`，纸本 / 夜读主题自动适配。
- 标题、作者、速度等文字由 ABC 头字段直接渲染在谱面上。
- 播放：每块谱面下方有「▶ 播放」按钮，点击后用本地 **FluidR3_GM 大钢琴采样**（`public/soundfonts/FluidR3_GM/acoustic_grand_piano-mp3/`，88 个 mp3、约 1.9 MB，覆盖 A0–C8）经 Web Audio 回放：按 abcjs `setUpAudio` 音轨（含 `"C"` 和弦标记自动生成的伴奏）逐音调度 `AudioBufferSourceNode` 与增益包络；多谱表乐谱（如 `%%score a { b c }`）的伴奏已写在声部里，`setUpAudio` 会传 `chordsOff: true`，不再叠加由和弦标记自动生成的伴奏轨；首次播放只按需加载本曲用到的音（按钮显示「载入音色…」），之后走内存缓存，运行时不依赖外部音色 CDN；同一时间只播放一块，播完自动复位，停止或切换文章 / 离开页面时自动停止；采样加载全部失败时按钮提示「无法播放」，个别失败则跳过该音。
- 播放线：播放时谱面内出现一条半透明竖向播放线（SVG `<rect class="md-staff__playhead">`，插入 SVG 最底层、位于音符后面），随进度在当前谱行内平滑移动，换行时跳到下一行，停止 / 结束时移除；颜色取分类色 `--cat`。
- 渲染失败（空内容或 abcjs 报出语法警告）时回退为带原始源码的错误卡片；样式见 `src/styles/markdown.css` 的 `.md-staff*`。
- 实现：`markdown.ts` 的 fence 管线只输出占位块（`renderStaff`，无 DOM 依赖、可 SSR），`ArticleProse.vue` 在挂载 / html 更新后调用 `mountStaffScores` 动态 `import('abcjs')` 完成绘制（abcjs 因此独立成懒加载分包）。

### 用写作台（推荐流程）

1. 打开 `/studio`，左侧写 Markdown，右侧实时预览；填写标题、分类、日期、标签等。
2. 点「保存草稿」暂存到浏览器（草稿箱）；点「导出 .md」下载带 frontmatter 的文件。
3. 把下载的文件放进 `src/content/posts/`，改一个喜欢的英文文件名。
4. 刷新页面即可看到文章。开发模式下 Vite 会热更新。

> 草稿、收藏、字号、曲谱、主题等全部只保存在当前浏览器的 `localStorage`，不会上传到任何服务器。

---

## 琴房：十六格练习曲

`/piano` 是一架用 Web Audio 实时合成的八音盒：

- 15 个音（C4–C6，C 大调，不含变化音）、16 格（两小节 4/4，每格一个八分音符）。
- 支持点击 / 按住拖动连续点亮；播放时按当前 BPM 实时调度音符；第二小节为金色，第一小节为朱砂色。
- 预设：晨间 / 雨夜 / 小星星（公有领域旋律）；「随机一首」按和弦进行 `I–vi–IV–V` 等规则生成旋律与低音。
- 音色：4 个分音的正弦波叠加 + 各自包络与指数衰减 + 轻回声（延迟反馈）+ 压缩器，无任何采样文件。
- 当前谱面自动保存到 `localStorage`（key: `neoblog:piano`）。

---

## 音乐：Caravan 乐谱

`/music` 收录 a_hisa 为口哨写的钢琴伴奏《Caravan》（E♭ 大调，4/4，Light and bouncy · ♩ = 120），由 LilyPond 原谱转写为标准 ABC 记谱，存放在 `src/data/scores.ts`：

- 三声部：`%%score Whistle { RH LH }`——口哨旋律（谱上带 Cm、E♭、B♭ 等和弦提示）、钢琴右手与左手（大括号连成钢琴双谱表）。
- 页面直接复用 `staff` 渲染与播放管线（`renderStaff` + `mountStaffScores`），首次播放按需加载本曲用到的钢琴采样，64 小节可整首连播，约 2 分 08 秒；多谱表伴奏已写在声部里，不再叠加 abcjs 由和弦标记自动生成的伴奏轨。
- 谱面之外还有六段曲式（Intro–A–A′–B–A–Outro）、三条听前提示，以及元旦表演 PPT 的 QQ 文件闪传链接。
- 速度在 ABC 头字段 `Q:"Light and bouncy" 1/4=120`、谱面右上角速度徽章与听前提示中都有标注。

---

## 自定义指南

| 想改什么 | 去哪里 |
| --- | --- |
| 站名、作者、邮箱、导航、分类文案、About 内容（声部 / NOW / 技能面板 / 时间线） | `src/data/site.ts` |
| 画廊照片与参数 | `src/data/photos.ts`（图片放 `public/photos/`） |
| 今日一签的签文 | `src/data/poems.ts` |
| 颜色、字体、间距、圆角、阴影、分类色 | `src/styles/base.css` 顶部 `:root` 与 `[data-theme='night']` |
| Markdown 正文 / 代码块样式 | `src/styles/markdown.css` |
| 琴房预设曲、速度与随机规则 | `src/views/PianoView.vue` 顶部 `PRESETS` / `TEMPOS` / `CHORDS` / `PROGRESSIONS` |
| 音乐页的乐谱（ABC）与曲式 / 听前提示文案 | `src/data/scores.ts`、`src/views/MusicView.vue` |
| 首页区块 | `src/views/HomeView.vue` |
| 雨声配方（滤波频率、雨滴密度） | `src/composables/useRain.ts` |
| 五线谱占位输出、abcjs 渲染参数与播放（调度、播放线） | `src/lib/staff.ts` |
| 五线谱卡片、播放按钮、和弦标记、错误卡片样式 | `src/styles/markdown.css`（`.md-staff*`） |
| 樱吹雪数量 / 颜色 | `src/components/SakuraLayer.vue` |
| 3D 浮动卡片的倾角与光效 | `src/components/TiltCard.vue`（卡片内容在 `src/views/HomeView.vue`） |
| 文章列表分类与数量 | 由 Markdown 文件自动统计，无需手改 |

### 分类与主题色

| 分类 | key | 主色（纸本 / 夜读） |
| --- | --- | --- |
| 代码 | `code` | `#2c5f50` / `#7fb8a3` |
| 诗文 | `verse` | `#c44a31` / `#ef7e60` |
| 光影 | `photo` | `#a27634` / `#d9b171` |
| 乐章 | `music` | `#4b5d8f` / `#9db0e0` |

朱砂强调色 `#cf4a2f`，松烟绿 `#223a32`，纸本 `#f3efe6`，夜读 `#131210`。

### 字体

- `@fontsource/cormorant-garamond`、`@fontsource/jetbrains-mono`、`@fontsource/clicker-script` 通过 npm 安装并由 Vite 打包。
- 中文衬线为 **Noto Serif SC 子集**（`public/fonts/yubai-serif.woff2`，约 600 KB，保留 `wght 200–900` 可变字重，2113 个字形）。子集由 `fonttools` 生成，只包含站点源码（`.vue / .ts / .css / .md` 与 `index.html`）里出现过的字符，另加 ASCII、中英标点与常用日文假名。
- **新增文章后**，若出现子集中没有的生僻字，浏览器会回退到系统宋体（`Songti SC / SimSun / serif`），不影响阅读。若想补齐，可运行（Termux 下 `/tmp` 只读，脚本使用 `$TMPDIR`，未设置时回退 `/tmp`）：

```bash
# 需要：pip install fonttools brotli
TMP="${TMPDIR:-/tmp}"
# 1) 下载 Noto Serif SC 可变字体
curl -L -o "$TMP/NotoSerifSC.ttf" "https://github.com/google/fonts/raw/main/ofl/notoserifsc/NotoSerifSC%5Bwght%5D.ttf"
# 2) 收集站点字符
python3 - <<'PY'
import os, pathlib
tmp = pathlib.Path(os.environ.get('TMPDIR') or '/tmp')
root = pathlib.Path('.')
chars = set()
for pattern in ('src/**/*.vue', 'src/**/*.ts', 'src/**/*.md', 'src/**/*.css', 'index.html'):
    for p in root.glob(pattern):
        chars |= set(p.read_text(encoding='utf-8'))
chars |= set(''.join(chr(c) for c in range(0x20, 0x7f)))
chars |= set('·—–…「」『』《》〈〉（）【】、。，；：？！“”‘’～〜←→↑↓✦✧♪♫★☆※〇あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをんがぎぐげござじずぜぞだでどばびぶべぼぱぴぷぺぽっゃゅょー')
(tmp / 'yubai-chars.txt').write_text(''.join(sorted(c for c in chars if ord(c) >= 0x20)), encoding='utf-8')
print('chars:', len(chars))
PY
# 3) 子集化
pyftsubset "$TMP/NotoSerifSC.ttf" --text-file="$TMP/yubai-chars.txt" \
  --flavor=woff2 --output-file=public/fonts/yubai-serif.woff2 \
  --layout-features='*' --no-hinting --desubroutinize
```

### 配色与可访问性

- 所有可交互控件都有 `:focus-visible` 轮廓；支持键盘导航（目录、命令面板、灯箱、菜单）。
- 动效在 `prefers-reduced-motion: reduce` 下关闭；樱吹雪在该偏好下不启动。
- 夜读主题与纸本主题的正文对比度均 ≥ 7:1（正文色 vs 背景）。

---

## 目录结构

```
neoblog/
├─ docs/PLAN.md                 # 设计说明、进度快照与中断恢复指南
├─ public/
│  ├─ favicon.svg
│  ├─ fonts/yubai-serif.woff2   # 中文衬线子集（构建前生成）
│  ├─ soundfonts/FluidR3_GM/acoustic_grand_piano-mp3/  # 五线谱播放用钢琴采样（88 个 mp3）
│  └─ photos/*.webp             # 本地化的摄影作品与封面
├─ src/
│  ├─ components/               # Header / Footer / 3D 卡片 / 搜索 / 灯箱 / 今日一签 / 樱吹雪 …
│  ├─ composables/*.ts          # 主题、雨声、樱吹雪、收藏、命令面板、滚动锁、reveal 指令
│  ├─ content/posts/*.md        # 文章（Markdown + frontmatter）
│  ├─ data/                     # site.ts（站点信息）、photos.ts、poems.ts、scores.ts（Caravan 乐谱）
│  ├─ lib/                      # markdown.ts（Shiki 管线）、staff.ts（abcjs 五线谱接入）、content.ts（文章仓库）、utils.ts
│  ├─ styles/                   # fonts.css、base.css（设计系统）、markdown.css（文章与代码块）
│  ├─ views/                    # Home / Writing / Article / Gallery / Piano / Music / Studio / About / 404
│  ├─ App.vue
│  ├─ main.ts
│  ├─ router.ts
│  └─ env.d.ts
├─ docs/PLAN.md
├─ index.html
├─ tsconfig.json
├─ vite.config.ts
└─ package.json
```

---

## 部署

`npm run build` 后把 `dist/` 部署到任意静态托管（Vercel、Netlify、Cloudflare Pages、GitHub Pages、对象存储均可）。

- 仓库根目录自带 `vercel.json`：把 `/(.*)` 重写（rewrite，非 redirect）到 `/index.html`，让 `/music`、`/writing/:slug` 等 History 路由直达或刷新时不再 404，真实静态文件仍优先命中。部署到其它平台时需配置等效的 SPA 回退。
- 默认 `base: '/'`，适合绑定独立域名或用户主页仓库。
- 如果部署在**子路径**（例如 `https://user.github.io/neoblog/`）：
  1. 在 `vite.config.ts` 添加 `base: '/neoblog/'`；
  2. 把 `src/data/photos.ts`、Markdown 中的 `/photos/...` 改为相对或加前缀（搜索 `/photos/` 批量替换即可）；
  3. `index.html` 中的 `/favicon.svg` 与 `public/fonts` 引用同步加前缀；
  4. 托管平台需要把未知路径重写到 `/index.html`（History 路由）。

---

## 图片与字体版权

- 摄影作品来自 [Unsplash](https://unsplash.com)，按其许可免费使用，已下载到本地并压缩为 WebP。对应原图 ID：

  | 文件 | Unsplash 图片 ID |
  | --- | --- |
  | `kyoto.webp` | `photo-1493976040374-85c8e12f0c0e` |
  | `rain.webp` | `photo-1515694346937-94d85e41e6f0` |
  | `arch.webp` | `photo-1518005020951-eccb494ad742` |
  | `city-sunset.webp` | `photo-1480714378408-67cf0d13bc1b` |
  | `sunforest.webp` | `photo-1441974231531-c6227db76b6e` |
  | `camera.webp` | `photo-1516035069371-29a1b244cc32` |
  | `fog.webp` | `photo-1470071459604-3b5ec3a7fe05` |
  | `library.webp` | `photo-1507842217343-583bb7270b66` |
  | `wave.webp` | `photo-1518837695005-2083093ee35b` |
  | `tokyo.webp` | `photo-1540959733332-eab4deabeeaf` |
  | `stars.webp` | `photo-1519681393784-d120267933ba` |
  | `lake.webp` | `photo-1501785888041-af3ef285b470` |
  | `desk.webp` | `photo-1499750310107-5fef28a66643` |
  | `writing.webp` | `photo-1455390582262-044cdead277a` |
  | `sheets.webp` | `photo-1507838153414-b4b713384a76` |
  | `piano.webp` | `photo-1520523839897-bd0b52f945a0` |

- 字体：Clicker Script、Cormorant Garamond、JetBrains Mono、Noto Serif SC，均为 SIL Open Font License 1.1。
- 五线谱渲染使用 [abcjs](https://github.com/paulrosen/abcjs) 6.7.3（MIT License，Copyright (c) 2009-2026 Paul Rosen and Gregory Dyke）。
- 五线谱播放的钢琴采样来自 FluidR3_GM SoundFont（Frank Wen，MIT License），经 npm 包 `soundfont-for-samplers@0.0.3` 的 `acoustic_grand_piano-mp3` 下载并本地化到 `public/soundfonts/`。
- 今日一签中的古典诗词与外国诗短句属于公有领域；翻译与原创手记（署名「余白」）为本站内容；动画引用仅一两句并注明出处，版权归原作者所有。
- 文章内容为示例文稿，可在 `src/content/posts/` 中自由替换。
