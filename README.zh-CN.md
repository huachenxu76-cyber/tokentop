<div align="center">

# 📊 TokenTop（中文文档）

**AI 编程助手的 `htop` —— 100% 本地离线 Token 账单、缓存省钱率与“上下文腐化”实时监控看板**

[![CI](https://github.com/huachenxu76-cyber/tokentop/actions/workflows/ci.yml/badge.svg)](https://github.com/huachenxu76-cyber/tokentop/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/运行时依赖-0-brightgreen.svg)](./package.json)

[English](./README.md) · [简体中文](./README.zh-CN.md)

</div>

---

## 为什么做 TokenTop？

同时用 **Claude Code、Codex CLI、Gemini CLI、Cursor、Ollama** 写代码时，所有人都会遇到三个黑盒难题：
1. **额度莫名其妙烧光**：不知道到底是哪个项目、哪次长对话吃掉了绝大部分开销。
2. **看不见缓存命中率**：Prompt Cache 到底有没有生效？今天帮我省了多少美金？
3. **上下文腐化（Context Rot）预警缺失**：当单次会话上下文超过窗口容量的 **70%** 时，模型不仅每轮计费暴涨，而且极易出现“忘掉前文约束、原地死循环改 Bug”。

**TokenTop** **零运行时依赖、不联网、不需要任何 API Key**，直接离线解析本地 `.jsonl` 会话日志，既能在终端画出炫酷仪表盘，也能一键导出**单文件暗黑风交互式 Web 看板**！

---

## ⚡ 3 秒体验

```bash
# 1. 无需克隆，一键预览多 Agent（Claude / Codex / Gemini / Cursor / Ollama）实时终端看板
npx --allow-git=all --yes github:huachenxu76-cyber/tokentop --demo

# 2. 扫描本机真实的 ~/.claude、~/.codex、~/.gemini 日志
npx --allow-git=all --yes github:huachenxu76-cyber/tokentop

# 3. 导出零依赖单文件暗黑风交互式 Web 网页报表
npx --allow-git=all --yes github:huachenxu76-cyber/tokentop --demo --html tokentop.report.html
```

---

## 开源协议

[MIT](./LICENSE) © [huachenxu76-cyber](https://github.com/huachenxu76-cyber)
