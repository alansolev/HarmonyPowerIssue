---
id: PAT-004
title: HWC 失效退回 GPU 合成
symptoms:
  - symptom/foreground-drain
  - symptom/heat
components:
  - component/hwc
  - component/gpu
root_causes:
  - rootcause/hwc-fallback
  - rootcause/excessive-blur
related_issues: [OH-GRAPH-2026-0004]
sources: [SRC-0007, SRC-0008, SRC-0059, SRC-0041]
confidence: high
---

## 适用

视频、Web、地图、相机预览等多图层叠加页面耗电偏高；加了毛玻璃/模糊后功耗明显变差。

## 判定

1. Profiler 看这一帧的合成方式：是 HWC 还是 GPU。
2. 检查是否有「自渲染图层 + 高阶视效控件（模糊/反色）」大面积交叠——模糊要采样背景，HWC 接不了。
3. 检查是否有弹框/浮层触发合成策略切换（系统弹框可能导致整屏走 GPU，见 OH-GRAPH-2026-0004）。

## 根因

HWC 需要满足硬件条件；一旦某个图层无法硬件合成，系统可能整屏回退 GPU。单个图层的退化会被放大成整屏功耗。

## 修复

1. 避免非必要高阶视效与自渲染内容区域交叠。
2. 调整 ArkUI 控件与自渲染图层的交叠关系（能拆层就拆层）。
3. 模糊降采样/分级，静态模糊结果缓存，不要每帧重算。
4. 减少不必要的浮层/弹框。

## 验收

- 关键场景合成方式回到 HWC。
- GPU 占用、整机电流、温度有可量化下降。
- 用同一段视频/同一页面做前后对比。

## 证据与延伸

- 官方 HWC 文档（SRC-0008）、自渲染图层分析（SRC-0007）。
- Issue ICVBHH（SRC-0059）：图层连坐的真实案例。
- 腾讯云模糊实现（SRC-0041）：模糊的 GPU 代价。
