---
id: OH-GRAPH-2026-0001
title: FindScreenId 调用造成不必要的功耗负载
source_platform: AtomGit
source_url: https://atomgit.com/openharmony/graphic_graphic_2d/issues/25990
captured_at: 2026-12-02
source_license: 仅存链接与摘要
device: ""
rom_version: "OpenHarmony（graphic_graphic_2d master）"
sdk_version: ""
scenario: 前台
symptom: 系统调用层面的不必要功耗
domain: 图形
component: RenderService
root_cause: 冗余渲染调用
resolution: "删除 FindScreenId 调用（PR: del FindScreenId for power opt）"
status: resolved
severity: unknown
reproducibility: unknown
detail_level: link-only
tags:
  - symptom/power-regression
  - scenario/foreground
  - component/render-service
  - rootcause/redundant-render-call
  - status/resolved
  - source/issue-tracker
  - platform/openharmony
related_patterns: [vsync-storm]
related_issues: []
logs_available: false
---

## 问题现象

Issue 标题直接指出：`FindScreenId` 存在不必要的功耗负载。关联 PR 的标题为「del FindScreenId for power opt」，Issue 于 8 月 21 日创建、8 月 28 日关闭。

## 复现步骤

原文未提供复现步骤。

## 环境信息

仓库：OpenHarmony `graphic_graphic_2d`；具体版本/分支原文未在标题中给出。

## 排查过程与日志

原文未提供 trace 或功耗数据。可确认的是处理方式为**删除该调用**，而不是加缓存或降频（依据 PR 标题）。

## 根因

`FindScreenId` 在图形栈的调用路径上产生了不必要的开销。具体是每次查询、还是每帧调用，原文未说明——这一点决定了它是「启动一次性开销」还是「持续功耗」，引用时不要外推。

## 解决方案

删除 `FindScreenId` 调用并合入 PR。

## 可复用结论

1. 系统图形栈里的「只读查询」也可能进入热路径，评估功耗要看**调用频次**，不能只看语义是否无害。
2. 排查应用功耗时，如果 trace 里出现高频的框架/系统调用，先确认它是否每帧都在跑。

## 来源与版权说明

- 链接：https://atomgit.com/openharmony/graphic_graphic_2d/issues/25990
- 抓取时间：2026-12-02
- 仅存链接与摘要，未转载全文。
