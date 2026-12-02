#!/usr/bin/env node
// 校验：来源 ID 唯一、Issue front matter 合法、标签在 taxonomy 内、索引与目录一致。
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const errors = [];
const warnings = [];

function parseCsv(text) {
  const rows = [];
  let row = [], field = "", inQ = false;
  const s = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (inQ) {
      if (c === '"') {
        if (s[i + 1] === '"') { field += '"'; i++; } else inQ = false;
      } else field += c;
    } else if (c === '"') inQ = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n") { row.push(field); rows.push(row); row = []; field = ""; }
    else if (c !== "\r") field += c;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  return rows.filter((r) => r.length > 1);
}

// 1. taxonomy
const tax = readFileSync(join(root, "taxonomy.md"), "utf8");
const knownTags = new Set([...tax.matchAll(/`([a-z-]+\/[a-z0-9-]+)`/g)].map((m) => m[1]));
if (knownTags.size < 20) errors.push("taxonomy.md 解析到的标签过少，检查格式");

// 2. sources
const src = parseCsv(readFileSync(join(root, "sources", "index.csv"), "utf8"));
const srcHead = src[0];
const needSrc = ["id", "title", "type", "platform", "url", "topic", "credibility", "note", "captured_at"];
if (needSrc.some((h, i) => srcHead[i] !== h)) errors.push("sources/index.csv 表头不符: " + srcHead.join(","));
const srcIds = new Set();
for (const r of src.slice(1)) {
  if (!/^SRC-\d{4}$/.test(r[0])) errors.push("来源 ID 格式错误: " + r[0]);
  if (srcIds.has(r[0])) errors.push("来源 ID 重复: " + r[0]);
  srcIds.add(r[0]);
  if (!/^https?:\/\//.test(r[4])) errors.push("来源 URL 非法: " + r[0] + " " + r[4]);
  if (!["A", "B", "C", "D"].includes(r[6])) warnings.push("可信度非 A-D: " + r[0] + " " + r[6]);
}

// 3. issues
const issueDirs = readdirSync(join(root, "issues"), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
const issueIds = new Set();
const issueIndex = parseCsv(readFileSync(join(root, "issues", "index.csv"), "utf8"));
const needIssue = ["id", "title", "symptom", "component", "root_cause", "scenario", "status", "severity", "source_platform", "source_url", "captured_at", "related_pattern"];
if (needIssue.some((h, i) => issueIndex[0][i] !== h)) errors.push("issues/index.csv 表头不符");
const byId = new Map(issueIndex.slice(1).map((r) => [r[0], r]));
for (const id of byId.keys()) issueIds.add(id);

for (const d of issueDirs) {
  const f = join(root, "issues", d, "issue.md");
  if (!existsSync(f)) { errors.push("缺少 issue.md: " + d); continue; }
  const md = readFileSync(f, "utf8");
  const m = md.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) { errors.push("front matter 缺失: " + d); continue; }
  const fm = m[1];
  const id = (fm.match(/^id:\s*(.+)$/m) || [])[1]?.trim();
  if (!id) errors.push("front matter 缺 id: " + d);
  else if (!issueIds.has(id)) errors.push("issue 未登记到 index.csv: " + id);
  const tags = [...fm.matchAll(/^\s*-\s*([a-z-]+\/[a-z0-9-]+)\s*$/gm)].map((x) => x[1]);
  for (const t of tags) if (!knownTags.has(t)) errors.push("未登记标签 " + t + " in " + d);
  for (const dim of ["symptom/", "scenario/", "component/", "rootcause/", "status/", "source/"]) {
    if (!tags.some((t) => t.startsWith(dim))) errors.push("缺少 " + dim + " 标签: " + d);
  }
  const rp = (fm.match(/^related_patterns:\s*\[(.*)\]$/m) || [])[1];
  if (rp) {
    for (const p of rp.split(",").map((s) => s.trim().replace(/["']/g, "")).filter(Boolean)) {
      if (!existsSync(join(root, "patterns", p + ".md"))) errors.push("related_pattern 不存在: " + p);
    }
  }
}

// 4. patterns
for (const file of readdirSync(join(root, "patterns")).filter((f) => f.endsWith(".md"))) {
  const md = readFileSync(join(root, "patterns", file), "utf8");
  const m = md.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) { errors.push("pattern 缺 front matter: " + file); continue; }
  const fm = m[1];
  const tags = [...fm.matchAll(/^\s*-\s*([a-z-]+\/[a-z0-9-]+)\s*$/gm)].map((x) => x[1]);
  for (const t of tags) if (!knownTags.has(t)) errors.push("pattern 未登记标签 " + t + " in " + file);
  const srcs = (fm.match(/^sources:\s*\[(.*)\]$/m) || [])[1];
  if (srcs) for (const s of srcs.split(",").map((x) => x.trim().replace(/["']/g, "")).filter(Boolean)) {
    if (!srcIds.has(s)) errors.push("pattern 引用不存在的来源 " + s + " in " + file);
  }
  const rel = (fm.match(/^related_issues:\s*\[(.*)\]$/m) || [])[1];
  if (rel) for (const s of rel.split(",").map((x) => x.trim().replace(/["']/g, "")).filter(Boolean)) {
    if (!issueIds.has(s)) errors.push("pattern 引用不存在的 issue " + s + " in " + file);
  }
}

// 5. stale entries
for (const id of issueIds) {
  const row = byId.get(id);
  if (row && row[9] && !/^https?:\/\//.test(row[9])) warnings.push("issue URL 可疑: " + id);
}

console.log("sources:", src.length - 1, "| issues:", issueDirs.length, "| tags:", knownTags.size);
if (warnings.length) console.log("\nWARN:\n" + warnings.map((w) => " - " + w).join("\n"));
if (errors.length) {
  console.error("\nERROR (" + errors.length + "):\n" + errors.map((e) => " - " + e).join("\n"));
  process.exit(1);
}
console.log("\nOK: index/taxonomy/issues/patterns 一致");
