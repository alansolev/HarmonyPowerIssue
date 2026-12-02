---
id: PAT-002
title: 不可见动效未停止
symptoms:
  - symptom/heat
  - symptom/idle-spin
components:
  - component/animator
  - component/render-service
root_causes:
  - rootcause/invisible-animation
related_issues: []
sources: [SRC-0005, SRC-0002]
confidence: high
---

## 适用

页面切走、被弹窗遮挡、滑出屏幕后仍然发热；上架审核被「前台不可见动效」打回。

## 判定

```shell
hdc shell hilog -b D -D 0xD001406
hdc shell "hilog | grep 'Node skip'"
```

运行复现场景：每一行 `Node skip` 代表一帧统一合成图层空跑；**频率超过 5 次/秒**可初判异常（官方判据）。

## 根因

组件进入不可见状态后没有停止动画或帧回调。常见触发：切后台、被遮挡、切页面、滑出屏幕；也可能是 repeat / duration / 插帧参数不合理。

## 修复

1. 在 `onVisibleAreaChange`、页面生命周期、窗口焦点变化时停止动画与定时器。
2. 检查 repeat 动画是否在不可见时仍注册。
3. 用「可见性」驱动，而不是用「组件是否还存在」驱动。

## 验收

- 复现场景下 Node skip 频率降到 ≤5 次/秒（理想为 0）。
- 切后台 10 秒内不再产生空帧日志。

## 证据与延伸

- 官方文档（SRC-0005）：判据、命令、典型场景。
- 基础质量测试（SRC-0002）：上架会检测该项。
