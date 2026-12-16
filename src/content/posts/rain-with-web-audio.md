---
title: "用 Web Audio 合成一场雨"
date: "2026-06-15"
category: code
excerpt: "不用任何音频文件，只靠几十行 JavaScript 和一点耐心，就能让浏览器下起一场以假乱真的雨。"
tags: [Web Audio, JavaScript, 白噪音, 声音设计]
cover: /photos/rain.webp
coverAlt: "雨天的玻璃窗，水珠把窗外的灯光晕成一团暖色"
---

梅雨季的时候，我总想给博客加一个「雨读」按钮：点一下，雨声就落下来，可以边听边读文章。

找了一圈白噪音，不是太大就是太假。后来想，既然代码都能写成一篇文章，为什么不能用代码写一场雨？于是有了 `src/composables/useRain.js`——整个雨声完全由 Web Audio 实时合成，项目里没有一个音频文件。

## 雨声到底是什么

把雨声录下来画成频谱，你会发现它其实没有固定的音高：它是一大片宽广、绵密的**噪声**，像成千上万滴小雨滴同时在说话。

白噪声的各个频率能量相等，听起来太「沙」；而**粉红噪声**的能量随频率升高而衰减，更接近自然界里雨落在树叶、屋檐、地面上的声音。这里用经典的 Paul Kellet 近似法生成一段四秒的粉红噪声，循环播放：

```js title="useRain.js" {5-8}
function createPinkNoiseBuffer(ctx, seconds = 4) {
  const length = ctx.sampleRate * seconds
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1
    b0 = 0.99886 * b0 + white * 0.0555179
    b1 = 0.99332 * b1 + white * 0.0750759
    b2 = 0.96900 * b2 + white * 0.1538520
    b3 = 0.86650 * b3 + white * 0.3104856
    b4 = 0.55000 * b4 + white * 0.5329522
    b5 = -0.7616 * b5 - white * 0.0168980
    data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11
    b6 = white * 0.115926
  }
  return buffer
}
```

这几行系数看上去像某种神秘仪式，其实只是一串滤波器的叠加：每一个 `b` 都在对白噪声做不同时间常数的平滑，再按权重加起来，就得到了接近粉红噪声的频谱。

## 三层雨，立体声

只有一段噪声会像「电视机雪花」。真正的雨是有层次的，所以这里把同一段噪声送进三个不同的滤波器：

- **body**：中频带通，是远处连成一片的雨幕；
- **hiss**：高通之后层层衰减，是近处细碎的雨丝；
- **low**：低通留下的低频，是雨夜里空气本身的厚重感。

```js title="useRain.js" {4-6}
function createLayer(ctx, buffer, { type, frequency, q, gain, pan }) {
  const source = ctx.createBufferSource()
  source.buffer = buffer
  source.loop = true
  const filter = ctx.createBiquadFilter()
  filter.type = type
  filter.frequency.value = frequency
  filter.Q.value = q
  const level = ctx.createGain()
  level.gain.value = gain
  const panner = ctx.createStereoPanner()
  panner.pan.value = pan
  source.connect(filter).connect(level).connect(panner)
  source.start()
  return panner.connect(ctx.destination)
}
```

三层各自带一点声像偏移，左右耳听到的雨就不一样了。

## 雨滴：随机是好听的秘诀

连续的白噪声听久了会腻，真正让雨声「活」起来的是**离散的雨滴**。

每一滴雨是一小段极短的噪声脉冲，带随机声像、随机音量和随机间隔。用 `setTimeout` 递归调度：前一滴落下之后，隔 90 到 500 毫秒再安排下一滴：

```js title="useRain.js" {6-8}
function scheduleDrops() {
  if (!playing) return
  const drop = ctx.createBufferSource()
  drop.buffer = dropBuffer
  const panner = ctx.createStereoPanner()
  panner.pan.value = Math.random() * 2 - 1
  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0.0001, ctx.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.05 + Math.random() * 0.12, ctx.currentTime + 0.01)
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.08)
  drop.connect(panner).connect(gain).connect(master)
  drop.start()
  timer = setTimeout(scheduleDrops, 90 + Math.random() * 420)
}
```

注意包络用的是 `exponentialRampToValueAtTime` 而不是线性渐变——指数衰减才符合声音自然消失的样子，`0.0001` 只是为了避免对 0 取指数。

## 淡入淡出，以及省电

直接开关 GainNode 会「啪」地一声打断耳朵，所以停止的时候不能立刻归零：

```js title="useRain.js" {3-4}
function setRain(on) {
  const now = ctx.currentTime
  master.gain.cancelScheduledValues(now)
  master.gain.setTargetAtTime(on ? MASTER_LEVEL : 0, now, 0.8)
  if (on) {
    ctx.resume()
  } else {
    // 等声音完全淡出后再挂起 AudioContext，不占用 CPU
    stopTimer = setTimeout(() => {
      if (!playing) ctx.suspend()
    }, 3200)
  }
}
```

时间常数 0.8 秒大约三秒之后声音就听不见了；停止三秒后 `suspend()` 挂起整个音频上下文，页面安静下来，电池也省下来。

因为状态放在模块级单例里，切到别的页面雨也不会停——雨声和阳光一样，不属于哪一个房间^[浏览器不允许页面在没有用户交互的情况下自动播放声音，所以雨声只能由一次点击开启。这也是为什么「雨读」按钮藏在导航栏最顺手的位置。]。

## 去听一听

点击顶部导航栏里的云朵图标，或者按 `⌘K` 搜索「雨声」，就能听见这场用代码写出来的梅雨。

如果恰好在读一篇很长很长的文章，不妨把雨声打开，再把字号调大一点。
