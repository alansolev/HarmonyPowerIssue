---
id: PAT-005
title: 过度绘制（Overdraw）
symptoms:
  - symptom/heat
  - symptom/frame-drop
components:
  - component/gpu
  - component/arkui
root_causes:
  - rootcause/overdraw
related_issues: []
sources: [SRC-0011, SRC-0039, SRC-0040]
confidence: medium
---

## 适用

滑动列表、复杂卡片页面「帧率不算低但发热」，GPU 占用偏高。

## 判定

```shell
param set debug.graphic.overdraw true
# 观察后关闭
param set debug.graphic.overdraw false
```

屏幕出现颜色分层：同一像素被重复绘制的次数越多颜色越深。大面积深红即为重点优化区。

## 根因

布局嵌套过深，上层组件的绘制指令被下层/上层完全或部分遮挡，同一像素被多次着色，浪费 GPU 带宽与算力。

## 修复

1. 布局扁平化，减少无意义的嵌套容器。
2. 去掉不必要的背景色/背景图（尤其是整屏 Container 的背景）。
3. 用显隐控制或 if/else 减少不可见分支的绘制。
4. 列表项避免整块重绘，图片用合适尺寸。

## 验收

- overdraw 视图中深红面积明显减少。
- 同场景帧耗时 P90 下降，GPU 占用下降。
- 不要只看帧率是否满帧——满帧也可能在浪费。

## 证据与延伸

- 官方过度绘制调试指导（SRC-0011）。
- CSDN 实战两篇（SRC-0039、SRC-0040）。
