---
id: OH-GRAPH-2026-0003
title: 修复腾讯视频功耗劣化
source_platform: Gitee
source_url: https://gitee.com/openharmony/graphic_graphic_2d/pulls/25239
captured_at: 2026-12-02
source_license: 仅存链接与摘要
device: ""
rom_version: "OpenHarmony（graphic_graphic_2d）"
sdk_version: ""
scenario: 视频
symptom: 视频应用功耗劣化
domain: 图形
component: 视频/图形栈
root_cause: 功耗回归（具体原因未公开）
resolution: 图形栈侧修复，PR 自检通过
status: resolved
severity: unknown
reproducibility: unknown
detail_level: link-only
tags:
  - symptom/video-drain
  - scenario/video
  - component/video
  - rootcause/power-regression
  - status/resolved
  - source/issue-tracker
  - platform/openharmony
related_patterns: []
related_issues: [OH-GRAPH-2026-0002]
logs_available: false
---

## 问题现象

PR 标题为「修复腾讯视频功耗劣化」，关联需求单 ICWRON。说明某版本图形栈变更导致腾讯视频场景功耗变差。

## 复现步骤

原文未提供；从标题推断为「腾讯视频播放场景」的整机功耗对比。

## 环境信息

仓库：OpenHarmony `graphic_graphic_2d`；PR 创建于 2025-09-08；自检结果 pass。

## 排查过程与日志

原文未附 trace 或电流数据。

## 根因

图形栈侧的功耗回归，具体改动点未在 PR 描述中展开。**不要把它当成「视频耗电的通用根因」**，它只说明视频场景的功耗问题可能出在系统合成/送显层，而非应用解码。

## 解决方案

图形栈修复并合入。

## 可复用结论

1. 视频功耗异常时，除了查应用（硬解、弹幕、预加载），还要查系统图形栈是否回归。
2. 「应用没改、某版本开始视频更费电」是系统侧回归的典型信号。

## 来源与版权说明

- 链接：https://gitee.com/openharmony/graphic_graphic_2d/pulls/25239
- 抓取时间：2026-12-02
- 仅存链接与摘要。
