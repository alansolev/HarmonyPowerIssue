# 贡献规程

## 新增一条来源

1. 在 `sources/index.csv` 末尾追加一行，ID 用下一个 `SRC-NNNN`。
2. 字段：id,title,type,platform,url,topic,credibility,note,captured_at。
3. `note` 写自己的结论，不要复制原文摘要；可信度按 A/B/C/D。
4. 跑 `node tools/validate.mjs`。

## 新增一条 Issue

满足以下至少两条才建：有明确对象、有可复现/可核对状态、能得出复用检查项。

1. 复制 `templates/issue.md` 到 `issues/<platform>-<component>-<slug>/issue.md`。
2. 填 front matter；`tags` 每维度至少一个；未定位根因写 `rootcause/unknown`。
3. 正文只写原文能支撑的事实，推断处标「推断」；原文没有的写「原文未提供」，不要补戏。
4. 在 `issues/index.csv` 加一行（字段见模板）。
5. 能关联已有 pattern 就填 `related_patterns`；关联不到先留空。

## 新增一个 Pattern

1. 至少被 1 条 Issue 或 2 条来源支撑，避免「一篇博客一个模式」。
2. 复制 `templates/pattern.md` 到 `patterns/<slug>.md`。
3. 「判定」必须可执行（命令/trace 点/阈值），「验收」必须可对比。
4. 更新 `taxonomy.md`（如需新标签）与相关 Issue 的 `related_patterns`。

## 评审清单

- [ ] 标题是「现象 + 对象」，不是口号
- [ ] 链接可访问、抓取时间正确
- [ ] 标签全部在 taxonomy 内，没有同义标签
- [ ] 事实与推断分开
- [ ] 没有转载全文/未脱敏日志
- [ ] `node tools/validate.mjs` 通过
