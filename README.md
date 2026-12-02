# 鸿蒙图形系统功耗资料库

> 范围：HarmonyOS / OpenHarmony **图形系统**功耗——渲染管线、帧率、图层合成、绘制与动效、Buffer、游戏/视频/Web 渲染。
> 结构：**来源（sources）→ 问题（issues）→ 模式（patterns）→ 叙述（guides）** 四层分离，标签多维分类，索引可检索。

## 30 秒上手

| 你想做什么 | 去哪里 |
| --- | --- |
| 手上有个发热/耗电问题，先判断方向 | [guides/04-按症状速查.md](guides/04-按症状速查.md) |
| 要提工单/发论坛，需要模板 | [guides/05-问题描述模板-Pattern.md](guides/05-问题描述模板-Pattern.md) |
| 想看权威依据、上架判据 | [guides/01-官方文档与工具.md](guides/01-官方文档与工具.md) |
| 想看别人怎么定位、怎么改代码 | [guides/02-社区博客与实战.md](guides/02-社区博客与实战.md) |
| 想查某条系统 Issue 的上下文 | [issues/index.csv](issues/index.csv) → `issues/<slug>/issue.md` |
| 想按「模式」排查而不是按文章 | [patterns/](patterns/) |
| 想找原始出处/核对可信度 | [sources/index.csv](sources/index.csv) |

## 目录结构

    HarmonyPowerIssue/
    ├── README.md                  # 本文件：结构与用法
    ├── CONTRIBUTING.md            # 新增来源/Issue/模式的操作规程
    ├── taxonomy.md                # 固定标签词表（唯一权威）
    ├── guides/                    # 人读的连续叙述（01–05）
    │   ├── 01-官方文档与工具.md
    │   ├── 02-社区博客与实战.md
    │   ├── 03-论坛问答与Issue.md
    │   ├── 04-按症状速查.md
    │   └── 05-问题描述模板-Pattern.md
    ├── issues/                    # 结构化单条问题（每条一个目录）
    │   ├── index.csv              # 问题索引（可按症状/器件/根因筛）
    │   └── oh-rs-findscreenid/
    │       └── issue.md           # YAML front matter + 固定正文
    ├── patterns/                  # 从多条材料归纳的排查模式
    │   ├── lock-120hz.md
    │   ├── invisible-animation.md
    │   ├── ui-idle-spin.md
    │   ├── hwc-fallback.md
    │   ├── overdraw.md
    │   └── vsync-storm.md
    ├── sources/
    │   ├── index.csv              # 62 条来源（标题/平台/链接/主题/可信度）
    │   └── README.md              # 来源登记与版权规则
    ├── templates/                 # issue / pattern / source 模板
    └── tools/
        └── validate.mjs           # 一致性校验（CI 可直接跑）

## 为什么这样分层

| 层 | 回答的问题 | 变更频率 | 存放方式 |
| --- | --- | --- | --- |
| sources | 「我看过什么、可信吗」 | 高（持续采集） | 一行一条，CSV |
| issues | 「这条问题具体是什么」 | 中 | 一条一目录（可放日志/截图） |
| patterns | 「下次遇到怎么查」 | 低（沉淀慢） | 一个模式一篇 |
| guides | 「从头读一遍」 | 低 | 连续叙述 |

没有单一的根 `index.csv`：来源与问题是两种粒度，`sources/index.csv` 查出处，`issues/index.csv` 查问题，互不污染。

**关键取舍**：没有给 62 条来源各建一个文件夹。
原因是多数来源只值「标题 + 链接 + 一句话」，建目录只会制造空壳和维护负担；等某条来源真的长出 Issue（有复现、有日志、有修复），再在 `issues/` 下建档。这也是「原始快照与结构化归纳分离」的落地方式：快照用索引保底，结构化只给值得的条目。

**不推荐的做法**：按器件建目录（`issues/wifi/`、`issues/render/`）。同一条问题往往跨器件，迁目录的成本远高于加标签。

## 标签体系

完整词表见 [taxonomy.md](taxonomy.md)，新增标签必须先登记，否则校验失败。八个维度：

| 维度 | 例子 | 必填 |
| --- | --- | --- |
| symptom | `symptom/idle-spin`、`symptom/video-drain` | 是 |
| scenario | `scenario/foreground`、`scenario/video` | 是 |
| component | `component/hwc`、`component/render-service` | 是 |
| rootcause | `rootcause/locked-frame-rate`、`rootcause/hwc-fallback` | 是 |
| status | `status/resolved`、`status/unknown` | 是 |
| source | `source/issue-tracker`、`source/official-doc` | 是 |
| tool | `tool/profiler`、`tool/hilog` | 否 |
| platform | `platform/openharmony`、`platform/device-k1` | 否 |

规则：`维度/值`、小写 kebab-case、一个维度至少一个值、根因未定位也要显式写 `rootcause/unknown`。

`issues/index.csv` 里的 symptom / component / root_cause / scenario 直接取标签值（去掉维度前缀），便于脚本过滤；中文释义查 taxonomy。

## 命名与 ID

- 来源：`SRC-0001` 递增，不复用、不删除（失效标 `status/obsolete`）。
- 问题：`OH-GRAPH-2026-0001`（平台-领域-年份-序号）；目录 slug 用 `平台-组件-短现象`，如 `oh-rs-findscreenid`。
- 模式：`PAT-001`；文件名用「动词/对象」的短 slug，如 `hwc-fallback`。

## 生命周期

    采集 → 登记 sources → 判断是否值得建 Issue → 打标签
         → 关联已有 Pattern → 归纳新 Pattern → 定期复审

判断「值得建 Issue」的三个条件（满足两条即可）：

1. 有明确对象（具体组件/调用/PR），不是泛泛而谈；
2. 有可复现路径或可核对的状态（open/merged/closed）；
3. 能得出一个可复用的检查项。

**去重指纹**：`平台 + component + symptom + rootcause + 版本`。相似条目不要删，用 `related_issues` 关联，保留版本差异。

## 存储介质怎么选

| 规模 | 方案 |
| --- | --- |
| 个人/小团队（当前） | Git + Markdown/YAML + CSV，够用且可 diff |
| 团队知识库 | 同上，加 MkDocs/Obsidian 生成检索页；CI 跑 `tools/validate.mjs` |
| 大规模 | 结构化字段进 DB/ES，日志截图进对象存储，Git 只留索引与模式 |
| 开源协作 | 先用 Gitee/GitHub Issues 的 label 收集，定期归档到 `issues/` 与 `patterns/` |

当前这套适合「几十到几百条」：再大就应该把 `issues/index.csv` 换成 SQLite/ES，Markdown 只保留模式与结论。

## 版权与脱敏

- 论坛/博客只存**链接、标题、摘要、抓取时间**，不转载全文（见 [sources/README.md](sources/README.md)）。
- 日志、截图须脱敏（账号、位置、设备标识）；大文件不进 Git，放对象存储后在条目中引用。
- 引用社区结论时标注可信度，D 级只当线索。

## 校验

    node tools/validate.mjs

会检查：来源 ID 唯一与 URL 合法、Issue 索引与目录一致、front matter 必填、标签是否在 taxonomy 登记、pattern 引用的 issue/source 是否存在。

当前状态：

    sources: 62 | issues: 4 | tags: 64
    OK: index/taxonomy/issues/patterns 一致

## 已知局限

- **Issue 只有 4 条**：因为公开材料里真正符合「有对象、有状态、有结论」的图形栈 Issue 就这么几条；其余是文档与博客，放在 sources，不硬凑成 Issue。
- **sources 未逐条建快照**：只登记元数据；需要全文时按链接回源（也避免版权问题）。
- **分享对话正文未获取**：只拿到 255 字摘要，guides/05 的 Pattern 框架是「摘要 + 官方最佳实践」重建的。
- **官方文档站动态渲染**：链接为人工阅读页；纯文本可在 URL 后加 `.md`。

## 迁移说明

原根目录的 `01–05` 已移入 `guides/`；原 `06-来源清单.csv` 已迁移为 `sources/index.csv`（字段扩展为 id/title/type/platform/url/topic/credibility/note/captured_at）。
