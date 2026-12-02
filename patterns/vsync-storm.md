---
id: PAT-006
title: VSync 被频繁申请
symptoms:
  - symptom/idle-spin
  - symptom/foreground-drain
components:
  - component/vsync
  - component/render-service
root_causes:
  - rootcause/vsync-storm
related_issues: [OH-GRAPH-2026-0001]
sources: [SRC-0012, SRC-0013, SRC-0049, SRC-0056]
confidence: medium
---

## 适用

页面看起来静止，但帧率降不下来；或者多个动画/自绘组件叠加时功耗异常。

## 判定

1. Profiler 抓 trace，搜 `H:SendVsyncTo conn:`，看这一帧发给了哪些接收者（TaroAnimation、UITicker、NWeb 等）。
2. 对比「有动画/无动画」两种状态下，申请者数量与发车频率是否应降未降。
3. 自绘制场景再查 Buffer 流转：`H:RequestBuffer` / `Flush` / `AcquireBuffer` / `ReleaseBuffer`。

## 根因

组件各自申请 vsync，系统按最高需求发车；无效的帧回调、隐藏但仍注册的动画、过度自绘都会让 vsync 一直发车。

## 修复

1. 停掉无效帧回调（与 UI 空跑同源）。
2. 合并动画，避免多个组件各自驱动。
3. 自绘制按需 Flush，控制 Buffer 队列深度。
4. 页面不可见时停止所有申请。

## 验收

- 静止时 `SendVsyncTo` 的接收者数量下降、发车频率下降。
- 整机电流下降，RS 帧率下降。

## 证据与延伸

- 官方 Vsync 低功耗优化（SRC-0012）、Buffer 低功耗（SRC-0013）。
- 渲染管线问答（SRC-0049）。
- Issue #25990（SRC-0056）：冗余调用进入热路径的案例。
