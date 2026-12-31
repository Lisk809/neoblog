# 余白 MARGIN — 设计说明、进度快照与中断恢复指南

> 最后更新：2026-12-31（新增音乐页 `/music`，全站通过类型检查、生产构建与渲染冒烟测试）
> 目标：为前端开发者 Lisk 构建一个优雅又新颖的个人博客。Vite 系列技术栈、Markdown 写作，并包含好玩的交互。

## 1. 已确认的需求（含会话中的追加要求）

1. 博客定位：前端开发者 + 文学 / 诗歌 + 摄影，页面优雅而不失新颖，**画面要有设计感不俗套**。
2. 技术栈：Vite 系列（选定 **Vite 7 + Vue 3 + Vue Router 4**，纯静态、零后端）。
3. 用 Markdown 编辑：
   - 文章以 `.md` 文件存放在 `src/content/posts/`；
   - 另提供浏览器内「写作台 `/studio`」：实时预览、草稿箱、导出 `.md`。
4. **代码高亮使用 Shiki.js**：Shiki 4.6.1 fine-grained bundle + JS Regex Engine，主题 Vesper（CSS 加深色背景与自定义外壳）。
5. **二次元元素**（克制融入编辑部风格）：
   - 樱吹雪 Canvas 特效（可与雨声叠加）；
   - 「今日一签」含 `次元` 标签（动画台词 + 原创二次元手记）；
   - 动画随笔文章 + About 的 RPG 角色属性面板（带「隐藏技能」）；
   - 404 页面以「余」字印章作 0；UI 中少量日文竖排 / 半调网点 / 对话气泡。
6. **古典音乐与作曲元素**：
   - 第 4 个文章分类「乐章 `music`」：分类元数据、筛选、首页「四个声部」、写作台分类；
   - 独立页面「琴房 `/piano`」：16 格 Web Audio 八音盒作曲器（可弹奏、可随机生成、自动保存）；
   - 音乐类文章 2 篇（小步舞曲创作笔记、巴赫聆听随笔）；
   - 今日一签含 `乐` 标签 / 作曲碎念；About 增加「业余作曲」声部与技能条；
   - 标题栏目使用 Op. / Mov. / Interlude 等音乐术语做点缀。
7. **英文艺术字体用 Clicker Script**：
   - 通过 `@fontsource/clicker-script` 自托管；
   - 用于：首页手写体水印 `Margin`、各页 `page-head` 水印（Writings / Light / Piano / Studio / About / Lost?）、About 签名 `Lisk`、页脚大字、章节小点缀。
8. **先把文档写好，避免会话中断丢失工作**：本文件 + `README.md` 即为活文档。
9. **全项目使用 TypeScript（不要只用 JS）**：所有配置 / 库 / 数据 / composables / 路由 / 入口为 `.ts`，所有 Vue SFC 使用 `<script setup lang="ts">`，用 `vue-tsc --noEmit` 做类型检查；旧 `.js` 文件已全部迁移删除。
10. **首页 3D 浮动卡片**（2026-12-16 更新）：移除看板娘「小余」及其 Dock、`useMascot`，在首页 Hero 加入可复用的 `TiltCard` 组件——浮动动画、光晕、流光边框、跟随光标的高光，并按指针位置以透视轻微转向；尊重 `prefers-reduced-motion`。
11. **嵌入五线谱的组件**（2026-12-16 更新，后改为 abcjs；2026-12-17 增加播放并改用本地钢琴采样）：Markdown 中可用 ` ```staff ` 代码块（别名 `score`/`sheet`/`abc`）嵌入五线谱，内容为标准 ABC 记谱法，由 abcjs 6.7 在客户端渲染为 SVG 五线谱（随容器宽度自适应、双主题适配），并支持点击播放（Web Audio 回放本地 FluidR3_GM 大钢琴 mp3 采样，运行时不依赖外部 CDN）和半透明播放线（位于音符后层）；渲染失败时回退展示源码；文章 `four-bars-minuet.md`、`tdap-mode-analysis.md` 内已附示例，README 有说明。
12. **独立音乐页 `/music`**（2026-12-31 更新）：把 `~/acco/caravan.ly`（LilyPond，a_hisa《Caravan》口哨钢琴伴奏，E♭ 大调 4/4，Light and bouncy · ♩ = 120，64 小节）转写为标准 ABC 存入 `src/data/scores.ts`，复用 `staff.ts` 的 `renderStaff` / `mountStaffScores` 整首渲染与播放（三声部 `%%score Whistle { RH LH }`，口哨 + 钢琴右手 / 左手）；页面展示速度徽章、六段曲式、听前提示与元旦表演 PPT 的 QQ 文件闪传链接；导航、命令面板、页脚同步加入口。

## 2. 信息架构

品牌：**余白 MARGIN** · 副标 `CODE · VERSE · LIGHT · MUSIC` · 作者 `Lisk` · 邮箱 `liskqwq@gmail.com` · EST. 2024。

| 路由 | 视图 | 说明 |
| --- | --- | --- |
| `/` | HomeView | Hero、跑马灯、精选文章、四个声部、今日一签、光影切片、写作台 & 琴房入口 |
| `/writing` | WritingView | 文章归档：分类筛选（全部/代码/诗文/光影/乐章，同步 `?category=`）、搜索、只看收藏 |
| `/writing/:slug` | ArticleView | 文章阅读：进度条、TOC 滚动高亮、字号、收藏、复制链接、雨读、上/下一篇，移动端折叠目录 |
| `/gallery` | GalleryView | 画廊瀑布流 + 胶片视图切换、分类筛选、灯箱、`?photo=slug` 深链 |
| `/piano` | PianoView | 十六格练习曲：Web Audio 八音盒、拖动点亮、示例、随机生成、自动保存 |
| `/music` | MusicView | Caravan 乐谱：三声部五线谱整首播放（速度 Light and bouncy · ♩ = 120）、六段曲式、听前提示、元旦表演 PPT 链接 |
| `/studio` | StudioView | Markdown 写作台：编辑/预览、工具栏、元信息、草稿抽屉、导出、复制、自动暂存 |
| `/about` | AboutView | 自我介绍、四个声部、NOW + RPG 属性面板、时间线、Colophon、联系 CTA |
| `/:pathMatch(.*)*` | NotFoundView | 404：巨幅 4 ·「余」印 · 4、Lost? 水印、三条「亮着灯」的路线 |

全局：固定 Header（滚动毛玻璃）、移动端全屏菜单、Footer、CommandPalette（⌘K / `/`）、SakuraLayer、雨声状态、主题切换。

## 3. 设计系统

- 纸本：`--bg #f3efe6` / `--bg-soft #ebe5da` / `--bg-elevated #faf7f1` / `--ink #1c1a17` / `--accent #cf4a2f`（朱砂）/ `--pine #223a32`（松烟绿）/ `--gold #b98a45` / `--sakura #e79aa6` / `--sky #7fb6c9`。
- 夜读 `[data-theme='night']`：`--bg #131210` / `--ink #ece5d7` / `--accent #ea6c4b` 等。
- 分类色：code `#2c5f50 / #7fb8a3`，verse `#c44a31 / #ef7e60`，photo `#a27634 / #d9b171`，music `#4b5d8f / #9db0e0`。
- 字体：
  - `--font-script`: Clicker Script（英文艺术字）
  - `--font-serif`: Cormorant Garamond + Noto Serif SC 子集
  - `--font-sans`: Noto Sans SC / 系统中文字体
  - `--font-mono`: JetBrains Mono
- 版式：大留白、细分隔线、小号等宽大写眉题、巨大衬线标题、印章 / 胶带 / 圆形旋转徽章 / 胶片等编辑部元素；圆角克制（按钮 pill、卡片 4–10px）。
- 动效：`--ease: cubic-bezier(.22,1,.36,1)`；`v-reveal` 指令（IntersectionObserver）；页面切换 `page` transition；尊重 `prefers-reduced-motion`。
- 纹理：`body::before` SVG 噪点；半调网点用于气泡 / 面板；胶片打孔用 radial-gradient。
- z-index 规划：Header 100、移动菜单 90、樱吹雪 80、文章阅读进度 130、Palette 220、Studio Drawer 230、Lightbox 260、噪点 9999（`pointer-events:none`）。
- 全局滚动锁：`useScrollLock.ts` 引用计数，同时给 `html, body` 加 `.scroll-locked`。

## 4. 关键技术决策（恢复时先读）

1. **TypeScript**：TypeScript 6 + vue-tsc 3；`tsconfig.json` 为 `strict`、`noUnusedLocals`、`noUnusedParameters`、`noFallthroughCasesInSwitch`、`isolatedModules`、`noEmit`、`moduleResolution: "bundler"`，路径别名 `@/* → ./src/*`，不引入 `*.vue` shim（依赖 vue-tsc 原生推导）。`npm run type-check` 即 `vue-tsc --noEmit`，当前零错误。
2. **Shiki 异步管线**：`renderMarkdown(source)` 返回 Promise。markdown-it 的 `fence` 规则先输出 `<div data-code-slot="i"></div>` 占位，渲染完成后用函数替换写回（避免 `$&` 转义问题）。`loadContent()` 在 `main.ts` 挂载前 `await`，避免页面层 loading 状态。Studio 预览由 watch + 防抖 + render token 避免竞态。
3. **Shiki 细节**：`createHighlighterCore({ themes:[vesper], langs:[js,ts,css,html,json,bash,markdown,vue,yaml,python], engine: createJavaScriptRegexEngine() })`；`themeVesper` 来自 `shiki/themes/vesper.mjs`；语言别名映射（js/ts/sh/yml/md/py 等），未知语言用 `text`；行高亮用自定义 transformer 的 `line(node, line)` 加 `line-hl` 类；代码块外壳 `.code-block > .code-head + .code-body` 由 `markdown.ts` 生成，复制按钮事件委托在 `ArticleProse.vue`。
4. **路由与状态同步**：`App.vue` 中 `<component :key="route.path">`（不是 fullPath，避免 query 变化重挂载）。Gallery 的 `?photo=` 由 `watch(() => route.query.photo)` 双向同步（`router.replace`，不变更历史也不触发滚动）；`/writing?category=code` 在 WritingView 中由 watch + `router.replace` 同步。`/#oracle` 等锚点滚动由 `router.scrollBehavior` 轮询元素实现（页面过渡期间元素尚未挂载）。
5. **字体**：中文衬线为 `public/fonts/yubai-serif.woff2`（约 600 KB，可变字重 `wght 200–900`，2113 个字形；2026-12-31 随音乐页重新子集化），由 Noto Serif SC 可变字体（Google Fonts `NotoSerifSC[wght].ttf`）经 `pyftsubset` 子集化生成，`src/styles/fonts.css` 里 `@font-face`。字符集取自 `src/**/*.{vue,ts,css,md}` 与 `index.html`，另加 ASCII、中英标点与常用假名。源字体与字符表放在 `$PREFIX/tmp`，不进仓库。当前源码中仅 `↵`（kbd 提示）与 `✦`（跑马灯星点）不在字体 cmap 中，回退系统字体即可。新增内容若出现缺字，回退系统宋体。
6. **文章编译**：`import.meta.glob('../content/posts/*.md', { query:'?raw', import:'default', eager:true })` + `yaml` 解析 frontmatter + `renderMarkdown`；`content.ts` 缓存并排序（共 10 篇）。`formatDate` → `2026.12.08`，`formatDateCN` → `2026 年 12 月 8 日`。
7. **音频**：
   - 雨声 `useRain.ts`：模块级单例状态；粉噪缓冲循环三层（body/hiss/low）+ 随机短噪声雨滴 + StereoPanner；master 指数淡入淡出，停止后 suspend AudioContext。
   - 钢琴 `PianoView.vue`：C4–C6 自然音 15 行（自上而下 C6→C4）× 16 格，状态为 `grid: boolean[][]`；四分音符为 1 格（每格一个八分音符），BPM 由 `TEMPOS`（Adagio 66 … Allegro 144）切换。音频用 25ms `setInterval` + 0.12s lookahead 的 Web Audio 调度器：每音 4 个正弦分音（`PARTIALS`）各自包络 + 指数衰减，bus → delay/feedback/wet 回声 → compressor → destination；另有 rAF `uiQueue` 驱动播放头 `activeCol`。鼠标 `pointerdown` 切换并进入拖动画笔模式（`paintValue` 记录目标状态，`pointerenter` 涂抹），触摸与键盘（`click` 且 `event.detail === 0`）走单点切换；关闭状态点亮时试听单音。曲谱（`title/tempoIndex/grid`）防抖 400ms 写入 `neoblog:piano`，启动时 `hydrate()` 校验读取。
   - Studio 预览用 `renderMarkdown` 实时渲染（320ms 防抖 + `renderToken`）。
8. **快捷动作**：`usePalette`、`useRain`、`useSakura`、`useTheme`、`useBookmarks` 均为模块级单例，任何组件可调用。
9. **自定义主题色**：部分卡片（琴房、胶片、Oracle、运动卡片、RPG 面板）使用固定深色 + 米白文字，不随主题反转，保证视觉稳定；其余全部走 CSS 变量。
10. **图标**：lucide-vue-next 0.468，全部实际使用名已验证存在（Search, Moon, Sun, CloudRain, Menu, X, ArrowUpRight, ArrowRight, ArrowLeft, ArrowUp, Shuffle, Copy, Check, Bookmark, BookmarkCheck, Link, Mail, CornerDownLeft, Clock, CalendarDays, ListTree, ChevronDown, ChevronLeft, ChevronRight, Camera, Music2, PenLine, Feather, Code, Quote, Image, Minus, Bold, Italic, Heading2, List, ListOrdered, Save, Download, Trash2, FolderOpen, Plus, Eye, Pencil, Play, Square, RotateCcw, Sparkles, Type, MapPin）。避免使用不存在的 Home / FileText / Info / Flower2。
11. **状态键名**：`neoblog:theme`、`neoblog:sakura`（原始字符串）、`neoblog:bookmarks`、`neoblog:fontsize`、`neoblog:drafts`、`neoblog:studio-session`、`neoblog:piano`（JSON）。
12. **五线谱组件（abcjs，替换最初自绘方案）**：
    - 输入为标准 ABC 记谱法，由 abcjs 6.7.3（MIT，CJS 包，自带 `types/index.d.ts`）渲染为 SVG；不再自绘符头谱号。
    - `src/lib/staff.ts` 导出 `isStaffLang(lang)`、`renderStaff(source)` 与 `mountStaffScores(root)`：`renderStaff` 纯字符串占位（`<figure class="md-staff"><div class="md-staff__canvas"></div><pre class="md-staff__source" hidden>源码</pre></figure>`，空内容直接输出 `.md-staff--error`）；`mountStaffScores` 在浏览器端动态 `import('abcjs')` 懒加载（兼容 `mod.renderAbc` 与 `mod.default.renderAbc` 两种 CJS 互操作形态）→ 去除空行（abcjs 的 TuneBook 把首个空行视为曲终并截断，`normalizeAbc` 会把 CRLF 统一并把连续空行压掉）→ 以 `canvas.clientWidth` 设 `staffwidth`（限 280–760）→ `renderAbc(canvas, source, { add_classes:true, responsive:'resize', paddingtop/bottom:2, paddingleft/right:0, wrap:{ minSpacing:1.6, maxSpacing:2.6 }, format:{ titlefont/composerfont/tempofont/gchordfont… 用博客衬线字体栈 } })`；`wrap` 必须传，否则 abcjs 只在 ABC 源码换行处断行、不会按 `staffwidth` 自动分行。`tune.warnings` 非空、无 `<svg>` 或抛错时转为错误卡片并展示已转义源码。
    - `markdown.ts` 的 fence 规则：`isStaffLang` 时输出 `<div data-staff-slot="i"></div>`，`renderMarkdown` / `renderMarkdownSync` 同步调用 `renderStaff` 写回（无 DOM 依赖，Node SSR 测试仍可跑）；样式替换见 `ArticleProse.vue`。
    - `ArticleProse.vue`：`v-html` 容器加 `ref`，`watch(() => props.html, …)`（`flush:'post'` + `nextTick`）与 `onMounted` 调用 `mountStaffScores`，文章页与写作台预览共用；已渲染块以 `data-staff-ready` 去重，重复调用只处理新块，渲染前检查 `isConnected` 防竞态。
    - abcjs `responsive:'resize'` 自带比例容器：它会给 `.md-staff__canvas` 追加 `abcjs-container` 类并设置 `position:relative; width:100%; padding-bottom:<比例>%`，SVG 绝对定位填满且随容器缩放；颜色走 `currentColor`（`color: var(--ink)`），`.abcjs-chord` 用 `--ink-soft`。
    - 构建后 abcjs 被 Vite 拆为独立懒加载分包（未进入主包）；`npm install` 装的 abcjs 不需要额外样式文件。
    - 播放（2026-12-17）：`renderStaff` 增加 `.md-staff__bar` 与「▶ 播放」按钮；`attachPlayback` 在首次点击时惰性调用 `tune.setUpAudio({ qpm: tune.getBpm() })` 得到音轨（含 `"C"` 和弦标记自动生成的伴奏音）、`new abcjs.TimingCallbacks(tune, { qpm })` 得到 `noteTimings`（含 `milliseconds/left/endX/top/height/line`），`millisecondsPerMeasure(tempo)/1000/meterSize` 换算秒每全音符；音源最初为振荡器合成，同日改用**本地 FluidR3_GM 钢琴采样**：`public/soundfonts/FluidR3_GM/acoustic_grand_piano-mp3/` 下 88 个 mp3（A0–C8，约 1.9 MB，来自 npm `soundfont-for-samplers@0.0.3`，MIT License），`sampleNameForPitch` 把 abcjs MIDI 音高映射到 `NOTE_NAMES` 降号命名文件（夹紧 21–108）；`PIANO_BASE` 用 `import.meta.env.BASE_URL` 前缀；模块级共享 `AudioContext`、`sampleBuffers`（已解码 `AudioBuffer` 缓存）与 `sampleLoading`（并发去重），`loadSample` 用 `fetch` + `decodeAudioData` 加载失败返回 null；`prepare()` 收集本曲所需采样名，`toggle()` 首次按需 `Promise.all` 加载（按钮显示「载入音色…」），全部失败提示「无法播放」，个别失败调度时跳过；`schedule()` 用 `AudioBufferSourceNode` + 增益包络（8 ms 上升到 `volume/127*0.85`、保持到音符结束、0.2 s 指数释放）接入 master gain（0.7）；同一时间只播放一块（`activePlayer`），播完 / 停止时淡出并回收节点；`ArticleProse.vue` 的 `onBeforeUnmount` 与 `mountStaffScores` 清理断连的播放器。
    - 播放线：SVG `<rect class="md-staff__playhead">` 在 `start()` 时 `insertBefore(rect, svg.firstChild)` 插到 SVG 最底层（音符 / 谱线之下，半透明 `fill: var(--cat); opacity: 0.32`）；`requestAnimationFrame` 以 `AudioContext.currentTime` 为时钟，在 `noteTimings` 的当前可定位事件与下一个事件间按时间线性插值 x（`left → endX`），`y/height` 取事件的 `top/height` 并夹紧到 viewBox 内；换行随之跳到下一行，停止 / 结束 / 断开时移除。
    - 多谱表伴奏去重（2026-12-31）：`prepare()` 通过 `tune.lines.some(line => (line.staff?.length ?? 0) > 1)` 判断多谱表，`setUpAudio({ qpm, chordsOff: multiStaff })` 对多谱表乐谱关闭 abcjs 由和弦标记自动生成的伴奏轨（`/music` 的 Caravan 钢琴左右手已写在声部里）；单谱表文章（含 `"C"` 和弦标记的示例）行为不变。
13. **Caravan ABC 转写与校验（2026-12-31）**：LilyPond 原谱 `~/acco/caravan.ly` 为三段式 64 小节（Intro 4 + A 16 + A′ 16 + B 8 + A 16 + Outro 4），按绝对八度映射到 ABC（`K:Eb`，`L:1/8`，口哨 `c'`→`C`、`c''`→`c`、`c'''`→`c'`，低音 `c,`→`C,,`；和弦 `<c ef g>`→`[C,E,G,]`、右手 `<ef' g' c''>`→`[EGc]`；断奏 `.`、延长记号 `H`、力度 `!mp!/!mf!/!f!`、倚音 `{f}g`），ABC 头 `Q:"Light and bouncy" 1/4=120`、`%%score Whistle { RH LH }`。用 abcjs `parseOnly` 校验无警告，并与 LilyPond 生成的 `caravan.midi` 逐音比对：右手 978 音、左手 509 音完全一致，口哨仅 3 处倚音时间偏移（约 30 ms，LilyPond time-stealing 所致）；`/music` 页面另经 Vite SSR 冒烟测试（占位块、播放按钮、速度、PPT 文案与链接、无 Vue 警告）。

## 5. 文件清单与进度

图例：`[x]` 已完成 / `[~]` 进行中 / `[ ]` 待办

### 阶段 A：工程、文档与资源
- [x] `package.json`、`vite.config.ts`、`tsconfig.json`、`index.html`、`public/favicon.svg`、`.gitignore`
- [x] 依赖安装：vue、vue-router、markdown-it、markdown-it-anchor、markdown-it-footnote、yaml、shiki、abcjs、lucide-vue-next、@fontsource/{cormorant-garamond,jetbrains-mono,clicker-script}、vite、@vitejs/plugin-vue、typescript、vue-tsc、@types/markdown-it、@types/node
- [x] 摄影图片 16 张本地 WebP（`public/photos/`，见 README 版权表）
- [x] 钢琴采样 88 个 mp3（`public/soundfonts/FluidR3_GM/acoustic_grand_piano-mp3/`，A0–C8，约 1.9 MB，FluidR3_GM / MIT，2026-12-17 下载）
- [x] `README.md`、`docs/PLAN.md`
- [x] `public/fonts/yubai-serif.woff2` 子集（约 600 KB，可变字重，2113 字形；2026-12-31 重新生成，覆盖音乐页新增字符）
- [x] `src/styles/fonts.css`（@font-face 中文字体）

### 阶段 B：数据与内容层
- [x] `src/lib/utils.ts`
- [x] `src/data/site.ts`（站点信息、导航、4 分类、voices、nowList、skills、hiddenSkill、timeline、colophon、marginNotes）
- [x] `src/data/photos.ts`（12 张照片，含真实 w/h 尺寸）
- [x] `src/data/poems.ts`（24 条签文：诗 / 次元 / 乐 / 原创）
- [x] `src/data/scores.ts`（`Score` 接口与 `caravanScore`：《Caravan》64 小节三声部 ABC 与速度等元信息，2026-12-31）
- [x] `src/lib/markdown.ts`（markdown-it + Shiki，已实现 figure 图注、目录、代码占位符写回、行高亮、外链新窗口；`staff`/`score`/`sheet`/`abc` fence 走 `staff.ts` 同步写回占位）
- [x] `src/lib/staff.ts`（abcjs 接入：`isStaffLang`、`renderStaff` 占位输出、`mountStaffScores` 客户端动态加载渲染与错误回退；Web Audio 播放本地 FluidR3_GM 钢琴采样与 SVG 播放线）
- [x] `src/components/ArticleProse.vue`（挂载/更新后调用 `mountStaffScores`，负责五线谱客户端渲染；卸载时停止播放）
- [x] `src/lib/content.ts`（加载文章、格式化日期，`loadContent` 单例 Promise）
- [x] `src/content/posts/` 共 11 篇：
  - [x] `tdap-mode-analysis.md` 乐章（2026-12-17，cover sheets；吉松隆《到消失的昴宿星》分析，含 8 个 `staff` 谱例）
  - [x] `blog-as-garden.md` 代码（精选，2026-12-08，cover desk）
  - [x] `waiting-for-light.md` 光影（2026-12-02，cover kyoto）
  - [x] `commit-at-4am.md` 诗文（2026-11-26，cover stars）
  - [x] `css-breathing-room.md` 代码（2026-10-21，cover arch）
  - [x] `paper-tides.md` 诗文（2026-09-18，cover library）
  - [x] `anime-summer-pauses.md` 诗文 / 二次元（2026-08-12，cover sunforest）
  - [x] `twelve-frames.md` 光影（2026-07-30，cover camera）
  - [x] `rain-with-web-audio.md` 代码（2026-06-15，cover rain）
  - [x] `four-bars-minuet.md` 乐章（2026-05-04，cover sheets；含 `staff` 代码块五线谱示例）
  - [x] `listening-to-bach.md` 乐章（2026-03-14，cover piano）

### 阶段 C：样式与全局外壳
- [x] `src/styles/base.css`（tokens、reset、排版、按钮、sec-head、page-head、filter-pill、reveal、page transition、响应式）
- [x] `src/styles/markdown.css`（正文排版、Shiki 代码块外壳与 Vesper 微调、figure、blockquote、table、footnotes、五线谱 `.md-staff*`）
- [x] `src/composables/useTheme.ts`、`useScrollLock.ts`、`useReveal.ts`、`useBookmarks.ts`、`usePalette.ts`、`useRain.ts`、`useSakura.ts`
- [x] `src/router.ts`、`src/main.ts`、`src/App.vue`、`src/env.d.ts`
- [x] `src/components/BrandMark.vue`、`SiteHeader.vue`、`SiteFooter.vue`、`CategoryStamp.vue`、`RainToggle.vue`、`ThemeToggle.vue`、`TiltCard.vue`、`SakuraLayer.vue`、`CommandPalette.vue`、`ArticleProse.vue`、`PhotoLightbox.vue`、`PoemOracle.vue`

### 阶段 D：页面（全部 `<script setup lang="ts">`）
- [x] `HomeView.vue`（含 Clicker Script 水印 `Margin`、旋转徽章、跑马灯、四个声部、光影切片）
- [x] `WritingView.vue`
- [x] `ArticleView.vue`
- [x] `GalleryView.vue`
- [x] `PianoView.vue`
- [x] `MusicView.vue`（Caravan 乐谱面板、速度徽章、六段曲式、听前提示、元旦表演 PPT 链接，2026-12-31）
- [x] `StudioView.vue`
- [x] `AboutView.vue`（RPG 属性面板 + 签名 `Lisk` 用 Clicker Script）
- [x] `NotFoundView.vue`

### 阶段 E：校验与交付
- [x] 生成中文字体子集并接入 `fonts.css`
- [x] `npx vue-tsc --noEmit` 零错误
- [x] `npm run build` 通过（主包约 1.32 MB / gzip 320 KB，主要来自 Shiki 语法与正则引擎；各路由视图为独立懒加载分包；`dist` 约 12 MB，含照片、字体与钢琴采样）
- [x] `vite preview` + curl 检查 `/`、`/writing`、`/writing/:slug`、`/gallery`、`/piano`、`/studio`、`/about`、未知路径、字体与照片资源均 200
- [x] 渲染冒烟测试（Vite `ssrLoadModule` + `vue/server-renderer`，8 个路由逐一 SSR 渲染成功且无 Vue 警告；测试脚本用后已删除）
- [x] 更新 README / 本文件最终状态
- [x] 五线谱冒烟测试（abcjs 版：`renderStaff` 占位 / 空内容错误卡片 / XSS 转义；`renderMarkdown` 与 `renderMarkdownSync` 及 `score` 别名替换；`loadContent` 文章 HTML 含占位块；`abcjs.parseOnly` 验证示例与格式字体无警告；用临时 jsdom 跑通 `mountStaffScores`：SVG/viewBox/currentColor/`abcjs-container` 比例容器/标题与和弦文字/`wrap` 自动多系统分行/错误 ABC 回退/重复挂载幂等/空行归一化，测试后卸载 jsdom；构建产物 `.md-staff` 样式与 abcjs 懒加载分包确认）
- [x] 五线谱播放测试（2026-12-17，临时 jsdom + 伪造 AudioContext/rAF：`tdap-mode-analysis.md` 8 个 `staff` 块 `parseOnly` 均无警告并全部渲染出可播放按钮；点击后按钮切停止态、调度振荡器、播放线插入为 SVG 首子节点且在 viewBox 内随时间移动、播完自动移除并复位、再次播放与停止正常、多块互斥、`stopStaffPlayback` 生效、minuet 同样可播；测试后卸载 jsdom）
- [x] 换钢琴音源（2026-12-17，从 `soundfont-for-samplers@0.0.3` 的 FluidR3_GM 经 unpkg 下载 88 个钢琴 mp3 到 `public/soundfonts/`，2.2 MB、全部文件头有效；用 abcjs `setUpAudio` 核对全部 9 首示例曲 272 个音、35 个不同采样均有对应文件且音高未越界；esbuild 打包 + 临时 jsdom + 伪造 `AudioContext`/`fetch`/`decodeAudioData` 冒烟：点击后按需 fetch 本曲 18 个不同采样、41 个音全部以 `AudioBufferSourceNode` 调度（无振荡器）、包络事件时间递增且值 > 0、master 接 destination、播放线行为不变；停止回收节点、重播不重新 fetch、播完自动停；个别采样 404 时跳过该音、全部失败提示「无法播放」并可重试；预览服务下采样返回 200 `audio/mpeg`；测试后删除临时文件并卸载 jsdom）
- [x] 按部分 git commit（`type(scope): subject` 格式）
- [x] `vercel.json`（2026-12-31：Vercel 部署 SPA 回退，`/(.*)` rewrite 到 `/index.html`，修复直链 / 刷新 `/music`、`/piano`、`/writing/:slug` 等 404；根路径 `/` 原先正常是因为有 `index.html` 静态文件）
- 备注：环境无 Chromium/Playwright，未能做真实浏览器交互（音频播放、Canvas 樱吹雪、指针绘画等需用户在浏览器中确认）；五线谱的 abcjs 客户端绘制已用 jsdom 验证 DOM 结构与换行，真实字体排版仍建议在浏览器里看一眼

## 6. 中断恢复步骤

1. 先读本文件第 5 节，确认最后一个未完成项；再读第 4 节关键技术决策。
2. 检查已存在文件：`ls -R src public docs`（当前环境 Glob 工具不可用，用 Bash `ls` / `grep`）。
3. 从待办继续写代码；不要重新下载 `public/photos`、`public/fonts/yubai-serif.woff2` 与 `public/soundfonts/` 下的钢琴采样。
4. 若修改了含中文的源码并想补字，按 README「字体」一节重新生成子集（源字体可重新下载到 `$PREFIX/tmp`）。
5. 验证顺序：`npm run type-check` → `npm run build` → `npx vite preview --host 127.0.0.1 --port 4173 --strictPort` + curl。
6. 若 `npm install` 之后出现 `esbuild` 脚本被 npm 拦截：本项目 Termux 上 `npx vite --version` 与 `import('esbuild')` 已验证可用，无需 approve scripts。
7. 构建常见问题：
   - lucide 图标名不存在：看报错导出名，从 `node_modules/lucide-vue-next/dist/lucide-vue-next.d.ts` 搜索替换；
   - Shiki 语言加载失败：确认语言模块路径为 `shiki/langs/<lang>.mjs`，bash 语言 id 为 `shellscript`；
   - 新增含中文文本后字体子集未更新：按第 4 节第 5 条重新生成。

## 7. 环境备忘

- 工作目录：`/data/data/com.termux/files/home/neoblog`
- 平台：Android Termux aarch64，Node v26.3.1，npm 12.2.3，zsh
- `/tmp` 只读，临时目录用 `$PREFIX/tmp`（`$TMPDIR` 已指向该处）；Bash 工具 cwd 会保留，注意 `cd` 回到项目根
- 没有 Chromium / Firefox / Playwright 浏览器；网络可用（npm、Unsplash、GitHub、pip 均正常）
- 音色 CDN 实测（2026-12-17）：`paulrosen.github.io` 与 `cdn.jsdelivr.net` connection abort/reset，`unpkg.com` 与 npm 镜像（`registry.npmmirror.com`）可达；钢琴采样已本地化到 `public/soundfonts/FluidR3_GM/acoustic_grand_piano-mp3/`，来源 `https://unpkg.com/soundfont-for-samplers@0.0.3/FluidR3_GM/acoustic_grand_piano-mp3/<Note>.mp3`
- 已安装 Python 3.13 + pip；字体子集工具 `fonttools`、`brotli` 已安装
- 字体包：`@fontsource/cormorant-garamond`（400/500/600 + italic）、`@fontsource/jetbrains-mono`（400/500）、`@fontsource/clicker-script`（400）
- 详细运行与自定义说明见根目录 `README.md`
