---
title: "把博客做成一座小花园：Vite 时代的 Markdown 写作流"
date: "2026-12-08"
category: code
excerpt: "这个博客是怎样长出来的：Markdown 进入流水线，Shiki 负责把代码点亮，而剩下的部分，交给耐心和一点余白。"
tags: [Vite, Vue, Markdown, Shiki]
cover: /photos/desk.webp
coverAlt: "窗边木桌上的电脑、咖啡与手写笔记"
featured: true
---

我一直不太喜欢「个人作品集」这个词，它太像一个展厅：灯打得很亮，东西摆得整整齐齐，参观的人走一圈就离开了。

我更想把这里当成一座小花园。花不是一次种完的，它们按季节长出来，有的开得热闹，有的只是角落里一小片青苔。每写一篇文章，就像在土里埋下一颗种子——至于它会长成什么样子，有时候要过半年才知道。

这座花园的泥土，是 Markdown；园丁的工具，是 Vite 和 Vue；而负责给代码点灯的，是 Shiki。

## 一个文件，就是一篇文章

在这里写文章不需要登录后台，也不需要打开任何管理面板。只要在 `src/content/posts/` 里新建一个 `.md` 文件，文件名就是它的网址：`hello-garden.md` 会出现在 `/writing/hello-garden`。

文件开头是一小段 frontmatter，像贴在花盆上的标签：

```markdown
---
title: "在春天写下的第一篇手记"
date: "2026-03-01"
category: verse          # code | verse | photo | music
excerpt: "一段会出现在列表和搜索里的摘要。"
tags: [随笔, 春天]
cover: /photos/sunforest.webp
---

正文从这里开始……
```

`category` 决定它会被归入哪个「声部」：`code` 是代码，`verse` 是诗文，`photo` 是光影，`music` 是乐章。整座博客只有四种颜色，也只需要四种。

## 构建时，把文章读进内存

Vite 的 `import.meta.glob` 让「文章仓库」变得非常简单——没有数据库，没有接口，所有 `.md` 原文在构建时就被打包进来：

```js
const rawPosts = import.meta.glob('../content/posts/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
})

// frontmatter 用 yaml 解析，正文交给 Markdown 管线
const { data, body } = splitFrontmatter(raw)
const { html, toc } = await renderMarkdown(body)
```

`loadContent()` 会在应用挂载之前被 `await` 一次，所以页面渲染时，文章列表、目录和搜索结果都已经准备好了。访客不会看到一篇文章从「加载中」慢慢变成正文的样子—— Paper should just be there.

## 把代码高亮交给 Shiki

代码高亮试过不少方案，最后停在 **Shiki**。原因很朴素：它用的是 VS Code 同一套语法与主题系统，渲染出来的代码块和我编辑器里看到的一模一样。

为了不让整个语言包拖慢首屏，这里用的是 Shiki 的 fine-grained bundle，只注册站点真正会用到的十种语言，并用纯 JavaScript 的正则引擎替代 WASM：

```js
import { createHighlighterCore } from 'shiki/core'
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript'
import themeVesper from 'shiki/themes/vesper.mjs'

const highlighter = await createHighlighterCore({
  themes: [themeVesper],
  langs: [langJavaScript, langTypeScript, langCss, langVue /* … */],
  engine: createJavaScriptRegexEngine(),
})
```

主题选的是 **Vesper**：暖黑底、奶油白字、珊瑚色的关键字。它本身已经足够好看，外面只需要再套一层自定义的「代码外壳」——顶栏有语言标签和复制按钮，行内高亮用 `{2,5-7}` 这样的标记指定：

```ts title="useRain.js" {2,5-7}
const ctx = new AudioContext()
const master = ctx.createGain()          // 这行会被高亮
const noise = createPinkNoiseBuffer(ctx, 4)

master.gain.value = 0                    // 5–7 行也会被点亮
master.connect(ctx.destination)
noise.connect(master)
```

代码块的渲染其实比看上去要绕一点：Markdown 渲染是同步的，而 Shiki 初始化高亮器是异步的。这里的做法是让 `fence` 规则先输出一个空占位符，等所有代码块并行高亮完成后，再把结果写回对应的位置^[占位符形如 `<div data-code-slot="0"></div>`，写回时用函数式 `replace` 回调，避免代码里出现 `$&` 之类的字符时被误当作替换模式。]。

## 各部分的分工

| 部分 | 负责的事 | 用到的工具 |
| --- | --- | --- |
| 写作 | 一篇篇 Markdown 文件 | frontmatter + 正文 |
| 解析 | 标题锚点、脚注、图片图注 | markdown-it 系插件 |
| 高亮 | 代码块着色与行高亮 | Shiki · Vesper |
| 呈现 | 文章页、列表、搜索 | Vue 3 + Vue Router 4 |
| 装饰 | 雨声、八音盒、樱吹雪 | Web Audio · Canvas |

## 留白比装饰更难

做这个站的时候，我删掉的东西比加进去的多：删掉了加载动画、删掉了悬浮弹窗、删掉了那些「看起来很厉害」但会把文章挤到角落的组件。留下来的是大片的留白、一条细细的分隔线，和一行很小的等宽眉题。

> 一个页面不必说满所有的话。留一点余白，读的人才能走进来。

如果你也想搭一座自己的小花园，我的建议是：先用 Markdown 写下第一篇，再考虑框架。「写下来」这件事永远比「选什么技术」更重要。

下一篇，也许该聊聊怎么在浏览器里合成一场雨。:)
