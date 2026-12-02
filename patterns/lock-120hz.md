---
id: PAT-001
title: 帧率被锁死在高档位
symptoms:
  - symptom/animation-drain
  - symptom/heat
components:
  - component/display
  - component/animator
root_causes:
  - rootcause/locked-frame-rate
related_issues: []
sources: [SRC-0009, SRC-0010, SRC-0037, SRC-0050, SRC-0051]
confidence: high
---

## 适用

动画、转场、列表滚动、AOD 等页面出现「帧率很稳但发热/耗电」，尤其是 120Hz 机型比 60Hz 机型明显更烫。

## 判定

1. 开发者选项打开「显示刷新频率」：左侧是档位，右侧是 RS 实际绘制帧率。页面静止时右侧仍接近 120 → 命中。
2. 代码搜 `ExpectedFrameRateRange`，看 expected / min / max 是否都被写成 120。
3. 对比：切到 60Hz 后功耗是否明显下降（只作为佐证，不是判据）。

## 根因

expected 是系统优先执行的目标。三值都设 120 等于告诉系统「不管内容是什么都给最高帧」，可变帧率机制失效；系统还会挤占算力、拉高温度。

## 修复

1. expected 按内容给：静态 1–10、普通滚动 60、高动态再放宽。
2. min/max 留出区间，不要把 120 写死。
3. 视频按片源帧率（24/30），不要跟屏幕刷新率对齐。
4. 动画结束、页面不可见时停止帧率申请。

## 验收

- 页面静止 10 秒，RS 帧率降到 ≤30（理想 ≤10）。
- 同场景、同亮度、同网络下，优化前后各跑 10 分钟，电流与温度曲线有可量化下降。
- 不要只看单帧截图。

## 证据与延伸

- 官方 LTPO 文档（SRC-0009）：明确不建议三值都 120。
- 官方可变帧率简介（SRC-0010）：期望帧率不等于最终帧率。
- 掘金实战（SRC-0037）：一行设置导致发烫的完整过程。
- 论坛 animateTo 排查（SRC-0050）、AOD 分档（SRC-0051）。
