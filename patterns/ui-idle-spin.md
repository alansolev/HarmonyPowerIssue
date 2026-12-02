---
id: PAT-003
title: UI 空跑（无脏区仍按帧刷新）
symptoms:
  - symptom/idle-spin
  - symptom/foreground-drain
components:
  - component/render-service
  - component/vsync
root_causes:
  - rootcause/ui-idle-spin
related_issues: []
sources: [SRC-0006, SRC-0014, SRC-0012]
confidence: high
---

## 适用

界面没有任何变化、没有动画、没有交互，但 RS 仍按固定帧率刷新，手机温热、掉电。

## 判定

1. trace 搜 `FlushMessages`，其下方出现 `UI skip` 表示该帧没有递交任何绘制指令，属于空跑。
2. 页面静止时看右侧 RS 帧率，持续 >30 即可疑。
3. 交叉验证：静止场景进程 CPU 应 <10%（单核，官方静态场景规则）。

## 根因

注册了帧回调（displaySync、动画回调、自绘循环）但实际没有节点脏区；或者业务用固定节拍驱动 UI，而不是状态变化驱动。

## 修复

1. 没有视觉变化就停止帧回调，不要「一直跑着等变化」。
2. 用脏区/状态变更驱动，而不是 setInterval 驱动。
3. 页面不可见时 stop，回来再 start。

## 验收

- trace 中 UI skip 消失。
- 静止 10 秒 RS 帧率 ≤30，CPU <10%。

## 证据与延伸

- 官方 UI 空跑分析（SRC-0006）。
- 静态场景规则（SRC-0014）。
- Vsync 低功耗优化（SRC-0012）：谁在申请 vsync。
