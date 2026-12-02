---
id: OH-GRAPH-2026-0004
title: 东湖图层走 GPU 导致其他图层连坐
source_platform: Gitee
source_url: https://gitee.com/openharmony/graphic_graphic_2d/issues/ICVBHH
captured_at: 2026-12-02
source_license: 仅存链接与摘要
device: ""
rom_version: "OpenHarmony（graphic_graphic_2d）"
sdk_version: ""
scenario: 多图层叠加
symptom: 合成策略导致整屏走 GPU
domain: 图形
component: HWC
root_cause: HWC 失效（图层连坐）
resolution: 未知（Issue 讨论中）
status: unknown
severity: unknown
reproducibility: unknown
detail_level: link-only
tags:
  - symptom/foreground-drain
  - scenario/multi-layer
  - component/hwc
  - rootcause/hwc-fallback
  - status/unknown
  - source/issue-tracker
  - platform/openharmony
related_patterns: [hwc-fallback]
related_issues: []
logs_available: false
---

## 问题现象

Issue 描述了两个合成策略问题：

1. 当一个东湖图层走 GPU 时，其他图层也全部走 GPU（用于解决「夹心饼干」、黑框等显示问题）。
2. 当前如果有系统弹框，则所有东湖图层均走 GPU。

结果是：单个图层的合成退化，会放大成整屏的 GPU 合成。

## 复现步骤

原文未给出逐步复现；触发条件与「东湖图层」和「系统弹框」有关。

## 环境信息

仓库：OpenHarmony `graphic_graphic_2d`；涉及 `rosen/modules/render_service/core/pipeline/main_thread`。

## 排查过程与日志

原文未附 trace。可确认修改位置在 RenderService 主线程管线。

## 根因

合成策略为了保证显示正确性（夹心饼干/黑框），在多图层场景下选择了「全部走 GPU」的保守路径；系统弹框会触发该路径。

## 解决方案

原文未给出最终方案，Issue 状态未知。

## 可复用结论

1. HWC 的收益是**整屏**的，不是单图层的；一个图层退化可能让整屏功耗上一个台阶。
2. 排查「某页面突然发热」时，要问：这一帧是不是有弹框/浮层导致合成策略切换？
3. 应用侧能做的：减少不必要的浮层、避免高阶视效与自渲染内容大面积交叠（见 [patterns/hwc-fallback.md](../../patterns/hwc-fallback.md)）。

## 来源与版权说明

- 链接：https://gitee.com/openharmony/graphic_graphic_2d/issues/ICVBHH
- 抓取时间：2026-12-02
- 仅存链接与摘要。
