# 标签词表（taxonomy）

> 规则：标签一律写成 `维度/值`，小写 kebab-case；**新增值必须先在这里登记**，否则 `tools/validate.mjs` 会报错。
> 目的：防止「待机耗电 / 待机掉电 / standby drain」这类同义标签各自生长。

## 1. 维度总览

| 维度 | 回答什么问题 | 是否必填 |
| --- | --- | --- |
| symptom | 用户/测试看到什么 | 是 |
| scenario | 在什么场景下发生 | 是 |
| component | 图形栈的哪一层 | 是 |
| rootcause | 根因归类 | 是（未知填 unknown） |
| status | 生命周期状态 | 是 |
| source | 来源类型 | 是 |
| tool | 用了什么工具 | 否 |
| platform | 平台/系统 | 否 |

## 2. 取值表

### symptom
- `symptom/standby-drain` 待机/息屏掉电
- `symptom/foreground-drain` 前台使用掉电快
- `symptom/heat` 发热（未定位到具体器件）
- `symptom/frame-drop` 掉帧/卡顿
- `symptom/idle-spin` 页面静止但仍在耗电
- `symptom/video-drain` 视频场景耗电
- `symptom/gaming-heat` 游戏发热
- `symptom/animation-drain` 动画/转场耗电
- `symptom/power-regression` 版本/升级后功耗劣化

### scenario
- `scenario/standby` 待机、息屏
- `scenario/foreground` 前台可见
- `scenario/background` 退后台
- `scenario/video` 视频播放
- `scenario/game` 游戏
- `scenario/web` Web/混合渲染
- `scenario/aod` AOD、锁屏、常亮
- `scenario/list-scroll` 列表滑动
- `scenario/multi-layer` 多图层叠加

### component
- `component/render-service` RenderService / RS 调度
- `component/hwc` 硬件合成
- `component/gpu` GPU 合成/绘制
- `component/display` 屏幕、亮度、刷新率
- `component/buffer` BufferQueue / 自绘制
- `component/vsync` VSync 申请与分发
- `component/animator` 动画/帧回调
- `component/arkui` ArkUI 框架/布局
- `component/web` ArkWeb
- `component/video` 视频编解码/图层
- `component/game` 游戏渲染
- `component/image` 图片解码/纹理
- `component/system` 系统策略/其他

### rootcause
- `rootcause/locked-frame-rate` 帧率被锁死（常见 120）
- `rootcause/invisible-animation` 不可见动效未停止
- `rootcause/ui-idle-spin` UI 空跑/空帧
- `rootcause/overdraw` 过度绘制
- `rootcause/hwc-fallback` HWC 失效退回 GPU
- `rootcause/vsync-storm` VSync 被频繁申请
- `rootcause/excessive-blur` 模糊/高阶视效过重
- `rootcause/power-regression` 功耗回归（原因未细分）
- `rootcause/redundant-render-call` 冗余渲染调用
- `rootcause/power-fallback-broken` 功耗兜底策略失效
- `rootcause/unknown` 根因未定位

### status
- `status/new` 新收录，未分析
- `status/triaged` 已分类，待复现
- `status/confirmed` 已复现/已确认
- `status/resolved` 已修复或已合并
- `status/obsolete` 失效/被替代
- `status/unknown` 状态未知

### source
- `source/official-doc` 官方文档
- `source/official-blog` 官方博客
- `source/forum` 论坛问答
- `source/community-blog` 社区博客
- `source/issue-tracker` Issue/PR
- `source/user-report` 用户反馈

### tool
- `tool/profiler` DevEco Profiler
- `tool/hismartperf` HiSmartPerf
- `tool/apms` APMS
- `tool/hiappevent` HiAppEvent
- `tool/hilog` hilog / Node skip
- `tool/trace` trace / FlushMessages
- `tool/overdraw-debug` 过度绘制调试

### platform
- `platform/harmonyos` HarmonyOS
- `platform/openharmony` OpenHarmony
- `platform/device-k1` K1 开发板

## 3. 命名约定

- 维度用单数；值用「现象/对象」而不是句子。
- 不在标签里写版本号（版本进 front matter 的 `rom_version`）。
- 同义词只保留一个：例如待机统一用 `standby-drain`，不再建 `idle-drain`。
- 一个条目每个维度至少 1 个值；rootcause 未定位也必须显式写 `rootcause/unknown`。

## 4. 与目录的关系

**目录只按最稳定的主维度分**：

- `issues/<slug>/`：slug = 平台-组件-短现象，例如 `oh-rs-findscreenid`；
- 其余维度（症状、场景、根因、状态）全部走标签 + `issues/index.csv`；
- 不要建 `issues/wifi/`、`issues/render/` 这种器件目录——同一条问题往往跨多个器件，迁移成本高且检索能力不如标签。
